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
| `npm run dev:mock` | Só o web, com a API simulada em memória (dados do protótipo; login `marta@escritoriorural.com.br` / `erm@2026`) |
| `npm run storybook` | Biblioteca de componentes em http://localhost:6006 |
| `npm run typecheck` | Tipos dos três pacotes |
| `npm run lint` | oxlint |
| `npm test` | Vitest da API, do shared e do mock do web (regras de negócio) |
| `npm run test:stories` | Renderiza cada story no Chromium como teste (requer `npx playwright install chromium`) |
| `npm run build` | Build de produção do web |
| `npm run db:generate` | Gera a migração SQL a partir de `apps/api/src/db/schema.ts` |
| `npm run db:migrate` | Aplica as migrações no banco de `DATABASE_URL` |
| `npm run db:seed` | Apaga o banco local e carrega os dados do protótipo e os usuários de exemplo (só PGlite) |
| `npm run db:admin -- "Nome" email` | Cria um Administrador no banco de `DATABASE_URL` e mostra a senha provisória no terminal |
| `npm run vercel-build` | Gera `.vercel/output` (site + função da API empacotada com esbuild) |

## Configuração

Copie `apps/api/.env.example` para `apps/api/.env`. Sem nada preenchido, a API usa um PGlite local em `apps/api/.data`.
Em produção, `DATABASE_URL` (Neon) e `JWT_SECRET` (32 caracteres ou mais) são obrigatórios.

### Banco de dados

O modelo fica em `apps/api/src/db/schema.ts` (tabelas do Capítulo 1 do relatório) e as migrações em
`apps/api/drizzle`. A primeira cria as tabelas; a segunda grava o que todo banco precisa, inclusive o de produção:
as categorias padrão da RN02 e o saldo inicial do caixa (zero). Depois de mudar o schema, rode `npm run db:generate`.

- Ids em texto com o prefixo do protótipo (`l52`, `k7`, `c10`…), gerados por uma sequência por tabela.
- Valores em centavos e datas sem hora; "sem fornecedor" é `null` no banco e `''` na API.
- O banco também garante as regras: a categoria do lançamento é do mesmo tipo (RN02), categorias e fornecedores
  usados não podem ser excluídos (RN08), valores são positivos e o estoque nunca fica negativo (RN06).
- Conta recorrente que vence no dia 31 passa para o último dia do mês seguinte quando ele é mais curto (RN04).
- `npm run db:seed` carrega no PGlite local os dados do protótipo (set. a nov. de 2026) e os usuários de exemplo,
  todos com a senha `erm@2026`: `marta@` (Administrador), `carlos@` (Financeiro), `ana@` e `rafael@`
  (Colaborador), em `@escritoriorural.com.br`.

### Acesso ao sistema

Login com e-mail e senha (RN01), sem cadastro aberto. A sessão é um JWT em cookie HttpOnly que vale 7 dias.

- O primeiro Administrador é criado com `npm run db:admin -- "Nome Completo" email@exemplo.com`. A senha provisória
  aparece só no terminal, uma única vez, e o sistema obriga a trocá-la no primeiro acesso.
- Pare o `npm run dev` antes de rodar os comandos `db:*` no banco local: o PGlite aceita um processo por vez.
- O `db:seed` apaga todos os usuários, inclusive os criados com `db:admin`; rode o `db:admin` de novo depois dele.
- Os demais usuários são criados pelo Administrador (`POST /usuarios`). A senha provisória volta só nessa resposta;
  se ela se perder ou o usuário esquecer a senha, `POST /usuarios/:id/senha` gera outra.
- Excluir um usuário corta o acesso na hora, e trocar a senha encerra as outras sessões dele.

Nos testes da API, `setup()` de `apps/api/src/testing.ts` abre um PGlite em memória já migrado e com os dados do
protótipo, com o relógio parado em 30/11/2026 e um "navegador" que guarda os cookies.

## Frontend e API simulada

As telas não chamam rotas direto: usam os hooks de `apps/web/src/api/hooks.ts`, que chamam a interface `Api`
(`api/client.ts`). Cada método vira uma rota da tabela `api/routes.ts`, o contrato da API da Etapa 2. O transporte
é escolhido em `api/index.ts`:

- `npm run dev:mock`: servidor em memória (`api/mock`) que implementa todas as rotas com as regras RN01 a RN08, os
  perfis de acesso e os mesmos status e mensagens de erro. Os dados (`@contabiltech/shared/seed`) voltam ao estado
  inicial ao recarregar; só a sessão fica no `localStorage`. "Hoje" é 30/11/2026, como no protótipo.
- `npm run dev` e produção: `fetch` em `/api` com cookie de sessão. O mock fica fora do build de produção.

Tipos de entrada e resposta ficam em `packages/shared/src/domain.ts`, as regras puras em `rules.ts` e a validação
(com as mensagens do protótipo) em `schemas.ts`, para a API reaproveitar.

### Exportação do relatório

- **PDF** (`/relatorios/mensal.pdf`): fechamento do mês com totais, categorias e consumo de mantimentos.
- **CSV** (`/relatorios/mensal.csv`): lançamentos do mês em ordem de data, para o Excel em português (BOM UTF-8, `;` e
  vírgula decimal). O valor é sempre positivo; a coluna Tipo diz se é entrada ou saída.

### Rotas

Todas sob `/api`; erros em `{ "error": { "code", "message" } }`. Detalhes de corpo e resposta em `apps/web/src/api/routes.ts`.

| Rota | Perfis |
| --- | --- |
| `POST /auth/login` · `POST /auth/logout` | público |
| `GET /sessao` · `PUT /auth/senha` · `GET /painel` | todos |
| `GET /lancamentos?tipo&mes&cat&q` · `GET /lancamentos/:id` · `POST /lancamentos` · `PUT /lancamentos/:id` | todos |
| `DELETE /lancamentos/:id` | Administrador, Financeiro |
| `GET /contas?situacao` · `POST /contas` · `PUT`/`DELETE /contas/:id` · `POST /contas/:id/pagamento` | Administrador, Financeiro |
| `GET /mantimentos` · `POST /mantimentos` · `PUT /mantimentos/:id` · `GET`/`POST /mantimentos/movimentacoes` | todos |
| `DELETE /mantimentos/:id` | Administrador, Financeiro |
| `GET /relatorios/mensal?mes` · `GET /relatorios/mensal.pdf?mes` · `GET /relatorios/mensal.csv?mes` | Administrador, Financeiro |
| `GET /categorias` · `GET /fornecedores` | todos |
| `POST`/`PUT`/`DELETE` em `/categorias` e `/fornecedores` | Administrador, Financeiro |
| `GET`/`POST`/`PUT`/`DELETE /usuarios` · `POST /usuarios/:id/senha` | Administrador |
