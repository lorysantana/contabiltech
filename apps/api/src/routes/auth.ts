import { credenciaisSchema, mesesComMovimento, trocaSenhaSchema, type Sessao } from '@contabiltech/shared';
import { eq, min } from 'drizzle-orm';
import { Hono } from 'hono';
import { exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import { confereSenha, hashSenha } from '../auth/senha.ts';
import { abrirSessao, fecharSessao, type UsuarioDb } from '../auth/sessao.ts';
import { usuarioView } from '../auth/usuarios.ts';
import type { Deps } from '../context.ts';
import { hojeEmSaoPaulo } from '../datas.ts';
import { lancamentos, usuarios } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

/** Comparado quando o e-mail não existe, para o tempo de resposta não revelar quem tem cadastro. */
let hashFalso: Promise<string> | undefined;

/** Login, logout, sessão e troca da própria senha (RN01). */
export function authRoutes(deps: Deps) {
  const { db } = deps;

  async function sessao(u: UsuarioDb): Promise<Sessao> {
    const hoje = hojeEmSaoPaulo(deps.now());
    const [{ primeira }] = await db.select({ primeira: min(lancamentos.data) }).from(lancamentos);
    return {
      usuario: usuarioView(u),
      hoje,
      meses: mesesComMovimento(primeira, hoje),
      trocarSenha: u.trocarSenha,
    };
  }

  return new Hono<AuthEnv>()
    .post('/auth/login', validate('json', credenciaisSchema), async (c) => {
      const { email, senha } = c.req.valid('json');
      const [u] = await db.select().from(usuarios).where(eq(usuarios.email, email.toLowerCase())).limit(1);
      const confere = await confereSenha(senha, u?.senhaHash ?? (await (hashFalso ??= hashSenha('sem cadastro'))));
      if (!u || !confere) return fail(401, 'unauthorized', 'E-mail ou senha incorretos.');
      await abrirSessao(c, deps, u);
      return c.json(await sessao(u));
    })
    .post('/auth/logout', (c) => {
      fecharSessao(c, deps);
      return c.body(null, 204);
    })
    .get('/sessao', exigeSessao(deps, { senhaProvisoria: true }), async (c) => c.json(await sessao(c.var.usuario)))
    .put('/auth/senha', exigeSessao(deps, { senhaProvisoria: true }), validate('json', trocaSenhaSchema), async (c) => {
      const { atual, nova } = c.req.valid('json');
      // 400, e não 401: a sessão continua valendo, só o campo está errado.
      if (!(await confereSenha(atual, c.var.usuario.senhaHash))) return fail(400, 'invalid_input', 'A senha atual está incorreta.');
      const [u] = await db
        .update(usuarios)
        .set({ senhaHash: await hashSenha(nova), trocarSenha: false })
        .where(eq(usuarios.id, c.var.usuario.id))
        .returning();
      if (!u) return fail(401, 'unauthorized', 'Sua sessão expirou. Entre de novo.');
      // As outras sessões caem com a troca; esta continua, com um token novo.
      await abrirSessao(c, deps, u);
      return c.json(await sessao(u));
    });
}
