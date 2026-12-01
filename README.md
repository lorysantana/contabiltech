# ContabilTech

Monorepo (npm workspaces) com frontend e backend no mesmo domínio:

- `apps/web`: SPA em Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + React Router 7 + TanStack Query 5, com Storybook 10;
- `apps/api`: API Hono 4 sob `/api`, Drizzle ORM + Zod 4, banco Neon (produção) ou PGlite (dev e testes, sem instalar nada);
- `packages/shared`: código compartilhado entre web e API.

Implantação pensada para a Vercel (`npm run vercel-build` gera `.vercel/output` com o site e a função da API).

## Requisitos

Node 22.12 ou mais novo.

## Comandos (na raiz)

| Comando | O que faz |
| --- | --- |
| `npm install` | Instala as dependências de todos os pacotes |
| `npm run dev` | API (:3000) + web (:5173, com proxy de `/api`) |
| `npm run storybook` | Biblioteca de componentes em http://localhost:6006 |
| `npm run typecheck` | Tipos dos três pacotes |
| `npm run lint` | oxlint |
| `npm test` | Vitest da API e do shared |
| `npm run test:stories` | Renderiza cada story no Chromium como teste (requer `npx playwright install chromium`) |
| `npm run build` | Build de produção do web |
| `npm run db:generate` | Gera a migração SQL a partir de `apps/api/src/db/schema.ts` |
| `npm run db:migrate` | Aplica as migrações no banco de `DATABASE_URL` |
| `npm run vercel-build` | Gera `.vercel/output` (site + função da API empacotada com esbuild) |

## Configuração

Copie `apps/api/.env.example` para `apps/api/.env`. Sem nada preenchido, a API usa um PGlite local em `apps/api/.data`.
