# JavaScript Build Tools Benchmark

Compare JavaScript (TypeScript) build tools (bundlers and checkers) with
[hyperfine](https://github.com/sharkdp/hyperfine).

View results in [here](results.md).

## Layout

```
build-tools/
├── src/index.ts           # Bundlers fixture: toy SQLite implementation
├── src/types/index.ts     # Checkers fixture: generated node type declarations
├── scripts/benchmark.ts   # Runs every tool and writes results.md
├── build.config.ts        # unbuild config
├── tsdown.config.ts       # tsdown config
├── tsconfig.json          # General compiler options 
├── tsconfig.check.json    # Compiler options for the checker fixture
├── mise.toml              # Tools + benchmark task
└── results.md             # Generated report
```

## Two Groups

The tools are reported in two groups because they do different jobs:

- **Bundler**: bundle `src/index.ts` without generating declaration files.
- **Check**: type-check `src/types/index.ts` with `--noEmit`.

## Getting Started

```sh
mise install
mise benchmark
```

`mise benchmark` runs hyperfine (5 warmup runs, 10 measured runs) and
regenerates [results.md](results.md).

