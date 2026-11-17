import { defineConfig } from 'vite';

// Plain static site — Vite is only used for a fast dev server and a tiny build.
export default defineConfig({
  base: './', // relative asset paths: works on Vercel, GitHub Pages, or any static host
  server: {
    host: true,
    port: 5173,
    allowedHosts: true // allow the sandbox / tunnel preview host during development
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true
  },
  build: {
    target: 'es2019',
    assetsInlineLimit: 100000 // keep everything in one tiny bundle
  }
});
