import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['evidence/review/repro-r12-coordinator.test.ts'],
  },
});
