import type { FiltroContas, ListaContas } from '@contabiltech/shared';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, test } from 'vitest';
import { contasPagar, lancamentos } from '../db/schema.ts';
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

const listar = async (e: TestEnv, situacao: FiltroContas): Promise<ListaContas> => (await e.request(`/api/contas?situacao=${situacao}`)).json();
const NOVA = { desc: 'Seguro', forn: 'f1', cat: 'c5', valor: 50000, venc: '2026-12-10', recorrente: false, forma: 'Boleto' };
const PAGAMENTO = { valor: 24990, pagoEm: '2026-11-30', forma: 'Pix' };

async function criar(e: TestEnv, troca: object = {}): Promise<string> {
  const res = await e.json('/api/contas', 'POST', { ...NOVA, ...troca });
  expect(res.status).toBe(200);
  return (await res.json()).id;
}
const pagar = (e: TestEnv, id: string, p: object = PAGAMENTO) => e.json(`/api/contas/${id}/pagamento`, 'POST', p);

test('Colaborador não acessa contas a pagar (RN01)', async () => {
  const e = await como('ana');
  for (const res of [await e.request('/api/contas'), await e.json('/api/contas', 'POST', NOVA), await pagar(e, 'k1')]) {
    expect(await erro(res)).toMatchObject({ status: 403, code: 'forbidden' });
  }
});

describe('listagem (RN05)', () => {
  test('cada aba com a sua ordem, contagem e totais', async () => {
    const e = await como();
    const aberto = await listar(e, 'aberto');
    expect(await (await e.request('/api/contas')).json()).toEqual(aberto);
    expect(aberto.contagem).toEqual({ aberto: 7, venc: 1, pagas: 17, todas: 24 });
    expect(aberto.contas[0]).toMatchObject({ desc: 'Internet fibra 500 MB', situacao: 'vencida', dias: -2, fornNome: 'Conecta Fibra', catNome: 'Internet e telefone' });
    expect(aberto.totais.vencido).toBe(24990);
    expect(aberto.totais.aberto).toBe(aberto.contas.reduce((s, c) => s + c.valor, 0));
    expect(aberto.totais.semana).toBe(aberto.contas.filter((c) => c.dias <= 7).reduce((s, c) => s + c.valor, 0));

    for (const [aba, campo, n] of [['venc', 'venc', 1], ['pagas', 'pagoEm', 17], ['todas', 'venc', 24]] as const) {
      const { contas } = await listar(e, aba);
      expect(contas).toHaveLength(n);
      expect(contas.map((c) => c[campo])).toEqual(contas.map((c) => c[campo]).sort().reverse());
    }
    expect(aberto.contas.map((c) => c.venc)).toEqual(aberto.contas.map((c) => c.venc).sort());
  });

  test('a situação acompanha o dia em São Paulo', async () => {
    const e = await como();
    const id = await criar(e, { venc: '2026-12-01' });
    const situacao = async () => (await listar(e, 'todas')).contas.find((c) => c.id === id)?.situacao;
    expect(await situacao()).toBe('vence_em_breve');
    e.clock.now = new Date('2026-12-01T12:00:00Z');
    expect(await situacao()).toBe('vence_hoje');
    e.clock.now = new Date('2026-12-02T02:59:00Z');
    expect(await situacao()).toBe('vence_hoje');
    e.clock.now = new Date('2026-12-02T03:00:00Z');
    expect(await situacao()).toBe('vencida');
  });

  test('situação inválida responde 400', async () => {
    const e = await como();
    expect(await erro(await e.request('/api/contas?situacao=x'))).toEqual({ status: 400, code: 'invalid_input', message: 'Situação inválida.' });
  });
});

describe('criar, editar e excluir', () => {
  test('conta em aberto', async () => {
    const e = await como();
    const id = await criar(e);
    const editada = { ...NOVA, desc: 'Seguro predial', forn: '', recorrente: true };
    expect(await (await e.json(`/api/contas/${id}`, 'PUT', editada)).json()).toEqual({ ...editada, id, status: 'aberta', pagoEm: '', lancId: '' });
    expect((await e.json(`/api/contas/${id}`, 'DELETE')).status).toBe(204);
    expect((await listar(e, 'todas')).contagem.todas).toBe(24);
  });

  test('conta paga responde 409, e a que não existe, 404', async () => {
    const e = await como();
    const paga = (await listar(e, 'pagas')).contas[0].id;
    expect(await erro(await e.json(`/api/contas/${paga}`, 'PUT', NOVA))).toEqual({
      status: 409,
      code: 'conflict',
      message: 'Esta conta já foi paga e não pode ser alterada.',
    });
    expect(await erro(await e.json(`/api/contas/${paga}`, 'DELETE'))).toMatchObject({ status: 409, code: 'conflict' });
    for (const res of [await e.json('/api/contas/k99', 'PUT', NOVA), await e.json('/api/contas/k99', 'DELETE'), await pagar(e, 'k99')]) {
      expect(await erro(res)).toEqual({ status: 404, code: 'not_found', message: 'Conta não encontrada.' });
    }
  });

  test.each([
    [{ desc: '' }, 'Informe uma descrição.'],
    [{ valor: 0 }, 'Informe um valor maior que zero.'],
    [{ venc: '2026-02-30' }, 'Informe o vencimento.'],
    [{ cat: 'c1' }, 'Escolha uma categoria de saída.'],
    [{ forn: 'f99' }, 'Escolha um fornecedor cadastrado.'],
  ])('recusa %o', async (troca, message) => {
    const e = await como();
    expect(await erro(await e.json('/api/contas', 'POST', { ...NOVA, ...troca }))).toEqual({ status: 400, code: 'invalid_input', message });
  });
});

