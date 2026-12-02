import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export interface ToastProps {
  children: ReactNode;
  className?: string;
}

/** Confirmação escura no canto inferior direito, com o check ciano. */
export function Toast({ children, className }: ToastProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex max-w-[520px] items-center gap-[12px] rounded-[8px] bg-sidebar px-[18px] py-[14px] text-[15px] font-medium text-white shadow-toast',
        className,
      )}
    >
      <Icon name="check_circle" size={22} className="text-accent" />
      {children}
    </div>
  );
}
