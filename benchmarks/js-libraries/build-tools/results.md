# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T09:28:06.022Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `bun` | 15.7 | — | — |
| Bundler | `esbuild` | 119.9 | +665.8% | 7.7x slower |
| Bundler | `rspack (swc)` | 136.0 | +768.4% | 8.7x slower |
| Bundler | `rolldown (oxc)` | 153.5 | +880.3% | 9.8x slower |
| Bundler | `tsdown [rolldown] (oxc)` | 190.9 | +1118.9% | 12.2x slower |
| Bundler | `vite [rolldown] (oxc)` | 219.5 | +1301.8% | 14.0x slower |
| Bundler | `tsup [esbuild]` | 280.4 | +1690.5% | 17.9x slower |
| Bundler | `rollup (swc)` | 316.4 | +1920.6% | 20.2x slower |
| Bundler | `rollup (esbuild)` | 317.9 | +1929.9% | 20.3x slower |
| Bundler | `farm (swc)` | 342.4 | +2086.6% | 21.9x slower |
| Bundler | `rollup (typescript6)` | 463.3 | +2858.6% | 29.6x slower |
| Bundler | `webpack (swc)` | 468.7 | +2893.2% | 29.9x slower |
| Bundler | `webpack (esbuild)` | 480.3 | +2966.8% | 30.7x slower |
| Bundler | `webpack (typescript6)` | 600.6 | +3734.8% | 38.3x slower |
| Bundler | `parcel (swc)` | 627.1 | +3904.1% | 40.0x slower |
| Bundler | `webpack (typescript-native)` | 655.0 | +4082.3% | 41.8x slower |
| Bundler | `unbuild [rollup] (esbuild)` | 955.9 | +6003.9% | 61.0x slower |
| Check | `tsrs (typescript7)` | 135.7 | — | — |
| Check | `tsc (typescript7)` | 167.9 | +23.8% | 1.2x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `tools/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`), with no minification, no tree shaking and no declaration files. Labels read `tool [underlying bundler] (transpiler)`. The four `webpack` rows share one config and differ only in the TypeScript transpiler (`typescript6` and `typescript-native` are the two rows that borrow the classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for `ts.transpileModule` from `@typescript/typescript6`.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `bun` | 15.7 ± 0.5 | — | — |
| `esbuild` | 119.9 ± 22.3 | +665.8% | 7.7x slower |
| `rspack (swc)` | 136.0 ± 5.9 | +768.4% | 8.7x slower |
| `rolldown (oxc)` | 153.5 ± 5.4 | +880.3% | 9.8x slower |
| `tsdown [rolldown] (oxc)` | 190.9 ± 5.9 | +1118.9% | 12.2x slower |
| `vite [rolldown] (oxc)` | 219.5 ± 5.3 | +1301.8% | 14.0x slower |
| `tsup [esbuild]` | 280.4 ± 10.8 | +1690.5% | 17.9x slower |
| `rollup (swc)` | 316.4 ± 6.6 | +1920.6% | 20.2x slower |
| `rollup (esbuild)` | 317.9 ± 6.0 | +1929.9% | 20.3x slower |
| `farm (swc)` | 342.4 ± 4.3 | +2086.6% | 21.9x slower |
| `rollup (typescript6)` | 463.3 ± 4.1 | +2858.6% | 29.6x slower |
| `webpack (swc)` | 468.7 ± 37.3 | +2893.2% | 29.9x slower |
| `webpack (esbuild)` | 480.3 ± 41.8 | +2966.8% | 30.7x slower |
| `webpack (typescript6)` | 600.6 ± 20.7 | +3734.8% | 38.3x slower |
| `parcel (swc)` | 627.1 ± 8.9 | +3904.1% | 40.0x slower |
| `webpack (typescript-native)` | 655.0 ± 9.0 | +4082.3% | 41.8x slower |
| `unbuild [rollup] (esbuild)` | 955.9 ± 43.2 | +6003.9% | 61.0x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs (typescript7)` | 135.7 ± 7.5 | — | — |
| `tsc (typescript7)` | 167.9 ± 15.0 | +23.8% | 1.2x slower |
