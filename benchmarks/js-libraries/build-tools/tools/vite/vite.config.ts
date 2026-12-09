import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // Library mode: one entry, one ESM file, no minification, no declaration files.
    lib: {
      entry: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: 'index',
    },
    outDir: fileURLToPath(new URL('../../dist/vite', import.meta.url)),
    target: 'esnext',
    minify: false,
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      // Node builtins stay as imports, like every other tool in this group.
      external: [/^node:/],
    },
  },
})
