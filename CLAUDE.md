# ContabilTech

Monorepo (npm workspaces) com a mesma stack do projeto TCGato Gestor (`C:\Users\loryd\OneDrive\Documentos\tcgatogestor`):
- `apps/web`: frontend (SPA);
- `apps/api`: backend, API Hono sob `/api`, mesmo domínio do frontend;
- `packages/shared`: código compartilhado (`@contabiltech/shared`).

Os comandos rodam na raiz (ver README).

## Referências

- **Protótipo (referência de design):** "ERM Gestor" no Claude Design,
  https://claude.ai/design/p/6ec911e2-6508-4ada-b3bb-a7856a1bc7f8?file=ERM+Gestor.dc.html
  O relatório cita uma versão navegável como artifact: https://claude.ai/artifact/Wizj3yr7hqMJDPxVUrRbuE
  (leia com a ferramenta Artifact, `action: "read"`, nunca com WebFetch).
- **Relatório do projeto:** Google Doc `1YMSiDvZFBLUVreVw1igT1b0CaQElnYNhLnCRBOiOsFs`, uma aba. Capítulo N = Etapa N:
  1 protótipo e modelagem, 2 backend e 3 frontend (já escritos), 4 automação/testes/divulgação, 5 implantação e oficina.
  O Capítulo 1 traz o escopo do MVP, as regras de negócio RN01 a RN08 e a modelagem do banco, que guiam a implementação.
  Para sincronizar o relatório com o código, ela roda `/update-docs` (`.claude/skills/update-docs/SKILL.md`).
- **Comunidade atendida:** Escritório Rural de Maringá (ERM), escritório de contabilidade em Maringá/PR.
- **GitHub:** https://github.com/lorysantana/contabiltech (privado), configurado como `origin`.

## Regras de trabalho

1. Responda em português.
2. **Sem commits por conta própria.** Não rode `git commit` nem `git push` sem pedido explícito da usuária.
   Invocar `/mr` (`.claude/skills/mr/SKILL.md`) é esse pedido: cria a branch `<tipo>/<nome>`, divide em commits
   lógicos, faz push e abre o PR para a `main`. O merge é sempre dela.
3. Commits: Conventional Commits **sem escopo entre parênteses** (ex.: `feat: add ...`), uma frase em inglês,
   **sem** linha `Co-Authored-By`. Descrição de PR em português e **sem** rodapé "Generated with Claude Code".

## Stack

- **Web:** Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + React Router 7 + TanStack Query 5 + Storybook 10
  (testes de stories via Vitest + Playwright). Utilitário `cn` (clsx + tailwind-merge) em `src/lib/cn.ts`.
- **API:** Node 22 + Hono 4 + Drizzle ORM + Zod 4. Banco Neon (produção) ou PGlite
  (dev e testes). Erros sempre em `{ error: { code, message } }` (`src/http.ts`).
- Lint com oxlint na raiz.

### Autenticação (decidido com a usuária, 2026-12-01)

Segue o relatório (RN01): login com **e-mail e senha**, senha guardada com hash bcrypt e sessão com token JWT.
**Sem** login com Google, ao contrário do TCGato. Não há cadastro aberto: cada colaborador que precisar acessar ganha
um e-mail e uma senha criados por quem administra o sistema, com um dos perfis Administrador, Financeiro ou Colaborador.
Implementado na #6 (JWT HS256 em cookie HttpOnly de 7 dias; trocar a senha derruba as outras sessões): `apps/api/src/auth` (`sessao.ts`, `middleware.ts`, `senha.ts`, `admin.ts`) e `src/routes/auth.ts`.

Decidido em 2026-12-02: **sem serviço de e-mail**. Ao cadastrar um usuário (ou em "Gerar nova senha"), a API gera
uma senha provisória, a tela a mostra uma única vez ao administrador, que a repassa pessoalmente, e o usuário é
obrigado a trocá-la no primeiro acesso (`Sessao.trocarSenha`, `PUT /api/auth/senha`). O primeiro Administrador é
criado pelo script `db:admin`. Use `bcryptjs` (JS puro) e `hono/jwt`, para não quebrar o bundle da Vercel.

### Hospedagem (decidido em 2026-12-02)

Igual ao TCGato: Vercel (função em `gru1`) + Neon (`sa-east-1`), planos gratuitos. Variáveis: `DATABASE_URL`,
`JWT_SECRET` e `APP_URL`; o ambiente Development da Vercel nunca tem `DATABASE_URL`. Passo a passo no README (Implantação).
**Publicado em 2026-12-02** em https://contabiltech.vercel.app (projeto `tcgato/contabiltech` na Vercel). Cada merge na
`main` publica sozinho. O deploy não roda migrações: elas são aplicadas à mão, antes do merge.

Antes de dar uma tarefa como concluída, rode `typecheck`, `lint`, `test`, `build` e `test:stories`.

### Design system (Storybook)

