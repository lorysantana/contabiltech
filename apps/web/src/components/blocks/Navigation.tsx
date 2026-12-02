import { useState, type ReactNode } from 'react';
import mark from '@/assets/brand/erm-mark.svg';
import { cn } from '@/lib/cn';
import type { Perfil } from '@/lib/types';
import { SECTIONS, SECTIONS_BY_PERFIL, type SectionKey } from './constants';
import { Avatar } from '../ui/Avatar';
import { Icon } from '../ui/Icon';

export interface SidebarUser {
  nome: string;
  email: string;
  perfil: Perfil;
}

export interface SidebarProps {
  user: SidebarUser;
  active: SectionKey;
  onNavigate?: (key: SectionKey) => void;
  /** Contadores ao lado do item: contas vencidas (vermelho) e itens em baixa (âmbar). */
  badges?: Partial<Record<SectionKey, number>>;
  onLogout?: () => void;
  /** Abre o menu do usuário de início (stories). */
  defaultMenuOpen?: boolean;
  className?: string;
}

const BADGE_TONE: Partial<Record<SectionKey, string>> = {
  contas: 'bg-badge-bad text-white',
  mant: 'bg-badge-warn text-sidebar',
};

/** Navegação lateral escura (248 px + padding = 276, content-box como no protótipo): marca, seções do perfil e cartão do usuário com "Sair". */
export function Sidebar({ user, active, onNavigate, badges = {}, onLogout, defaultMenuOpen = false, className }: SidebarProps) {
  const [menu, setMenu] = useState(defaultMenuOpen);
  const items = SECTIONS.filter((s) => SECTIONS_BY_PERFIL[user.perfil].includes(s.key));
  return (
    <aside className={cn('box-content flex w-[248px] shrink-0 flex-col gap-[28px] bg-sidebar px-[14px] pt-[20px] pb-[16px]', className)}>
      <div className="flex flex-col gap-[8px] px-[8px] pt-[4px]">
        <img src={mark} alt="ERM" className="block h-[52px] w-auto self-start" />
        <span className="text-[12px] font-semibold tracking-[.04em] whitespace-nowrap text-sidebar-strong uppercase">Escritório Rural de Maringá</span>
      </div>
      <nav className="flex flex-col gap-[4px]">
        {items.map((n) => {
          const on = n.key === active;
          const count = badges[n.key] ?? 0;
          return (
            <button
              key={n.key}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => onNavigate?.(n.key)}
              className={cn(
                'flex h-[42px] items-center gap-[12px] rounded-[6px] border-none px-[12px] text-left text-[15px] font-medium',
                on ? 'bg-primary text-white' : 'bg-transparent text-sidebar-text hover:bg-[rgba(255,255,255,.07)]',
              )}
            >
              <Icon name={n.icon} size={21} />
              <span className="flex-1">{n.label}</span>
              {count > 0 && (
                <span className={cn('box-content flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] px-[6px] text-[12px] font-bold', BADGE_TONE[n.key] ?? 'bg-badge-warn text-sidebar')}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="flex-1" />
      <div className="relative">
        {menu && (
          <div className="absolute right-0 bottom-[62px] left-0 flex flex-col rounded-[8px] bg-white p-[6px] shadow-menu">
            <div className="flex flex-col gap-[2px] border-b border-solid border-divider px-[10px] pt-[10px] pb-[12px]">
              <span className="text-[14px] font-semibold">{user.nome}</span>
              <span className="text-[13px] text-muted">{user.email}</span>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="mt-[4px] flex h-[40px] items-center gap-[10px] rounded-[6px] border-none bg-transparent px-[10px] text-[14px] font-semibold text-bad hover:bg-bad-soft"
            >
              <Icon name="logout" size={20} />
              Sair do sistema
            </button>
          </div>
        )}
        <button
          type="button"
          aria-expanded={menu}
          aria-label={`Menu de ${user.nome}`}
          onClick={() => setMenu((v) => !v)}
          className="flex w-full items-center gap-[10px] rounded-[8px] border-none bg-[rgba(255,255,255,.05)] p-[10px] text-left hover:bg-[rgba(255,255,255,.1)]"
        >
          <Avatar name={user.nome} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[14px] font-semibold text-white">{user.nome}</span>
            <span className="text-[12px] text-sidebar-muted">{user.perfil}</span>
          </span>
          <Icon name="unfold_more" size={20} className="text-sidebar-muted" />
        </button>
      </div>
    </aside>
  );
}

export interface PageHeaderProps {
  crumb: string;
  title: string;
  /** Data por extenso ("Segunda-feira, 30 de novembro de 2026"). */
  date?: string;
  /** Botões de ação da tela. */
  actions?: ReactNode;
}

/** Cabeçalho branco de 76 px: crumb em caixa alta, título e, à direita, data e ações. */
export function PageHeader({ crumb, title, date, actions }: PageHeaderProps) {
  return (
    <header className="box-content flex h-[76px] shrink-0 items-center justify-between gap-[24px] border-b border-solid border-border bg-white px-[32px]">
      <div className="flex flex-col gap-[2px]">
        <span className="text-[12px] font-semibold tracking-[.08em] text-muted uppercase">{crumb}</span>
        <h1 className="m-0 font-display text-[30px] leading-none font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-[10px]">
        {date && <span className="mr-[8px] text-[14px] text-muted">{date}</span>}
        {actions}
      </div>
    </header>
  );
}

export interface AppLayoutProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Moldura do app: sidebar à esquerda, cabeçalho e conteúdo com rolagem (padding 28/32/40). */
export function AppLayout({ sidebar, header, children, className }: AppLayoutProps) {
  return (
    <div className={cn('flex bg-app', className)}>
      {sidebar}
      <main className="flex min-w-0 flex-1 flex-col">
        {header}
        <div className="min-h-0 flex-1 overflow-y-auto px-[32px] pt-[28px] pb-[40px]">{children}</div>
      </main>
    </div>
  );
}
