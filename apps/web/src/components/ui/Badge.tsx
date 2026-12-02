import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { TONE_CLASS } from '@/lib/tones';
import type { Tone } from '@/lib/types';

const SIZE = {
  /** Próximas contas no painel. */
  20: 'h-[20px] px-[7px] text-[12px] font-semibold',
  /** Situação nas tabelas e no detalhe. */
  22: 'h-[22px] px-[8px] text-[12px] font-semibold',
  /** Categoria na tabela de lançamentos (neutro, peso 500). */
  24: 'h-[24px] max-w-full overflow-hidden px-[8px] text-[13px] font-medium text-ellipsis',
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  size?: keyof typeof SIZE;
}

/** Etiqueta de situação: fundo suave e texto no tom, raio 4. */
export function Badge({ tone = 'neu', size = 22, className, ...rest }: BadgeProps) {
  return <span className={cn('inline-flex items-center rounded-[4px] whitespace-nowrap', SIZE[size], TONE_CLASS[tone], className)} {...rest} />;
}
