import { expect, it } from 'vitest';
import App from '../../src/ui/App';

it('exports App as a function', () => {
  expect(typeof App).toBe('function');
});

it('adds two numbers', () => {
  expect(2 + 2).toBe(4);
});
