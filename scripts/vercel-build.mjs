// Build para a Vercel no formato "Build Output API" (https://vercel.com/docs/build-output-api):
// - .vercel/output/static: o frontend (apps/web/dist);
// - .vercel/output/functions/api.func: a API num único arquivo, rodando em Node 22;
// - .vercel/output/config.json: /api/* vai para a função; o resto cai no index.html (SPA).
import { execSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { build } from 'esbuild';

const OUT = '.vercel/output';
const FUNC = `${OUT}/functions/api.func`;
const json = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2));

rmSync(OUT, { recursive: true, force: true });

execSync('npm run build -w @contabiltech/web', { stdio: 'inherit' });
cpSync('apps/web/dist', `${OUT}/static`, { recursive: true });

mkdirSync(FUNC, { recursive: true });
await build({
  entryPoints: ['apps/api/src/vercel.ts'],
  outfile: `${FUNC}/index.mjs`,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  // O PGlite só é usado no dev local e nos testes; em produção o banco é o Neon. O adaptador do Drizzle
  // para o PGlite também fica de fora: se entrar no pacote, ele importa o PGlite ao carregar a função,
  // e a função cai na Vercel (lá não há node_modules). Os dois só são carregados por `import()` no dev.
  external: ['@electric-sql/pglite', 'drizzle-orm/pglite', 'drizzle-orm/pglite/*'],
  // Dependências CommonJS dentro de um pacote ESM precisam de `require`.
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  logLevel: 'info',
});

// A função sobe sem node_modules: um `import ... from 'pacote'` estático que sobrar no pacote derruba
// a função ao carregar. Só os módulos nativos do Node (com ou sem `node:`) podem ser importados assim.
const bundle = readFileSync(`${FUNC}/index.mjs`, 'utf8');
const staticImports = [...bundle.matchAll(/^import\s[^;]*?from\s*["']([^"']+)["']/gm)]
  .map((m) => m[1])
  .filter((spec) => !isBuiltin(spec));
if (staticImports.length) {
  throw new Error(`A função importa pacotes que não vão para a Vercel: ${[...new Set(staticImports)].join(', ')}`);
}
// A função roda em São Paulo (gru1), perto do banco no Neon (aws sa-east-1) e de quem usa a loja.
// Sem isso, a Vercel usa Washington (iad1), e cada consulta ao banco cruza o continente. O plano Hobby aceita uma região.
const REGION = 'gru1';
json(`${FUNC}/.vc-config.json`, {
  runtime: 'nodejs22.x',
  handler: 'index.mjs',
  launcherType: 'Nodejs',
  shouldAddHelpers: false,
  regions: [REGION],
});

json(`${OUT}/config.json`, {
  version: 3,
  routes: [
    { src: '^/assets/(.*)$', headers: { 'cache-control': 'public, max-age=31536000, immutable' }, continue: true },
    { src: '^/api(/.*)?$', dest: '/api' },
    { handle: 'filesystem' },
    { src: '/(.*)', dest: '/index.html' },
  ],
});

console.log('Saída da Vercel pronta em .vercel/output');
