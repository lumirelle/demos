import { fileURLToPath } from 'node:url'
import { defineConfig } from 'rolldown'

export default defineConfig({
  // Absolute: rolldown resolves both `input` and `output.file` relative to this config file
  input: fileURLToPath(new URL('../../src/fixture/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rolldown/index.js', import.meta.url)),
    format: 'esm',
  },
  external: [/^node:/],
})
