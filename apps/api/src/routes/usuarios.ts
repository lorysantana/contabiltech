import { podeAdministrar, usuarioSchema } from '@contabiltech/shared';
import { asc, eq, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { exigePerfil, exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import { criarUsuario, novaSenhaProvisoria, usuarioView } from '../auth/usuarios.ts';
import type { Deps } from '../context.ts';
import { erroDuplicado } from '../db/erros.ts';
import { usuarios } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

/**
 * Usuários do sistema (RN01), só para o Administrador. Não há e-mail: a senha provisória volta na
 * resposta uma única vez, e o administrador a repassa pessoalmente.
 */
export function usuariosRoutes(deps: Deps) {
  const { db } = deps;
  const naoEncontrado = () => fail(404, 'not_found', 'Usuário não encontrado.');
  const emailRepetido = () => fail(409, 'conflict', 'Este e-mail já está cadastrado.');

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps), exigePerfil(podeAdministrar))
    .get('/', async (c) => {
      const rows = await db.select().from(usuarios).orderBy(sql`length(${usuarios.id})`, asc(usuarios.id));
      return c.json(rows.map(usuarioView));
    })
    .post('/', validate('json', usuarioSchema), async (c) => {
      const criado = await criarUsuario(db, c.req.valid('json'));
      return criado ? c.json(criado) : emailRepetido();
    })
    .put('/:id', validate('json', usuarioSchema), async (c) => {
      const id = c.req.param('id');
      const input = c.req.valid('json');
      // Com a exclusão do próprio usuário também barrada, sempre sobra um Administrador.
      if (id === c.var.usuario.id && input.perfil !== c.var.usuario.perfil) return fail(409, 'conflict', 'Você não pode mudar o próprio perfil.');
      const [salvo] = await db
        .update(usuarios)
        .set({ ...input, email: input.email.toLowerCase() })
        .where(eq(usuarios.id, id))
        .returning()
        .catch((e: unknown) => (erroDuplicado(e) ? emailRepetido() : Promise.reject(e)));
      return salvo ? c.json(usuarioView(salvo)) : naoEncontrado();
    })
    .delete('/:id', async (c) => {
      const id = c.req.param('id');
      if (id === c.var.usuario.id) return fail(409, 'conflict', 'Você não pode excluir o próprio usuário.');
      const [excluido] = await db.delete(usuarios).where(eq(usuarios.id, id)).returning();
      return excluido ? c.body(null, 204) : naoEncontrado();
    })
    .post('/:id/senha', async (c) => {
      const id = c.req.param('id');
      // Derrubaria a própria sessão; se a senha se perdesse, o único administrador ficaria de fora.
      if (id === c.var.usuario.id) return fail(409, 'conflict', 'Você não pode gerar uma senha provisória para o próprio usuário.');
      const nova = await novaSenhaProvisoria(db, id);
      return nova ? c.json(nova) : naoEncontrado();
    });
}
