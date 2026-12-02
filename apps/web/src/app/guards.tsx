import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import type { SectionKey } from '@/components';
import { useSession, useSessionExpiry } from '@/api/hooks';
import { LoginScreen } from '@/screens/LoginScreen';
import { AppShell } from './AppShell';
import { canSee } from './sections';
import { SessionContext, useSessao } from './session';

/** Telas internas: sem sessão, vai para o login (RN01). */
export function ProtectedApp() {
  useSessionExpiry();
  const { data, isPending } = useSession();
  if (isPending) return null;
  if (!data) return <Navigate to="/entrar" replace />;
  return (
    <SessionContext value={data}>
      <AppShell />
    </SessionContext>
  );
}

/** Login: com sessão, vai para o painel. */
export function LoginRoute() {
  const { data, isPending } = useSession();
  if (isPending) return null;
  if (data) return <Navigate to="/" replace />;
  return <LoginScreen />;
}

/** Seção fora do perfil volta para o painel, como no protótipo. */
export function RequireSection({ section, children }: { section: SectionKey; children: ReactNode }) {
  const { usuario } = useSessao();
  return canSee(usuario.perfil, section) ? children : <Navigate to="/" replace />;
}
