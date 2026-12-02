import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LoginPanel } from './Auth';

const meta = {
  title: 'Blocos/Login',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const box = 'h-[900px] w-[1440px]';

export const Login: Story = {
  name: 'LoginPanel',
  render: () => <LoginPanel className={box} onSubmit={fn()} testAccess={{ email: 'marta@escritoriorural.com.br', senha: 'erm2026' }} />,
};

export const ComErro: Story = {
  name: 'LoginPanel com erro',
  render: () => <LoginPanel className={box} defaultEmail="marta@escritoriorural.com.br" defaultPassword="errada" error="E-mail ou senha incorretos." onSubmit={fn()} />,
};

export const EsqueciASenha: Story = {
  name: 'LoginPanel · esqueci a senha',
  render: () => <LoginPanel className={box} defaultShowReset onSubmit={fn()} />,
};
