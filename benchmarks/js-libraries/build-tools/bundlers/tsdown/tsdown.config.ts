import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsdown'

export default defineConfig({
  // Absolute: tsdown resolves both `entry` and `outDir` relative to this config file
  entry: [fileURLToPath(new URL('../../src/fixture/index.ts', import.meta.url))],
  outDir: fileURLToPath(new URL('../../dist/tsdown', import.meta.url)),
  // tsdown emits declarations by default; this group stays bundle-only.
  // Everything else follows tsdown's defaults.
  dts: false,
})
