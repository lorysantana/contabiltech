# ContabilTech

Monorepo (npm workspaces) com frontend e backend no mesmo domínio:

- `apps/web`: SPA em Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + React Router 7 + TanStack Query 5, com Storybook 10;
- `apps/api`: API Hono 4 sob `/api`, Drizzle ORM + Zod 4, banco Neon (produção) ou PGlite (dev e testes, sem instalar nada);
- `packages/shared`: código compartilhado entre web e API.

Para rodar no computador, veja [Primeiros passos](#primeiros-passos). Para publicar, veja [Implantação](#implantação-gratuita).

## Requisitos

Node 22.12 ou mais novo.

## Primeiros passos

```
npm install
npm run db:seed
npm run dev
```

Abra http://localhost:5173 e entre com `marta@escritoriorural.com.br` / `erm@2026`. Não é preciso instalar banco nem criar
`.env`: sem configuração, a API usa um Postgres local (PGlite) gravado em `apps/api/.data`.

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
| `npm run env:pull` | Baixa as variáveis de Development da Vercel para `apps/api/.env` (exige `vercel login` e `vercel link`) |
| `npm run vercel-build` | Gera `.vercel/output` (site + função da API empacotada com esbuild) |

## Configuração

No dev, tudo tem valor padrão. Para mudar algo, copie `apps/api/.env.example` para `apps/api/.env` (nunca vai para o git).

| Variável | Para que serve | Dev (padrão) | Produção |
| --- | --- | --- | --- |
| `DATABASE_URL` | Banco: `pglite://<pasta>` ou a URL do Neon | `pglite://.data/dev` | obrigatória, do Neon |
| `JWT_SECRET` | Assina o token de sessão (32 caracteres ou mais) | valor fixo, público no código | obrigatória, própria |
| `APP_URL` | Endereço do app: origem aceita nas gravações e cookie `Secure` com https | `http://localhost:5173` | obrigatória, `https://<domínio>` |
| `PORT` | Porta da API local | `3000` | não usa |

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
- Os demais usuários são criados pelo Administrador em Cadastros · Usuários. A senha provisória aparece uma única vez,
  para ser entregue pessoalmente. Se ela se perder ou o usuário esquecer a senha, o botão "Gerar nova senha" cria outra.
- Excluir um usuário corta o acesso na hora, e trocar a senha encerra as outras sessões dele.

Nos testes da API, `setup()` de `apps/api/src/testing.ts` abre um PGlite em memória já migrado e com os dados do
protótipo, com o relógio parado em 30/11/2026 e um "navegador" que guarda os cookies.

## Frontend e API simulada

As telas não chamam rotas direto: usam os hooks de `apps/web/src/api/hooks.ts`, que chamam a interface `Api`
(`api/client.ts`). Cada método vira uma rota da tabela `api/routes.ts`, o contrato que a API e o mock implementam. O transporte
é escolhido em `api/index.ts`:

- `npm run dev:mock`: servidor em memória (`api/mock`) que implementa todas as rotas com as regras RN01 a RN08, os
  perfis de acesso e os mesmos status e mensagens de erro. Os dados (`@contabiltech/shared/seed`) voltam ao estado
  inicial ao recarregar; só a sessão fica no `localStorage`. "Hoje" é 30/11/2026, como no protótipo.
- `npm run dev` e produção: `fetch` em `/api` com cookie de sessão. O mock fica fora do build de produção.

Tipos de entrada e resposta ficam em `packages/shared/src/domain.ts`, as regras puras em `rules.ts` e a validação
(com as mensagens do protótipo) em `schemas.ts`; a tela, o mock e a API usam os mesmos.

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

## Implantação (gratuita)

Em produção desde 02/12/2026: **https://contabiltech.vercel.app**. Site e API na Vercel (função em São Paulo, `gru1`) e banco
no Neon (São Paulo, `sa-east-1`). Passo a passo na ordem em que funcionou (issues #16 a #20):

> Segredos (URL do banco, `JWT_SECRET`, senhas) vão direto para o painel da Vercel ou ficam no seu terminal. Nunca no
> repositório, em issues ou em conversas.

1. **Vercel** (plano Hobby): importe o repositório com Framework Preset "Other" e a raiz como diretório (o `vercel.json` já
   define instalação e build). Não crie `NODE_ENV`: a função já roda como produção. Anote o domínio. A API dá erro até o
   passo 6, por falta das variáveis.
2. **Neon**: crie o projeto em AWS São Paulo (`sa-east-1`) e copie a connection string (`postgresql://...`).
3. **Variáveis na Vercel** (Settings → Environment Variables), sem marcar Preview:
   - Production: `DATABASE_URL` (Neon), `JWT_SECRET` e `APP_URL` (`https://<domínio>`, sem barra no fim);
   - Development: outro `JWT_SECRET` e `APP_URL=http://localhost:5173`. **Sem** `DATABASE_URL`, para o dev nunca gravar no
     banco de produção.

   Para gerar cada `JWT_SECRET` e copiar sem mostrar na tela, no PowerShell:
   `node -e "process.stdout.write(require('crypto').randomBytes(48).toString('base64url'))" | Set-Clipboard`.
4. **Computador:** `npx vercel@latest login`, `npx vercel@latest link --yes --project contabiltech` e `npm run env:pull`. O `link` acrescenta `.env*` ao
   `.gitignore`, o que esconderia o `.env.example`: desfaça essa linha.
5. **Banco de produção:** pare o `npm run dev` (ele passaria a usar o banco real), acrescente a `DATABASE_URL` do Neon ao `apps/api/.env`, rode `npm run db:migrate` e
   `npm run db:admin -- "Nome Completo" email@exemplo.com`, e anote a senha provisória. A saída do `db:admin` precisa dizer "banco do Neon". Depois, **apague a linha da
   `DATABASE_URL` à mão**: o `env:pull` não a remove, porque a CLI da Vercel mantém as variáveis que só existem no arquivo local.
6. **Publicar:** Deployments → Redeploy, para a função ler as variáveis. Depois, cada merge na `main` publica sozinho. Para
   conferir: `/api/sessao` responde 401 sem login, e o cabeçalho `x-vercel-id` começa com `gru1::gru1`.

Quando uma mudança trouxer migração nova, repita o passo 5 (só o `db:migrate`) antes do merge: o deploy não migra o banco.

**Se a API der erro 500:** `npx vercel@latest logs -e production --since 15m` mostra a mensagem. O build já falha se o pacote
da função importar algum pacote que não vai junto (a função roda sem `node_modules`).
