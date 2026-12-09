import { fileURLToPath } from 'node:url'
import swc from '@rollup/plugin-swc'

export default {
  // Absolute: rollup resolves both `input` and `output.file` relative to this config file
  input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rollup/swc.js', import.meta.url)),
    format: 'es',
  },
  plugins: [
    swc({
      jsc: { target: 'esnext', parser: { syntax: 'typescript' } },
      minify: false,
    }),
  ],
  external: [/^node:/],
}
