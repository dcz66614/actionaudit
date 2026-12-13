import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  preview: { host: '127.0.0.1' },
  worker: { format: 'es' },
  // R-26: the modulepreload polyfill injects a fetch() call into the
  // bundle; modern browsers support modulepreload natively, and the
  // privacy gate forbids network literals in shipped code.
  build: { modulePreload: { polyfill: false } },
});
