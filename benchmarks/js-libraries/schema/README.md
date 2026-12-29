# Schema Validator Benchmark

Compare ArkType, Valibot and Zod on the same schemas across three dimensions:

- syntax usage in [syntax.md](syntax.md)
- execution speed in [results.md](results.md)
- runtime payload size in [results.md](results.md)

The five reported rows follow each library's official path:

| Row | Official role |
| --- | --- |
| `arktype` | Zero-config dynamic mode. |
| `arktype (aot)` | ArkType 3 production recommendation: build-time precompilation with `@ark/aot`. |
| `valibot` | Official runtime path: modular validators, tree-shaken at build time. |
| `zod` | Default Zod runtime. |
| `zod (compiled)` | Official opt-in `z.compile()`, which compiles at runtime. |

The comparison is therefore between official recommended setups, not five identical zero-config defaults.

## Layout

```text
schema/
├── fixtures/
│   ├── payload.ts                     # Rotating valid and invalid payloads
│   ├── schemas/
│   │   ├── arktype/{user,order,event}.ts
│   │   ├── valibot/{user,order,event}.ts
│   │   ├── zod/{user,order,event}.ts
│   │   └── zod-compile/{user,order,event}.ts
│   └── runtime/
│       ├── arktype.ts                 # Shared by arktype and arktype (aot)
│       ├── valibot.ts
│       ├── zod.ts
│       ├── zod-compile.ts
│       └── types.ts
├── scripts/
│   ├── libraries.ts                   # Five-row registry
│   ├── cases.ts                       # Timed cases and payload mapping
│   ├── paths.ts                       # Project root
│   ├── build.ts                       # Unminified speed bundles
│   ├── bench-one.ts                   # One library in one child process
│   ├── benchmark.ts                   # Runs all five and collects medians
│   ├── size.ts                        # Minified payload measurement
│   └── report.ts                      # Generates results.md
├── dist/                              # Generated bundles (gitignored)
├── results.md                         # Generated speed and payload report
├── syntax.md                          # Hand-written syntax comparison
├── mise.toml
├── package.json
├── tsconfig.json
└── .gitignore
```

## Schema Fixtures

All libraries implement the same three logical schemas:

| Schema | Shape |
| --- | --- |
| `User` | Flat object with UUID, email, optional age, literal union and optional string array. |
| `Order` | Nested customer plus ten line items, array bounds and an ISO date-time. |
| `Event` | Discriminated union with `created`, `paid` and `shipped` branches. |

The shared payload rotates eight instances per schema so constant folding cannot turn a validation into a constant. `Order` has separate early-failure and late-failure inputs; `Event` has a non-positive amount.

## Methodology

### Syntax

[syntax.md](syntax.md) shows the full source for each schema and a feature matrix covering object definitions, optional fields, arrays, string formats, numeric bounds, unions, error handling, type inference and compile steps.

### Execution Speed

Each library runs in its own Node process with `--expose-gc`. The imported module is an esbuild bundle built with production conditions and without minification, so the measurement reflects library runtime rather than minifier choices. mitata reports nanosecond timings; the tables use the median (`p50`) and upper quartile (`p75`) because a few GC pauses make the arithmetic mean unstable.

`check` uses the boolean API:

- ArkType: `.allows(data)`
- Valibot: `v.is(schema, data)`
- Zod: `.validate(data)`
- Compiled Zod: `.validate(data)`

`parse` uses the non-throwing result API:

- ArkType: `schema(data)`, returning data or `ArkErrors`
- Valibot: `v.safeParse(schema, data)`
- Zod: `.safeParse(data)`
- Compiled Zod: `.safeParse(data)`

The invalid `Order` and `Event` cases measure error paths separately. Compiled Zod falls back to the standard Zod parser after its fast path rejects an input, which is visible in those rows.

### Runtime Payload

Each bundle contains one schema definition and one API entry point. `scripts/size.ts` builds every schema × API × library combination with esbuild, minifies it for the Node platform, and reports raw minified bytes, gzip and brotli. esbuild's metafile provides per-package attribution.

The ArkType AOT bundles use the official `precompile.esbuild()` plugin. The compiled Zod bundles call `z.compile()` at module load. Plain ArkType, Valibot and Zod use their normal runtime packages.

### Why esbuild

esbuild is the common build and measurement tool, not the speed benchmark. It is used because:

- it is the fastest pure-JavaScript bundler in the build-tools benchmark; Bun is faster but adds a separate runtime and CLI
- ArkType ships an official `@ark/aot` esbuild plugin
- its metafile exposes `bytesInOutput`, which makes package-level payload attribution possible
- it is cross-platform, needs no configuration file and can build in memory for measurement
- using one bundler for all five rows isolates library differences from bundler differences

The speed bundles are intentionally unminified, while the payload bundles are minified. This keeps minification out of the execution-speed comparison and keeps the payload numbers comparable to a production build.

## Commands

```sh
mise install
aube install
mise report      # Build, benchmark speed and payload, write results.md
mise benchmark   # Speed only
mise size        # Runtime payload only
mise build       # Build unminified speed bundles
mise check       # tsc --noEmit
```

`mise report` is the usual entry point. It regenerates [results.md](results.md); [syntax.md](syntax.md) is maintained alongside the schema sources.

## Versions

The project pins the current official packages:

- `arktype` 3.0.6
- `@ark/aot` 3.0.6
- `valibot` 1.6.0
- `zod` 4.6.7
- `esbuild` 0.28.2
- `mitata` 1.0.34

The host and exact installed versions are recorded at the top of [results.md](results.md).
