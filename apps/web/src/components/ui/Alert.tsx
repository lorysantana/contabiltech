import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export interface AlertProps {
  /** bad = erro de login; info = avisos azuis. */
  tone?: 'bad' | 'info';
  /** sm = aviso dentro de modal (13 px). */
  size?: 'md' | 'sm';
  children: ReactNode;
  className?: string;
}

/** Faixa de aviso com ícone, raio 6. */
export function Alert({ tone = 'info', size = 'md', children, className }: AlertProps) {
  const bad = tone === 'bad';
  return (
    <div
      role={bad ? 'alert' : 'status'}
      className={cn(
        'flex gap-[8px] rounded-[6px] px-[12px] py-[10px]',
        size === 'md' ? 'text-[14px]' : 'text-[13px]',
        bad ? 'items-center bg-bad-soft font-medium text-bad' : 'bg-info-soft leading-[1.45] text-info',
        className,
      )}
    >
      <Icon name={bad ? 'error' : 'info'} size={size === 'md' ? 20 : 19} />
      <span>{children}</span>
    </div>
  );
}
