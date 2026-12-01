// Resumo legível do JSON de `read_doc` (Google Docs), para calcular índices sem ler o JSON à mão.
// Uso: node .claude/skills/update-docs/outline.cjs <arquivo-do-read_doc> [--from N] [--styles]
//   --from N    mostra só os elementos que terminam depois do índice N
//   --styles    mostra também o estilo de parágrafo e os trechos de texto (negrito etc.)
const fs = require('fs');

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
  console.error('uso: node outline.cjs <arquivo-do-read_doc> [--from N] [--styles]');
  process.exit(1);
}
const from = args.includes('--from') ? Number(args[args.indexOf('--from') + 1]) : 0;
const styles = args.includes('--styles');

const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const doc = raw.content ?? raw;
const tab = doc.tabs?.[0]?.documentTab ?? doc;
console.log(`revisionId ${doc.revisionId}`);
console.log(`abas ${doc.tabs ? doc.tabs.map((t) => t.tabProperties.tabId).join(', ') : '(sem abas)'}`);

const text = (p) => p.elements.map((x) => (x.textRun ? x.textRun.content : '[objeto]')).join('');
let tables = 0;
for (const e of tab.body.content) {
  if (e.endIndex < from) continue;
  if (e.paragraph) {
    const p = e.paragraph;
    const s = p.paragraphStyle;
    const flags = [
      s.namedStyleType,
      p.bullet ? `lista(${p.bullet.listId})` : '',
      s.pageBreakBefore ? 'quebra-de-página' : '',
    ].filter(Boolean).join(' ');
    console.log(`${e.startIndex}-${e.endIndex} ${flags} ${JSON.stringify(text(p).slice(0, 80))}`);
    if (styles) {
      console.log(`   alinhamento=${s.alignment ?? '-'}`);
      for (const x of p.elements) {
        if (!x.textRun) continue;
        const ts = x.textRun.textStyle;
        const marks = Object.keys(ts).filter((k) => ts[k] === true).join(',');
        console.log(`   ${x.startIndex}-${x.endIndex} ${marks || 'normal'} ${JSON.stringify(x.textRun.content.slice(0, 40))}`);
      }
    }
  } else if (e.table) {
    tables += 1;
    console.log(`${e.startIndex}-${e.endIndex} TABELA #${tables} ${e.table.rows}x${e.table.columns}`);
  }
}
const last = tab.body.content.at(-1);
console.log(`fim do corpo: ${last.endIndex} (para acrescentar no fim, insira em ${last.endIndex - 1})`);
