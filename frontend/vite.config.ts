import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The browser only talks to this dev server; /api calls are forwarded to the NestJS backend.
// That avoids CORS problems and means only ONE port has to be opened (also in GitHub Codespaces).
const apiTarget = process.env.API_URL ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true, // Codespaces serves the page from a *.app.github.dev address
    proxy: { '/api': { target: apiTarget, changeOrigin: true } },
  },
});
