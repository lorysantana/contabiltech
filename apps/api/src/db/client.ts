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
 * - `postgres://` ou `postgresql://`: Neon, pelo driver HTTP (produção na Vercel).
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
    const { neon } = await import('@neondatabase/serverless');
    const { drizzle } = await import('drizzle-orm/neon-http');
    const { migrate } = await import('drizzle-orm/neon-http/migrator');
    const db = drizzle({ client: neon(url), schema });
    return { db, migrate: async () => { if (await hasMigrations()) await migrate(db, { migrationsFolder: MIGRATIONS }); }, close: async () => {} };
  }
  throw new Error('DATABASE_URL inválida: use memory://, pglite://<pasta> ou a URL do Neon (postgresql://...)');
}
