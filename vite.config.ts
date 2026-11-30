/// <reference types="vitest/config" />
import basicSsl from '@vitejs/plugin-basic-ssl';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { createDemoSync } from './kiddash-mock-backend/server/demoSync.js';

/**
 * `npm run demo` (= `vite --host --mode demo`): the two-phone demo (docs/demo-scenario.md §1).
 * The laptop keeps one shared copy of the mock database at /demo-api, next to the app, so a
 * teacher phone and a parent phone see the same pickup. Restarting the server resets the demo.
 */
function demoServer(): Plugin {
  const sync = createDemoSync();
  return {
    name: 'kiddash-demo-server',
    configureServer(server) {
      server.middlewares.use((req, res, next) => void sync.handle(req, res, next));
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => void sync.handle(req, res, next));
    },
  };
}

// `npm run dev:https` (= `vite --host --mode https`) serves over HTTPS on your LAN with a
// self-signed certificate, so phones can use the camera (T05 scanner). `demo` does the same.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    ...(mode === 'https' || mode === 'demo' ? [basicSsl()] : []),
    ...(mode === 'demo' ? [demoServer()] : []),
  ],
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
}));
