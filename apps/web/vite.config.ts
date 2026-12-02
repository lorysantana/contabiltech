/// <reference types="vitest/config" />
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vite';

const dirname = import.meta.dirname;

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // No dev, /api vai para a API local (apps/api), mantendo frontend e API na mesma origem como em produção.
  server: { proxy: { '/api': 'http://localhost:3000' } },
  resolve: {
    alias: { '@': path.resolve(dirname, 'src') },
  },
  test: {
    projects: [
      {
        extends: true,
        // Regras e rotas do mock, em node (sem navegador)
        test: { name: 'unit', include: ['src/**/*.test.ts'], environment: 'node' },
      },
      {
        extends: true,
        // Roda cada story como teste (renderização + a11y) no Chromium headless
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
