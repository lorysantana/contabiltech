import type { LancamentoView } from '@contabiltech/shared';
import { seed } from '@contabiltech/shared/seed';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, test } from 'vitest';
import { contasPagar } from '../db/schema.ts';
import { erro, setup, type TestEnv } from '../testing.ts';

let env: TestEnv | undefined;
afterEach(async () => {
  await env?.close();
  env = undefined;
});

/** Ambiente novo já logado (padrão: Colaborador, que lança e edita mas não exclui). */
async function como(nome = 'ana') {
  const e = (env = await setup());
  expect((await e.entrar(`${nome}@escritoriorural.com.br`)).status).toBe(200);
  return e;
}

const listar = async (e: TestEnv, consulta = ''): Promise<LancamentoView[]> => (await e.request(`/api/lancamentos${consulta}`)).json();
const NOVO = { tipo: 'S', desc: 'Café', valor: 1590, data: '2026-11-30', cat: 'c10', forma: 'Pix', forn: 'f5', obs: '' };

test('sem sessão, responde 401; Colaborador não exclui (RN01)', async () => {
  env = await setup();
  expect((await env.request('/api/lancamentos')).status).toBe(401);
  await env.entrar('ana@escritoriorural.com.br');
  expect(await erro(await env.json('/api/lancamentos/l1', 'DELETE'))).toMatchObject({ status: 403, code: 'forbidden' });
});

describe('listagem', () => {
  test('traz tudo do mais recente ao mais antigo, com os nomes', async () => {
    const e = await como();
    const data = seed();
    const lista = await listar(e);
    expect(lista).toHaveLength(data.lancamentos.length);
    expect(lista.map((l) => l.data)).toEqual(data.lancamentos.map((l) => l.data).sort().reverse());
    for (const l of data.lancamentos) {
      expect(lista.find((x) => x.id === l.id)).toEqual({
        ...l,
        catNome: data.categorias.find((c) => c.id === l.cat)?.nome,
        fornNome: data.fornecedores.find((f) => f.id === l.forn)?.nome ?? '',
      });
    }
  });

  test('filtra por tipo, mês, categoria e busca (descrição ou fornecedor)', async () => {
    const e = await como();
    expect(await listar(e, '?tipo=E&mes=2026-11')).toHaveLength(9);
    const copel = await listar(e, '?q=COPEL');
    expect(copel).toHaveLength(3);
    expect(copel.every((l) => l.fornNome === 'Copel')).toBe(true);
    const cat = await listar(e, '?cat=c10&mes=2026-11');
    expect(cat.length).toBeGreaterThan(0);
    expect(cat.every((l) => l.cat === 'c10' && l.data.startsWith('2026-11'))).toBe(true);
    expect(await listar(e, '?tipo=&mes=&cat=&q=')).toHaveLength(seed().lancamentos.length);
  });

  test('a busca ignora maiúsculas acentuadas e trata % como texto', async () => {
    const e = await como();
    await e.json('/api/lancamentos', 'POST', { ...NOVO, desc: 'Água 50%' });
    expect(await listar(e, `?q=${encodeURIComponent('ÁGUA 50%')}`)).toHaveLength(1);
    expect(await listar(e, `?q=${encodeURIComponent('%%')}`)).toHaveLength(0);
  });

  test('filtro inválido responde 400', async () => {
    const e = await como();
    expect(await erro(await e.request('/api/lancamentos?mes=2026-13'))).toEqual({ status: 400, code: 'invalid_input', message: 'Mês inválido.' });
    expect(await erro(await e.request('/api/lancamentos?tipo=X'))).toMatchObject({ status: 400, message: 'Tipo inválido.' });
  });
});

describe('criar e editar (RN02, RN03)', () => {
  test('cria com origem manual e aparece primeiro no dia', async () => {
    const e = await como();
    const l = await (await e.json('/api/lancamentos', 'POST', { ...NOVO, desc: ' Café ', origem: 'conta' })).json();
    expect(l).toEqual({ ...NOVO, id: expect.stringMatching(/^l\d+$/), origem: 'manual' });
    expect((await listar(e))[0].id).toBe(l.id);
    expect(await (await e.request(`/api/lancamentos/${l.id}`)).json()).toEqual({ ...l, catNome: 'Mantimentos', fornNome: 'Mercado Bom Preço' });
  });

  test('edita todos os campos e mantém a origem', async () => {
    const e = await como();
    const conta = seed().lancamentos.find((l) => l.origem === 'conta');
    const input = { ...NOVO, tipo: 'S', forn: '', obs: 'corrigido' };
    expect(await (await e.json(`/api/lancamentos/${conta?.id}`, 'PUT', input)).json()).toEqual({ ...input, id: conta?.id, origem: 'conta' });
  });

  test.each([
    [{ valor: 0 }, 'Informe um valor maior que zero.'],
    [{ valor: 3_000_000_000 }, 'O valor é alto demais.'],
    [{ desc: '  ' }, 'Informe uma descrição.'],
    [{ data: '' }, 'Informe a data.'],
    [{ data: '2026-02-31' }, 'Informe a data.'],
    [{ cat: '' }, 'Escolha uma categoria.'],
    [{ cat: 'c1' }, 'Escolha uma categoria de saída.'],
    [{ cat: 'c99' }, 'Escolha uma categoria de saída.'],
    [{ tipo: 'E' }, 'Escolha uma categoria de entrada.'],
    [{ forn: 'f99' }, 'Escolha um fornecedor cadastrado.'],
  ])('recusa %o', async (troca, message) => {
    const e = await como();
    const esperado = { status: 400, code: 'invalid_input', message };
    expect(await erro(await e.json('/api/lancamentos', 'POST', { ...NOVO, ...troca }))).toEqual(esperado);
    expect(await erro(await e.json('/api/lancamentos/l1', 'PUT', { ...NOVO, ...troca }))).toEqual(esperado);
  });
});

describe('excluir (RN08)', () => {
  test('o lançamento some; o que não existe responde 404', async () => {
    const e = await como('carlos');
    const { id } = await (await e.json('/api/lancamentos', 'POST', NOVO)).json();
    expect((await e.json(`/api/lancamentos/${id}`, 'DELETE')).status).toBe(204);
    const naoEncontrado = { status: 404, code: 'not_found', message: 'Lançamento não encontrado.' };
    expect(await erro(await e.request(`/api/lancamentos/${id}`))).toEqual(naoEncontrado);
    expect(await erro(await e.json(`/api/lancamentos/${id}`, 'PUT', NOVO))).toEqual(naoEncontrado);
    expect(await erro(await e.json(`/api/lancamentos/${id}`, 'DELETE'))).toEqual(naoEncontrado);
  });

  test('a conta paga por ele volta para "em aberto"', async () => {
    const e = await como('carlos');
    const paga = seed().contas.find((c) => c.lancId);
    expect((await e.json(`/api/lancamentos/${paga?.lancId}`, 'DELETE')).status).toBe(204);
    const [conta] = await e.db.select().from(contasPagar).where(eq(contasPagar.id, paga?.id ?? ''));
    expect(conta).toMatchObject({ status: 'aberta', pagoEm: null, lancamentoId: null });
  });
});
