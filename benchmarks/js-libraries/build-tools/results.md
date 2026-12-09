# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T14:27:30.254Z with hyperfine (5 warmup runs, 10 measured runs).

Host: Windows 11 Pro (x64) · 13th Gen Intel(R) Core(TM) i5-13490F (16 threads) · 31.8 GiB RAM · Node v26.15.0

Bundler fixture: 20 generated copies of `src/index.ts` (1.5 MiB), regenerated before this run.

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Bundler

Bundles `src/fixture/index.ts` (20 generated copies of `src/index.ts`) with each bundler's own configuration under `bundlers/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`). Only the output shape is pinned: one entry, one ESM file, Node target, no declaration files. The duplicate copies keep every export alive so no bundler can win by tree-shaking harder, and they push the fixture to ~1.5 MiB, which keeps CLI startup from dominating the wall time. Minification, tree shaking, source maps and caches stay at each tool's defaults, so these rows measure out-of-the-box behaviour rather than a levelled playing field. Labels read `tool [underlying bundler] (transpiler)`. The three `webpack` rows share one config and differ only in the TypeScript transpiler (`typescript6` is the one that borrows the classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for `ts.transpileModule` from `@typescript/typescript6`.

> [!Note]
> `bun` is launched straight from the mise-installed binary, while the npm tools start
> through their `node_modules/.bin` shim, which may cost an extra process launch;
> read the top of the table with that in mind.
>
> `farm`'s Rust compiler does the bundling, but its CLI is a Node process: loading
> `@farmfe/core` alone costs roughly 150 ms, and CLI startup is still about half
> of its row. Farm is also pinned to one output resource with
> `partialBundling.enforceResources`; its default partial bundling would split
> this fixture into several chunks.

| Command | Mean wall time [ms] | Relative | Factor | Output | Size | Source map |
| --- | ---: | ---: | --- | --- | ---: | :---: |
| `bun` | 211.3 ± 19.9 | — | — | `dist/bun/index.js` | 1274.1 kB | no |
| `esbuild` | 213.6 ± 5.7 | +1.1% | 1.0x slower | `dist/esbuild/index.js` | 1280.3 kB | no |
| `rolldown (oxc)` | 241.5 ± 5.6 | +14.3% | 1.1x slower | `dist/rolldown/index.js` | 1231.4 kB | no |
| `tsdown [rolldown] (oxc)` | 275.4 ± 6.2 | +30.3% | 1.3x slower | `dist/tsdown/index.mjs` | 1231.5 kB | no |
| `vite [rolldown] (oxc)` | 332.8 ± 9.5 | +57.5% | 1.6x slower | `dist/vite/index.js` | 855.9 kB | no |
| `rspack (swc)` | 342.6 ± 8.5 | +62.1% | 1.6x slower | `dist/rspack/index.js` | 667.3 kB | no |
| `tsup [esbuild]` | 361.7 ± 4.8 | +71.2% | 1.7x slower | `dist/tsup/index.js` | 1280.3 kB | no |
| `farm (swc)` | 615.0 ± 15.1 | +191.1% | 2.9x slower | `dist/farm/index.js` | 688.7 kB | no |
| `rollup (swc)` | 777.7 ± 14.3 | +268.1% | 3.7x slower | `dist/rollup/swc.js` | 1621.3 kB | no |
| `rollup (esbuild)` | 787.7 ± 9.4 | +272.8% | 3.7x slower | `dist/rollup/esbuild.js` | 1279.3 kB | no |
| `rollup (typescript6)` | 1441.0 ± 18.7 | +582.0% | 6.8x slower | `dist/rollup/typescript.js` | 1585.0 kB | no |
| `unbuild [rollup] (esbuild)` | 1557.9 ± 24.0 | +637.3% | 7.4x slower | `dist/unbuild/index.mjs` | 1278.8 kB | no |
| `parcel (swc)` | 2734.5 ± 44.4 | +1194.1% | 12.9x slower | `dist/parcel/index.js` | 1749.2 kB | yes |
| `webpack (swc)` | 2885.2 ± 25.2 | +1265.5% | 13.7x slower | `dist/webpack/swc-loader/index.js` | 680.1 kB | no |
| `webpack (esbuild)` | 2911.4 ± 45.4 | +1277.8% | 13.8x slower | `dist/webpack/esbuild-loader/index.js` | 682.2 kB | no |
| `webpack (typescript6)` | 4021.0 ± 81.5 | +1803.0% | 19.0x slower | `dist/webpack/ts-loader/index.js` | 680.1 kB | no |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 158.3 ± 5.6 | — | — |
| `tsc (typescript7)` | 175.0 ± 4.3 | +10.6% | 1.1x slower |
