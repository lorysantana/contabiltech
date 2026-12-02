import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button } from './Button';

/** Cartão branco com borda, raio 8. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-[8px] border border-solid border-border bg-white', className)} {...rest} />;
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Link à direita ("Ver todos"). */
  action?: { label: string; onClick?: () => void };
  /** Conteúdo extra à direita (ex.: legenda do gráfico). */
  aside?: ReactNode;
}

/** Cabeçalho de cartão: título em Barlow Condensed 21 e ação à direita. */
export function CardHeader({ title, action, aside, className, ...rest }: CardHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between border-b border-solid border-divider px-[20px] py-[16px]', className)} {...rest}>
      <span className="font-display text-[21px] font-semibold">{title}</span>
      {aside}
      {action && (
        <Button variant="link" size="auto" className="text-[14px]" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
