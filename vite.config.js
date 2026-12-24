import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // GitHub Pages serves the site from /xo-after-dark/. Other hosts use the root.
  base: process.env.GITHUB_PAGES ? '/xo-after-dark/' : '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5210 },
});
