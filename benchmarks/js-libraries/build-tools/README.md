# JavaScript Build Tools Benchmark

Compare JavaScript (TypeScript) build tools (bundlers and checkers) with
[hyperfine](https://github.com/sharkdp/hyperfine).

View results in [here](results.md).

## Layout

```
build-tools/
├── src/index.ts              # Bundlers fixture: toy SQLite implementation
├── src/types/index.ts        # Checkers fixture: generated node type declarations
├── scripts/benchmark.ts      # Runs every tool and writes results.md
├── tools/<tool>/             # One workspace per tool: its own dependencies + config
│   ├── package.json          #   dependencies, so toolchains cannot conflict
│   ├── webpack.config.js     #   webpack: four transpilers behind `--env loader=`
│   ├── tsconfig.tsload.json  #   webpack: narrowed to the single bundle entry
│   ├── tsdown.config.ts      #   tsdown
│   ├── build.config.ts       #   unbuild
│   ├── rollup.config.js      #   rollup: `@rollup/plugin-swc` strips the types
│   └── rolldown.config.ts    #   rolldown: strips types itself, no plugin
├── tsconfig.json             # General compiler options
├── tsconfig.check.json       # Compiler options for the checker fixture
├── mise.toml                 # Tools + benchmark task
└── results.md                # Generated report
```

Every tool lives in its own workspace under `tools/` with its own toolchain.
They all read the same fixture from `src/` and write to `dist/<tool>/`.

## Two Groups

The tools are reported in two groups because they do different jobs:

- **Bundler**: bundle `src/index.ts` without generating declaration files.
- **Check**: type-check `src/types/index.ts` with `--noEmit`.

> [!Note]
> Bundler output is not byte-identical between tools: `esbuild-loader` drops
> comments, `rolldown` prepends a `// src/index.ts` banner, and `tsdown` /
> `unbuild` write `.mjs` while the rest write `.js`. No tool minifies.

## Getting Started

```sh
mise install
nub install
mise benchmark
```

`mise benchmark` runs hyperfine (5 warmup runs, 10 measured runs) and
regenerates [results.md](results.md).
