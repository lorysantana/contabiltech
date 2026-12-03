import { categoryColumns, DataTable, SegmentedControl, supplierColumns, userColumns } from '@/components';
import { useCategorias, useDeleteCadastro, useFornecedores, useGerarSenha, useUsuarios } from '@/api/hooks';
import { confirmAction, openModal, toast, toastError } from '@/app/feedback';
import { useSessao } from '@/app/session';
import { useQueryParams } from '@/lib/useQueryParams';

type Aba = 'cat' | 'forn' | 'user';

/** Cadastros: categorias, fornecedores e (só Administrador) usuários. RN08 na exclusão. */
export function RegistryScreen() {
  const { admin, usuario } = useSessao();
  const [q, setQ] = useQueryParams({ aba: 'cat' });
  const aba: Aba = q.aba === 'forn' ? 'forn' : q.aba === 'user' && admin ? 'user' : 'cat';
  const cats = useCategorias();
  const forns = useFornecedores();
  const users = useUsuarios(admin);
  const delCat = useDeleteCadastro('categorias');
  const delForn = useDeleteCadastro('fornecedores');
  const delUser = useDeleteCadastro('usuarios');
  const gerarSenha = useGerarSenha();

  const remove = (what: string, nome: string, run: () => Promise<unknown>) =>
    confirmAction(`Excluir ${what}?`, `“${nome}” será removido dos cadastros.`, 'Excluir', () => run().then(() => toast('Cadastro excluído.'), toastError));

  const catCols = categoryColumns({
    onEdit: (id) => openModal({ kind: 'cad', aba: 'cat', registro: cats.data?.find((c) => c.id === id) }),
    onDelete: (id) => {
      const c = cats.data!.find((x) => x.id === id)!;
      if (c.emUso) return toast('Categoria em uso em lançamentos — não pode ser excluída.');
      remove('categoria', c.nome, () => delCat.mutateAsync(c.id));
    },
  });
  const fornCols = supplierColumns({
    onEdit: (id) => openModal({ kind: 'cad', aba: 'forn', registro: forns.data?.find((f) => f.id === id) }),
    onDelete: (id) => {
      const f = forns.data!.find((x) => x.id === id)!;
      if (f.emUso) return toast('Fornecedor em uso em lançamentos — não pode ser excluído.');
      remove('fornecedor', f.nome, () => delForn.mutateAsync(f.id));
    },
  });
  const userCols = userColumns({
    meId: usuario.id,
    onEdit: (id) => openModal({ kind: 'cad', aba: 'user', registro: users.data?.find((u) => u.id === id) }),
    onResetPassword: (id) => {
      const u = users.data!.find((x) => x.id === id)!;
      openModal({
        kind: 'confirm',
        icon: 'lock_reset',
        title: 'Gerar nova senha?',
        message: `A senha atual de “${u.nome}” deixa de valer e o acesso aberto é encerrado.`,
        confirmLabel: 'Gerar nova senha',
        onConfirm: async () => openModal({ kind: 'senha', nova: true, ...(await gerarSenha.mutateAsync(u.id)) }),
      });
    },
    onDelete: (id) => {
      const u = users.data!.find((x) => x.id === id)!;
      remove('usuário', u.nome, () => delUser.mutateAsync(u.id));
    },
  });

  return (
    <div className="flex flex-col gap-[16px]">
      <SegmentedControl
        label="Cadastro"
        value={aba}
        onChange={(v) => setQ({ aba: v })}
        options={[
          { value: 'cat', label: `Categorias · ${cats.data?.length ?? 0}` },
          { value: 'forn', label: `Fornecedores · ${forns.data?.length ?? 0}` },
          ...(admin ? [{ value: 'user' as const, label: `Usuários · ${users.data?.length ?? 0}` }] : []),
        ]}
      />
      {aba === 'cat' && <DataTable label="Categorias" columns={catCols} rows={cats.data ?? []} getKey={(c) => c.id} rowHeight={50} />}
      {aba === 'forn' && <DataTable label="Fornecedores" columns={fornCols} rows={forns.data ?? []} getKey={(f) => f.id} rowHeight={50} />}
      {aba === 'user' && <DataTable label="Usuários" columns={userCols} rows={users.data ?? []} getKey={(u) => u.id} />}
    </div>
  );
}
