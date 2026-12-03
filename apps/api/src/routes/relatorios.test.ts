import { readFileSync } from 'node:fs';
import type { Painel, RelatorioMensal } from '@contabiltech/shared';
import { SALDO_INICIAL, seed } from '@contabiltech/shared/seed';
import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, test } from 'vitest';
import { LOGO } from '../relatorios/logo.ts';
import { relatorioPdf } from '../relatorios/pdf.ts';
import { erro, setup, type TestEnv } from '../testing.ts';

let env: TestEnv | undefined;
afterEach(async () => {
  await env?.close();
  env = undefined;
});

async function como(nome = 'carlos') {
  const e = (env = await setup());
  expect((await e.entrar(`${nome}@escritoriorural.com.br`)).status).toBe(200);
  return e;
}

const mensal = async (e: TestEnv, mes: string): Promise<RelatorioMensal> => (await e.request(`/api/relatorios/mensal?mes=${mes}`)).json();

test('Colaborador não acessa os relatórios, e mês inválido responde 400', async () => {
  const e = await como('ana');
  for (const p of ['mensal', 'mensal.pdf', 'mensal.csv']) expect(await erro(await e.request(`/api/relatorios/${p}?mes=2026-11`))).toMatchObject({ status: 403, code: 'forbidden' });
  await e.entrar('carlos@escritoriorural.com.br');
  for (const p of ['mensal', 'mensal.pdf', 'mensal.csv']) {
    expect(await erro(await e.request(`/api/relatorios/${p}?mes=2026-13`))).toEqual({ status: 400, code: 'invalid_input', message: 'Informe o mês.' });
  }
});

describe('fechamento do mês (RN07)', () => {
  test.each(['2026-09', '2026-10', '2026-11'])('%s bate com os dados do protótipo', async (mes) => {
    const e = await como();
    const r = await mensal(e, mes);
    const data = seed();
    const soma = (ls: { valor: number }[]) => ls.reduce((s, l) => s + l.valor, 0);
    const doMes = (tipo: string) => data.lancamentos.filter((l) => l.tipo === tipo && l.data.startsWith(mes));
    const ate = (tipo: string) => data.lancamentos.filter((l) => l.tipo === tipo && l.data.slice(0, 7) <= mes);
    expect(r).toMatchObject({
      mes,
      entradas: soma(doMes('E')),
      saidas: soma(doMes('S')),
      nEntradas: doMes('E').length,
      nSaidas: doMes('S').length,
      saldoFinal: SALDO_INICIAL + soma(ate('E')) - soma(ate('S')),
    });
    for (const [tipo, lista] of [['E', r.entradasPorCategoria], ['S', r.saidasPorCategoria]] as const) {
      expect(lista.map((c) => c.valor)).toEqual(lista.map((c) => c.valor).sort((a, b) => b - a));
      expect(new Set(lista.map((c) => c.cat))).toEqual(new Set(doMes(tipo).map((l) => l.cat)));
      for (const c of lista) expect(c.valor).toBe(soma(doMes(tipo).filter((l) => l.cat === c.cat)));
    }
    const consumo = data.movimentacoes.filter((m) => m.tipo === 'S' && m.data.startsWith(mes));
    expect(r.consumo.reduce((s, c) => s + c.qtd, 0)).toBe(consumo.reduce((s, m) => s + m.qtd, 0));
  });

  test('sem mês, usa o corrente, e o saldo é o do painel', async () => {
    const e = await como();
    const r: RelatorioMensal = await (await e.request('/api/relatorios/mensal')).json();
    expect(r).toEqual(await mensal(e, '2026-11'));
    const painel: Painel = await (await e.request('/api/painel')).json();
    expect(r.saldoFinal).toBe(painel.saldo);
  });

  test('item excluído continua no consumo, sem nome', async () => {
    const e = await como();
    const antes = (await mensal(e, '2026-11')).consumo[0];
    await e.json(`/api/mantimentos/${antes.item}`, 'DELETE');
    expect((await mensal(e, '2026-11')).consumo[0]).toEqual({ item: antes.item, nome: null, un: '', qtd: antes.qtd });
  });
});

