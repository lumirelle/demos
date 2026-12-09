import { defineConfig } from '@farmfe/core'

export default defineConfig({
  compilation: {
    input: { index: './src/index.ts' },
    output: {
      path: 'dist/farm',
      entryFilename: '[entryName].js',
      format: 'esm',
      // Node target: `externalNodeBuiltins` (default `true`) keeps `node:` imports
      // as real imports, like every other tool in this group.
      targetEnv: 'node',
    },
    // `farm build` runs in production mode, where minify, tree shaking,
    // sourcemaps and cache are all on by default; this group turns all three off.
    minify: false,
    treeShaking: false,
    sourcemap: false,
    persistentCache: false,
    // Keep hyperfine's output limited to the tool rows.
    progress: false,
  },
})
