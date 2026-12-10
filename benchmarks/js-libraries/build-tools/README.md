# JavaScript Build Tools Benchmark

Compare the default behavior of JavaScript (TypeScript) build tools (bundlers and checkers) with
[hyperfine](https://github.com/sharkdp/hyperfine) on a generated multi-module fixture.

View results in [results.1.md](results.1.md) & [results.2.md](results.2.md).

## Layout

```
build-tools/
├── src/index.ts                    # Template: toy SQLite implementation
├── src/fixture/                    # Generated: 20 copies + tree-shake-proof entry
├── src/types/index.ts              # Checkers fixture: generated node type declarations
├── bundlers/{bundler}/             # Config & dependencies of each bundler
│   ├── *.config.{js,ts}            #   Bundler config
│   ├── package.json                #   Bundler dependencies
│   └── …                           #   
├── dist/{tool}/                    # Output folder of each bundler
│   └── index.{js,mjs}              #   Output file
├── scripts/generate-fixture.ts     # Duplicates src/index.ts into src/fixture/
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

- **Bundler**: bundle the generated `src/fixture/index.ts` into one ESM file for Node, without declaration files.
- **Check**: type-check `src/types/index.ts` with `--noEmit`.

## Bundler Fixture

The bundler workload is generated from `src/index.ts` by
[`scripts/generate-fixture.ts`](scripts/generate-fixture.ts):

- `src/fixture/copies/copy-00.ts` … `copy-19.ts` duplicate the toy SQLite implementation;
- `src/fixture/index.ts` imports every copy as a namespace and reads its keys, so
  tree shaking cannot eliminate the duplicated code;

`mise benchmark` regenerates the fixture before it runs. `mise fixture` regenerates
it for manual builds. The directory is gitignored, and `tsconfig.json` excludes it
from type checking.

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
mise fixture
mise benchmark
mise diagram
```

`mise benchmark` regenerates `src/fixture/` and then runs hyperfine (5 warmup runs, 10 measured runs),
rewriting [results.md](results.md). `mise diagram` regenerates [diagram.svg](diagram.svg).
