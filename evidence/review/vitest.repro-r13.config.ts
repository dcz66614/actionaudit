import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['evidence/review/repro-r13-coordinator.test.ts'],
  },
});
