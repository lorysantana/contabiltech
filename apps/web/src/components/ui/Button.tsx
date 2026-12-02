import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

/*
 * Botão de texto do protótipo. Todos têm raio 6 e peso 600; as alturas são as usadas nas
 * telas (32 a 46 px). Usos que diferem no protótipo passam className, e as stories mostram
 * cada caso.
 */
const buttonVariants = cva('inline-flex items-center justify-center whitespace-nowrap font-semibold', {
  variants: {
    variant: {
      /** Azul, ação principal (Nova saída, Salvar, Entrar). */
      primary: 'border-none bg-primary text-white hover:bg-primary-ink',
      /** Branco com borda neutra (Nova entrada, Cancelar, Exportar CSV). */
      outline: 'border border-solid border-border-input bg-white text-ink hover:border-primary hover:text-primary-ink',
      /** Branco com borda e texto azul (Pagar, Repor, Ver lançamento). */
      'outline-primary': 'border border-solid border-border-input bg-white text-primary-ink hover:border-primary hover:bg-info-soft',
      /** Vermelho, confirma uma exclusão. */
      danger: 'border-none bg-danger text-white',
      /** Só texto vermelho com ícone (Excluir no detalhe). */
      'ghost-danger': 'border-none bg-transparent text-bad',
      /** Só texto azul (Ver todos, Esqueci minha senha, Limpar filtros). */
      link: 'border-none bg-transparent text-primary-ink',
    },
    size: {
      auto: 'p-0',
      h32: 'h-[32px] gap-[4px] rounded-[6px] px-[12px] text-[13px]',
      h38: 'h-[38px] gap-[6px] rounded-[6px] px-[14px] text-[14px]',
      h40: 'h-[40px] gap-[6px] rounded-[6px] px-[16px] text-[14px]',
      h46: 'h-[46px] gap-[6px] rounded-[6px] px-[16px] text-[16px]',
    },
    block: { true: 'w-full', false: '' },
  },
  defaultVariants: { variant: 'primary', size: 'h38', block: false },
});

const ICON_SIZE: Record<string, number> = { auto: 19, h32: 18, h38: 19, h40: 19, h46: 20 };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Ícone à esquerda (Material Symbols). */
  icon?: string;
  /** Tamanho do ícone em px. O padrão depende da altura do botão. */
  iconSize?: number;
  /** Classes do ícone, ex.: a seta verde de "Nova entrada". */
  iconClassName?: string;
}

export function Button({ variant, size, block, icon, iconSize, iconClassName, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size, block }), className)} {...rest}>
      {icon && <Icon name={icon} size={iconSize ?? ICON_SIZE[size ?? 'h38']} className={iconClassName} />}
      {children}
    </button>
  );
}
