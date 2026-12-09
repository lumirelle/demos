# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T07:13:30.536Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `rolldown` | 145.8 | — | — |
| Bundler | `tsdown` | 186.4 | +27.9% | 1.3x slower |
| Bundler | `rollup (swc)` | 307.1 | +110.6% | 2.1x slower |
| Bundler | `webpack (swc-loader)` | 451.2 | +209.4% | 3.1x slower |
| Bundler | `webpack (esbuild-loader)` | 466.4 | +219.9% | 3.2x slower |
| Bundler | `webpack (ts-loader + typescript6)` | 571.9 | +292.2% | 3.9x slower |
| Bundler | `webpack (ts-loader + native bridge)` | 645.2 | +342.5% | 4.4x slower |
| Bundler | `unbuild` | 892.0 | +511.8% | 6.1x slower |
| Check | `tsrs --noEmit --fast -p tsconfig.check.json` | 122.6 | — | — |
| Check | `tsc --noEmit -p tsconfig.check.json` | 140.8 | +14.9% | 1.1x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration under `tools/<bundler>/`, with no minification, no tree shaking and no declaration files. The four `webpack` rows share one config and differ only in the TypeScript transpiler.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `rolldown` | 145.8 ± 3.3 | — | — |
| `tsdown` | 186.4 ± 2.8 | +27.9% | 1.3x slower |
| `rollup (swc)` | 307.1 ± 8.3 | +110.6% | 2.1x slower |
| `webpack (swc-loader)` | 451.2 ± 10.2 | +209.4% | 3.1x slower |
| `webpack (esbuild-loader)` | 466.4 ± 13.5 | +219.9% | 3.2x slower |
| `webpack (ts-loader + typescript6)` | 571.9 ± 5.3 | +292.2% | 3.9x slower |
| `webpack (ts-loader + native bridge)` | 645.2 ± 23.9 | +342.5% | 4.4x slower |
| `unbuild` | 892.0 ± 10.6 | +511.8% | 6.1x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs --noEmit --fast -p tsconfig.check.json` | 122.6 ± 4.3 | — | — |
| `tsc --noEmit -p tsconfig.check.json` | 140.8 ± 7.3 | +14.9% | 1.1x slower |
