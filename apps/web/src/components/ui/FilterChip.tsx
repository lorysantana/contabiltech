import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

/** Pílula de filtro (grupos do estoque): borda neutra; a ativa fica branca com sombra. */
export function FilterChip({ active, className, type = 'button', ...rest }: FilterChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        'h-[32px] rounded-[16px] border border-solid border-border-input px-[12px] text-[13px] font-semibold whitespace-nowrap',
        active ? 'bg-white text-ink shadow-segment' : 'bg-transparent text-muted shadow-none',
        className,
      )}
      {...rest}
    />
  );
}
