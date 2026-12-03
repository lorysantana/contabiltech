import { Hono } from 'hono';
import { csrf } from 'hono/csrf';
import { HTTPException } from 'hono/http-exception';
import type { Deps } from './context.ts';
import { errorBody } from './http.ts';
import { authRoutes } from './routes/auth.ts';
import { categoriasRoutes, fornecedoresRoutes } from './routes/cadastros.ts';
import { contasRoutes } from './routes/contas.ts';
import { lancamentosRoutes } from './routes/lancamentos.ts';
import { mantimentosRoutes } from './routes/mantimentos.ts';
import { painelRoutes } from './routes/painel.ts';
import { relatoriosRoutes } from './routes/relatorios.ts';
import { usuariosRoutes } from './routes/usuarios.ts';

/**
 * API do ContabilTech. Tudo fica sob /api, no mesmo domínio do frontend (cookies de primeira parte, sem CORS).
 */
export function createApp(deps: Deps) {
  const app = new Hono().basePath('/api');

  // Mutações só a partir do próprio app (o navegador manda a origem).
  app.use(csrf({ origin: new URL(deps.config.APP_URL).origin }));
  // Respostas com dados nunca ficam em cache.
  app.use(async (c, next) => {
    await next();
    c.header('Cache-Control', 'no-store');
  });

  app.get('/health', (c) => c.json({ ok: true, now: deps.now().toISOString() }));

  app.route('/', authRoutes(deps));
  app.route('/categorias', categoriasRoutes(deps));
  app.route('/fornecedores', fornecedoresRoutes(deps));
  app.route('/usuarios', usuariosRoutes(deps));
  app.route('/lancamentos', lancamentosRoutes(deps));
  app.route('/contas', contasRoutes(deps));
  app.route('/mantimentos', mantimentosRoutes(deps));
  app.route('/painel', painelRoutes(deps));
  app.route('/relatorios', relatoriosRoutes(deps));

  app.notFound((c) => c.json(errorBody('not_found', 'Rota não encontrada'), 404));
  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      // Erros do próprio Hono (JSON malformado, CSRF) vêm em texto; saem no formato da API.
      return err.res ?? c.json(errorBody(err.status === 403 ? 'forbidden' : 'invalid_input', 'Requisição inválida.'), err.status);
    }
    console.error(err);
    return c.json(errorBody('internal', 'Erro inesperado no servidor. Tente de novo.'), 500);
  });

  return app;
}
