import { cn } from '@/lib/cn';
import type { Option } from '@/lib/types';

export interface SegmentedControlProps<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** md = filtros das telas (padding 16); wide = tipo nos formulários (padding 18). */
  size?: 'md' | 'wide';
  /** Nome do grupo para leitores de tela. */
  label?: string;
  className?: string;
}

/** Abas de filtro: o item ativo fica branco com sombra sobre um trilho cinza. */
export function SegmentedControl<T extends string>({ options, value, onChange, size = 'md', label, className }: SegmentedControlProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex gap-[2px] self-start rounded-[7px] bg-track p-[3px]', className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-[32px] rounded-[5px] border-none text-[14px] font-semibold whitespace-nowrap',
              size === 'md' ? 'px-[16px]' : 'px-[18px]',
              on ? 'bg-white text-ink shadow-segment' : 'bg-transparent text-muted shadow-none',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
