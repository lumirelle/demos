# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-11T04:10:55.406Z with hyperfine (5 warmup runs, 10 measured runs).

Host: Windows 11 Enterprise (x64) · AMD Ryzen 5 8600G w/ Radeon 760M Graphics (12 threads) · 31.1 GiB RAM · Node v26.15.0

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
| `bun` | 36.5 ± 1.3 | — | — | `dist/bun/index.js` | 1273.7 kB | no |
| `esbuild` | 73.9 ± 1.5 | +102.3% | 2.0x slower | `dist/esbuild/index.js` | 1280.1 kB | no |
| `rolldown (oxc)` | 143.8 ± 4.6 | +293.8% | 3.9x slower | `dist/rolldown/index.js` | 1231.2 kB | no |
| `tsdown [rolldown] (oxc)` | 188.7 ± 4.5 | +417.1% | 5.2x slower | `dist/tsdown/index.mjs` | 1231.3 kB | no |
| `vite [rolldown] (oxc)` | 229.2 ± 7.0 | +528.0% | 6.3x slower | `dist/vite/index.js` | 855.8 kB | no |
| `tsup [esbuild]` | 234.6 ± 3.5 | +542.6% | 6.4x slower | `dist/tsup/index.js` | 1280.1 kB | no |
| `rspack (swc)` | 264.5 ± 7.6 | +624.6% | 7.2x slower | `dist/rspack/index.js` | 667.3 kB | no |
| `farm (swc)` | 463.7 ± 8.4 | +1170.4% | 12.7x slower | `dist/farm/index.js` | 688.7 kB | no |
| `rollup (swc)` | 649.1 ± 14.9 | +1678.3% | 17.8x slower | `dist/rollup/swc.js` | 1621.2 kB | no |
| `rollup (esbuild)` | 654.5 ± 15.4 | +1692.9% | 17.9x slower | `dist/rollup/esbuild.js` | 1279.3 kB | no |
| `unbuild [rollup] (esbuild)` | 1227.3 ± 15.7 | +3262.1% | 33.6x slower | `dist/unbuild/index.mjs` | 1278.8 kB | no |
| `rollup (typescript6)` | 1326.2 ± 26.1 | +3533.0% | 36.3x slower | `dist/rollup/typescript.js` | 1585.0 kB | no |
| `webpack (esbuild)` | 2575.8 ± 21.4 | +6956.4% | 70.6x slower | `dist/webpack/esbuild-loader/index.js` | 682.2 kB | no |
| `webpack (swc)` | 2577.4 ± 21.9 | +6960.8% | 70.6x slower | `dist/webpack/swc-loader/index.js` | 680.1 kB | no |
| `webpack (typescript6)` | 3171.8 ± 25.0 | +8589.1% | 86.9x slower | `dist/webpack/ts-loader/index.js` | 680.1 kB | no |
| `parcel (swc)` | 3299.9 ± 34.9 | +8939.9% | 90.4x slower | `dist/parcel/index.js` | 1749.2 kB | yes |

## Check

Type-checks the generated `src/types.ts` (`tsconfig.check.json`) without emitting files. The workload inlines the `fixtures/types.ts` declarations and instantiates `handle` 12000 times with distinct literal arguments, so the row measures inference and conditional-type instantiation rather than process startup. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 192.2 ± 7.3 | — | — |
| `tsc (typescript7)` | 392.6 ± 7.5 | +104.3% | 2.0x slower |
