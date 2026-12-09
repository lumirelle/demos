import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig({
  entries: ['src/index.ts'],
  outDir: 'dist/unbuild',
  // `declaration: false` keeps the comparison bundle-only, like tsdown.
  declaration: false,
})
