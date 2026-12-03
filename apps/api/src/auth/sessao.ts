import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { sign, verify } from 'hono/jwt';
import type { Deps } from '../context.ts';
import { usuarios } from '../db/schema.ts';

/*
 * Sessão em JWT (HS256) num cookie HttpOnly. O token só diz quem é o usuário: nome, perfil e senha
 * provisória são lidos do banco a cada requisição, então excluir alguém ou mudar o perfil vale na hora.
 */

export const COOKIE_SESSAO = 'contabiltech_sessao';
/** Depois de 7 dias é preciso entrar de novo. */
export const DURACAO_SESSAO = 7 * 24 * 60 * 60;

export type UsuarioDb = typeof usuarios.$inferSelect;

/** Marca da senha atual no token: trocar a senha derruba as sessões abertas com a anterior. */
const versaoSenha = (senhaHash: string) => createHash('sha256').update(senhaHash).digest('base64url').slice(0, 16);

const segundos = (d: Date) => Math.floor(d.getTime() / 1000);

const opcoesCookie = (deps: Deps) =>
  ({ httpOnly: true, sameSite: 'Lax', path: '/', secure: deps.config.APP_URL.startsWith('https://') }) as const;

/** Abre a sessão do usuário: assina o token e grava o cookie. */
export async function abrirSessao(c: Context, deps: Deps, u: Pick<UsuarioDb, 'id' | 'senhaHash'>) {
  const iat = segundos(deps.now());
  const token = await sign({ sub: u.id, sv: versaoSenha(u.senhaHash), iat, exp: iat + DURACAO_SESSAO }, deps.config.JWT_SECRET, 'HS256');
  setCookie(c, COOKIE_SESSAO, token, { ...opcoesCookie(deps), maxAge: DURACAO_SESSAO });
}

export function fecharSessao(c: Context, deps: Deps) {
  deleteCookie(c, COOKIE_SESSAO, opcoesCookie(deps));
}

/** Usuário do cookie, ou nulo se o token é inválido ou venceu, o usuário foi excluído ou a senha mudou. */
export async function usuarioDaSessao(c: Context, deps: Deps): Promise<UsuarioDb | null> {
  const token = getCookie(c, COOKIE_SESSAO);
  if (!token) return null;
  // A validade é conferida abaixo com o relógio do app (nos testes ele é fixo).
  const payload = await verify(token, deps.config.JWT_SECRET, { alg: 'HS256', exp: false, iat: false }).catch(() => null);
  if (typeof payload?.sub !== 'string' || typeof payload.exp !== 'number' || payload.exp <= segundos(deps.now())) return null;
  const [u] = await deps.db.select().from(usuarios).where(eq(usuarios.id, payload.sub)).limit(1);
  return u && payload.sv === versaoSenha(u.senhaHash) ? u : null;
}
