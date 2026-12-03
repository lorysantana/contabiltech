import { defineConfig } from 'vitest/config';

// Cada teste sobe um PGlite em memória e roda as migrações: alguns segundos, mais com a máquina ocupada.
export default defineConfig({ test: { testTimeout: 30_000 } });
