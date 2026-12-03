import { credenciaisSchema } from '@contabiltech/shared';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LoginPanel } from '@/components';
import { IS_MOCK } from '@/api';
import { useSignIn } from '@/api/hooks';

/** Acesso de teste do protótipo, oferecido só no modo mock. */
const TEST_ACCESS = { email: 'marta@escritoriorural.com.br', senha: 'erm@2026' };

/** Entrada com e-mail e senha (RN01). */
export function LoginScreen() {
  const signIn = useSignIn();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const submit = (email: string, senha: string) => {
    const r = credenciaisSchema.safeParse({ email, senha });
    if (!r.success) return setError(r.error.issues[0].message);
    signIn.mutate(r.data, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: (e) => setError(e.message),
    });
  };

  return (
    <div className="flex h-screen bg-app">
      <LoginPanel
        className="flex-1"
        error={error}
        onSubmit={submit}
        onEdit={() => setError('')}
        testAccess={IS_MOCK ? TEST_ACCESS : undefined}
        // Personagem do protótipo: fora do mock, o aviso não cita nome.
        adminName={IS_MOCK ? 'Marta Oliveira' : undefined}
      />
    </div>
  );
}
