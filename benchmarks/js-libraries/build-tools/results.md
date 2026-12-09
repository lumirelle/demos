# Build Tools Benchmark

> Generated file: run `mise benchmark` to regenerate it.

Generated on 2026-12-09T06:40:02.777Z with hyperfine (5 warmup runs, 10 measured runs).

Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.

## Summary

| Group | Tool | Mean wall time [ms] | Relative | Factor |
| --- | --- | ---: | ---: | --- |
| Bundler | `tsdown` | 193.3 | — | — |
| Bundler | `unbuild` | 907.2 | +369.4% | 4.7x slower |
| Check | `tsrs` | 122.8 | — | — |
| Check | `tsc` | 141.7 | +15.4% | 1.2x slower |

## Bundler

Bundles `src/index.ts` with each bundler's own configuration (`tsdown.config.ts`, `build.config.ts`).

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsdown` | 193.3 ± 22.8 | — | — |
| `unbuild` | 907.2 ± 9.9 | +369.4% | 4.7x slower |

## Check

Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle.

| Command | Mean wall time [ms] | Relative | Factor |
| --- | ---: | ---: | --- |
| `tsrs --noEmit --fast -p tsconfig.check.json` | 122.8 ± 5.7 | — | — |
| `tsc --noEmit -p tsconfig.check.json` | 141.7 ± 3.4 | +15.4% | 1.2x slower |
