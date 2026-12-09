# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T10:03:04.161Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `bun` | 16.4 | — | — |
| Bundler | `esbuild` | 98.0 | +496.7% | 6.0x slower |
| Bundler | `rspack (swc)` | 142.1 | +765.1% | 8.7x slower |
| Bundler | `rolldown (oxc)` | 145.4 | +785.3% | 8.9x slower |
| Bundler | `tsdown [rolldown] (oxc)` | 187.7 | +1042.8% | 11.4x slower |
| Bundler | `vite [rolldown] (oxc)` | 220.6 | +1243.2% | 13.4x slower |
| Bundler | `tsup [esbuild]` | 307.7 | +1773.6% | 18.7x slower |
| Bundler | `rollup (esbuild)` | 308.5 | +1778.7% | 18.8x slower |
| Bundler | `rollup (swc)` | 314.2 | +1813.3% | 19.1x slower |
| Bundler | `farm (swc)` | 376.5 | +2192.6% | 22.9x slower |
| Bundler | `rollup (typescript6)` | 456.9 | +2682.5% | 27.8x slower |
| Bundler | `webpack (swc)` | 462.9 | +2719.0% | 28.2x slower |
| Bundler | `webpack (esbuild)` | 474.1 | +2787.4% | 28.9x slower |
| Bundler | `webpack (typescript6)` | 611.6 | +3624.4% | 37.2x slower |
| Bundler | `parcel (swc)` | 641.1 | +3804.3% | 39.0x slower |
| Bundler | `unbuild [rollup] (esbuild)` | 916.0 | +5478.0% | 55.8x slower |
| Check | `tsrs (typescript7)` | 125.1 | — | — |
| Check | `tsc (typescript7)` | 142.7 | +14.0% | 1.1x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `tools/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`), with no minification, no tree shaking and no declaration files. Labels read `tool [underlying bundler] (transpiler)`. The three `webpack` rows share one config and differ only in the TypeScript transpiler (`typescript6` is the one that borrows the classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for `ts.transpileModule` from `@typescript/typescript6`.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `bun` | 16.4 ± 1.3 | — | — |
| `esbuild` | 98.0 ± 2.5 | +496.7% | 6.0x slower |
| `rspack (swc)` | 142.1 ± 10.5 | +765.1% | 8.7x slower |
| `rolldown (oxc)` | 145.4 ± 3.8 | +785.3% | 8.9x slower |
| `tsdown [rolldown] (oxc)` | 187.7 ± 2.8 | +1042.8% | 11.4x slower |
| `vite [rolldown] (oxc)` | 220.6 ± 10.8 | +1243.2% | 13.4x slower |
| `tsup [esbuild]` | 307.7 ± 29.8 | +1773.6% | 18.7x slower |
| `rollup (esbuild)` | 308.5 ± 8.4 | +1778.7% | 18.8x slower |
| `rollup (swc)` | 314.2 ± 6.3 | +1813.3% | 19.1x slower |
| `farm (swc)` | 376.5 ± 33.5 | +2192.6% | 22.9x slower |
| `rollup (typescript6)` | 456.9 ± 10.0 | +2682.5% | 27.8x slower |
| `webpack (swc)` | 462.9 ± 5.3 | +2719.0% | 28.2x slower |
| `webpack (esbuild)` | 474.1 ± 6.5 | +2787.4% | 28.9x slower |
| `webpack (typescript6)` | 611.6 ± 13.2 | +3624.4% | 37.2x slower |
| `parcel (swc)` | 641.1 ± 57.0 | +3804.3% | 39.0x slower |
| `unbuild [rollup] (esbuild)` | 916.0 ± 12.1 | +5478.0% | 55.8x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 125.1 ± 4.3 | — | — |
| `tsc (typescript7)` | 142.7 ± 6.9 | +14.0% | 1.1x slower |
