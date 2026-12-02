/** Tons de status do protótipo (TONE): verde, vermelho, âmbar, azul e neutro. */
export type Tone = 'ok' | 'bad' | 'warn' | 'info' | 'neu';

/** Entrada (E) ou saída (S) de caixa. */
export type EntryKind = 'E' | 'S';

/** Perfis de acesso (RN01). */
export type Perfil = 'Administrador' | 'Financeiro' | 'Colaborador';

/** Opção de select ou de segmentado. */
export interface Option<T extends string = string> {
  value: T;
  label: string;
}

/** Rótulo + tom, como os badges de situação. */
export interface Status {
  label: string;
  tone: Tone;
}
