/**
 * @type {import('@rspack/core').Configuration}
 */
export default {
  // Bundle only: no minification, no tree shaking, no source maps.
  mode: 'none',
  target: 'node',
  entry: { index: './src/index.ts' },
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
