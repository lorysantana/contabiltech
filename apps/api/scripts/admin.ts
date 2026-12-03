import { criarAdministrador } from '../src/auth/admin.ts';
import { openDatabase } from '../src/db/client.ts';
import { loadConfig } from '../src/env.ts';

/**
 * Cria um Administrador no banco de DATABASE_URL (PGlite local ou Neon) e mostra a senha provisória,
 * só aqui no terminal: `npm run db:admin -- "Nome Completo" email@exemplo.com`.
 */
const [nome, email, ...resto] = process.argv.slice(2);
if (!nome || !email || resto.length) {
  console.error('Uso: npm run db:admin -- "Nome Completo" email@exemplo.com');
  process.exit(1);
}

const { DATABASE_URL } = loadConfig({ ...process.env, NODE_ENV: 'development' });
const local = !/^postgres(ql)?:\/\//.test(DATABASE_URL);
const database = await openDatabase(DATABASE_URL);
try {
  if (local) await database.migrate();
  const { usuario, senhaProvisoria } = await criarAdministrador(database.db, { nome, email });
  console.log(`Administrador criado no banco ${local ? 'local' : 'do Neon'}: ${usuario.nome} <${usuario.email}>`);
  console.log(`Senha provisória (não será mostrada de novo): ${senhaProvisoria}`);
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await database.close();
}
