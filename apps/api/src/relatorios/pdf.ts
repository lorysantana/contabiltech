import { brl, dateBR, mesLabel, signedBrl, type RelatorioMensal, type TotalCategoria } from '@contabiltech/shared';
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib';
import { LOGO, LOGO_LARGURA } from './logo.ts';

/*
 * Fechamento do mês em PDF (A4), com as cores e os blocos da tela de Relatórios. Usa a Helvetica, que
 * todo leitor de PDF já tem: embutir a Barlow pesaria na função e no arquivo.
 */

const LARGURA = 595.28;
const ALTURA = 841.89;
const MARGEM = 40;
const UTIL = LARGURA - 2 * MARGEM;
/** Abaixo disso fica o rodapé. */
const FIM = 60;

const cor = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return rgb((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
// Cores de `apps/web/src/styles/tokens.css`.
const ESCURO = cor('#1e262f');
const TEXTO_ESCURO = cor('#c9d2dc');
const BRANCO = cor('#ffffff');
const INK = cor('#1c232b');
const MUTED = cor('#5a6571');
const BORDA = cor('#dce1e7');
const LINHA = cor('#eef1f4');
const TRILHO = cor('#edf0f3');
const OK = cor('#1e6b45');
const BAD = cor('#a8322a');
const BARRA_SAIDA = cor('#454e59');
const BARRA_ENTRADA = cor('#0476d9');

type Cor = typeof INK;
interface Estilo {
  fonte: PDFFont;
  tam: number;
  cor?: Cor;
}

/** Deixa só o que a fonte consegue escrever: emojis e outros alfabetos viram "?", quebras de linha viram espaço. */
function escrevivel(fonte: PDFFont, s: string) {
  const suportados = new Set(fonte.getCharacterSet());
  return [...s.normalize('NFC').replaceAll('−', '–').replace(/\s+/g, ' ')].map((ch) => (suportados.has(ch.codePointAt(0) ?? 0) ? ch : '?')).join('');
}

/** Corta com reticências o que passar da largura. */
function caber(s: string, { fonte, tam }: Estilo, largura: number) {
  if (fonte.widthOfTextAtSize(s, tam) <= largura) return s;
  let corte = s;
  while (corte && fonte.widthOfTextAtSize(`${corte}…`, tam) > largura) corte = corte.slice(0, -1);
  return `${corte.trimEnd()}…`;
}

export async function relatorioPdf(r: RelatorioMensal, hoje: string, agora: Date): Promise<Uint8Array<ArrayBuffer>> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Relatório mensal · ${mesLabel(r.mes)}`);
  doc.setAuthor('Escritório Rural de Maringá');
  doc.setLanguage('pt-BR');
  doc.setCreationDate(agora);
  doc.setModificationDate(agora);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const negrito = await doc.embedFont(StandardFonts.HelveticaBold);

  let pagina: PDFPage = doc.addPage([LARGURA, ALTURA]);
  /** Topo do próximo bloco (no PDF, o y cresce para cima). */
  let y = ALTURA;

  /** Escreve uma linha; com `direita`, `x` é a borda direita do texto. Devolve a largura escrita. */
  function escrever(s: string, x: number, base: number, e: Estilo, opts: { largura?: number; direita?: boolean } = {}) {
    const limpo = escrevivel(e.fonte, s);
    const final = opts.largura === undefined ? limpo : caber(limpo, e, opts.largura);
    const w = e.fonte.widthOfTextAtSize(final, e.tam);
    pagina.drawText(final, { x: opts.direita ? x - w : x, y: base, font: e.fonte, size: e.tam, color: e.cor ?? INK });
    return w;
  }

  /** Garante espaço para o próximo bloco, abrindo outra página se preciso. */
  function reservar(altura: number) {
    if (y - altura >= FIM) return;
    pagina = doc.addPage([LARGURA, ALTURA]);
    y = ALTURA - MARGEM;
  }

  function cabecalho() {
    const altura = 112;
    pagina.drawRectangle({ x: 0, y: ALTURA - altura, width: LARGURA, height: altura, color: ESCURO });
    const scale = 190 / LOGO_LARGURA;
    for (const [c, caminho] of LOGO) pagina.drawSvgPath(caminho, { x: MARGEM, y: ALTURA - 23, scale, color: cor(c) });
    const direita = LARGURA - MARGEM;
    escrever('RELATÓRIO MENSAL', direita, ALTURA - 50, { fonte: negrito, tam: 9, cor: TEXTO_ESCURO }, { direita: true });
    escrever(mesLabel(r.mes), direita, ALTURA - 74, { fonte: negrito, tam: 20, cor: BRANCO }, { direita: true });
    y = ALTURA - altura - 24;
  }

  function totais() {
    const resultado = r.entradas - r.saidas;
    const lancamentos = (n: number) => `${n} ${n === 1 ? 'lançamento' : 'lançamentos'}`;
    const cartoes: { rotulo: string; valor: string; pe: string; cor?: Cor; escuro?: boolean }[] = [
      { rotulo: 'Entradas', valor: brl(r.entradas), pe: lancamentos(r.nEntradas), cor: OK },
      { rotulo: 'Saídas', valor: brl(r.saidas), pe: lancamentos(r.nSaidas) },
      { rotulo: 'Resultado', valor: signedBrl(resultado), pe: 'Entradas menos saídas', cor: resultado >= 0 ? OK : BAD },
      { rotulo: 'Saldo ao fim do período', valor: brl(r.saldoFinal), pe: 'Caixa interno', escuro: true },
    ];
    const vao = 10;
    const w = (UTIL - 3 * vao) / 4;
    const h = 72;
    cartoes.forEach((c, i) => {
      const x = MARGEM + i * (w + vao);
      pagina.drawRectangle({ x, y: y - h, width: w, height: h, color: c.escuro ? ESCURO : BRANCO, borderColor: c.escuro ? ESCURO : BORDA, borderWidth: 1 });
      const suave = c.escuro ? TEXTO_ESCURO : MUTED;
      const largura = w - 20;
      escrever(c.rotulo, x + 10, y - 19, { fonte: negrito, tam: 8, cor: suave }, { largura });
      // Valores muito altos diminuem a letra em vez de serem cortados.
      const tam = Math.min(14, (14 * largura) / negrito.widthOfTextAtSize(escrevivel(negrito, c.valor), 14));
      escrever(c.valor, x + 10, y - 40, { fonte: negrito, tam, cor: c.escuro ? BRANCO : c.cor });
      escrever(c.pe, x + 10, y - 58, { fonte: normal, tam: 8, cor: suave }, { largura });
    });
    y -= h + 26;
  }

  /** Título da seção, que nunca fica sozinho no pé da página. */
  function titulo(s: string, alturaDaPrimeiraLinha: number) {
    reservar(24 + alturaDaPrimeiraLinha);
    escrever(s, MARGEM, y - 12, { fonte: negrito, tam: 13 });
    pagina.drawLine({ start: { x: MARGEM, y: y - 20 }, end: { x: LARGURA - MARGEM, y: y - 20 }, color: BORDA, thickness: 1 });
    y -= 24;
  }

  function vazio(s: string) {
    escrever(s, MARGEM, y - 15, { fonte: normal, tam: 10, cor: MUTED });
    y -= 22;
  }

  /** Total, fatia e barra proporcional à maior categoria, como na tela. */
  function porCategoria(nome: string, itens: TotalCategoria[], barra: Cor, semItens: string) {
    const h = 29;
    titulo(nome, h);
    if (!itens.length) vazio(semItens);
    const total = itens.reduce((s, c) => s + c.valor, 0) || 1;
    const maior = Math.max(1, ...itens.map((c) => c.valor));
    for (const c of itens) {
      reservar(h);
      const direita = LARGURA - MARGEM;
      escrever(`${Math.round((c.valor / total) * 100)}%`, direita, y - 14, { fonte: normal, tam: 10, cor: MUTED }, { direita: true });
      const w = escrever(brl(c.valor), direita - 36, y - 14, { fonte: negrito, tam: 10 }, { direita: true });
      escrever(c.nome, MARGEM, y - 14, { fonte: normal, tam: 10 }, { largura: UTIL - 36 - w - 16 });
      pagina.drawRectangle({ x: MARGEM, y: y - 24, width: UTIL, height: 5, color: TRILHO });
      pagina.drawRectangle({ x: MARGEM, y: y - 24, width: UTIL * Math.max(0.02, c.valor / maior), height: 5, color: barra });
      y -= h;
    }
    y -= 18;
  }

  function consumo() {
    const h = 22;
    titulo('Consumo de mantimentos', h);
    if (!r.consumo.length) vazio('Nenhum consumo registrado no período.');
    for (const c of r.consumo) {
      reservar(h);
      const w = escrever(`${c.qtd} ${c.un}`.trim(), LARGURA - MARGEM, y - 15, { fonte: negrito, tam: 10 }, { direita: true, largura: UTIL / 2 });
      escrever(c.nome ?? 'Item removido', MARGEM, y - 15, { fonte: normal, tam: 10 }, { largura: UTIL - w - 16 });
      pagina.drawLine({ start: { x: MARGEM, y: y - h }, end: { x: LARGURA - MARGEM, y: y - h }, color: LINHA, thickness: 1 });
      y -= h;
    }
  }

  cabecalho();
  totais();
  porCategoria('Saídas por categoria', r.saidasPorCategoria, BARRA_SAIDA, 'Nenhuma saída no período.');
  porCategoria('Entradas por categoria', r.entradasPorCategoria, BARRA_ENTRADA, 'Nenhuma entrada no período.');
  consumo();

  const paginas = doc.getPages();
  paginas.forEach((p, i) => {
    pagina = p;
    const e = { fonte: normal, tam: 8, cor: MUTED };
    escrever(`Escritório Rural de Maringá · Gerado em ${dateBR(hoje)}`, MARGEM, 30, e);
    escrever(`Página ${i + 1} de ${paginas.length}`, LARGURA - MARGEM, 30, e, { direita: true });
  });
  return new Uint8Array(await doc.save());
}
