import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/fixture/index.ts'],
  outDir: 'dist/tsup',
  // Output shape only: ESM, no declaration files. Minification, source maps,
  // tree shaking and cache stay at tsup's defaults.
  format: ['esm'],
  target: 'esnext',
  dts: false,
})
