/**
 * rspack takes webpack's configuration shape, so this mirrors
 * `tools/webpack/webpack.config.js` with the one difference that matters here:
 * the TypeScript transform is rspack's built-in swc loader instead of a
 * separately installed `swc-loader`.
 *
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
