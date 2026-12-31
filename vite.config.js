import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Explicit root base ensures assets resolve cleanly on Vercel SPA routes.
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
