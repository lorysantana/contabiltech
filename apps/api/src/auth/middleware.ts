import type { Perfil } from '@contabiltech/shared';
import { createMiddleware } from 'hono/factory';
import type { Deps } from '../context.ts';
import { fail } from '../http.ts';
import { usuarioDaSessao, type UsuarioDb } from './sessao.ts';

/** Variáveis das rotas com sessão: `c.var.usuario`. */
export interface AuthEnv {
  Variables: { usuario: UsuarioDb };
}

/**
 * Exige sessão (401). Com senha provisória, o usuário só passa nas rotas marcadas com
 * `senhaProvisoria: true` (ver a sessão e trocar a senha); nas demais recebe 403 `trocar_senha`.
 */
export const exigeSessao = (deps: Deps, opts: { senhaProvisoria?: boolean } = {}) =>
  createMiddleware<AuthEnv>(async (c, next) => {
    const usuario = await usuarioDaSessao(c, deps);
    if (!usuario) return fail(401, 'unauthorized', 'Sua sessão expirou. Entre de novo.');
    if (usuario.trocarSenha && !opts.senhaProvisoria) return fail(403, 'trocar_senha', 'Troque a senha provisória para continuar.');
    c.set('usuario', usuario);
    await next();
  });

/** Exige um perfil (RN01), depois de `exigeSessao`: `exigePerfil(podeFinanceiro)` ou `exigePerfil(podeAdministrar)`. */
export const exigePerfil = (pode: (p: Perfil) => boolean) =>
  createMiddleware<AuthEnv>(async (c, next) => {
    if (!pode(c.var.usuario.perfil)) return fail(403, 'forbidden', 'Seu perfil não tem acesso a esta ação.');
    await next();
  });
