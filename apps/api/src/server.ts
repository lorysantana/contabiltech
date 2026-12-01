import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { openDatabase } from './db/client.ts';
import { loadConfig } from './env.ts';

/** Servidor local (`npm run dev`). O Vite do frontend encaminha /api para cá. */
const config = loadConfig();
const database = await openDatabase(config.DATABASE_URL);
// No PGlite local, aplica as migrações ao subir para o banco estar sempre em dia.
if (config.DATABASE_URL.startsWith('pglite://')) await database.migrate();

const app = createApp({ db: database.db, config, now: () => new Date() });
serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  console.log(`API em http://localhost:${info.port}/api (banco: ${config.DATABASE_URL.split('@').pop()})`);
});
