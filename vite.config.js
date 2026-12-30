import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    rollupOptions: { input: ['index.html', 'studio.html'] },
    assetsInlineLimit: 4096
  },
  server: {
    port: 5173,
    open: false,
    watch: {
      usePolling: true,
      interval: 500
    }
  }
});
