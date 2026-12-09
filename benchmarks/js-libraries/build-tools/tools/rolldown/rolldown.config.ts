import { fileURLToPath } from 'node:url'
import { defineConfig } from 'rolldown'

export default defineConfig({
  // Absolute so the paths do not depend on the directory rolldown is started from.
  input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rolldown/index.js', import.meta.url)),
    format: 'esm',
  },
  // No TypeScript plugin: rolldown strips types itself through oxc.
  // Node builtins stay as imports, like every other tool in this group.
  external: [/^node:/],
})
