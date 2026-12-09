import { defineConfig } from '@farmfe/core'

export default defineConfig({
  compilation: {
    input: { index: './src/fixture/index.ts' },
    output: {
      path: 'dist/farm',
      entryFilename: '[entryName].js',
      format: 'esm',
      // Node target: `externalNodeBuiltins` (default `true`) keeps `node:` imports
      // as real imports, like every other tool in this group.
      targetEnv: 'node',
    },
    // The benchmark pins one ESM file. Farm's partial bundling would otherwise
    // split the fixture into several ~160 kB chunks, so force a single resource.
    partialBundling: {
      enforceResources: [{ name: 'index', test: ['.+'] }],
    },
    // Keep hyperfine's output limited to the tool rows.
    progress: false,
  },
})
