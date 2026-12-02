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

const DIAS_SEMANA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

/** "2026-11-30" → "Segunda-feira, 30 de novembro de 2026" (data do cabeçalho). */
export function dataExtenso(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dia = DIAS_SEMANA[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${dia}, ${d} de ${MESES[m - 1].toLowerCase()} de ${y}`;
}

/** "2026-11" → "Novembro de 2026". */
export function mesLabel(ym: string) {
  return `${MESES[Number(ym.slice(5, 7)) - 1]} de ${ym.slice(0, 4)}`;
}

/** "2026-11" → "novembro". */
export function mesNome(ym: string) {
  return MESES[Number(ym.slice(5, 7)) - 1].toLowerCase();
}


/** Máscara do campo de valor: só dígitos, vira "1.250,00" enquanto digita. */
export function maskMoney(s: string) {
  const d = s.replace(/\D/g, '').replace(/^0+/, '');
  return d ? NUM.format(Number.parseInt(d, 10) / 100) : '';
}

/** "1.250,00" → 125000 centavos (0 se vazio). */
export function unmaskMoney(s: string) {
  return Number.parseInt(s.replace(/\D/g, ''), 10) || 0;
}

/** 125000 → "1.250,00", para preencher o campo de valor. */
export function moneyField(cents: number) {
  return NUM.format(cents / 100);
}

/** Só dígitos (quantidade e mínimo). */
export function digits(s: string) {
  return s.replace(/\D/g, '');
}

/** Plural simples: plural(1, 'dia', 'dias'). */
export function plural(n: number, one: string, many: string) {
  return n === 1 ? one : many;
}
