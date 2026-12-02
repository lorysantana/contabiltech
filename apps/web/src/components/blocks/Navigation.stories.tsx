import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { HOJE, USERS } from '@/mocks/sample';
import { Button } from '../ui/Button';
import { SECTIONS, type SectionKey } from './constants';
import { AppLayout, PageHeader, Sidebar } from './Navigation';

const meta = {
  title: 'Blocos/Navegação',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const BADGES = { contas: 2, mant: 3 };

function SidebarDemo({ user = USERS[0], menu = false }: { user?: (typeof USERS)[number]; menu?: boolean }) {
  const [active, setActive] = useState<SectionKey>('painel');
  return (
    <div className="flex h-[900px]">
      <Sidebar user={user} active={active} onNavigate={setActive} badges={BADGES} defaultMenuOpen={menu} onLogout={fn()} />
    </div>
  );
}

export const MenuLateral: Story = { name: 'Sidebar (Administrador)', render: () => <SidebarDemo /> };
export const MenuColaborador: Story = { name: 'Sidebar (Colaborador)', render: () => <SidebarDemo user={USERS[2]} /> };
export const MenuDoUsuario: Story = { name: 'Sidebar com menu do usuário', render: () => <SidebarDemo menu /> };

export const Cabecalho: Story = {
  name: 'PageHeader',
  render: () => (
    <div className="flex w-[1192px] flex-col gap-[16px]">
      <PageHeader
        crumb="Visão geral"
        title="Painel"
        date={HOJE}
        actions={
          <>
            <Button variant="outline" icon="south_west" iconClassName="text-ok">
              Nova entrada
            </Button>
            <Button icon="north_east">Nova saída</Button>
          </>
        }
      />
      <PageHeader crumb="Financeiro" title="Contas a pagar" date={HOJE} actions={<Button icon="add">Nova conta</Button>} />
      <PageHeader
        crumb="Análise"
        title="Relatórios"
        date={HOJE}
        actions={
          <>
            <Button variant="outline" icon="table_view">
              Exportar CSV
            </Button>
            <Button icon="picture_as_pdf">Exportar PDF</Button>
          </>
        }
      />
    </div>
  ),
};

function ShellDemo() {
  const [active, setActive] = useState<SectionKey>('lanc');
  const s = SECTIONS.find((x) => x.key === active)!;
  return (
    <AppLayout
      className="h-[900px] w-[1440px]"
      sidebar={<Sidebar user={USERS[0]} active={active} onNavigate={setActive} badges={BADGES} />}
      header={<PageHeader crumb={s.crumb} title={s.title} date={HOJE} />}
    >
      <div className="grid h-[240px] place-items-center rounded-[8px] border border-dashed border-border-input text-[14px] text-muted">Conteúdo da tela {s.title}</div>
    </AppLayout>
  );
}

export const Moldura: Story = { name: 'AppLayout (1440 × 900)', parameters: { layout: 'fullscreen' }, render: () => <ShellDemo /> };
