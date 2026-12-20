import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Same-origin in dev: no CORS preflight, so every API call saves a round trip
    proxy: { '/api': 'http://localhost:5000' },
  },
  // `npm run preview` serves the production build; proxy /api the same way vercel.json does
  preview: { port: 4173, proxy: { '/api': 'http://localhost:5000' } },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'] } },
    },
  },
});
