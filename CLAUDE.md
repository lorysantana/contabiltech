# ContabilTech

Monorepo (npm workspaces) com a mesma stack do projeto TCGato Gestor (`C:\Users\loryd\OneDrive\Documentos\tcgatogestor`):
- `apps/web`: frontend (SPA);
- `apps/api`: backend, API Hono sob `/api`, mesmo domínio do frontend;
- `packages/shared`: código compartilhado (`@contabiltech/shared`).

Os comandos rodam na raiz (ver README).

## Referências

- **Protótipo (referência de design):** "ERM Gestor" no Claude Design,
  https://claude.ai/design/p/6ec911e2-6508-4ada-b3bb-a7856a1bc7f8?file=ERM+Gestor.dc.html
  Ainda não há um artifact ou export dele para leitura.
- **Relatório do projeto:** ainda não definido. Na primeira vez que ela rodar `/update-docs`
  (`.claude/skills/update-docs/SKILL.md`), pergunte o link do Google Doc e registre o ID aqui.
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
- **API:** Node 22 + Hono 4 + Drizzle ORM + Zod 4 (+ Arctic, para o login com Google). Banco Neon (produção) ou PGlite
  (dev e testes). Erros sempre em `{ error: { code, message } }` (`src/http.ts`).
- Lint com oxlint na raiz.

Antes de dar uma tarefa como concluída, rode `typecheck`, `lint`, `test`, `build` e `test:stories`.

## Estado atual (2026-12-01)

Só o esqueleto do projeto: a API tem apenas `GET /api/health`, o schema do banco está vazio e o web mostra uma página
provisória. Nenhuma tela do protótipo foi implementada.

## Ambiente

- Windows 11. O GitHub CLI fica em `C:\Program Files\GitHub CLI\gh.exe` (pode estar fora do PATH), logado como `lorysantana`.
- Python não está instalado; use Node para scripts auxiliares.
