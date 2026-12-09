# JavaScript Build Tools Benchmark

Compare the default behavior of JavaScript (TypeScript) build tools (bundlers and checkers) with
[hyperfine](https://github.com/sharkdp/hyperfine).

View results in [here](results.md).

## Layout

```
build-tools/
├── src/index.ts                    # Bundlers fixture: toy SQLite implementation
├── src/types/index.ts              # Checkers fixture: generated node type declarations
├── bundlers/{bundler}/             # Config & dependencies of each bundler
│   ├── *.config.{js,ts}            #   Bundler config
│   ├── package.json                #   Bundler dependencies
│   └── …                           #   
├── dist/{tool}/                    # Output folder of each bundler
│   └── index.{js,mjs}              #   Output file
├── scripts/benchmark.ts            # Script to runs benchmark
├── scripts/diagram.mjs             # Script to draws diagram.svg
├── tsconfig.check.json             # TS config for checkers
├── mise.toml                       # Tools & tasks definition
├── results.md                      # Generated report
├── diagram.svg                     # Generated: transpiler / bundler / wrapper layers
└── …
```

## Two Bundlers Groups

The tools are reported in two groups because they do different jobs:

- **Bundler**: bundle `src/index.ts` into one ESM file for Node, without declaration files.
- **Check**: type-check `src/types/index.ts` with `--noEmit`.

## Bundler Stack

[diagram.svg](diagram.svg) draws the three layers of bundler stack: the transpiler,
the bundler, and the wrapper.

The label in the result table shows the stack information as `tool [underlying bundler] (transpiler)`,
and the omit slots means that tool its own bunder or its own transpiler:

| Label | Reads as |
|---|---|
| `esbuild` | its own bundler and its own transpiler |
| `rolldown (oxc)` | its own bundler, uses oxc as the transpiler |
| `tsdown [rolldown] (oxc)` | a wrapper over rolldown, which uses oxc as the transpiler |
| `rollup (typescript6)` | its own bundler, uses `@typescript/typescript6` as the transpiler |

## Getting Started

```sh
mise install
nub install
mise benchmark
mise diagram
```

`mise benchmark` runs hyperfine (5 warmup runs, 10 measured runs) and
regenerates [results.md](results.md). `mise diagram` regenerates [diagram.svg](diagram.svg).
