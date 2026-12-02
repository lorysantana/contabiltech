import { useEffect, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconButton } from './IconButton';

export interface ModalProps {
  /** Nome do diálogo para leitores de tela. */
  label: string;
  onClose?: () => void;
  children: ReactNode;
  /** Sem o fundo escuro, para mostrar o painel solto (stories). */
  inline?: boolean;
  className?: string;
}

/** Painel de 580 px sobre fundo escuro; fecha no clique fora e no Esc. */
export function Modal({ label, onClose, children, inline, className }: ModalProps) {
  useEffect(() => {
    if (inline || !onClose) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inline, onClose]);

  const panel = (
    <div
      role="dialog"
      aria-modal={!inline}
      aria-label={label}
      onClick={(e) => e.stopPropagation()}
      className={cn('flex max-h-[820px] w-[580px] flex-col overflow-hidden rounded-[10px] bg-white shadow-modal', className)}
    >
      {children}
    </div>
  );
  if (inline) return panel;
  return (
    <div onClick={onClose} className="fixed inset-0 z-20 flex items-center justify-center bg-[rgba(20,28,36,.5)]">
      {panel}
    </div>
  );
}

export interface ModalHeaderProps {
  title: ReactNode;
  onClose?: () => void;
}

/** Título em Barlow Condensed 24 e botão de fechar. */
export function ModalHeader({ title, onClose }: ModalHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-solid border-divider px-[24px] py-[18px]">
      <span className="font-display text-[24px] font-semibold">{title}</span>
      {onClose && <IconButton icon="close" label="Fechar" size={34} onClick={onClose} />}
    </div>
  );
}

/** Corpo com rolagem; formulários usam gap 16 e o detalhe usa gap 18. */
export function ModalBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-[16px] overflow-y-auto px-[24px] py-[20px]', className)} {...rest} />;
}

/** Rodapé com os botões alinhados à direita. */
export function ModalFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex justify-end gap-[10px] border-t border-solid border-divider px-[24px] py-[16px]', className)} {...rest} />;
}
