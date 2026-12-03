import { describe, expect, test } from 'vitest';
import { addDias, addMonth, diasEntre, emBaixa, mesesComMovimento, proximoMes, saldoCaixa, situacaoConta, soma, usoCadastro } from './rules.ts';
import { lancamentoSchema, fieldErrors } from './schemas.ts';
import { seed } from './seed.ts';

describe('regras', () => {
  test('addMonth vira o ano', () => {
    expect(addMonth('2026-11-28')).toBe('2026-12-28');
    expect(addMonth('2026-12-05')).toBe('2027-01-05');
  });

  test('addMonth usa o último dia quando o mês seguinte é mais curto', () => {
    expect(addMonth('2027-01-31')).toBe('2027-02-28');
    expect(addMonth('2028-01-30')).toBe('2028-02-29');
    expect(addMonth('2026-12-31')).toBe('2027-01-31');
  });

  test('datas que não existem e valores acima do limite do banco são recusados', () => {
    const base = { tipo: 'S', desc: 'X', valor: 1, data: '2028-02-29', cat: 'c5', forma: '', forn: '', obs: '' };
    expect(lancamentoSchema.safeParse(base).success).toBe(true);
    for (const data of ['2027-02-29', '2026-13-01', '0026-11-30', '']) expect(lancamentoSchema.safeParse({ ...base, data }).success).toBe(false);
    expect(lancamentoSchema.safeParse({ ...base, valor: 2_147_483_648 }).success).toBe(false);
  });

  test('situação da conta em relação a hoje (RN05)', () => {
    const hoje = '2026-11-30';
    expect(situacaoConta({ status: 'aberta', venc: '2026-11-28' }, hoje)).toEqual({ situacao: 'vencida', dias: -2 });
    expect(situacaoConta({ status: 'aberta', venc: '2026-11-30' }, hoje).situacao).toBe('vence_hoje');
    expect(situacaoConta({ status: 'aberta', venc: '2026-12-07' }, hoje).situacao).toBe('vence_em_breve');
    expect(situacaoConta({ status: 'aberta', venc: '2026-12-08' }, hoje).situacao).toBe('em_aberto');
    expect(situacaoConta({ status: 'paga', venc: '2026-11-01' }, hoje).situacao).toBe('paga');
    expect(diasEntre(hoje, '2026-12-01')).toBe(1);
  });

  test('item em baixa no mínimo ou abaixo', () => {
    expect(emBaixa({ qtd: 2, min: 2 })).toBe(true);
    expect(emBaixa({ qtd: 3, min: 2 })).toBe(false);
  });
  test('datas e meses viram o ano', () => {
    expect(addDias('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDias('2026-12-31', 30)).toBe('2027-01-30');
    expect(proximoMes('2026-12')).toBe('2027-01');
  });

  test('saldo do caixa e somas por tipo (RN07)', () => {
    const ls = [{ tipo: 'E', valor: 500 }, { tipo: 'S', valor: 200 }, { tipo: 'E', valor: 100 }] as const;
    expect(soma(ls, 'E')).toBe(600);
    expect(soma(ls, 'S')).toBe(200);
    expect(saldoCaixa(1000, 600, 200)).toBe(1400);
  });

  test('meses com movimento vão do primeiro lançamento até hoje', () => {
    expect(mesesComMovimento('2026-09-05', '2026-11-30')).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(mesesComMovimento('2026-11-29', '2027-01-02')).toEqual(['2026-11', '2026-12', '2027-01']);
    expect(mesesComMovimento(null, '2026-11-30')).toEqual(['2026-11']);
    expect(mesesComMovimento('2027-02-01', '2026-11-30')).toEqual(['2026-11']);
  });

  test('uso de categorias e fornecedores (RN08)', () => {
    expect(usoCadastro({ lancamentos: 3, contasAbertas: 1, contas: 2 })).toEqual({ uso: 4, emUso: true });
    expect(usoCadastro({ lancamentos: 0, contasAbertas: 0, contas: 1 })).toEqual({ uso: 0, emUso: true });
    expect(usoCadastro({ lancamentos: 0, contasAbertas: 0, contas: 0 })).toEqual({ uso: 0, emUso: false });
  });
});

describe('schemas', () => {
  test('aponta cada campo com a mensagem do protótipo', () => {
    const r = lancamentoSchema.safeParse({ tipo: 'E', desc: '', valor: 0, data: '', cat: '', forma: 'Pix', forn: '', obs: '' });
    expect(r.success).toBe(false);
    if (!r.success)
      expect(fieldErrors(r.error)).toEqual({
        desc: 'Informe uma descrição.',
        valor: 'Informe um valor maior que zero.',
        data: 'Informe a data.',
        cat: 'Escolha uma categoria.',
      });
  });
});

describe('seed', () => {
  test('é determinística e tem os dados do protótipo', () => {
    const a = seed();
    expect(a).toEqual(seed());
    expect(a.lancamentos).toHaveLength(52);
    expect(a.contas.filter((c) => c.status === 'aberta')).toHaveLength(7);
  });
});
