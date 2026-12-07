import { defineConfig } from 'vite';

// base: './' mantiene el build portable (GitHub Pages en subcarpeta, cualquier hosting estático).
export default defineConfig({
  base: './',
  server: { host: true },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0, // las imágenes van como archivos con hash (mejor caché)
    chunkSizeWarningLimit: 800
  }
});
