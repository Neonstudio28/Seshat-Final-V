import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    emptyOutDir: false,
    lib: {
      entry: 'src/creative-glass-nav.tsx',
      formats: ['iife'],
      name: 'CreativeGlassNav',
    },
    rollupOptions: {
      output: {
        dir: 'public/creative/app/vendor',
        entryFileNames: 'creative-glass-nav.js',
        inlineDynamicImports: true,
      },
    },
  },
})
