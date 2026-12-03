import { useState, type FormEvent, type ReactNode } from 'react';
import logo from '@/assets/brand/erm-logo.svg';
import { cn } from '@/lib/cn';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { PasswordInput, TextInput } from '../ui/TextInput';

/** Moldura do login e da troca de senha: painel escuro com a marca à esquerda e formulário de 540 px à direita. */
function AuthFrame({ onSubmit, className, children }: { onSubmit: (e: FormEvent) => void; className?: string; children: ReactNode }) {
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
      <form onSubmit={onSubmit} className="flex flex-col justify-center gap-[28px] bg-white px-[72px]">
        {children}
      </form>
    </div>
  );
}

export interface LoginPanelProps {
  /** Mensagem de erro do login (e-mail ou senha incorretos). */
  error?: string;
  /** Nome de quem administra o sistema, citado no aviso de "Esqueci minha senha". Sem ele, o aviso fica genérico. */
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

/** Tela de entrada, com e-mail e senha. */
export function LoginPanel({
  error,
  adminName,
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
    <AuthFrame onSubmit={submit} className={className}>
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
            A redefinição é feita pelo administrador do sistema. Fale com {adminName ? `a ${adminName}` : 'ele'} para receber uma nova senha provisória.
          </Alert>
        )}
      </div>
    </AuthFrame>
  );
}

export interface ChangePasswordValues {
  atual: string;
  nova: string;
  confirmacao: string;
}

export interface ChangePasswordPanelProps {
  /** Mensagem de erro (senha atual errada, nova senha curta…). */
  error?: string;
  /** Salvando: desabilita o botão. */
  busy?: boolean;
  onSubmit?: (senhas: ChangePasswordValues) => void;
  /** Chamado ao digitar (a tela apaga o erro). */
  onEdit?: () => void;
  /** Sai sem trocar a senha. */
  onSignOut?: () => void;
  className?: string;
}

/** Troca da senha provisória no primeiro acesso, no visual do login. */
export function ChangePasswordPanel({ error, busy, onSubmit, onEdit, onSignOut, className }: ChangePasswordPanelProps) {
  const [senhas, setSenhas] = useState<ChangePasswordValues>({ atual: '', nova: '', confirmacao: '' });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(senhas);
  };
  const campo = (nome: keyof ChangePasswordValues, label: string, placeholder: string, autoComplete: string) => (
    <Field label={label} size="md">
      <PasswordInput
        value={senhas[nome]}
        onChange={(e) => {
          setSenhas({ ...senhas, [nome]: e.target.value });
          onEdit?.();
        }}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </Field>
  );

  return (
    <AuthFrame onSubmit={submit} className={className}>
      <div className="flex flex-col gap-[6px]">
        <h1 className="m-0 font-display text-[36px] font-semibold">Trocar senha</h1>
        <div className="text-[15px] text-muted">Sua senha é provisória. Crie uma nova para continuar.</div>
      </div>
      <div className="flex flex-col gap-[18px]">
        {campo('atual', 'Senha provisória', 'A senha que você recebeu', 'current-password')}
        {campo('nova', 'Nova senha', 'Pelo menos 8 caracteres', 'new-password')}
        {campo('confirmacao', 'Repita a nova senha', 'A mesma senha de novo', 'new-password')}
        {error && <Alert tone="bad">{error}</Alert>}
      </div>
      <div className="flex flex-col items-start gap-[14px]">
        <Button type="submit" size="h46" block disabled={busy}>
          Salvar e continuar
        </Button>
        <Button variant="link" size="auto" className="text-[14px]" onClick={onSignOut}>
          Sair
        </Button>
      </div>
    </AuthFrame>
  );
}
