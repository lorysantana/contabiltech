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
