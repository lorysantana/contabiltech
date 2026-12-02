import { Outlet, useLocation, useNavigate } from 'react-router';
import { AppLayout, PageHeader, SECTIONS, Sidebar } from '@/components';
import { usePainel, useSignOut } from '@/api/hooks';
import { dataExtenso } from '@/lib/format';
import { closeModal } from './feedback';
import { HeaderActions } from './HeaderActions';
import { ModalHost } from './dialogs/ModalHost';
import { SECTION_PATH, sectionFromPath } from './sections';
import { useSessao } from './session';

/** Moldura das telas internas: sidebar com os alertas, cabeçalho da seção e conteúdo. */
export function AppShell() {
  const s = useSessao();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const painel = usePainel();
  const signOut = useSignOut();
  const active = sectionFromPath(pathname);
  const sec = SECTIONS.find((x) => x.key === active)!;

  const logout = () => {
    closeModal();
    signOut.mutate(undefined, { onSettled: () => navigate('/entrar', { replace: true }) });
  };

  return (
    <>
      <AppLayout
        className="h-screen"
        sidebar={
          <Sidebar
            key={active}
            user={s.usuario}
            active={active}
            onNavigate={(k) => navigate(SECTION_PATH[k])}
            badges={{ contas: painel.data?.nVencidas, mant: painel.data?.repor.length }}
            onLogout={logout}
          />
        }
        header={<PageHeader crumb={sec.crumb} title={sec.title} date={dataExtenso(s.hoje)} actions={<HeaderActions section={active} />} />}
      >
        <Outlet />
      </AppLayout>
      <ModalHost />
    </>
  );
}
