import { Button, type SectionKey } from '@/components';
import { useExportar } from '@/api/hooks';
import { mesLabel } from '@/lib/format';
import { useQueryParams } from '@/lib/useQueryParams';
import { openModal, toast, toastError } from './feedback';
import { useSessao } from './session';

/** Botões do cabeçalho de cada seção, como no protótipo. */
export function HeaderActions({ section }: { section: SectionKey }) {
  switch (section) {
    case 'painel':
    case 'lanc':
      return (
        <>
          <Button variant="outline" icon="south_west" iconClassName="text-ok" onClick={() => openModal({ kind: 'lanc', tipo: 'E' })}>
            Nova entrada
          </Button>
          <Button icon="north_east" onClick={() => openModal({ kind: 'lanc', tipo: 'S' })}>
            Nova saída
          </Button>
        </>
      );
    case 'contas':
      return (
        <Button icon="add" onClick={() => openModal({ kind: 'conta' })}>
          Nova conta
        </Button>
      );
    case 'mant':
      return (
        <>
          <Button variant="outline" icon="add" onClick={() => openModal({ kind: 'item' })}>
            Novo item
          </Button>
          <Button icon="sync_alt" onClick={() => openModal({ kind: 'mov', tipo: 'S' })}>
            Registrar movimentação
          </Button>
        </>
      );
    case 'rel':
      return <ReportActions />;
    case 'cad':
      return <RegistryAction />;
  }
}

function ReportActions() {
  const { mesAtual } = useSessao();
  const [{ mes }] = useQueryParams({ mes: mesAtual });
  const exportar = useExportar();
  const run = (formato: 'pdf' | 'csv') =>
    exportar.mutate(
      { mes, formato },
      {
        onSuccess: () =>
          toast(
            formato === 'pdf'
              ? `Relatório de ${mesLabel(mes).toLowerCase()} exportado em PDF.`
              : `Lançamentos de ${mesLabel(mes).toLowerCase()} exportados em CSV.`,
          ),
        onError: toastError,
      },
    );
  return (
    <>
      <Button variant="outline" icon="table_view" onClick={() => run('csv')}>
        Exportar CSV
      </Button>
      <Button icon="picture_as_pdf" onClick={() => run('pdf')}>
        Exportar PDF
      </Button>
    </>
  );
}

function RegistryAction() {
  const { admin } = useSessao();
  const [{ aba }] = useQueryParams({ aba: 'cat' });
  const tab = aba === 'forn' ? 'forn' : aba === 'user' && admin ? 'user' : 'cat';
  const label = tab === 'cat' ? 'Nova categoria' : tab === 'forn' ? 'Novo fornecedor' : 'Novo usuário';
  return (
    <Button icon="add" onClick={() => openModal({ kind: 'cad', aba: tab })}>
      {label}
    </Button>
  );
}
