import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import type { Option } from '@/lib/types';
import { Icon } from './Icon';

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: Option[];
  /** sm = filtros das telas (38 px); md = formulários dos modais (42 px). */
  size?: 'sm' | 'md';
  invalid?: boolean;
}

/** Select nativo sem a seta do navegador; o chevron (expand_more) fica por cima, à direita. */
export function Select({ options, size = 'md', invalid, className, ...rest }: SelectProps) {
  const sm = size === 'sm';
  return (
    <div className={cn('relative flex', className)}>
      <select
        aria-invalid={invalid || undefined}
        className={cn(
          'flex-1 appearance-none rounded-[6px] border border-solid border-border-input bg-white pr-[36px] pl-[12px] font-normal text-ink focus:border-primary focus:shadow-focus aria-invalid:border-bad',
          sm ? 'h-[38px] cursor-pointer text-[14px]' : 'h-[42px] text-[15px]',
        )}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="expand_more"
        size={20}
        className={cn('pointer-events-none absolute text-muted', sm ? 'top-[8px] right-[8px]' : 'top-[10px] right-[10px]')}
      />
    </div>
  );
}
