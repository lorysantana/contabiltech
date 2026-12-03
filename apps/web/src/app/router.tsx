import { createBrowserRouter, Navigate } from 'react-router';
import { BillsScreen } from '@/screens/BillsScreen';
import { DashboardScreen } from '@/screens/DashboardScreen';
import { EntriesScreen } from '@/screens/EntriesScreen';
import { RegistryScreen } from '@/screens/RegistryScreen';
import { ReportsScreen } from '@/screens/ReportsScreen';
import { SuppliesScreen } from '@/screens/SuppliesScreen';
import { ChangePasswordRoute, LoginRoute, ProtectedApp, RequireSection } from './guards';

/** Rotas do app: login, troca de senha e as seis seções do protótipo, filtradas pelo perfil. */
export const router = createBrowserRouter([
  { path: '/entrar', Component: LoginRoute },
  { path: '/trocar-senha', Component: ChangePasswordRoute },
  {
    Component: ProtectedApp,
    children: [
      { index: true, Component: DashboardScreen },
      { path: 'lancamentos', element: <EntriesScreen /> },
      {
        path: 'contas',
        element: (
          <RequireSection section="contas">
            <BillsScreen />
          </RequireSection>
        ),
      },
      { path: 'mantimentos', element: <SuppliesScreen /> },
      {
        path: 'relatorios',
        element: (
          <RequireSection section="rel">
            <ReportsScreen />
          </RequireSection>
        ),
      },
      {
        path: 'cadastros',
        element: (
          <RequireSection section="cad">
            <RegistryScreen />
          </RequireSection>
        ),
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
