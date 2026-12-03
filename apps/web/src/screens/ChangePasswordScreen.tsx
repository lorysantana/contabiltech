import { trocaSenhaSchema } from '@contabiltech/shared';
import { useState } from 'react';
import { ChangePasswordPanel, type ChangePasswordValues } from '@/components';
import { useChangePassword, useSignOut } from '@/api/hooks';

/** Primeiro acesso: troca obrigatória da senha provisória (RN01). Ao salvar, o guard leva ao painel. */
export function ChangePasswordScreen() {
  const change = useChangePassword();
  const signOut = useSignOut();
  const [error, setError] = useState('');

  const submit = ({ atual, nova, confirmacao }: ChangePasswordValues) => {
    const r = trocaSenhaSchema.safeParse({ atual, nova });
    if (!r.success) return setError(r.error.issues[0].message);
    if (nova !== confirmacao) return setError('As duas senhas novas não são iguais.');
    change.mutate(r.data, { onError: (e) => setError(e.message) });
  };

  return (
    <div className="flex h-screen bg-app">
      <ChangePasswordPanel
        className="flex-1"
        error={error}
        busy={change.isPending}
        onSubmit={submit}
        onEdit={() => setError('')}
        onSignOut={() => signOut.mutate()}
      />
    </div>
  );
}
