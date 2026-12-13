import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['evidence/review/repro-r14-coordinator.test.ts'],
  },
});