describe('CSV', () => {
  const NOVO = { tipo: 'S', desc: 'Café', valor: 123456, data: '2026-12-01', cat: 'c10', forma: 'Pix', forn: 'f5', obs: '' };

  test('abre no Excel em português: BOM, ponto e vírgula, CRLF e vírgula decimal', async () => {
    const e = await como();
    await e.json('/api/lancamentos', 'POST', { ...NOVO, data: '2026-12-02', tipo: 'E', cat: 'c1', desc: 'Honorários', valor: 5, forn: '' });
    await e.json('/api/lancamentos', 'POST', NOVO);
    const res = await e.request('/api/relatorios/mensal.csv?mes=2026-12');
    expect(res.headers.get('content-type')).toBe('text/csv; charset=utf-8');
    expect(res.headers.get('content-disposition')).toBe('attachment; filename="relatorio-2026-12.csv"');
    const bytes = Buffer.from(await res.arrayBuffer());
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.subarray(3).toString('utf8')).toBe(
      'Data;Tipo;Descrição;Categoria;Fornecedor;Forma de pagamento;Valor;Observação\r\n' +
        '01/12/2026;Saída;Café;Mantimentos;Mercado Bom Preço;Pix;1234,56;\r\n' +
        '02/12/2026;Entrada;Honorários;Honorários contábeis;;Pix;0,05;\r\n',
    );
  });

  test('escapa separadores e aspas, e neutraliza fórmulas', async () => {
    const e = await como();
    await e.json('/api/lancamentos', 'POST', { ...NOVO, desc: 'Café; "extra"', obs: 'linha 1\nlinha 2' });
    await e.json('/api/lancamentos', 'POST', { ...NOVO, desc: '=HYPERLINK("http://x")', obs: '-1+1' });
    const csv = await (await e.request('/api/relatorios/mensal.csv?mes=2026-12')).text();
    expect(csv).toContain('Saída;"Café; ""extra""";Mantimentos');
    expect(csv).toContain(';"linha 1\nlinha 2"\r\n');
    expect(csv).toContain(`;"'=HYPERLINK(""http://x"")";`);
    expect(csv).toContain(";'-1+1\r\n");
  });

  test('traz todos os lançamentos do mês; mês vazio tem só o cabeçalho', async () => {
    const e = await como();
    const linhas = async (mes: string) => (await (await e.request(`/api/relatorios/mensal.csv?mes=${mes}`)).text()).trimEnd().split('\r\n').length;
    expect(await linhas('2026-11')).toBe(1 + seed().lancamentos.filter((l) => l.data.startsWith('2026-11')).length);
    expect(await linhas('2027-05')).toBe(1);
  });
});

describe('PDF', () => {
  const VAZIO: RelatorioMensal = { mes: '2026-11', entradas: 0, saidas: 0, nEntradas: 0, nSaidas: 0, saldoFinal: 0, entradasPorCategoria: [], saidasPorCategoria: [], consumo: [] };
  const gerar = async (r: Partial<RelatorioMensal>) => PDFDocument.load(await relatorioPdf({ ...VAZIO, ...r }, '2026-11-30', new Date('2026-11-30T15:00:00Z')));

  test('baixa com o nome do mês e é um PDF de uma página', async () => {
    const e = await como();
    const res = await e.request('/api/relatorios/mensal.pdf?mes=2026-11');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('application/pdf');
    expect(res.headers.get('content-disposition')).toBe('attachment; filename="relatorio-2026-11.pdf"');
    const doc = await PDFDocument.load(await res.arrayBuffer());
    expect(doc.getTitle()).toBe('Relatório mensal · Novembro de 2026');
    expect(doc.getPageCount()).toBe(1);
  });

  test('textos fora da fonte, longos ou com quebra de linha não quebram o arquivo', async () => {
    const cat = { cat: 'c1', valor: 2_147_483_647_00 };
    const doc = await gerar({
      entradas: cat.valor,
      saidas: cat.valor * 2,
      saidasPorCategoria: [{ ...cat, nome: 'Café ☕ 日本\n\tlinha' }, { ...cat, nome: 'Categoria de nome muito comprido '.repeat(10) }],
      consumo: [{ item: 'i1', nome: null, un: '', qtd: 3 }, { item: 'i2', nome: '🎉', un: '📦'.repeat(80), qtd: 1 }],
    });
    expect(doc.getPageCount()).toBe(1);
  });

  test('muitas categorias continuam em outras páginas', async () => {
    const doc = await gerar({ saidasPorCategoria: Array.from({ length: 60 }, (_, i) => ({ cat: `c${i}`, nome: `Categoria ${i}`, valor: 1000 - i })) });
    expect(doc.getPageCount()).toBe(3);
  });

  test('o logo é o mesmo da tela', () => {
    const svg = readFileSync(new URL('../../../web/src/assets/brand/erm-logo.svg', import.meta.url), 'utf8');
    expect(LOGO).toEqual([...svg.matchAll(/<path d="([^"]*)" fill="([^"]*)"/g)].map((m) => [m[2], m[1]]));
  });
});
