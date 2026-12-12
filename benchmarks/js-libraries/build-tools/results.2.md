# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-12T08:12:23.175Z with hyperfine (5 warmup runs, 10 measured runs).

Host: Windows 11 Pro (x64) · 13th Gen Intel(R) Core(TM) i5-13490F (16 threads) · 31.8 GiB RAM · Node v26.15.0

Bundler fixture: 20 generated copies of `fixtures/index.ts` (1.5 MiB), regenerated before this run.

Check fixture: `src/types.ts` with the `fixtures/types.ts` declarations inlined plus 12000 generated generic calls (1.11 MiB), regenerated before this run.

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Bundler

Bundles `src/index.ts` (20 generated copies of `fixtures/index.ts`) with each bundler's own configuration under `bundlers/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`). Only the output shape is pinned: one entry, one ESM file, Node target, no declaration files. The duplicate copies keep every export alive so no bundler can win by tree-shaking harder, and they push the fixture to ~1.5 MiB, which keeps CLI startup from dominating the wall time. Minification, tree shaking, source maps and caches stay at each tool's defaults, so these rows measure out-of-the-box behaviour rather than a levelled playing field. Labels read `tool [underlying bundler] (transpiler)`. The three `webpack` rows share one config and differ only in the TypeScript transpiler (`typescript6` is the one that borrows the classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for `ts.transpileModule` from `@typescript/typescript6`.

> [!Note]
> `farm`'s Rust compiler does the bundling, but its CLI is a Node process: loading
> `@farmfe/core` alone costs roughly 150 ms, and CLI startup is still about half
> of its row. Farm is also pinned to one output resource with
> `partialBundling.enforceResources`; its default partial bundling would split
> this fixture into several chunks.

| Command | Mean wall time [ms] | Relative | Factor | Output | Size | Source map |
| --- | ---: | ---: | --- | --- | ---: | :---: |
| `bun` | 210.8 ± 14.9 | — | — | `dist/bun/index.js` | 1273.7 kB | no |
| `esbuild` | 229.2 ± 4.2 | +8.8% | 1.1x slower | `dist/esbuild/index.js` | 1280.1 kB | no |
| `rolldown (oxc)` | 348.5 ± 10.8 | +65.3% | 1.7x slower | `dist/rolldown/index.js` | 1231.2 kB | no |
| `tsdown [rolldown] (oxc)` | 373.5 ± 7.4 | +77.2% | 1.8x slower | `dist/tsdown/index.mjs` | 1231.3 kB | no |
| `vite [rolldown] (oxc)` | 405.9 ± 8.6 | +92.6% | 1.9x slower | `dist/vite/index.js` | 855.8 kB | no |
| `rspack (swc)` | 425.3 ± 8.6 | +101.8% | 2.0x slower | `dist/rspack/index.js` | 667.3 kB | no |
| `tsup [esbuild]` | 439.2 ± 12.1 | +108.3% | 2.1x slower | `dist/tsup/index.js` | 1280.1 kB | no |
| `farm (swc)` | 660.0 ± 17.0 | +213.1% | 3.1x slower | `dist/farm/index.js` | 688.7 kB | no |
| `rollup (swc)` | 850.6 ± 11.1 | +303.6% | 4.0x slower | `dist/rollup/swc.js` | 1621.2 kB | no |
| `rollup (esbuild)` | 931.5 ± 44.5 | +341.9% | 4.4x slower | `dist/rollup/esbuild.js` | 1279.3 kB | no |
| `rollup (typescript6)` | 1479.4 ± 20.7 | +601.9% | 7.0x slower | `dist/rollup/typescript.js` | 1585.0 kB | no |
| `unbuild [rollup] (esbuild)` | 1683.8 ± 28.3 | +698.9% | 8.0x slower | `dist/unbuild/index.mjs` | 1278.8 kB | no |
| `parcel (swc)` | 2794.5 ± 60.0 | +1225.8% | 13.3x slower | `dist/parcel/index.js` | 1749.2 kB | yes |
| `webpack (esbuild)` | 2927.5 ± 166.9 | +1288.9% | 13.9x slower | `dist/webpack/esbuild-loader/index.js` | 682.2 kB | no |
| `webpack (swc)` | 3031.5 ± 47.0 | +1338.3% | 14.4x slower | `dist/webpack/swc-loader/index.js` | 680.1 kB | no |
| `webpack (typescript6)` | 4055.8 ± 194.7 | +1824.2% | 19.2x slower | `dist/webpack/ts-loader/index.js` | 680.1 kB | no |

## Check

Type-checks the generated `src/types.ts` (`tsconfig.check.json`) without emitting files. The workload inlines the `fixtures/types.ts` declarations and instantiates `handle` 12000 times with distinct literal arguments, so the row measures inference and conditional-type instantiation rather than process startup. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 366.2 ± 12.3 | — | — |
| `tsc (typescript7)` | 583.5 ± 9.7 | +59.3% | 1.6x slower |
