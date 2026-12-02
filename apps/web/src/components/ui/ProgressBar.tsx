import { cn } from '@/lib/cn';
import { BAR_CLASS } from '@/lib/tones';
import type { Tone } from '@/lib/types';

export interface ProgressBarProps {
  /** Preenchimento em % (0 a 100). */
  value: number;
  tone?: Tone;
  /** 6 px (estoque) ou 8 px (relatórios). */
  height?: 6 | 8;
  /** Texto para leitores de tela. */
  label?: string;
  className?: string;
}

/** Barra horizontal sobre trilho cinza; o raio é metade da altura. */
export function ProgressBar({ value, tone = 'ok', height = 6, label, className }: ProgressBarProps) {
  const r = height === 6 ? 'rounded-[3px]' : 'rounded-[4px]';
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('overflow-hidden bg-bar-track', height === 6 ? 'h-[6px]' : 'h-[8px]', r, className)}
    >
      <div className={cn('h-full', r, BAR_CLASS[tone])} style={{ width: `${value}%` }} />
    </div>
  );
}
