/* Regras puras de negócio, usadas pelo mock do frontend e pela API. */
import type { Conta, ItemMantimento, Lancamento, Perfil, Situacao, Tipo, Uso } from './domain';

/** Dias de `a` até `b` (datas ISO). */
export function diasEntre(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
}

/** Mesmo dia no mês seguinte, ou o último dia se o mês for mais curto: "2027-01-31" → "2027-02-28" (RN04). */
export function addMonth(iso: string) {
  let y = Number(iso.slice(0, 4));
  let m = Number(iso.slice(5, 7)) + 1;
  if (m > 12) {
    m = 1;
    y++;
  }
  const ultimoDia = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const dia = Math.min(Number(iso.slice(8, 10)), ultimoDia);
  return `${y}-${String(m).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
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

// Cálculos do caixa e dos cadastros, usados pelo mock e pela API ---------------------------

/** Data `n` dias depois de `iso` (negativo = antes). */
export function addDias(iso: string, n: number) {
  return new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
}

/** Mês seguinte: "2026-12" → "2027-01". */
export function proximoMes(ym: string) {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

/** Soma dos valores do tipo (entradas ou saídas). */
export function soma(ls: readonly Pick<Lancamento, 'tipo' | 'valor'>[], tipo: Tipo) {
  return ls.reduce((s, l) => (l.tipo === tipo ? s + l.valor : s), 0);
}

/** Saldo do caixa interno: saldo inicial mais entradas menos saídas (RN07). */
export function saldoCaixa(saldoInicial: number, entradas: number, saidas: number) {
  return saldoInicial + entradas - saidas;
}

/**
 * Meses com movimento, do mês do primeiro lançamento até o mês de hoje (inclusive). Sem lançamentos
 * (ou com o primeiro no futuro), só o mês de hoje.
 */
export function mesesComMovimento(primeiraData: string | null, hoje: string) {
  const atual = hoje.slice(0, 7);
  const first = primeiraData && primeiraData < hoje ? primeiraData.slice(0, 7) : atual;
  const out: string[] = [];
  for (let ym = first; ym <= atual; ym = proximoMes(ym)) out.push(ym);
  return out;
}

/**
 * Coluna "Uso" de categorias e fornecedores (RN08): conta os lançamentos e as contas em aberto, e
 * qualquer lançamento ou conta (mesmo paga) impede a exclusão.
 */
export function usoCadastro(n: { lancamentos: number; contasAbertas: number; contas: number }): Uso {
  return { uso: n.lancamentos + n.contasAbertas, emUso: n.lancamentos > 0 || n.contas > 0 };
}
