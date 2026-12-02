import { describe, expect, test } from 'vitest';
import { addMonth, diasEntre, emBaixa, situacaoConta } from './rules.ts';
import { lancamentoSchema, fieldErrors } from './schemas.ts';
import { seed } from './seed.ts';

describe('regras', () => {
  test('addMonth vira o ano', () => {
    expect(addMonth('2026-11-28')).toBe('2026-12-28');
    expect(addMonth('2026-12-05')).toBe('2027-01-05');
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
