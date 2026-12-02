/* Regras puras de negócio, usadas pelo mock do frontend e pela API. */
import type { Conta, ItemMantimento, Perfil, Situacao } from './domain';

/** Dias de `a` até `b` (datas ISO). */
export function diasEntre(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
}

/** Mesmo dia no mês seguinte: "2026-11-28" → "2026-12-28" (RN04). */
export function addMonth(iso: string) {
  let y = Number(iso.slice(0, 4));
  let m = Number(iso.slice(5, 7)) + 1;
  if (m > 12) {
    m = 1;
    y++;
  }
  return `${y}-${String(m).padStart(2, '0')}${iso.slice(7)}`;
}

/** Situação da conta em relação a hoje (RN05). */
export function situacaoConta(c: Pick<Conta, 'status' | 'venc'>, hoje: string): { situacao: Situacao; dias: number } {
  const dias = diasEntre(hoje, c.venc);
  if (c.status === 'paga') return { situacao: 'paga', dias };
  if (dias < 0) return { situacao: 'vencida', dias };
  if (dias === 0) return { situacao: 'vence_hoje', dias };
  if (dias <= 7) return { situacao: 'vence_em_breve', dias };
  return { situacao: 'em_aberto', dias };
}

/** Item no estoque mínimo ou abaixo dele. */
export function emBaixa(i: Pick<ItemMantimento, 'qtd' | 'min'>) {
  return i.qtd <= i.min;
}

/** Financeiro e Administrador veem tudo; só o Administrador cuida dos usuários (RN01). */
export const podeFinanceiro = (p: Perfil) => p !== 'Colaborador';
export const podeAdministrar = (p: Perfil) => p === 'Administrador';
