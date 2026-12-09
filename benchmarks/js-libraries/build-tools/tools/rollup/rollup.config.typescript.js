
import { fileURLToPath } from 'node:url'
import ts from '@typescript/typescript6'

/** ESM out, no downlevel: the same shape the other rows produce. */
const compilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext }
/* Custom plugin to perform only transpile */
function transpileOnly() {
  return {
    name: 'ts-transpile-only',
    transform(code, id) {
      if (!id.endsWith('.ts')) return null
      const { outputText, diagnostics } = ts.transpileModule(code, { fileName: id, compilerOptions })
      // `transpileModule` still catches syntax errors; surface them the way the other
      // rollup rows surface plugin diagnostics, without turning them into a type check.
      for (const diagnostic of diagnostics ?? []) {
        if (diagnostic.category !== ts.DiagnosticCategory.Error) continue
        const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')
        this.warn(`[ts-transpile-only] ${message}`)
      }
      return { code: outputText, map: null }
    },
  }
}

export default {
  // Absolute paths: the benchmark runs rollup from the build-tools root, and the
  // other tool configs also pin their own input and output explicitly.
  input: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
  output: {
    file: fileURLToPath(new URL('../../dist/rollup/typescript.js', import.meta.url)),
    format: 'es',
  },
  // `@rollup/plugin-typescript` is not used here because it builds a Program through
  // `ts.createEmitAndSemanticDiagnosticsBuilderProgram` and therefore type-checks while
  // bundling.
  plugins: [transpileOnly()],
  external: [/^node:/],
}
