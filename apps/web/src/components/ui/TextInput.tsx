import { cva, type VariantProps } from 'class-variance-authority';
import { useState, type InputHTMLAttributes, type Ref, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

/**
 * Campo base: borda neutra, raio 6; com foco, borda azul e anel suave; com erro, borda vermelha.
 * As alturas somam a borda: no protótipo os inputs são content-box (42 + 2 = 44 px).
 */
const inputVariants = cva(
  'w-full rounded-[6px] border border-solid border-border-input bg-white font-normal text-ink focus:border-primary focus:shadow-focus aria-invalid:border-bad',
  {
    variants: {
      size: {
        /** Filtros das telas. */
        sm: 'h-[40px] px-[12px] text-[14px]',
        /** Formulários dos modais. */
        md: 'h-[44px] px-[12px] text-[15px]',
        /** Login. */
        lg: 'h-[46px] px-[14px] text-[16px]',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof inputVariants> {
  /** Marca o campo com erro (borda vermelha). */
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** Texto, e-mail, número ou data (type="date"). */
export function TextInput({ size, invalid, className, ...rest }: TextInputProps) {
  return <input aria-invalid={invalid || undefined} className={cn(inputVariants({ size }), className)} {...rest} />;
}

/** Senha com o olho para mostrar ou esconder (login). */
export function PasswordInput({ size = 'lg', className, ...rest }: Omit<TextInputProps, 'type'>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative flex">
      <TextInput type={show ? 'text' : 'password'} size={size} className={cn('flex-1 pr-[48px]', className)} {...rest} />
      <IconButton
        icon={show ? 'visibility_off' : 'visibility'}
        label={show ? 'Esconder senha' : 'Mostrar senha'}
        variant="muted"
        size={36}
        className="absolute top-[4px] right-[4px]"
        onClick={() => setShow((v) => !v)}
      />
    </div>
  );
}

/** Valor em reais: prefixo "R$" à esquerda e número alinhado à direita. */
export function MoneyInput({ className, ...rest }: Omit<TextInputProps, 'size'>) {
  return (
    <div className="relative flex">
      <span className="absolute top-[11px] left-[12px] text-[15px] font-medium text-muted">R$</span>
      <TextInput inputMode="numeric" placeholder="0,00" className={cn('flex-1 pl-[40px] text-right tabular-nums', className)} {...rest} />
    </div>
  );
}

/** Busca com lupa à esquerda (filtro de lançamentos). */
export function SearchField({ className, ...rest }: Omit<TextInputProps, 'size' | 'type'>) {
  return (
    <div className={cn('relative flex min-w-[220px] flex-1', className)}>
      <Icon name="search" size={20} className="pointer-events-none absolute top-[9px] left-[10px] text-muted" />
      <TextInput size="sm" className="flex-1 pl-[38px]" {...rest} />
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** Observação: várias linhas, redimensiona na vertical. */
export function Textarea({ invalid, className, rows = 2, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full resize-y rounded-[6px] border border-solid border-border-input bg-white px-[12px] py-[10px] text-[15px] font-normal text-ink focus:border-primary focus:shadow-focus aria-invalid:border-bad',
        className,
      )}
      {...rest}
    />
  );
}
