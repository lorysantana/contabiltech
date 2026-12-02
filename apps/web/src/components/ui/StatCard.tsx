import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface StatCardProps {
  label: string;
  value: ReactNode;
  /** Linha de apoio abaixo do valor. */
  foot?: ReactNode;
  /** lg = indicadores do painel (36 px); md = demais telas (30 px). */
  size?: 'lg' | 'md';
  /** dark = saldo em caixa (fundo escuro, rodapé ciano). */
  variant?: 'light' | 'dark';
  /** Cor do valor, ex.: text-ok para entradas. */
  valueClassName?: string;
  /** Classes do rodapé (no painel, o rodapé do saldo é peso 600). */
  footClassName?: string;
  /** Clicável: vira botão com hover de borda azul. */
  onClick?: () => void;
  className?: string;
}

/** Indicador: rótulo em caixa alta, valor grande em Barlow Condensed e rodapé. */
export function StatCard({ label, value, foot, size = 'md', variant = 'light', valueClassName, footClassName, onClick, className }: StatCardProps) {
  const dark = variant === 'dark';
  const cls = cn(
    'flex flex-col rounded-[8px] px-[20px] text-left',
    size === 'lg' ? 'gap-[6px] py-[18px]' : 'gap-[4px] py-[16px]',
    dark ? 'border-none bg-sidebar text-white' : 'border border-solid border-border bg-white text-ink',
    onClick && !dark && 'hover:border-primary',
    className,
  );
  const body = (
    <>
      <span className={cn('text-[13px] font-semibold tracking-[.06em] uppercase', dark ? 'text-sidebar-muted' : 'text-muted')}>{label}</span>
      <span className={cn('font-display font-semibold', size === 'lg' ? 'text-[36px] leading-[1.05]' : 'text-[30px]', dark && 'text-white', valueClassName)}>
        {value}
      </span>
      {foot && <span className={cn('text-[13px]', dark ? 'text-accent' : 'text-muted', footClassName)}>{foot}</span>}
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}
