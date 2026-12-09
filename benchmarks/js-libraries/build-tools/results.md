# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T07:41:43.075Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `bun` | 15.0 | — | — |
| Bundler | `esbuild` | 102.9 | +585.4% | 6.9x slower |
| Bundler | `rspack` | 132.4 | +782.2% | 8.8x slower |
| Bundler | `rolldown` | 142.3 | +847.8% | 9.5x slower |
| Bundler | `tsdown` | 183.7 | +1123.7% | 12.2x slower |
| Bundler | `vite` | 213.5 | +1322.7% | 14.2x slower |
| Bundler | `tsup` | 278.7 | +1756.7% | 18.6x slower |
| Bundler | `rollup (swc)` | 303.7 | +1923.4% | 20.2x slower |
| Bundler | `farm` | 341.3 | +2173.8% | 22.7x slower |
| Bundler | `webpack (esbuild-loader)` | 539.4 | +3493.4% | 35.9x slower |
| Bundler | `webpack (swc-loader)` | 577.6 | +3747.7% | 38.5x slower |
| Bundler | `webpack (ts-loader + typescript6)` | 594.6 | +3861.2% | 39.6x slower |
| Bundler | `parcel` | 622.0 | +4043.9% | 41.4x slower |
| Bundler | `webpack (ts-loader + native bridge)` | 659.1 | +4290.7% | 43.9x slower |
| Bundler | `unbuild` | 898.7 | +5887.3% | 59.9x slower |
| Check | `tsrs --noEmit --fast -p tsconfig.check.json` | 121.3 | — | — |
| Check | `tsc --noEmit -p tsconfig.check.json` | 139.8 | +15.2% | 1.2x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `tools/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`), with no minification, no tree shaking and no declaration files. The four `webpack` rows share one config and differ only in the TypeScript transpiler.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `bun` | 15.0 ± 0.8 | — | — |
| `esbuild` | 102.9 ± 5.3 | +585.4% | 6.9x slower |
| `rspack` | 132.4 ± 7.2 | +782.2% | 8.8x slower |
| `rolldown` | 142.3 ± 1.9 | +847.8% | 9.5x slower |
| `tsdown` | 183.7 ± 3.8 | +1123.7% | 12.2x slower |
| `vite` | 213.5 ± 10.2 | +1322.7% | 14.2x slower |
| `tsup` | 278.7 ± 30.2 | +1756.7% | 18.6x slower |
| `rollup (swc)` | 303.7 ± 7.6 | +1923.4% | 20.2x slower |
| `farm` | 341.3 ± 7.9 | +2173.8% | 22.7x slower |
| `webpack (esbuild-loader)` | 539.4 ± 91.6 | +3493.4% | 35.9x slower |
| `webpack (swc-loader)` | 577.6 ± 105.0 | +3747.7% | 38.5x slower |
| `webpack (ts-loader + typescript6)` | 594.6 ± 15.1 | +3861.2% | 39.6x slower |
| `parcel` | 622.0 ± 32.6 | +4043.9% | 41.4x slower |
| `webpack (ts-loader + native bridge)` | 659.1 ± 20.6 | +4290.7% | 43.9x slower |
| `unbuild` | 898.7 ± 9.6 | +5887.3% | 59.9x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs --noEmit --fast -p tsconfig.check.json` | 121.3 ± 6.3 | — | — |
| `tsc --noEmit -p tsconfig.check.json` | 139.8 ± 4.5 | +15.2% | 1.2x slower |
