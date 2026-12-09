import { fileURLToPath } from 'node:url'
import esbuild from 'rollup-plugin-esbuild'

export default {
  // Absolute: rollup resolves both `input` and `output.file` relative to this config file
  input: fileURLToPath(new URL('../../src/fixture/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rollup/esbuild.js', import.meta.url)),
    format: 'es',
  },
  plugins: [
    esbuild({ target: 'esnext' }),
  ],
  external: [/^node:/],
}
