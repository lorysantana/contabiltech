/* Formatação em português das telas e do relatório em PDF (valores em centavos, datas ISO). */

const NUM = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** 125000 → "1.250,00". */
export function moneyField(cents: number) {
  return NUM.format(cents / 100);
}

/** 125000 → "R$ 1.250,00". */
export function brl(cents: number) {
  return `R$ ${moneyField(cents)}`;
}

/** Valor com sinal: "+ R$ 1.250,00" ou "− R$ 80,00" (sinal de menos tipográfico). */
export function signedBrl(cents: number) {
  return `${cents >= 0 ? '+ ' : '− '}${brl(Math.abs(cents))}`;
}

/** "2026-11-08" → "08/11/2026". */
export function dateBR(iso: string) {
  return iso ? iso.split('-').reverse().join('/') : '';
}

/** "2026-11" → "Novembro de 2026". */
export function mesLabel(ym: string) {
  return `${MESES[Number(ym.slice(5, 7)) - 1]} de ${ym.slice(0, 4)}`;
}