describe('pagamento (RN04)', () => {
  test('conta recorrente lança a saída e cria a do mês seguinte', async () => {
    const e = await como();
    const antes = await listar(e, 'aberto');
    const internet = antes.contas[0];
    // Pago com multa: a próxima conta mantém o valor original.
    const r = await (await pagar(e, internet.id, { ...PAGAMENTO, valor: 26000 })).json();
    expect(r.lancamento).toMatchObject({ tipo: 'S', desc: internet.desc, valor: 26000, data: '2026-11-30', origem: 'conta', cat: 'c7', forn: internet.forn, forma: 'Pix' });
    expect(r.conta).toMatchObject({ id: internet.id, situacao: 'paga', valor: 26000, pagoEm: '2026-11-30', lancId: r.lancamento.id, fornNome: 'Conecta Fibra' });
    expect(r.proxima).toMatchObject({ desc: internet.desc, venc: '2026-12-28', valor: 24990, status: 'aberta', pagoEm: '', lancId: '', recorrente: true });
    expect((await e.request(`/api/lancamentos/${r.lancamento.id}`)).status).toBe(200);
    const depois = await listar(e, 'aberto');
    expect(depois.contagem).toEqual({ aberto: 7, venc: 0, pagas: 18, todas: 25 });
  });

  test('conta avulsa não gera a próxima', async () => {
    const e = await como();
    const r = await (await pagar(e, await criar(e))).json();
    expect(r.proxima).toBeNull();
    expect((await listar(e, 'todas')).contagem.todas).toBe(25);
  });

  test('vencimento no dia 31 passa para o último dia do mês seguinte', async () => {
    const e = await como();
    const r = await (await pagar(e, await criar(e, { venc: '2027-01-31', recorrente: true }))).json();
    expect(r.proxima.venc).toBe('2027-02-28');
  });

  test('desfazer e pagar de novo não duplica a conta seguinte', async () => {
    const e = await como();
    const id = await criar(e, { recorrente: true });
    const r = await (await pagar(e, id)).json();
    expect(r.proxima).not.toBeNull();
    expect((await e.json(`/api/lancamentos/${r.lancamento.id}`, 'DELETE')).status).toBe(204);
    expect((await listar(e, 'aberto')).contas.find((c) => c.id === id)).toMatchObject({ status: 'aberta', pagoEm: '', lancId: '' });
    expect((await (await pagar(e, id)).json()).proxima).toBeNull();
    expect((await listar(e, 'todas')).contagem.todas).toBe(26);
  });

  test('dois pagamentos ao mesmo tempo: só um vale', async () => {
    const e = await como();
    const id = await criar(e);
    const antes = await e.db.$count(lancamentos);
    const res = await Promise.all([pagar(e, id), pagar(e, id)]);
    expect(res.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await e.db.$count(lancamentos)).toBe(antes + 1);
    expect(await erro(await pagar(e, id))).toEqual({ status: 409, code: 'conflict', message: 'Esta conta já foi paga.' });
  });

  test('se algo falha no meio, nada é gravado', async () => {
    const e = await como();
    const id = await criar(e, { recorrente: true });
    const antes = await e.db.$count(lancamentos);
    // Força o erro no último passo, a criação da conta seguinte.
    await e.db.execute(`alter table contas_pagar add constraint teste check (vencimento <> '2027-01-10')`);
    expect((await pagar(e, id)).status).toBe(500);
    expect(await e.db.$count(lancamentos)).toBe(antes);
    const [conta] = await e.db.select().from(contasPagar).where(eq(contasPagar.id, id));
    expect(conta).toMatchObject({ status: 'aberta', pagoEm: null, lancamentoId: null });
  });

  test('valida o valor e a data', async () => {
    const e = await como();
    const id = await criar(e);
    expect(await erro(await pagar(e, id, { ...PAGAMENTO, valor: 0 }))).toMatchObject({ status: 400, message: 'Informe o valor pago.' });
    expect(await erro(await pagar(e, id, { ...PAGAMENTO, pagoEm: '' }))).toMatchObject({ status: 400, message: 'Informe a data do pagamento.' });
  });
});
