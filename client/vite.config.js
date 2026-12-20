import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // DEV_API_TARGET (no VITE_ prefix, so it is never sent to the browser) lets `npm run dev`
  // talk to the deployed Render API instead of a local one. Set it in client/.env.local.
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = (env.DEV_API_TARGET || 'http://localhost:5000').replace(/\/+$/, '');
  const proxy = {
    // Same-origin in dev: no CORS preflight, and cookies stay first-party to localhost
    '/api': { target: apiTarget, changeOrigin: true, secure: true },
  };

  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    // `npm run preview` serves the production build; proxy /api the same way vercel.json does
    preview: { port: 4173, proxy },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'] } },
      },
    },
  };
});
