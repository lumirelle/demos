/**
 * @type {import('@rspack/core').Configuration}
 */
export default {
  // rspack's default mode, so its optimizations (tree shaking, minification) stay on.
  mode: 'production',
  target: 'node',
  entry: { index: './src/fixture/index.ts' },
  output: {
    path: 'dist/rspack',
    filename: 'index.js',
    module: true,
    library: { type: 'module' },
  },
  experiments: { outputModule: true },
  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: {
          loader: 'builtin:swc-loader',
          options: { jsc: { target: 'esnext', parser: { syntax: 'typescript' } } },
        },
      },
    ],
  },
}
