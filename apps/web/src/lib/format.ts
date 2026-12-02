/* Formatação usada nas telas do protótipo (valores em centavos, datas ISO aaaa-mm-dd). */

const NUM = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** 125000 → "R$ 1.250,00". */
export function brl(cents: number) {
  return `R$ ${NUM.format(cents / 100)}`;
}

/** Valor com sinal: "+ R$ 1.250,00" ou "− R$ 80,00" (sinal de menos tipográfico). */
export function signedBrl(cents: number) {
  return `${cents >= 0 ? '+ ' : '− '}${brl(Math.abs(cents))}`;
}

/** "2026-11-08" → "08/11/2026". */
export function dateBR(iso: string) {
  return iso ? iso.split('-').reverse().join('/') : '';
}

/** "2026-11-08" → { day: "08", mon: "NOV" }, para a caixinha de data das próximas contas. */
export function dayMonth(iso: string) {
  return { day: iso.slice(8, 10), mon: MESES[Number(iso.slice(5, 7)) - 1].slice(0, 3).toUpperCase() };
}

/** Iniciais do nome: "Marta Oliveira" → "MO". */
export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
