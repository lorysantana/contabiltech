import { APP_NAME } from '@contabiltech/shared';

/** Página provisória até as telas do protótipo serem implementadas. */
export function Placeholder() {
  return (
    <main className="grid min-h-screen place-items-center">
      <h1 className="text-2xl font-semibold">{APP_NAME}</h1>
    </main>
  );
}
