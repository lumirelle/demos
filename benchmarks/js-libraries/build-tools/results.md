# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T07:27:54.640Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `bun` | 15.5 | — | — |
| Bundler | `esbuild` | 99.7 | +544.1% | 6.4x slower |
| Bundler | `rspack` | 130.0 | +740.3% | 8.4x slower |
| Bundler | `rolldown` | 143.2 | +825.2% | 9.3x slower |
| Bundler | `tsdown` | 183.2 | +1083.9% | 11.8x slower |
| Bundler | `vite` | 208.8 | +1249.0% | 13.5x slower |
| Bundler | `tsup` | 266.9 | +1624.5% | 17.2x slower |
| Bundler | `rollup (swc)` | 301.7 | +1849.4% | 19.5x slower |
| Bundler | `webpack (swc-loader)` | 439.2 | +2737.7% | 28.4x slower |
| Bundler | `webpack (esbuild-loader)` | 451.9 | +2819.6% | 29.2x slower |
| Bundler | `webpack (ts-loader + typescript6)` | 573.9 | +3608.4% | 37.1x slower |
| Bundler | `parcel` | 591.7 | +3722.9% | 38.2x slower |
| Bundler | `webpack (ts-loader + native bridge)` | 638.5 | +4025.7% | 41.3x slower |
| Bundler | `unbuild` | 875.1 | +5554.4% | 56.5x slower |
| Check | `tsrs --noEmit --fast -p tsconfig.check.json` | 119.9 | — | — |
| Check | `tsc --noEmit -p tsconfig.check.json` | 138.9 | +15.9% | 1.2x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `tools/<bundler>/` (or with command-line flags for `esbuild`, `parcel` and `bun`), with no minification, no tree shaking and no declaration files. The four `webpack` rows share one config and differ only in the TypeScript transpiler.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `bun` | 15.5 ± 0.5 | — | — |
| `esbuild` | 99.7 ± 6.5 | +544.1% | 6.4x slower |
| `rspack` | 130.0 ± 6.3 | +740.3% | 8.4x slower |
| `rolldown` | 143.2 ± 2.9 | +825.2% | 9.3x slower |
| `tsdown` | 183.2 ± 2.1 | +1083.9% | 11.8x slower |
| `vite` | 208.8 ± 6.5 | +1249.0% | 13.5x slower |
| `tsup` | 266.9 ± 6.9 | +1624.5% | 17.2x slower |
| `rollup (swc)` | 301.7 ± 5.4 | +1849.4% | 19.5x slower |
| `webpack (swc-loader)` | 439.2 ± 6.9 | +2737.7% | 28.4x slower |
| `webpack (esbuild-loader)` | 451.9 ± 5.8 | +2819.6% | 29.2x slower |
| `webpack (ts-loader + typescript6)` | 573.9 ± 9.1 | +3608.4% | 37.1x slower |
| `parcel` | 591.7 ± 7.0 | +3722.9% | 38.2x slower |
| `webpack (ts-loader + native bridge)` | 638.5 ± 9.3 | +4025.7% | 41.3x slower |
| `unbuild` | 875.1 ± 19.0 | +5554.4% | 56.5x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs --noEmit --fast -p tsconfig.check.json` | 119.9 ± 2.0 | — | — |
| `tsc --noEmit -p tsconfig.check.json` | 138.9 ± 4.1 | +15.9% | 1.2x slower |
