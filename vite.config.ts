import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// The production site is a GitHub Pages project site, so every URL is served
// under /Crypto-Classroom/. Keep this in sync with docs/BUILD-AND-TEST.md.
export default defineConfig({
  base: '/Crypto-Classroom/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.ts'],
    css: false,
  },
});
