import { openDatabase } from '../src/db/client.ts';
import { loadConfig } from '../src/env.ts';

/** Aplica as migrações de `drizzle/` no banco de DATABASE_URL (PGlite local ou Neon). */
const { DATABASE_URL } = loadConfig({ ...process.env, NODE_ENV: 'development' });
const database = await openDatabase(DATABASE_URL);
await database.migrate();
await database.close();
console.log('Migrações aplicadas.');
