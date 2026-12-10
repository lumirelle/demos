# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-10T02:18:54.757Z with hyperfine (5 warmup runs, 10 measured runs).

Host: Windows 11 Enterprise (x64) · AMD Ryzen 5 8600G w/ Radeon 760M Graphics (12 threads) · 31.1 GiB RAM · Node v26.15.0

Bundler fixture: 20 generated copies of `src/index.ts` (1.5 MiB), regenerated before this run.

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Bundler

Bundles `src/fixture/index.ts` (20 generated copies of `src/index.ts`) with each bundler's own configuration under `bundlers/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`). Only the output shape is pinned: one entry, one ESM file, Node target, no declaration files. The duplicate copies keep every export alive so no bundler can win by tree-shaking harder, and they push the fixture to ~1.5 MiB, which keeps CLI startup from dominating the wall time. Minification, tree shaking, source maps and caches stay at each tool's defaults, so these rows measure out-of-the-box behaviour rather than a levelled playing field. Labels read `tool [underlying bundler] (transpiler)`. The three `webpack` rows share one config and differ only in the TypeScript transpiler (`typescript6` is the one that borrows the classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for `ts.transpileModule` from `@typescript/typescript6`.

> [!Note]
> `farm`'s Rust compiler does the bundling, but its CLI is a Node process: loading
> `@farmfe/core` alone costs roughly 150 ms, and CLI startup is still about half
> of its row. Farm is also pinned to one output resource with
> `partialBundling.enforceResources`; its default partial bundling would split
> this fixture into several chunks.

| Command | Mean wall time [ms] | Relative | Factor | Output | Size | Source map |
| --- | ---: | ---: | --- | --- | ---: | :---: |
| `bun` | 39.8 ± 1.4 | — | — | `dist/bun/index.js` | 1274.1 kB | no |
| `esbuild` | 111.4 ± 7.3 | +179.7% | 2.8x slower | `dist/esbuild/index.js` | 1280.3 kB | no |
| `rolldown (oxc)` | 162.5 ± 4.8 | +307.8% | 4.1x slower | `dist/rolldown/index.js` | 1231.4 kB | no |
| `tsdown [rolldown] (oxc)` | 190.7 ± 4.3 | +378.7% | 4.8x slower | `dist/tsdown/index.mjs` | 1231.5 kB | no |
| `vite [rolldown] (oxc)` | 281.4 ± 7.3 | +606.5% | 7.1x slower | `dist/vite/index.js` | 855.9 kB | no |
| `tsup [esbuild]` | 295.2 ± 11.6 | +641.1% | 7.4x slower | `dist/tsup/index.js` | 1280.3 kB | no |
| `rspack (swc)` | 331.8 ± 9.0 | +732.9% | 8.3x slower | `dist/rspack/index.js` | 667.3 kB | no |
| `farm (swc)` | 560.7 ± 21.8 | +1307.6% | 14.1x slower | `dist/farm/index.js` | 688.7 kB | no |
| `rollup (esbuild)` | 681.7 ± 9.4 | +1611.2% | 17.1x slower | `dist/rollup/esbuild.js` | 1279.3 kB | no |
| `rollup (swc)` | 761.7 ± 28.8 | +1812.2% | 19.1x slower | `dist/rollup/swc.js` | 1621.3 kB | no |
| `unbuild [rollup] (esbuild)` | 1247.2 ± 53.3 | +3030.8% | 31.3x slower | `dist/unbuild/index.mjs` | 1278.8 kB | no |
| `rollup (typescript6)` | 1453.7 ± 53.1 | +3549.2% | 36.5x slower | `dist/rollup/typescript.js` | 1585.0 kB | no |
| `parcel (swc)` | 2588.6 ± 53.3 | +6398.1% | 65.0x slower | `dist/parcel/index.js` | 1749.2 kB | yes |
| `webpack (swc)` | 2962.1 ± 48.8 | +7335.9% | 74.4x slower | `dist/webpack/swc-loader/index.js` | 680.1 kB | no |
| `webpack (esbuild)` | 3019.0 ± 24.3 | +7478.6% | 75.8x slower | `dist/webpack/esbuild-loader/index.js` | 682.2 kB | no |
| `webpack (typescript6)` | 3675.9 ± 43.7 | +9127.8% | 92.3x slower | `dist/webpack/ts-loader/index.js` | 680.1 kB | no |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 107.3 ± 6.5 | — | — |
| `tsc (typescript7)` | 126.4 ± 6.0 | +17.8% | 1.2x slower |
