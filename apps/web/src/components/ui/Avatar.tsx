import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

export interface AvatarProps {
  name: string;
  /** primary = cartão do usuário na sidebar (36 px, azul); soft = lista de usuários (32 px). */
  variant?: 'primary' | 'soft';
  className?: string;
}

/** Círculo com as iniciais. */
export function Avatar({ name, variant = 'primary', className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-bold',
        variant === 'primary' ? 'size-[36px] bg-primary text-[14px] text-white' : 'size-[32px] bg-info-soft text-[13px] text-info',
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
