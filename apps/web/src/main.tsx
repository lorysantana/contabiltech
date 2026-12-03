import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ApiError } from '@/api';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import './index.css';

/** Repete só falhas passageiras (rede, 5xx): um 4xx daria a mesma resposta e seguraria a tela. */
const retry = (falhas: number, e: Error) => falhas < 3 && !(e instanceof ApiError && e.status >= 400 && e.status < 500);

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
