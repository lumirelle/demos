/**
 * One webpack config, three TypeScript transpilers, selected with `--env loader=<name>`.
 *
 * `ts-loader` cannot use the repo's `typescript@7` (the Go-native compiler): that
 * package only exports `{ version }` from its root, and every real API moved to
 * `typescript/unstable/*`. The `typescript6` row therefore points `compiler` at
 * `@typescript/typescript6@6.0.2`, the TS 6.0 JS compiler, which still exposes the
 * classic API.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Loaders live in this workspace's own `node_modules`, not at the benchmark root. */
const packageDir = fileURLToPath(new URL('.', import.meta.url))

const loaders = {
  'ts-loader': {
    loader: 'ts-loader',
    options: {
      transpileOnly: true,
      compiler: '@typescript/typescript6',
      compilerOptions: { module: 'esnext' },
      configFile: 'bundlers/webpack/tsconfig.tsload.json',
    },
  },
  'swc-loader': {
    loader: 'swc-loader',
    options: { jsc: { target: 'esnext', parser: { syntax: 'typescript' } } },
  },
  'esbuild-loader': {
    loader: 'esbuild-loader',
    options: { target: 'esnext' },
  },
}

/** @type {(env?: Record<string, string>) => import('webpack').Configuration} */
export default (env = {}) => {
  const variant = env.loader
  const rule = loaders[variant]

  if (!rule) {
    throw new Error(
      `Unknown loader "${variant}". Expected one of: ${Object.keys(loaders).join(', ')}`,
    )
  }

  return {
    // webpack's default mode: its optimizations (tree shaking, minification) stay
    // on, so the row measures webpack as it behaves when nothing is tuned.
    mode: 'production',
    target: 'node',
    entry: './src/fixture/index.ts',
    output: {
      path: path.resolve('dist/webpack', variant),
      filename: 'index.js',
      module: true,
      library: { type: 'module' },
    },
    experiments: { outputModule: true },
    resolveLoader: {
      modules: [path.join(packageDir, 'node_modules'), 'node_modules'],
    },
    module: {
      rules: [{ test: /\.ts$/, exclude: /node_modules/, use: rule }],
    },
  }
}
