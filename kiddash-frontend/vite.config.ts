import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': here('./src'),
      // The mock backend lives next to this app. Swap this alias for a real client later.
      '@kiddash/mock': here('../kiddash-mock-backend/src/index.js'),
    },
  },
  server: { fs: { allow: ['..'] } },
});
