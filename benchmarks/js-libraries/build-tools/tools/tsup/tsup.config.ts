import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  outDir: 'dist/tsup',
  // ESM only, no declarations, no minification: the same knobs as the other
  // bundlers in this group.
  format: ['esm'],
  target: 'esnext',
  dts: false,
  minify: false,
  sourcemap: false,
  clean: false,
  // The bundled output is all one entry, so skipping tree shaking keeps tsup
  // from spending time on a pass that would not drop anything.
  treeshake: false,
})
