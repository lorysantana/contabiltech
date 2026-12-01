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
  1 protótipo e modelagem (já escrito), 2 backend, 3 frontend, 4 automação/testes/divulgação, 5 implantação e oficina.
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
Ainda não implementado (Etapa 2).

Antes de dar uma tarefa como concluída, rode `typecheck`, `lint`, `test`, `build` e `test:stories`.

## Estado atual (2026-12-01)

Só o esqueleto do projeto: a API tem apenas `GET /api/health`, o schema do banco está vazio e o web mostra uma página
provisória. Nenhuma tela do protótipo foi implementada.

## Ambiente

- Windows 11. O GitHub CLI fica em `C:\Program Files\GitHub CLI\gh.exe` (pode estar fora do PATH), logado como `lorysantana`.
- Python não está instalado; use Node para scripts auxiliares.
