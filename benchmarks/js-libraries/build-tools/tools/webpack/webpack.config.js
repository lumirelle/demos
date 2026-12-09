/**
 * One webpack config, four TypeScript transpilers, selected with `--env loader=<name>`.
 *
 * `ts-loader` cannot use the repo's `typescript@7` (the Go-native compiler): that
 * package only exports `{ version }` from its root, and every real API moved to
 * `typescript/unstable/*`. Inside `ts-loader` the options below therefore point
 * `compiler` at a package that still exposes the classic TS 6 API:
 *
 *   - `typescript6`     -> `@typescript/typescript6`, the TS 6.0 JS compiler.
 *   - `typescript-native` -> `typescript-native-bridge`, the TS 6 API running on tsgo 7.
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
      compiler: 'typescript6',
      // `module: esnext` is what both ts-loader rows use, so the only difference
      // between them is the compiler itself.
      compilerOptions: { module: 'esnext' },
      configFile: 'tools/webpack/tsconfig.tsload.json',
    },
  },
  'ts-loader-native': {
    loader: 'ts-loader',
    options: {
      transpileOnly: true,
      compiler: 'typescript-native',
      compilerOptions: { module: 'esnext' },
      configFile: 'tools/webpack/tsconfig.tsload.json',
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
    // Bundle only: no minification, no tree shaking, no source maps. Every tool
    // in the Bundler group is configured the same way.
    mode: 'none',
    devtool: false,
    target: 'node',
    entry: './src/index.ts',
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
