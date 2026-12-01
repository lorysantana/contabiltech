---
name: update-docs
description: Sincroniza o relatório do projeto de extensão (Google Doc) com o que já foi feito no código. Lê o repositório e o documento, encontra o que falta ou mudou e atualiza o documento inteiro de forma coerente. Se não houver nada a atualizar, só informa.
disable-model-invocation: true
argument-hint: "[foco opcional, ex.: capítulo 4]"
---

# /update-docs: relatório em dia com o código

Invocar `/update-docs` é o pedido da usuária para **editar o relatório** diretamente, sem pedir confirmação antes.
O histórico de versões do Google Docs guarda o estado anterior.

- **Documento:** Google Doc `1YMSiDvZFBLUVreVw1igT1b0CaQElnYNhLnCRBOiOsFs`
  ("ContabilTech – Relatório do projeto por etapas"), uma aba só (`t.0`).
- **Argumento opcional:** `$ARGUMENTS`. Se vier, priorize esse trecho, mas mantenha o documento inteiro coerente.
- Responda em português.

## Regras que nunca mudam

1. **Não invente.** Todo fato no documento precisa vir do repositório (código, git, README, CLAUDE.md) ou de algo
   que a usuária disse. Fatos que o código não mostra (horas trabalhadas, datas de reunião, feedback dos gestores,
   número de pessoas treinadas, depoimentos) **só entram se ela informar**. Se faltarem, pergunte em vez de preencher.
2. **Nada a atualizar = nada a editar.** Se o documento já reflete o projeto, diga isso e liste o que conferiu.
   Não reescreva texto só para "melhorar".
3. **Mude só o necessário.** Atualize os trechos desatualizados e preencha o que falta. Não reescreva parágrafos
   que continuam corretos, não mexa na formatação do que já existe e nunca apague e recrie um capítulo inteiro
   para mudar uma parte.
4. **Coerência no documento todo.** Depois de qualquer mudança, procure referências cruzadas que ficaram erradas:
   números de etapa e capítulo, "Etapa ainda não iniciada" em etapas feitas, próximos passos que já aconteceram,
   limitações que deixaram de existir, a linha "Etapas documentadas" do cabeçalho.
   Ajuste o texto antigo **só** onde ele ficou falso. Texto que conta o que se pensava na época continua válido.
5. **Linguagem enxuta, igual à do documento.** Frases curtas e diretas, em português do Brasil e na terceira pessoa.
   Nada de travessão (—), emoji, adjetivos vazios ("robusto", "significativo") nem metáforas.
   Números exatos em vez de "vários". Termos técnicos com uma explicação curta na primeira vez, pois a banca não é só de TI.
   Não cite caminhos de arquivo nem comandos, a não ser que já apareçam no capítulo.

## Mapa do documento

Os capítulos seguem as etapas: **Capítulo N = Etapa N**. Antes do Capítulo 1 há um cabeçalho (projeto, curso,
integrante, orientadora, comunidade atendida) com a linha **Etapas documentadas**, que resume o que já foi concluído.

| Capítulo | Etapa | Horas | Fonte de verdade no repositório |
| --- | --- | --- | --- |
| 1. Prototipação, modelagem e alinhamento | 1 | 20 | Escrito pela usuária (escopo do MVP, regras de negócio RN01 a RN08, modelagem, protótipo, validação). Só muda se ela pedir; aqui, só referências cruzadas (limitações e próximos passos). |
| 2. Desenvolvimento de API (backend) | 2 | 30 | `apps/api`, `packages/shared`, README, migrações em `apps/api/drizzle` |
| 3. Desenvolvimento de interface (frontend) | 3 | 25 | `apps/web`, Storybook, README, CLAUDE.md |
| 4. Automação, testes e divulgação interna | 4 | 10 | Testes (`*.test.ts`, stories) e CI em `.github/workflows`. O comunicado interno vem da usuária. |
| 5. Implantação, observação presencial e oficina de capacitação | 5 | 15 | Só da usuária (implantação no escritório, observação, oficina, feedback). |

A comunidade atendida é o Escritório Rural de Maringá (ERM). O feedback do escritório só entra se ela informar.

### Formato de um capítulo

Copie o formato do Capítulo 1, o único preenchido até agora:

- Título `HEADING_1` "Capítulo N. Título", sem quebra de página antes.
- Primeiro parágrafo: **Carga horária prevista:** em negrito e "X horas." normal. Em etapa não iniciada, a mesma linha
  continua com a descrição curta da etapa. Ao preencher, a linha fica só com a carga horária.
- Seções `HEADING_2` (subseções `HEADING_3`). Comece por **Resumo** e termine em **Próximos passos**. As do meio dependem
  da etapa. Ex.: no backend, Tecnologias escolhidas, Modelo de dados, Rotas, Autenticação e sessão, Testes, Nuvem e custos.
- Corpo em `NORMAL_TEXT` justificado. Listas com `BULLET_DISC_CIRCLE_SQUARE`. Quando o item tem rótulo,
  o rótulo vai em negrito com os dois-pontos ("**Vite:** servidor de…").
