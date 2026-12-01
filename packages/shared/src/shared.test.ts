import { expect, test } from 'vitest';
import { APP_NAME } from './index.ts';

test('exporta o nome do app', () => {
  expect(APP_NAME).toBe('ContabilTech');
});
