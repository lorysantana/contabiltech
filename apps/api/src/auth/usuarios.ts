import type { NovoUsuario, SenhaProvisoria, Usuario } from '@contabiltech/shared';
import { eq } from 'drizzle-orm';
import type { Db } from '../db/client.ts';
import { usuarios } from '../db/schema.ts';
import { gerarSenhaProvisoria, hashSenha } from './senha.ts';
import type { UsuarioDb } from './sessao.ts';

/** Usuário como a API devolve: nunca inclui o hash da senha. */
export const usuarioView = (u: UsuarioDb): Usuario => ({ id: u.id, nome: u.nome, email: u.email, perfil: u.perfil });

/** Cria o usuário com uma senha provisória (só o hash é gravado). Nulo se o e-mail já está cadastrado. */
export async function criarUsuario(db: Db, dados: NovoUsuario): Promise<SenhaProvisoria | null> {
  const senhaProvisoria = gerarSenhaProvisoria();
  const [u] = await db
    .insert(usuarios)
    .values({ nome: dados.nome, email: dados.email.toLowerCase(), perfil: dados.perfil, senhaHash: await hashSenha(senhaProvisoria), trocarSenha: true })
    .onConflictDoNothing({ target: usuarios.email })
    .returning();
  return u ? { usuario: usuarioView(u), senhaProvisoria } : null;
}

/** Troca a senha do usuário por uma provisória, o que encerra as sessões dele. Nulo se ele não existe. */
export async function novaSenhaProvisoria(db: Db, id: string): Promise<SenhaProvisoria | null> {
  const senhaProvisoria = gerarSenhaProvisoria();
  const [u] = await db
    .update(usuarios)
    .set({ senhaHash: await hashSenha(senhaProvisoria), trocarSenha: true })
    .where(eq(usuarios.id, id))
    .returning();
  return u ? { usuario: usuarioView(u), senhaProvisoria } : null;
}
