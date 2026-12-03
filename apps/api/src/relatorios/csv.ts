import { dateBR, type LancamentoView } from '@contabiltech/shared';

const COLUNAS = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Fornecedor', 'Forma de pagamento', 'Valor', 'Observação'];

/**
 * Texto digitado pelo usuário: aspas quando preciso e um apóstrofo na frente do que o Excel leria como
 * fórmula ("=…", "+…", "-…", "@…").
 */
function texto(s: string) {
  const seguro = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[;"\r\n]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

/** 125000 → "1250,00": sem separador de milhar, para o Excel em português ler como número. */
const valor = (centavos: number) => (centavos / 100).toFixed(2).replace('.', ',');

/** Lançamentos em CSV que o Excel em português abre direto: BOM UTF-8, `;` entre colunas e CRLF. */
export function lancamentosCsv(ls: readonly LancamentoView[]) {
  const linhas = ls.map((l) =>
    [dateBR(l.data), l.tipo === 'E' ? 'Entrada' : 'Saída', texto(l.desc), texto(l.catNome), texto(l.fornNome), texto(l.forma), valor(l.valor), texto(l.obs)].join(';'),
  );
  return `\uFEFF${[COLUNAS.join(';'), ...linhas].join('\r\n')}\r\n`;
}
