import { fileURLToPath } from 'node:url'
import swc from '@rollup/plugin-swc'

export default {
  // Absolute paths: the benchmark runs rollup from the build-tools root, and the
  // other tool configs also pin their own input and output explicitly.
  input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rollup/swc.js', import.meta.url)),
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
