import process from 'node:process';
import { createPrivateAuth } from './server/auth.mjs';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { eventConfig, longDisplayDate } from './src/shared/eventConfig';

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

export default defineConfig({
  plugins: [react(), {
    name: 'private-access',
    configureServer(server) { server.middlewares.use(createPrivateAuth({ ...process.env, ...loadEnv(server.config.mode, process.cwd(), '') })); },
    configurePreviewServer(server) { server.middlewares.use(createPrivateAuth({ ...process.env, ...loadEnv(server.config.mode, process.cwd(), '') })); },
  }, {
    name: 'event-document-copy',
    transformIndexHtml: (html) => html.replaceAll('__EVENT_NAMES__', escapeHtml(eventConfig.names)).replaceAll('__EVENT_DATE__', escapeHtml(longDisplayDate(eventConfig.date))),
  }],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  test: { environment: 'node', restoreMocks: true },
});
