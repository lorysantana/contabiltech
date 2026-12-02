import type { Preview } from '@storybook/react-vite';
import '../src/index.css';

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        app: { name: 'App (#F1F3F6)', value: '#F1F3F6' },
        canvas: { name: 'Página (#E9EDF1)', value: '#E9EDF1' },
        white: { name: 'Branco', value: '#FFFFFF' },
      },
    },
    viewport: {
      options: {
        web: { name: 'Web 1440 × 900', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
      },
    },
    options: {
      storySort: { order: ['Fundamentos', 'Primitivos', 'Blocos'] },
    },
    a11y: {
      // 'todo' mostra as violações no painel sem falhar os testes
      test: 'todo',
    },
  },
  initialGlobals: {
    backgrounds: { value: 'app' },
  },
};

export default preview;
