import type { Estoque, MovimentacaoView } from '@contabiltech/shared';
import { seed } from '@contabiltech/shared/seed';
import { afterEach, describe, expect, test } from 'vitest';
import { lancamentos, movimentacoesEstoque } from '../db/schema.ts';
import { erro, setup, type TestEnv } from '../testing.ts';

let env: TestEnv | undefined;
afterEach(async () => {
  await env?.close();
  env = undefined;
});

/** Ambiente novo já logado (padrão: Colaborador, que registra mas não exclui). */
async function como(nome = 'rafael') {
  const e = (env = await setup());
  expect((await e.entrar(`${nome}@escritoriorural.com.br`)).status).toBe(200);
  return e;
}

const estoque = async (e: TestEnv): Promise<Estoque> => (await e.request('/api/mantimentos')).json();
const historico = async (e: TestEnv): Promise<MovimentacaoView[]> => (await e.request('/api/mantimentos/movimentacoes')).json();
const movimentar = (e: TestEnv, m: object) => e.json('/api/mantimentos/movimentacoes', 'POST', { ...CONSUMO, ...m });

const ITEM = { nome: 'Guardanapo', grupo: 'Copa', un: 'pct', min: 2 };
const CONSUMO = { item: 'i1', tipo: 'S', qtd: 1, data: '2026-11-30', obs: '', caixa: false, valor: 0, forma: 'Pix' };
const COMPRA = { item: 'i8', tipo: 'E', qtd: 2, caixa: true, valor: 18990 };

test('sem sessão, responde 401; Colaborador não exclui itens (RN01)', async () => {
  env = await setup();
  expect((await env.request('/api/mantimentos')).status).toBe(401);
  expect((await movimentar(env, {})).status).toBe(401);
  await env.entrar('rafael@escritoriorural.com.br');
  expect(await erro(await env.json('/api/mantimentos/i1', 'DELETE'))).toMatchObject({ status: 403, code: 'forbidden' });
});

describe('estoque', () => {
  test('itens na ordem de cadastro, com o consumo e o gasto do mês', async () => {
    const e = await como();
    const data = seed();
    const doMes = (x: { data: string }) => x.data.startsWith('2026-11');
    expect(await estoque(e)).toEqual({
      itens: data.itens,
      consumoMes: data.movimentacoes.filter((m) => m.tipo === 'S' && doMes(m)).reduce((s, m) => s + m.qtd, 0),
      gastoMes: data.lancamentos.filter((l) => l.cat === 'c10' && doMes(l)).reduce((s, l) => s + l.valor, 0),
    });
  });

  test('mês sem movimento fica zerado', async () => {
    const e = await como();
    e.clock.now = new Date('2026-12-01T12:00:00Z');
    expect(await estoque(e)).toMatchObject({ consumoMes: 0, gastoMes: 0 });
  });
});

describe('itens', () => {
  test('cria com a quantidade inicial; editar não mexe na quantidade', async () => {
    const e = await como();
    const item = await (await e.json('/api/mantimentos', 'POST', { ...ITEM, qtd: 5 })).json();
    expect(item).toEqual({ ...ITEM, id: expect.stringMatching(/^i\d+$/), qtd: 5 });
    const editado = { nome: 'Guardanapo grande', grupo: 'Limpeza', un: 'cx', min: 1 };
    expect(await (await e.json(`/api/mantimentos/${item.id}`, 'PUT', { ...editado, qtd: 99 })).json()).toEqual({ ...editado, id: item.id, qtd: 5 });
    expect(await (await e.json('/api/mantimentos', 'POST', ITEM)).json()).toMatchObject({ qtd: 0 });
  });

  test.each([
    [{ nome: ' ' }, 'Informe o nome do item.'],
    [{ un: '' }, 'Informe a unidade.'],
    [{ min: -1 }, 'Informe o mínimo.'],
    [{ min: 3_000_000_000 }, 'A quantidade é alta demais.'],
    [{ qtd: 3_000_000_000 }, 'A quantidade é alta demais.'],
  ])('recusa %o', async (troca, message) => {
    const e = await como();
    expect(await erro(await e.json('/api/mantimentos', 'POST', { ...ITEM, ...troca }))).toEqual({ status: 400, code: 'invalid_input', message });
  });

  test('excluído some do estoque e fica no histórico como removido', async () => {
    const e = await como('carlos');
    const antes = await historico(e);
    expect((await e.json('/api/mantimentos/i1', 'DELETE')).status).toBe(204);
    expect((await estoque(e)).itens.some((i) => i.id === 'i1')).toBe(false);
    const depois = await historico(e);
    expect(depois).toHaveLength(antes.length);
    expect(depois.filter((m) => m.item === 'i1').length).toBeGreaterThan(0);
    for (const m of depois) expect(m.itemNome === null).toBe(m.item === 'i1');
    for (const res of [await e.json('/api/mantimentos/i1', 'PUT', ITEM), await e.json('/api/mantimentos/i1', 'DELETE'), await movimentar(e, {}), await movimentar(e, { item: 'i99' })]) {
      expect(await erro(res)).toEqual({ status: 404, code: 'not_found', message: 'Item não encontrado.' });
    }
  });
});

