import type { Situacao } from '@contabiltech/shared';
import type { EntryKind, Status, Tone } from './types';

/** Fundo suave + texto de cada tom (badges, ícones de lançamento). Classes por extenso para o Tailwind. */
export const TONE_CLASS: Record<Tone, string> = {
  ok: 'bg-ok-soft text-ok',
  bad: 'bg-bad-soft text-bad',
  warn: 'bg-warn-soft text-warn',
  info: 'bg-info-soft text-info',
  neu: 'bg-neu-soft text-neu',
};

/** Cor das barras de estoque (BAR no protótipo); info e neu usam as cores dos relatórios. */
export const BAR_CLASS: Record<Tone, string> = {
  ok: 'bg-bar-ok',
  bad: 'bg-bar-bad',
  warn: 'bg-bar-warn',
  info: 'bg-primary',
  neu: 'bg-neu',
};

/** Ícone e cores de entrada e saída. */
export const ENTRY_KIND: Record<EntryKind, { icon: string; tone: Tone; amount: string; label: string }> = {
  E: { icon: 'south_west', tone: 'ok', amount: 'text-ok', label: 'Entrada' },
  S: { icon: 'north_east', tone: 'neu', amount: 'text-ink', label: 'Saída' },
};

/** Situação de um item de estoque (itemSt do protótipo). */
export function stockStatus(qtd: number, min: number): Status {
  if (qtd === 0) return { label: 'Sem estoque', tone: 'bad' };
  if (qtd < min) return { label: 'Abaixo do mínimo', tone: 'warn' };
  if (qtd === min) return { label: 'No mínimo', tone: 'warn' };
  return { label: 'OK', tone: 'ok' };
}

/** Largura da barra de estoque: o dobro do mínimo enche a barra (iw do protótipo), entre 4% e 100%. */
export function stockPercent(qtd: number, min: number) {
  return Math.max(4, Math.min(100, Math.round((qtd / Math.max(min * 2, 1)) * 100)));
}

/** Situação de uma conta a pagar (contaSt do protótipo, RN05). */
export function billStatus(c: { situacao: Situacao; dias: number }): Status {
  switch (c.situacao) {
    case 'paga':
      return { label: 'Paga', tone: 'ok' };
    case 'vencida':
      return { label: `Vencida há ${-c.dias} ${-c.dias === 1 ? 'dia' : 'dias'}`, tone: 'bad' };
    case 'vence_hoje':
      return { label: 'Vence hoje', tone: 'warn' };
    case 'vence_em_breve':
      return { label: `Vence em ${c.dias} ${c.dias === 1 ? 'dia' : 'dias'}`, tone: 'warn' };
    default:
      return { label: 'Em aberto', tone: 'info' };
  }
}

/** Cor do badge de cada perfil (cadastro de usuários). */
export const PERFIL_TONE = { Administrador: 'info', Financeiro: 'ok', Colaborador: 'neu' } as const satisfies Record<string, Tone>;
