import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

export default defineConfig({
  // Absolute: tsdown resolves both `entry` and `outDir` relative to this config
  // file, while the other tools resolve them relative to the benchmark root.
  entry: [fileURLToPath(new URL('../../src/index.ts', import.meta.url))],
  outDir: fileURLToPath(new URL('../../dist/tsdown', import.meta.url)),
})
