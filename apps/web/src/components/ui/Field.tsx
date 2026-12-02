import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FieldProps {
  label: ReactNode;
  /** Mostra "opcional" em cinza depois do rótulo. */
  optional?: boolean;
  /** Texto de apoio abaixo do campo (12 px, cinza). */
  hint?: ReactNode;
  /** Mensagem de erro abaixo do campo (12 px, vermelho). */
  error?: string;
  /** sm = formulários dos modais (13 px); md = login (14 px, gap 6). */
  size?: 'sm' | 'md';
  /** Usa <div> em vez de <label> (ex.: quando o conteúdo é um segmentado). */
  asGroup?: boolean;
  children: ReactNode;
  className?: string;
}

/** Rótulo em cima, campo e, por último, dica ou erro. O <label> envolve o campo. */
export function Field({ label, optional, hint, error, size = 'sm', asGroup, children, className }: FieldProps) {
  const Tag = asGroup ? 'div' : 'label';
  return (
    <Tag className={cn('flex flex-col gap-[6px] font-semibold text-ink-2', size === 'sm' ? 'text-[13px]' : 'text-[14px]', className)}>
      <span>
        {label}
        {optional && <span className="font-normal text-muted"> opcional</span>}
      </span>
      {children}
      {hint && <span className="text-[12px] leading-[1.45] font-normal text-muted">{hint}</span>}
      {error && <span className="text-[12px] font-medium text-bad">{error}</span>}
    </Tag>
  );
}
