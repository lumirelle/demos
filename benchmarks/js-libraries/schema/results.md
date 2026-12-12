# Schema Validator Benchmark

> Generated file: run `mise report` to regenerate it.

Generated on 2026-12-12T08:32:07.557Z.

Host: Windows 11 Pro (x64) · 13th Gen Intel(R) Core(TM) i5-13490F (16 threads) · 31.8 GiB RAM · Node v26.15.0

Versions: arktype 3.0.6, @ark/aot 3.0.6, valibot 1.6.0, zod 4.6.7.

## Official Paths

| Row | Official role |
| --- | --- |
| `arktype` | Zero-config dynamic mode. |
| `arktype (aot)` | ArkType 3 production recommendation: build-time precompilation with `@ark/aot`. |
| `valibot` | Official runtime path: modular validators, tree-shaken at build time. |
| `zod` | Default Zod runtime. |
| `zod (compiled)` | Official opt-in `z.compile()`, which compiles at runtime. |

The five rows therefore compare each library through its own official setup rather than through five identical zero-config defaults.

## Schema Fixtures

| Schema | Shape |
| --- | --- |
| `User` | Flat object with UUID, email, optional age, literal union and optional string array. |
| `Order` | Nested customer plus ten line items, array bounds and an ISO date-time. |
| `Event` | Discriminated union with `created`, `paid` and `shipped` branches. |

Each timed closure rotates eight payload instances. The invalid `Order` payloads fail either at the first field or at the last line item; the invalid `Event` payload has a non-positive amount.

## Execution Speed

Each library runs in its own Node process with `--expose-gc`, importing an esbuild bundle built with production conditions. The hot bundles are not minified, so the table measures library code rather than minifier choices. `check` uses the boolean API (`allows`, `validate` or `is`); `parse` uses the non-throwing result API (`arktype` call or `safeParse`). Cells are median [p75] nanoseconds per operation with the factor against the fastest median in parentheses. Medians are used because a few GC pauses make the arithmetic mean unstable.

### Check

| Case | `arktype` | `arktype (aot)` | `valibot` | `zod` | `zod (compiled)` |
| --- | ---: | ---: | ---: | ---: | ---: |
| User · valid | 200 [200] (1.78×) | **113 [132] (1.00×)** | 725 [781] (6.44×) | 1100 [1200] (9.77×) | 212 [253] (1.88×) |
| Order · valid | **300 [400] (1.00×)** | **300 [300] (1.00×)** | 5466 [5646] (18.22×) | 7200 [7500] (24.00×) | 500 [500] (1.67×) |
| Order · invalid (late) | 186 [221] (1.23×) | **150 [174] (1.00×)** | 5500 [5800] (36.55×) | 8200 [8600] (54.49×) | 372 [416] (2.47×) |
| Event · valid | 200 [200] (2.31×) | **86.6 [99.8] (1.00×)** | 836 [913] (9.65×) | 700 [800] (8.08×) | 181 [219] (2.09×) |

### Parse

| Case | `arktype` | `arktype (aot)` | `valibot` | `zod` | `zod (compiled)` |
| --- | ---: | ---: | ---: | ---: | ---: |
| User · valid | 200 [200] (1.73×) | **115 [133] (1.00×)** | 840 [905] (7.28×) | 949 [1001] (8.23×) | 235 [277] (2.03×) |
| Order · valid | 300 [300] (1.47×) | **204 [238] (1.00×)** | 5563 [5691] (27.21×) | 8247 [8339] (40.34×) | 490 [541] (2.40×) |
| Order · invalid (early) | **23.0 [23.9] (1.00×)** | 32.6 [35.2] (1.42×) | 5700 [6000] (247.58×) | 9556 [9778] (415.05×) | 8000 [8400] (347.49×) |
| Order · invalid (late) | 193 [227] (1.10×) | **176 [212] (1.00×)** | 6776 [6827] (38.49×) | 10409 [10973] (59.13×) | 9600 [10300] (54.53×) |
| Event · valid | 88.2 [104] (1.00×) | **88.1 [104] (1.00×)** | 856 [928] (9.71×) | 491 [559] (5.58×) | 187 [226] (2.12×) |
| Event · invalid | **24.5 [25.4] (1.00×)** | 30.7 [33.2] (1.25×) | 1032 [1108] (42.12×) | 1088 [1553] (44.37×) | 2000 [2200] (81.59×) |

Compiled Zod falls back to the standard Zod parser when the fast path rejects an input, so invalid-input rows include both the fast check and the fallback parser.

## Runtime Payload

