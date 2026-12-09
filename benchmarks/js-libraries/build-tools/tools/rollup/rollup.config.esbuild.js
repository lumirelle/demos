import { fileURLToPath } from 'node:url'
import esbuild from 'rollup-plugin-esbuild'

export default {
  // Absolute paths: the benchmark runs rollup from the build-tools root, and the
  // other tool configs also pin their own input and output explicitly.
  input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rollup/esbuild.js', import.meta.url)),
    format: 'es',
  },
  plugins: [
    // Transform only: esbuild never sees the module graph, rollup still owns it.
    esbuild({ target: 'esnext' }),
  ],
  external: [/^node:/],
}
