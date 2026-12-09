import { defineConfig } from '@farmfe/core'

export default defineConfig({
  compilation: {
    // Paths resolve from the project root, which is where the benchmark starts each tool.
    input: { index: './src/index.ts' },
    output: {
      path: 'dist/farm',
      entryFilename: '[entryName].js',
      format: 'esm',
      // Node target: `externalNodeBuiltins` (default `true`) keeps `node:` imports
      // as real imports, like every other tool in this group.
      targetEnv: 'node',
    },
    // `farm build` runs in production mode, where minify, tree shaking and
    // sourcemaps are all on by default; this group turns all three off.
    minify: false,
    treeShaking: false,
    sourcemap: false,
    // Same reasoning as `parcel --no-cache`: an on-disk module cache would make
    // later runs cheaper than the uncached tools.
    persistentCache: false,
    // Keep hyperfine's output limited to the tool rows.
    progress: false,
  },
})
