---
name: mr
description: Fecha uma feature concluída. Cria uma branch, divide o trabalho em commits lógicos no padrão do projeto, faz push e abre um pull request para a main. A usuária revisa e faz o merge.
disable-model-invocation: true
argument-hint: "[nome-da-branch ou descrição opcional]"
---

# /mr: branch, commits lógicos e pull request

Invocar `/mr` é o pedido explícito da usuária para **commitar e dar push** do trabalho atual (regra 2 do CLAUDE.md).
A autorização vale só para esta execução e só para o fluxo abaixo. O merge na `main` é sempre feito por ela no GitHub.

Argumento opcional: `$ARGUMENTS` (nome da branch ou descrição da feature). Se vier vazio, deduza do que foi feito.

## Regras que nunca mudam

- **Nunca** commitar nem dar push direto na `main`. Também não fazer merge, rebase da `main` remota, `push --force`,
  `--no-verify` nem `git reset --hard`.
- Mensagem de commit: Conventional Commits **sem escopo entre parênteses**, uma frase em inglês, no imperativo,
  em minúsculas depois do tipo e sem ponto final. Ex.: `feat: add sales endpoints with validation`.
- **Sem** linha `Co-Authored-By` nem nenhuma outra linha de atribuição nos commits. A mensagem tem uma linha só.
- Tipos aceitos: `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `chore`, `build`, `ci`, `perf`.
- Não commitar segredos (`.env`, credenciais, `.claude/settings.local.json`). Se aparecerem nas mudanças, pare e avise.
- Responda em português.

## Passo a passo

### 1. Entender o estado

Rode em paralelo: `git status`, `git diff --stat`, `git diff --cached --stat`, `git branch --show-current`,
`git log --oneline -10` e `git log --oneline origin/main..HEAD`.

- Sem mudanças e sem commits à frente da `origin/main`: avise que não há nada para enviar e pare.
- Se já estiver numa branch de feature (não `main`), continue nela. Não crie outra.
- Se houver commits locais na `main` que não estão na `origin/main`, eles também entram na branch nova
  (a branch nasce do `HEAD`). Depois do push, mostre à usuária o comando para alinhar a `main` local
  (`git branch -f main origin/main`) e **não rode sem ela pedir**.

### 2. Verificar antes de commitar

Rode as checagens que o CLAUDE.md do projeto exige (`npm run typecheck`, `npm run lint`, `npm test`,
`npm run build` e `npm run test:stories`). Se alguma falhar, **pare**: mostre a saída e não commite.
Não corrija nada por conta própria dentro do `/mr`.

### 3. Criar a branch

Formato: `<tipo>/<nome-logico>` em kebab-case, curto, em inglês. O tipo é o da mudança principal:
`feat/backend-api`, `fix/money-input-cursor`, `refactor/ledger-totals`, `docs/setup-guide`.
Se `$ARGUMENTS` trouxer um nome, use-o (normalizando para esse formato).

`git switch -c <branch>`. As mudanças não commitadas vão junto.

### 4. Planejar os commits

Leia o diff completo (`git diff`, arquivos novos com `git status --porcelain` e Read) e agrupe em commits lógicos:

- Cada commit é uma unidade coerente que faz sentido sozinha: por camada ou por funcionalidade
  (ex.: contrato/tipos, depois a implementação, depois as telas que usam, depois os testes e por fim a documentação).
- Prefira a ordem de dependência: o que é usado vem antes do que usa, para que cada commit compile.
- Mudança pequena e coesa = **um** commit só. Não fragmente à toa.
- Se um mesmo arquivo tiver partes de commits diferentes e a separação não for simples, mantenha o arquivo
  inteiro no commit mais adequado (não há `git add -p` interativo aqui).

Mostre o plano (branch e lista `mensagem → arquivos`) na resposta e siga em frente; não espere aprovação.

### 5. Commitar

Para cada commit: `git add <arquivos explícitos>` (nunca `git add -A` ou `.` sem conferir) e
`git commit -m "<tipo>: <frase>"`. No fim, `git status` precisa estar limpo, a não ser por arquivos que
foram deixados de fora de propósito (diga quais e por quê).

### 6. Push

`git push -u origin <branch>`.

### 7. Abrir o pull request

Procure o GitHub CLI: `gh` no PATH ou `"C:\Program Files\GitHub CLI\gh.exe"`.

- **Se existir:** `gh pr create --base main --head <branch> --title "<título>" --body "<corpo>"`.
  - Título: no mesmo padrão dos commits, resumindo a feature inteira.
  - Corpo em português: um parágrafo curto do que a feature faz, a lista de commits e as checagens rodadas
    com o resultado. **Sem** rodapé de atribuição (nada de "Generated with Claude Code").
- **Se não existir:** não instale nada. Monte o link a partir de `git remote get-url origin`
  (`https://github.com/<dono>/<repo>/compare/main...<branch>?expand=1`) e entregue o título e o corpo prontos para colar.

### 8. Relatório final

Em poucas linhas: branch, commits criados (hash curto + mensagem), resultado das checagens e o link do PR.
Lembre que o merge é com ela. Não volte para a `main` nem apague a branch.