Each bundle contains one schema definition and one API entry point, bundled by esbuild with `platform: node`, production conditions and minification. Sizes are raw minified bytes / gzip / brotli in kilobytes. The ArkType AOT bundles use the official `precompile.esbuild()` plugin; the compiled Zod bundles call `z.compile()` at module load.

### Check Bundles

| Schema | `arktype` | `arktype (aot)` | `valibot` | `zod` | `zod (compiled)` |
| --- | ---: | ---: | ---: | ---: | ---: |
| User | 372.9 / 123.7 / 107.4 | **1.1 / 0.5 / 0.5** | 6.7 / 2.2 / 2.0 | 90.1 / 26.3 / 23.5 | 120.1 / 33.9 / 29.9 |
| Order | 373.1 / 123.7 / 107.2 | **2.6 / 1.1 / 1.0** | 7.2 / 2.4 / 2.1 | 90.6 / 26.5 / 23.6 | 120.6 / 34.1 / 30.1 |
| Event | 373.0 / 123.7 / 107.3 | **1.7 / 0.8 / 0.7** | 6.1 / 2.3 / 2.1 | 93.7 / 27.2 / 24.2 | 123.7 / 34.8 / 30.7 |

### Parse Bundles

| Schema | `arktype` | `arktype (aot)` | `valibot` | `zod` | `zod (compiled)` |
| --- | ---: | ---: | ---: | ---: | ---: |
| User | 372.9 / 123.7 / 107.4 | **4.3 / 1.8 / 1.6** | 6.7 / 2.2 / 2.0 | 90.1 / 26.3 / 23.4 | 120.1 / 33.9 / 30.0 |
| Order | 373.1 / 123.7 / 107.4 | 7.0 / 2.5 / 2.3 | **7.2 / 2.4 / 2.2** | 90.6 / 26.5 / 23.6 | 120.6 / 34.1 / 30.1 |
| Event | 373.0 / 123.7 / 107.2 | **4.5 / 1.9 / 1.8** | 6.2 / 2.3 / 2.1 | 93.7 / 27.2 / 24.2 | 123.7 / 34.8 / 30.7 |

### Package Contribution

The `Order` check bundle, split between package code and the generated entry plus schema code:

| Library | Package [min] | Bundle [min] | Package share |
| --- | ---: | ---: | ---: |
| `arktype` | 372.7 kB | 373.1 kB | 99.9% |
| `arktype (aot)` | 1.2 kB | 2.6 kB | 47.0% |
| `valibot` | 6.8 kB | 7.2 kB | 95.1% |
| `zod` | 90.1 kB | 90.6 kB | 99.5% |
| `zod (compiled)` | 120.1 kB | 120.6 kB | 99.6% |

For compiled Zod the compiler lives inside the `zod` package, so this table cannot separate it from the runtime; the plain-Zod row is the baseline for that delta.

### Runtime Model

| Library | Mode | Parser or compiler shipped | Compilation point | Runtime code generation |
| --- | --- | --- | --- | --- |
| `arktype` | Runtime JIT | ArkType parser and compiler | First use | Yes, `new Function` |
| `arktype (aot)` | Build-time AOT | No parser; only `arktype/runtime` | Build | No |
| `valibot` | Runtime interpreter | Only imported validators | None | No |
| `zod` | Runtime interpreter | Zod runtime | None | No |
| `zod (compiled)` | Runtime JIT | Zod runtime and compiler | Module load | Yes, `new Function` |

### Key Observations

- On the `Order` check bundle, dynamic ArkType is 123.7 kB gzip; ArkType AOT is 1.1 kB. The parser is the difference.
- Valibot's `Order` check bundle is 2.4 kB gzip; it is the smallest bundle that still ships a general-purpose runtime validator.
- Compiled Zod adds 7.5 kB gzip over plain Zod on the `User` check bundle. It still ships the full Zod runtime, so compilation increases payload instead of removing it.
- ArkType AOT parse bundles are larger than its check bundles because the parse path includes error reporting. The check path is the smallest in the table.

## Notes

- `arktype (aot)` validates through a standalone validator built by `@ark/aot`; its parser and runtime compiler are not present in the bundle.
- `zod (compiled)` generates its fast path with `new Function` at runtime, so it requires an environment that permits dynamic code generation. Its invalid path reuses the ordinary Zod parser for error reporting.
- `zod` and Valibot clone or otherwise build output objects in their parse APIs; ArkType returns its validated output through its callable API. The boolean `check` rows are the most directly comparable speed metric.
- The `parse` rows for ArkType are its native callable result API; Zod and Valibot use `safeParse`, which is their non-throwing result API.
- All numbers are machine-specific. Compare ratios between rows, not absolute nanoseconds across hosts.

