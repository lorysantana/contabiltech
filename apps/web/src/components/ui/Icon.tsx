import type { CSSProperties, HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  /** Nome do ícone no Material Symbols Outlined (ex.: "receipt_long"). */
  name: string;
  /** Tamanho em px (font-size). Sem valor, herda do pai. */
  size?: number;
}

/**
 * Ícone do Material Symbols Outlined, igual ao protótipo (fonte estática peso 400). Como no
 * protótipo, só troca a família da fonte: altura de linha e peso vêm do elemento pai.
 * O nome vai num ::before (e não como texto) para que leitores de tela e o axe não
 * confundam a ligadura ("chevron_right") com o texto visível do botão.
 */
export function Icon({ name, size, className, style, ...rest }: IconProps) {
  const css: CSSProperties = { ...style };
  if (size) css.fontSize = size;
  return (
    <span
      aria-hidden="true"
      translate="no"
      data-icon={name}
      className={cn(
        'shrink-0 font-icon tracking-normal normal-case whitespace-nowrap select-none before:content-[attr(data-icon)]',
        className,
      )}
      style={css}
      {...rest}
    />
  );
}
