import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { Button } from './Button';
import { IconButton } from './IconButton';

const meta = {
  title: 'Primitivos/Button',
  component: Button,
  args: { children: 'Nova saída', variant: 'primary', size: 'h38', icon: 'north_east', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'outline', 'outline-primary', 'danger', 'ghost-danger', 'link'] },
    size: { control: 'select', options: ['auto', 'h32', 'h38', 'h40', 'h46'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-[8px]">
    <span className="text-[13px] font-semibold text-muted">{title}</span>
    <div className="flex flex-wrap items-center gap-[10px]">{children}</div>
  </div>
);

/** Cada botão exatamente como aparece numa tela do protótipo. */
export const UsosNoPrototipo: Story = {
  name: 'Usos no protótipo',
  render: () => (
    <div className="flex w-[560px] flex-col gap-[20px]">
      <Row title="Cabeçalho das telas (h38)">
        <Button variant="outline" icon="south_west" iconClassName="text-ok">
          Nova entrada
        </Button>
        <Button icon="north_east">Nova saída</Button>
        <Button icon="add">Nova conta</Button>
        <Button variant="outline" icon="add">
          Novo item
        </Button>
        <Button icon="sync_alt">Registrar movimentação</Button>
        <Button variant="outline" icon="table_view">
          Exportar CSV
        </Button>
        <Button icon="picture_as_pdf">Exportar PDF</Button>
      </Row>
      <Row title="Linhas e listas (h32)">
        <Button size="h32">Pagar</Button>
        <Button size="h32" variant="outline-primary">
          Pagar
        </Button>
        <Button size="h32" variant="outline-primary">
          Repor
        </Button>
        <Button size="h32" variant="outline-primary">
          Ver lançamento
        </Button>
        <Button size="h32" variant="outline" icon="remove" className="px-[10px]">
          Usar
        </Button>
        <Button size="h32" variant="outline-primary" icon="add" className="px-[10px]">
          Repor
        </Button>
      </Row>
      <Row title="Modais (h40)">
        <Button size="h40" variant="ghost-danger" icon="delete" className="px-[14px]">
          Excluir
        </Button>
        <Button size="h40" variant="outline">
          Cancelar
        </Button>
        <Button size="h40" className="px-[18px]">
          Salvar lançamento
        </Button>
        <Button size="h40" variant="danger">
          Excluir
        </Button>
      </Row>
      <Row title="Login (h46) e links">
        <Button size="h46" type="submit" block>
          Entrar
        </Button>
        <Button variant="link" size="auto" className="text-[14px]">
          Esqueci minha senha
        </Button>
        <Button variant="link" size="auto" className="text-[14px]">
          Ver todos
        </Button>
        <Button variant="link" className="px-[12px] text-[14px]">
          Limpar filtros
        </Button>
      </Row>
    </div>
  ),
};

export const BotoesDeIcone: Story = {
  name: 'IconButton',
  render: () => (
    <div className="flex items-center gap-[16px]">
      <IconButton icon="edit" label="Editar" />
      <IconButton icon="delete" label="Excluir" variant="danger" />
      <IconButton icon="close" label="Fechar" size={34} />
      <IconButton icon="visibility" label="Mostrar senha" variant="muted" size={36} />
    </div>
  ),
};