- **Protótipo 1:1:** medidas, cores, sombras e fontes copiadas literalmente do protótipo, sem arredondar. Tokens em
  `apps/web/src/styles/tokens.css`; fontes (Barlow, Barlow Condensed, Material Symbols Outlined) e logos extraídos do
  bundle do artifact por `node scripts/extract-prototype-assets.mjs <bundle.html>` (gera `assets/` e `styles/fonts.css`).
- O protótipo não tem reset de `box-sizing`: elementos com largura/altura fixa e padding ou borda são content-box
  (sidebar 248 + 28 = 276 px, linhas `div` de tabela 56 + 1, inputs 42 + 2). Botões e selects são border-box.
  Use `box-content` ou some a borda à altura, como já feito nos componentes.
- Organização igual à do tcgato: `components/ui` (primitivos), `components/blocks` (blocos), stories agrupadas em
  `Fundamentos/`, `Primitivos/` e `Blocos/`; dados de exemplo das stories em `src/mocks/sample.ts`.

## Estado atual (2026-12-02)

- Web: todas as telas do protótipo montadas com os blocos do Storybook (login, painel, lançamentos, contas a pagar,
  mantimentos, relatórios e cadastros, com modais, toasts e perfis), sobre a API real (`npm run dev`) ou a simulada
  (`npm run dev:mock`). Fora do protótipo, no mesmo visual: "Trocar senha" (`/trocar-senha`) e, em Cadastros · Usuários,
  a janela da senha provisória (`app/dialogs/PasswordDialog.tsx`) e "Gerar nova senha" (#13).
  Estrutura: `src/app` (rotas, guards, moldura, modais em `app/dialogs`, toast/modal em `feedback.ts`),
  `src/screens` (uma tela por arquivo), `src/api` (contrato `routes.ts`, `client.ts`, `hooks.ts`, mock em `api/mock`).
  Filtros das telas ficam na URL (`?tipo=E&mes=2026-11`). Colunas das tabelas em `components/blocks/Columns.tsx`,
  compartilhadas com as stories.
- Contrato da API: `apps/web/src/api/routes.ts` (rotas, perfis e formatos) + `packages/shared` (tipos em `domain.ts`,
  regras em `rules.ts`, schemas Zod com as mensagens do protótipo em `schemas.ts`, dados do protótipo em
  `@contabiltech/shared/seed`). A API e o mock implementam as mesmas rotas: mudou uma regra, mude nos dois.
- API: `GET /api/health`, autenticação (#6), cadastros (#7: `src/routes/cadastros.ts` e `usuarios.ts`),
  lançamentos (#8), contas a pagar (#9), mantimentos (#10), painel e relatório mensal (#11) e exportação em PDF e CSV
  (#12, `src/relatorios`, com `pdf-lib` e Helvetica; o logo em vetor fica em `logo.ts`). Todas as rotas do contrato existem.
  Formatação de valores e datas usada pela tela e pelo PDF: `packages/shared/src/format.ts`. Conversão das linhas para a API, listagens com nomes e checagem de categoria
  e fornecedor ficam em `src/db/consultas.ts`. Toda rota nova usa `exigeSessao(deps)`, que também barra quem está com
  senha provisória (403 `trocar_senha`), e, conforme o perfil, `exigePerfil(podeFinanceiro)` ou `exigePerfil(podeAdministrar)`;
  o usuário fica em `c.var.usuario` e "hoje" vem de `hojeEmSaoPaulo(deps.now())`. Nos testes, `env.entrar(email)` faz o login.
  Erros de chave estrangeira e de valor repetido viram 409 com `erroEmUso`/`erroDuplicado` (`src/db/erros.ts`).
  A categoria `c10` (compras de mantimentos) não pode ser excluída nem mudar de tipo.
- Banco pronto (#5): schema em `apps/api/src/db/schema.ts` (nomes em português, ids
  com o prefixo do protótipo), migrações em `apps/api/drizzle` (a `0001` grava as categorias padrão), `db:seed` e
  helper de testes `setup()` em `src/testing.ts`. Os cálculos do caixa e do uso ficam em `packages/shared/src/rules.ts`.
  Transações: use `db.transaction` normalmente. No Neon, as consultas vão por HTTP e cada transação abre um WebSocket
  só para ela (`src/db/client.ts`); dentro dela, use sempre o `tx`.
- Em produção: banco do Neon com as tabelas e as categorias padrão, sem os dados de exemplo, e a conta de Administrador
  da Lory. Falta o saldo inicial do caixa e os usuários do ERM (#22).
- Trabalho planejado em issues no GitHub: milestone "Etapa 2: API (backend)" (#5 a #14, uma por módulo, label
  `backend`) e "Implantação em produção" (#15 a #22, adaptadas das #5 a #13 do TCGato). As labels
  `responsável: Lory` e `responsável: Claude` dizem quem faz. Ao terminar uma issue, marque o checklist dela.

## Ambiente

- Windows 11. O GitHub CLI fica em `C:\Program Files\GitHub CLI\gh.exe` (pode estar fora do PATH), logado como `lorysantana`.
- Python não está instalado; use Node para scripts auxiliares.
