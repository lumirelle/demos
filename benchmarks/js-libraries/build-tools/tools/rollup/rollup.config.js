/**
 * rollup has no built-in TypeScript support, so a plugin has to strip the types.
 * `@rollup/plugin-swc` is used here: it is the Rust compiler webpack already runs
 * through `swc-loader`, which keeps this row comparable to `rolldown`, whose
 * built-in oxc transform does the same job.
 */
import { fileURLToPath } from 'node:url'
import swc from '@rollup/plugin-swc'

export default {
  // Absolute paths: the benchmark runs rollup from the build-tools root, and the
  // other tool configs also pin their own input and output explicitly.
  input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rollup/index.js', import.meta.url)),
    format: 'es',
  },
  plugins: [
    swc({
      // Same target and parser as `tools/webpack/webpack.config.js`, so the two
      // swc rows differ only in the bundler around them.
      jsc: { target: 'esnext', parser: { syntax: 'typescript' } },
      minify: false,
    }),
  ],
  // Node builtins stay as imports, like every other tool in this group.
  external: [/^node:/],
}
