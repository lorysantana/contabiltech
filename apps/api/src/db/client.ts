import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema.ts';

/** Banco usado pelas rotas: Neon (produção) ou PGlite (dev e testes), com a mesma API do Drizzle. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface Database {
  db: Db;
  /** Aplica as migrações de `apps/api/drizzle`. Usado pelos scripts e pelos testes, nunca a cada requisição. */
  migrate(): Promise<void>;
  close(): Promise<void>;
}

const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Sem migrações geradas ainda (`npm run db:generate`), não há nada a aplicar. */
const hasMigrations = async () => (await import('node:fs')).existsSync(`${MIGRATIONS}/meta/_journal.json`);

/**
 * Abre o banco a partir da URL:
 * - `memory://`: PGlite em memória (testes);
 * - `pglite://<pasta>`: PGlite gravado em disco (dev local, sem instalar Postgres);
 * - `postgres://` ou `postgresql://`: Neon (produção na Vercel). As consultas vão por HTTP, sem conexão aberta;
 *   o HTTP não tem transações interativas, então cada `db.transaction` abre um WebSocket só para ela e o fecha no
 *   fim. Um pool permanente guardaria conexões mortas quando a Vercel congela a função.
 *
 * O PGlite é importado só quando usado, para não entrar no pacote da Vercel.
 */
export async function openDatabase(url: string): Promise<Database> {
  if (url === 'memory://' || url.startsWith('pglite://')) {
    const { PGlite } = await import('@electric-sql/pglite');
    const { drizzle } = await import('drizzle-orm/pglite');
    const { migrate } = await import('drizzle-orm/pglite/migrator');
    const dir = url === 'memory://' ? undefined : url.slice('pglite://'.length);
    if (dir) (await import('node:fs')).mkdirSync(dir, { recursive: true });
    const client = new PGlite(dir);
    const db = drizzle({ client, schema });
    return { db, migrate: async () => { if (await hasMigrations()) await migrate(db, { migrationsFolder: MIGRATIONS }); }, close: () => client.close() };
  }
  if (/^postgres(ql)?:\/\//.test(url)) {
    const { neon, Pool } = await import('@neondatabase/serverless');
    const { drizzle } = await import('drizzle-orm/neon-http');
    const { drizzle: drizzleWs } = await import('drizzle-orm/neon-serverless');
    const { migrate } = await import('drizzle-orm/neon-http/migrator');
    const db = drizzle({ client: neon(url), schema });
    const transaction: Db['transaction'] = async (fn, config) => {
      const pool = new Pool({ connectionString: url, max: 1 });
      // Sem ouvinte, uma queda da conexão ociosa derrubaria o processo.
      pool.on('error', (e: Error) => console.error(e));
      try {
        return await (drizzleWs({ client: pool, schema }) as Db).transaction(fn, config);
      } finally {
        await pool.end();
      }
    };
    Object.assign(db, { transaction });
    return { db, migrate: async () => { if (await hasMigrations()) await migrate(db, { migrationsFolder: MIGRATIONS }); }, close: async () => {} };
  }
  throw new Error('DATABASE_URL inválida: use memory://, pglite://<pasta> ou a URL do Neon (postgresql://...)');
}
