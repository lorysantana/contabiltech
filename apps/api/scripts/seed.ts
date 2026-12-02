import { SENHA_TESTE } from '@contabiltech/shared/seed';
import { openDatabase } from '../src/db/client.ts';
import { loadSampleData } from '../src/db/sample.ts';
import { loadConfig } from '../src/env.ts';

/**
 * Popula o banco LOCAL com os dados fictícios do protótipo e os usuários de exemplo. Apaga o que havia.
 * Recusa rodar no Neon: a produção começa vazia, só com as categorias padrão.
 */
const { DATABASE_URL } = loadConfig({ ...process.env, NODE_ENV: 'development' });
if (/^postgres(ql)?:\/\//.test(DATABASE_URL)) {
  console.error('db:seed só roda no banco local (PGlite). A produção começa vazia.');
  process.exit(1);
}

const database = await openDatabase(DATABASE_URL);
await database.migrate();
const data = await loadSampleData(database.db);
await database.close();

console.log(
  `Banco local populado: ${data.lancamentos.length} lançamentos, ${data.contas.length} contas, ${data.itens.length} itens de mantimento.`,
);
console.log(`Usuários (senha ${SENHA_TESTE}): ${data.usuarios.map((u) => `${u.email} (${u.perfil})`).join(', ')}`);
