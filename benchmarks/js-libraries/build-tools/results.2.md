# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-10T01:52:56.580Z with hyperfine (5 warmup runs, 10 measured runs).

Host: Windows 11 Enterprise (x64) · AMD Ryzen 5 8600G w/ Radeon 760M Graphics (12 threads) · 31.1 GiB RAM · Node v26.15.0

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
| `bun` | 23.2 ± 1.0 | — | — | `dist/bun/index.js` | 1274.1 kB | no |
| `esbuild` | 105.4 ± 3.5 | +353.5% | 4.5x slower | `dist/esbuild/index.js` | 1280.3 kB | no |
| `rolldown (oxc)` | 175.8 ± 5.0 | +656.8% | 7.6x slower | `dist/rolldown/index.js` | 1231.4 kB | no |
| `tsdown [rolldown] (oxc)` | 211.9 ± 8.2 | +812.2% | 9.1x slower | `dist/tsdown/index.mjs` | 1231.5 kB | no |
| `vite [rolldown] (oxc)` | 276.2 ± 10.0 | +1088.9% | 11.9x slower | `dist/vite/index.js` | 855.9 kB | no |
| `tsup [esbuild]` | 284.8 ± 7.3 | +1125.9% | 12.3x slower | `dist/tsup/index.js` | 1280.3 kB | no |
| `rspack (swc)` | 303.7 ± 10.4 | +1207.0% | 13.1x slower | `dist/rspack/index.js` | 667.3 kB | no |
| `farm (swc)` | 510.6 ± 10.0 | +2097.9% | 22.0x slower | `dist/farm/index.js` | 688.7 kB | no |
| `rollup (swc)` | 697.5 ± 8.6 | +2902.0% | 30.0x slower | `dist/rollup/swc.js` | 1621.3 kB | no |
| `rollup (esbuild)` | 713.2 ± 18.5 | +2969.6% | 30.7x slower | `dist/rollup/esbuild.js` | 1279.3 kB | no |
| `unbuild [rollup] (esbuild)` | 1249.9 ± 18.2 | +5279.7% | 53.8x slower | `dist/unbuild/index.mjs` | 1278.8 kB | no |
| `rollup (typescript6)` | 1304.7 ± 24.5 | +5515.5% | 56.2x slower | `dist/rollup/typescript.js` | 1585.0 kB | no |
| `parcel (swc)` | 2273.9 ± 35.0 | +9687.0% | 97.9x slower | `dist/parcel/index.js` | 1749.2 kB | yes |
| `webpack (swc)` | 2665.4 ± 20.0 | +11372.2% | 114.7x slower | `dist/webpack/swc-loader/index.js` | 680.1 kB | no |
| `webpack (esbuild)` | 2691.3 ± 38.3 | +11483.5% | 115.8x slower | `dist/webpack/esbuild-loader/index.js` | 682.2 kB | no |
| `webpack (typescript6)` | 3252.9 ± 23.2 | +13900.8% | 140.0x slower | `dist/webpack/ts-loader/index.js` | 680.1 kB | no |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 118.0 ± 4.0 | — | — |
| `tsc (typescript7)` | 134.6 ± 4.1 | +14.0% | 1.1x slower |
