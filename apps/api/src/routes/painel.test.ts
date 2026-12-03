import type { Painel } from '@contabiltech/shared';
import { SALDO_INICIAL, seed } from '@contabiltech/shared/seed';
import { afterEach, expect, test } from 'vitest';
import { usuarios } from '../db/schema.ts';
import { hashSenha } from '../auth/senha.ts';
import { setup, type TestEnv } from '../testing.ts';

let env: TestEnv | undefined;
afterEach(async () => {
  await env?.close();
  env = undefined;
});

const obter = async (e: TestEnv): Promise<Painel> => {
  const res = await e.request('/api/painel');
  expect(res.status).toBe(200);
  return res.json();
};

test('painel com os números do protótipo, para qualquer perfil', async () => {
  const e = (env = await setup());
  expect((await e.request('/api/painel')).status).toBe(401);
  await e.entrar('ana@escritoriorural.com.br');
  const p = await obter(e);
  const { lancamentos, contas } = seed();
  const soma = (tipo: string, mes = '') => lancamentos.filter((l) => l.tipo === tipo && l.data.startsWith(mes)).reduce((s, l) => s + l.valor, 0);
  const ate30 = contas.filter((c) => c.status === 'aberta' && c.venc <= '2026-12-30');
  expect(p).toMatchObject({
    mes: '2026-11',
    saldo: SALDO_INICIAL + soma('E') - soma('S'),
    entradasMes: soma('E', '2026-11'),
    saidasMes: soma('S', '2026-11'),
    nEntradasMes: 9,
    aPagar30: ate30.reduce((s, c) => s + c.valor, 0),
    nAPagar30: ate30.length,
    nVencidas: 1,
  });
  expect(p.fluxo).toEqual(['2026-09', '2026-10', '2026-11'].map((mes) => ({ mes, entradas: soma('E', mes), saidas: soma('S', mes) })));
  expect(p.proximas).toHaveLength(5);
  expect(p.proximas[0]).toMatchObject({ desc: 'Internet fibra 500 MB', situacao: 'vencida', dias: -2, catNome: 'Internet e telefone' });
  expect(p.repor.map((i) => i.id)).toEqual(['i1', 'i3', 'i8']);
  expect(p.ultimos.map((l) => l.data)).toEqual(lancamentos.map((l) => l.data).sort().reverse().slice(0, 6));
});

test('o fluxo traz só os 3 últimos meses, inclusive os sem movimento', async () => {
  const e = (env = await setup({ now: '2027-01-15T15:00:00Z' }));
  await e.entrar('marta@escritoriorural.com.br');
  const p = await obter(e);
  expect(p.fluxo.map((m) => m.mes)).toEqual(['2026-11', '2026-12', '2027-01']);
  expect(p.fluxo[2]).toEqual({ mes: '2027-01', entradas: 0, saidas: 0 });
  expect(p).toMatchObject({ entradasMes: 0, saidasMes: 0, nEntradasMes: 0 });
});

test('banco vazio, como a produção no primeiro dia', async () => {
  const e = (env = await setup({ sample: false }));
  await e.db.insert(usuarios).values({ nome: 'Dev', email: 'dev@exemplo.com', perfil: 'Administrador', senhaHash: await hashSenha('senha-de-teste'), trocarSenha: false });
  await e.entrar('dev@exemplo.com', 'senha-de-teste');
  expect(await obter(e)).toEqual({
    mes: '2026-11',
    saldo: 0,
    entradasMes: 0,
    saidasMes: 0,
    nEntradasMes: 0,
    nSaidasMes: 0,
    aPagar30: 0,
    nAPagar30: 0,
    nVencidas: 0,
    fluxo: [{ mes: '2026-11', entradas: 0, saidas: 0 }],
    proximas: [],
    repor: [],
    ultimos: [],
  });
  expect((await e.request('/api/relatorios/mensal.pdf')).status).toBe(200);
});
