import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig({
  // `name` pins the flat output (`dist/unbuild/index.mjs`) instead of mirroring
  // the `src/fixture/` directory structure.
  entries: [{ input: 'src/fixture/index.ts', name: 'index' }],
  outDir: 'dist/unbuild',
  // `declaration: false` keeps the comparison bundle-only, like tsdown.
  declaration: false,
})
