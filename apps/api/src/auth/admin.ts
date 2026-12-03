import { usuarioSchema } from '@contabiltech/shared';
import type { Db } from '../db/client.ts';
import { usuarios } from '../db/schema.ts';
import { gerarSenhaProvisoria, hashSenha } from './senha.ts';

/**
 * Cria um Administrador com senha provisória (script `db:admin`). Não mexe em usuários que já existem:
 * com o e-mail já cadastrado, dá erro.
 */
export async function criarAdministrador(db: Db, dados: { nome: string; email: string }) {
  const r = usuarioSchema.safeParse({ ...dados, perfil: 'Administrador' });
  if (!r.success) throw new Error(r.error.issues[0].message);
  const senha = gerarSenhaProvisoria();
  const [usuario] = await db
    .insert(usuarios)
    .values({ ...r.data, email: r.data.email.toLowerCase(), senhaHash: await hashSenha(senha), trocarSenha: true })
    .onConflictDoNothing({ target: usuarios.email })
    .returning();
  if (!usuario) throw new Error('Já existe um usuário com este e-mail.');
  return { usuario, senha };
}
