const SAO_PAULO = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Dia (aaaa-mm-dd) em São Paulo. O servidor da Vercel roda em UTC, onde o dia vira às 21h daqui. */
export function hojeEmSaoPaulo(agora: Date) {
  const p = Object.fromEntries(SAO_PAULO.formatToParts(agora).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
