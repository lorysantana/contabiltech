import { useState, type FormEvent } from 'react';
import logo from '@/assets/brand/erm-logo.svg';
import { cn } from '@/lib/cn';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { PasswordInput, TextInput } from '../ui/TextInput';

export interface LoginPanelProps {
  /** Mensagem de erro do login (e-mail ou senha incorretos). */
  error?: string;
  /** Nome de quem administra o sistema, citado no aviso de "Esqueci minha senha". */
  adminName?: string;
  /** Mostra o aviso de redefinição de início (stories). */
  defaultShowReset?: boolean;
  defaultEmail?: string;
  defaultPassword?: string;
  onSubmit?: (email: string, senha: string) => void;
  /** Chamado ao digitar no e-mail ou na senha (a tela apaga o erro, como no protótipo). */
  onEdit?: () => void;
  /** Preenche um acesso de teste (só no protótipo e em desenvolvimento). */
  testAccess?: { email: string; senha: string };
  className?: string;
}

/** Tela de entrada: painel escuro com a marca à esquerda e formulário de 540 px à direita. */
export function LoginPanel({
  error,
  adminName = 'Marta Oliveira',
  defaultShowReset = false,
  defaultEmail = '',
  defaultPassword = '',
  onSubmit,
  onEdit,
  testAccess,
  className,
}: LoginPanelProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [senha, setSenha] = useState(defaultPassword);
  const [reset, setReset] = useState(defaultShowReset);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(email, senha);
  };

  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)_540px]', className)}>
      <div className="flex flex-col justify-between bg-sidebar px-[56px] py-[48px]">
        <div className="flex items-center gap-[10px] text-[13px] font-semibold tracking-[.1em] text-sidebar-muted uppercase">
          <span className="size-[8px] rounded-full bg-accent" />
          Sistema interno
        </div>
        <div className="flex flex-col gap-[36px]">
          <img src={logo} alt="ERM · Escritório Rural de Maringá" className="block h-auto w-full max-w-[560px]" />
          <div className="flex max-w-[600px] flex-col gap-[12px]">
            <div className="font-display text-[46px] leading-[1.05] font-semibold text-white">Gestão financeira interna</div>
            <div className="text-[18px] leading-[1.5] text-pretty text-sidebar-text">
              Entradas, saídas, contas a pagar e mantimentos do escritório num só lugar — sem planilhas e sem papel.
            </div>
          </div>
        </div>
        <div className="text-[13px] text-subtle">Escritório Rural de Maringá · Maringá, PR</div>
      </div>
      <form onSubmit={submit} className="flex flex-col justify-center gap-[28px] bg-white px-[72px]">
        <div className="flex flex-col gap-[6px]">
          <h1 className="m-0 font-display text-[36px] font-semibold">Entrar</h1>
          <div className="text-[15px] text-muted">Use o e-mail cadastrado pelo administrador do escritório.</div>
        </div>
        <div className="flex flex-col gap-[18px]">
          <Field label="E-mail" size="md">
            <TextInput type="email" size="lg" value={email} onChange={(e) => {
                setEmail(e.target.value);
                onEdit?.();
              }} placeholder="nome@escritoriorural.com.br" autoComplete="username" />
          </Field>
          <Field label="Senha" size="md">
            <PasswordInput value={senha} onChange={(e) => {
                setSenha(e.target.value);
                onEdit?.();
              }} placeholder="Sua senha" autoComplete="current-password" />
          </Field>
          {error && <Alert tone="bad">{error}</Alert>}
        </div>
        <div className="flex flex-col gap-[14px]">
          <Button type="submit" size="h46" block>
            Entrar
          </Button>
          <div className="flex items-center justify-between">
            <Button variant="link" size="auto" className="text-[14px]" onClick={() => setReset((v) => !v)}>
              Esqueci minha senha
            </Button>
            {testAccess && (
              <Button
                variant="link"
                size="auto"
                className="text-[13px] font-normal text-muted"
                onClick={() => {
                  setEmail(testAccess.email);
                  setSenha(testAccess.senha);
                  onEdit?.();
                }}
              >
                Preencher acesso de teste
              </Button>
            )}
          </div>
          {reset && (
            <Alert>
              A redefinição é feita pelo administrador do sistema. Fale com a {adminName} para receber uma nova senha provisória.
            </Alert>
          )}
        </div>
      </form>
    </div>
  );
}
