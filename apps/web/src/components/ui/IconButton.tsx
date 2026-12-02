import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

const iconButtonVariants = cva('inline-flex shrink-0 items-center justify-center rounded-[6px] border-none bg-transparent p-0', {
  variants: {
    variant: {
      /** Cinza escuro (editar, fechar). */
      neutral: 'text-neu',
      /** Vermelho (excluir). */
      danger: 'text-bad',
      /** Cinza (mostrar senha). */
      muted: 'text-muted',
    },
    size: {
      /** Ações das linhas de tabela. */
      32: 'size-[32px] text-[19px]',
      /** Fechar do modal. */
      34: 'size-[34px] text-[22px]',
      /** Olho do campo de senha. */
      36: 'size-[36px] text-[22px]',
    },
  },
  defaultVariants: { variant: 'neutral', size: 32 },
});

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    VariantProps<typeof iconButtonVariants> {
  /** Nome do ícone (Material Symbols). */
  icon: string;
  /** Texto para leitores de tela (o botão só mostra o ícone). */
  label: string;
}

export function IconButton({ icon, label, variant, size, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} title={label} className={cn(iconButtonVariants({ variant, size }), className)} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
