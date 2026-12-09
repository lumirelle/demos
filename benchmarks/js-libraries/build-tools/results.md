# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T13:51:32.587Z with hyperfine (5 warmup runs, 10 measured runs).

Host: Windows 11 Pro (x64) · 13th Gen Intel(R) Core(TM) i5-13490F (16 threads) · 31.8 GiB RAM · Node v26.15.0

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `bundlers/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`). Only the output shape is pinned: one entry, one ESM file, Node target, no declaration files. Minification, tree shaking, source maps and caches stay at each tool's defaults, so these rows measure out-of-the-box behaviour rather than a levelled playing field. Labels read `tool [underlying bundler] (transpiler)`. The three `webpack` rows share one config and differ only in the TypeScript transpiler (`typescript6` is the one that borrows the classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for `ts.transpileModule` from `@typescript/typescript6`.

> [!Note]
> `bun` is launched straight from the mise-installed binary, while the npm tools start
> through their `node_modules/.bin` shim, which may cost an extra process launch;
> read the top of the table with that in mind.
>
> `farm`'s Rust compiler does the bundling, but its CLI is a Node process: loading
> `@farmfe/core` alone costs roughly 150 ms on this fixture, so most of its row is
> startup rather than compilation.

| Command | Mean wall time [ms] | Relative | Factor | Output | Size | Source map |
| --- | ---: | ---: | --- | --- | ---: | :---: |
| `bun` | 30.0 ± 1.1 | — | — | `dist/bun/index.js` | 62.3 kB | no |
| `esbuild` | 145.2 ± 6.9 | +383.8% | 4.8x slower | `dist/esbuild/index.js` | 62.7 kB | no |
| `rspack (swc)` | 179.9 ± 4.6 | +499.2% | 6.0x slower | `dist/rspack/index.js` | 34.2 kB | no |
| `rolldown (oxc)` | 195.8 ± 8.8 | +552.1% | 6.5x slower | `dist/rolldown/index.js` | 61.2 kB | no |
| `tsdown [rolldown] (oxc)` | 226.7 ± 3.5 | +655.3% | 7.6x slower | `dist/tsdown/index.mjs` | 61.3 kB | no |
| `vite [rolldown] (oxc)` | 266.6 ± 19.5 | +788.1% | 8.9x slower | `dist/vite/index.js` | 42.5 kB | no |
| `tsup [esbuild]` | 340.8 ± 6.6 | +1035.4% | 11.4x slower | `dist/tsup/index.js` | 62.7 kB | no |
| `rollup (swc)` | 372.2 ± 9.7 | +1139.8% | 12.4x slower | `dist/rollup/swc.js` | 78.2 kB | no |
| `rollup (esbuild)` | 375.0 ± 7.0 | +1149.2% | 12.5x slower | `dist/rollup/esbuild.js` | 62.6 kB | no |
| `farm (swc)` | 431.8 ± 12.7 | +1338.3% | 14.4x slower | `dist/farm/index.js` | 47.6 kB | no |
| `rollup (typescript6)` | 532.2 ± 5.2 | +1673.0% | 17.7x slower | `dist/rollup/typescript.js` | 77.9 kB | no |
| `webpack (swc)` | 927.6 ± 12.5 | +2990.1% | 30.9x slower | `dist/webpack/swc-loader/index.js` | 33.9 kB | no |
| `webpack (esbuild)` | 928.7 ± 9.9 | +2993.6% | 30.9x slower | `dist/webpack/esbuild-loader/index.js` | 34.0 kB | no |
| `unbuild [rollup] (esbuild)` | 1028.2 ± 26.7 | +3325.3% | 34.3x slower | `dist/unbuild/index.mjs` | 62.6 kB | no |
| `webpack (typescript6)` | 1063.0 ± 9.4 | +3441.1% | 35.4x slower | `dist/webpack/ts-loader/index.js` | 33.9 kB | no |
| `parcel (swc)` | 2586.9 ± 110.0 | +8517.5% | 86.2x slower | `dist/parcel/index.js` | 85.5 kB | yes |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 165.4 ± 9.5 | — | — |
| `tsc (typescript7)` | 169.9 ± 6.2 | +2.7% | 1.0x slower |
