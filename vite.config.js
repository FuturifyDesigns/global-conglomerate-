import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], base: '/global-conglomerate-/', build: { outDir: 'dist', rollupOptions: { output: { manualChunks(id) { const path=id.replaceAll('\\','/');if(path.includes('/node_modules/@supabase/'))return 'supabase';if(path.includes('/node_modules/gsap/'))return 'animation';if(/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(path))return 'react'; } } } } });
