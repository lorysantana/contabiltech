import { getRequestListener } from '@hono/node-server';
import { createApp } from './app.ts';
import { openDatabase } from './db/client.ts';
import { loadConfig } from './env.ts';

/**
 * Função da Vercel (Node). O build (`scripts/vercel-build.mjs`) empacota este arquivo num só e
 * a Vercel encaminha /api/* para cá. Abre a conexão uma vez por instância e reaproveita.
 */
// Todo deploy na Vercel é produção. Fica no código, e não no painel, porque NODE_ENV=production
// no painel faria o build pular as devDependencies.
const config = loadConfig({ ...process.env, NODE_ENV: 'production' });
const database = await openDatabase(config.DATABASE_URL);
const app = createApp({ db: database.db, config, now: () => new Date() });

export default getRequestListener(app.fetch);
