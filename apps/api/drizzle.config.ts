import { defineConfig } from 'drizzle-kit';

/** Só gera as migrações SQL a partir do schema; aplicar é com `npm run db:migrate`. */
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
});
