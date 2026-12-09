# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T07:00:17.652Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `tsdown` | 207.0 | — | — |
| Bundler | `webpack (swc-loader)` | 479.5 | +131.7% | 2.3x slower |
| Bundler | `webpack (esbuild-loader)` | 494.0 | +138.7% | 2.4x slower |
| Bundler | `webpack (ts-loader + typescript6)` | 596.4 | +188.2% | 2.9x slower |
| Bundler | `webpack (ts-loader + native bridge)` | 693.2 | +234.9% | 3.3x slower |
| Bundler | `unbuild` | 1014.7 | +390.3% | 4.9x slower |
| Check | `tsrs --noEmit --fast -p tsconfig.check.json` | 138.7 | — | — |
| Check | `tsc --noEmit -p tsconfig.check.json` | 153.6 | +10.8% | 1.1x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `tools/<bundler>/`, with no minification, no tree shaking and no declaration files. The four `webpack` rows share one config and differ only in the TypeScript transpiler.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsdown` | 207.0 ± 9.0 | — | — |
| `webpack (swc-loader)` | 479.5 ± 24.2 | +131.7% | 2.3x slower |
| `webpack (esbuild-loader)` | 494.0 ± 14.6 | +138.7% | 2.4x slower |
| `webpack (ts-loader + typescript6)` | 596.4 ± 11.1 | +188.2% | 2.9x slower |
| `webpack (ts-loader + native bridge)` | 693.2 ± 30.0 | +234.9% | 3.3x slower |
| `unbuild` | 1014.7 ± 36.7 | +390.3% | 4.9x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs --noEmit --fast -p tsconfig.check.json` | 138.7 ± 3.7 | — | — |
| `tsc --noEmit -p tsconfig.check.json` | 153.6 ± 3.1 | +10.8% | 1.1x slower |