- Sem números digitados na frente de seções ou itens de lista.
- Tabelas só se o capítulo pedir uma comparação (ex.: requisito × como foi atendido). Copie o estilo das tabelas
  do Capítulo 1 (quadro de módulos): colunas de largura fixa, padding de 4,5 pt e a primeira linha como cabeçalho.

## Passo a passo

### 1. Carregar as ferramentas

Carregue a skill `anthropic-skills:google-workspace` e leia `references/docs.md` dela antes da primeira edição.
Carregue com ToolSearch: `mcp__claude_ai_Google_Drive__read_file_content`, `mcp__claude_ai_Google_Docs__read_doc`
e `mcp__claude_ai_Google_Docs__update_doc`. Sem os conectores do Google, pare e peça para ela ativá-los.

Não há Python nesta máquina. Os scripts `.py` da skill do Google não rodam aqui: use Node (`.cjs`, porque o
`package.json` da raiz tem `"type": "module"`).

### 2. Levantar o que foi feito no código

Rode em paralelo e leia:

- `git log --reverse --format='%ad %s' --date=short` e `git status --short` (o que está pronto só localmente
  ainda não está na `main`; cite como feito só se ela confirmar).
- `CLAUDE.md` (seção "Estado atual" e pendências) e `README.md`.
- O que for preciso para confirmar detalhes: `apps/api/src/db/schema.ts`, rotas em `apps/api/src/routes`,
  quantidade de testes (`*.test.ts`) e de stories (`*.stories.tsx`), `vercel.json`, `package.json`.

Monte uma lista curta de **fatos verificados**, com a fonte de cada um. Só esses fatos podem entrar no documento.

### 3. Ler o documento

1. `read_file_content` com `includeComments: true`: o texto em Markdown, para entender o conteúdo.
2. Compare capítulo por capítulo com os fatos. Classifique cada diferença como **falta** (etapa feita e capítulo vazio),
   **mudou** (o texto contradiz o código atual) ou **referência cruzada** (número de etapa, cabeçalho, próximos passos).
3. Se não houver diferença, vá para o passo 7 e informe que está tudo em dia.
4. Se faltar um fato que só a usuária sabe, pergunte antes de editar e espere a resposta.
   Pode editar antes o que não depende disso.

### 4. Escrever o texto

Escreva os trechos novos seguindo as regras 3 e 5 e o formato acima. Antes de aplicar, releia e confira:
cada número e nome bate com um fato verificado, nenhuma seção se repete e nada contradiz outro capítulo.

### 5. Aplicar no documento

1. `read_doc` (o resultado costuma ir para um arquivo). Resuma com
   `node .claude/skills/update-docs/outline.cjs <arquivo> [--from N] [--styles]` para ter os índices, os estilos e o `revisionId`.
2. Monte as requisições num script Node no scratchpad (nunca calcule índices de cabeça) e grave o JSON do `update_doc`.
   Padrões que funcionaram:
   - **Substituir trecho exato:** `replaceAllText` com `matchCase: true` e texto longo o bastante para ser único.
     Confira `occurrencesChanged: 1`. Não precisa de `revisionId`.
   - **Preencher um capítulo:** apague a descrição da linha de carga horária (deixando o "\n") e insira, logo depois de
     "X horas.", o texto começando com "\n", com um parágrafo por linha. Depois, no mesmo lote: limpar negrito/itálico
     em todo o trecho novo, aplicar `HEADING_2`/`HEADING_3`, `alignment: JUSTIFIED`, `createParagraphBullets` por grupo
     de itens seguidos e por fim o negrito dos rótulos.
   - **Inserir seção no meio:** insira "Título\nParágrafo\n" no início do parágrafo seguinte e depois ponha o
     parágrafo em `NORMAL_TEXT` (os dois herdam o estilo do parágrafo onde entraram).
   - **Mover um capítulo:** insira a cópia no destino, corrija os estilos e apague o original no fim do lote.
   - Ordene do maior índice para o menor. O estilo de cada trecho inserido vai logo depois da inserção dele.
3. Envie em um `update_doc` por etapa lógica, com `writeControl.requiredRevisionId` da última leitura
   (exceto lotes só de `replaceAllText`). Se der conflito de revisão, leia de novo e refaça. Nunca tire a proteção.

### 6. Conferir

Leia de novo com `read_doc` e rode o `outline.cjs`: estilos dos títulos, listas, negritos, alinhamento, quebras de
página e o capítulo seguinte intacto. Releia o texto com `read_file_content` procurando referências cruzadas
que ainda estejam erradas (ex.: buscar "Etapa " e "não iniciada").

### 7. Relatório final

Em poucas linhas, com o link `https://docs.google.com/document/d/1YMSiDvZFBLUVreVw1igT1b0CaQElnYNhLnCRBOiOsFs/edit`
(o link não muda):

- o que foi preenchido ou alterado, por capítulo;
- referências cruzadas corrigidas;
- o que ficou de fora por falta de informação e a pergunta para ela;
- ou, se nada mudou: "O relatório já está em dia com o projeto", com a lista do que foi conferido.
