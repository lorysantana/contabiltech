import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  /** card = cartão cinza com borda ("Repetir todo mês"); plain = sem moldura. */
  variant?: 'card' | 'plain';
  className?: string;
}

/** Interruptor 40 × 22 com rótulo e descrição; a linha inteira é clicável. */
export function Switch({ checked, onChange, label, description, variant = 'card', className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex items-center gap-[12px] text-left text-ink',
        variant === 'card' ? 'rounded-[8px] border border-solid border-border bg-table-head px-[14px] py-[12px]' : 'border-none bg-transparent p-0',
        className,
      )}
    >
      <span className={cn('relative h-[22px] w-[40px] shrink-0 rounded-[11px]', checked ? 'bg-primary' : 'bg-border-input')}>
        <span
          className={cn('absolute top-[2px] size-[18px] rounded-full bg-white shadow-knob transition-[left]', checked ? 'left-[20px]' : 'left-[2px]')}
        />
      </span>
      <span className="flex flex-col gap-[2px]">
        <span className="text-[14px] font-semibold">{label}</span>
        {description && <span className="text-[13px] text-muted">{description}</span>}
      </span>
    </button>
  );
}
