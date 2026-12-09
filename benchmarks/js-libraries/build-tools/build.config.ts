import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig({
  outDir: 'dist/unbuild',
  // `entries` is explicit on purpose: unbuild otherwise infers entries from
  // package.json `exports`, and this demo has no published entry points.
  entries: ['src/index.ts'],
  // `declaration: false` keeps the comparison bundle-only, like tsdown.
  declaration: false,
})