describe('movimentações (RN06)', () => {
  test('histórico da mais recente à mais antiga, com o nome do item', async () => {
    const e = await como();
    const data = seed();
    const lista = await historico(e);
    expect(lista.map((m) => m.data)).toEqual(data.movimentacoes.map((m) => m.data).sort().reverse());
    for (const m of data.movimentacoes) {
      const item = data.itens.find((i) => i.id === m.item);
      expect(lista.find((x) => x.id === m.id)).toEqual({ ...m, itemNome: item?.nome, un: item?.un });
    }
  });

  test('consumo baixa o estoque e não passa dele', async () => {
    const e = await como();
    expect(await erro(await movimentar(e, { qtd: 4 }))).toEqual({ status: 400, code: 'invalid_input', message: 'Estoque atual: 3 pct.' });
    // Consumo nunca vai para o caixa, mesmo que venha marcado.
    const r = await (await movimentar(e, { qtd: 3, caixa: true, valor: 1000 })).json();
    expect(r).toMatchObject({ item: { id: 'i1', qtd: 0 }, lancamento: null });
    expect((await historico(e))[0]).toMatchObject({ item: 'i1', tipo: 'S', qtd: 3, user: 'Rafael Tanaka', itemNome: 'Café torrado e moído 500 g' });
  });

  test('compra com caixa lança a saída em Mantimentos', async () => {
    const e = await como();
    const antes = await estoque(e);
    const r = await (await movimentar(e, { ...COMPRA, obs: 'nota 12' })).json();
    expect(r.item.qtd).toBe(2);
    expect(r.lancamento).toEqual({
      id: expect.stringMatching(/^l\d+$/),
      tipo: 'S',
      desc: 'Compra de mantimentos · Toner da impressora',
      valor: 18990,
      data: '2026-11-30',
      cat: 'c10',
      forma: 'Pix',
      forn: '',
      obs: 'nota 12',
      origem: 'mantimento',
    });
    expect((await estoque(e)).gastoMes).toBe(antes.gastoMes + 18990);
  });

  test('compra sem caixa ou sem valor só muda o estoque', async () => {
    const e = await como();
    const antes = await e.db.$count(lancamentos);
    expect(await (await movimentar(e, { ...COMPRA, caixa: false })).json()).toMatchObject({ item: { qtd: 2 }, lancamento: null });
    expect(await (await movimentar(e, { ...COMPRA, valor: 0 })).json()).toMatchObject({ item: { qtd: 4 }, lancamento: null });
    expect(await e.db.$count(lancamentos)).toBe(antes);
  });

  test('consumos ao mesmo tempo não deixam o estoque negativo', async () => {
    const e = await como();
    const res = await Promise.all([movimentar(e, { qtd: 2 }), movimentar(e, { qtd: 2 })]);
    expect(res.map((r) => r.status).sort()).toEqual([200, 400]);
    expect((await estoque(e)).itens.find((i) => i.id === 'i1')?.qtd).toBe(1);
  });

  test('se o lançamento falha, o estoque e o histórico não mudam', async () => {
    const e = await como();
    const antes = [await estoque(e), await e.db.$count(movimentacoesEstoque)];
    await e.db.execute(`alter table lancamentos add constraint teste check (valor <> 18990)`);
    expect((await movimentar(e, COMPRA)).status).toBe(500);
    expect([await estoque(e), await e.db.$count(movimentacoesEstoque)]).toEqual(antes);
  });

  test.each([
    [{ item: '' }, 'Escolha o item.'],
    [{ qtd: 0 }, 'Informe a quantidade.'],
    [{ qtd: 3_000_000_000 }, 'A quantidade é alta demais.'],
    [{ data: '2026-11-31' }, 'Informe a data.'],
    [{ ...COMPRA, valor: 3_000_000_000 }, 'O valor é alto demais.'],
  ])('recusa %o', async (troca, message) => {
    const e = await como();
    expect(await erro(await movimentar(e, troca))).toEqual({ status: 400, code: 'invalid_input', message });
  });
});
