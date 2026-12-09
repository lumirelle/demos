import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: fileURLToPath(new URL('../../src/fixture/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: 'index',
    },
    outDir: fileURLToPath(new URL('../../dist/vite', import.meta.url)),
    target: 'esnext',
    rollupOptions: {
      external: [/^node:/],
    },
  },
})
