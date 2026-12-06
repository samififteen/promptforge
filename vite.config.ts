import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createAiHandler } from './server/ai-handler.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = (env.GROQ_API_KEY || process.env.GROQ_API_KEY || '').trim();
  const aiHandler = createAiHandler({ apiKey });

  return {
    plugins: [
      react(),
      {
        name: 'promptforge-ai-proxy',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (!req.url || !req.url.startsWith('/api/')) {
              next();
              return;
            }
            void aiHandler(req, res);
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req, res, next) => {
            if (!req.url || !req.url.startsWith('/api/')) {
              next();
              return;
            }
            void aiHandler(req, res);
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), 'src'),
      },
    },
    server: {
      host: '127.0.0.1',
      port: 5173,
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
    },
  };
});
