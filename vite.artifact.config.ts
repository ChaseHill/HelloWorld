import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Build for a hosted preview page: no service worker, one script, relative paths.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist-artifact', cssCodeSplit: false, rolldownOptions: { output: { inlineDynamicImports: true } } },
});
