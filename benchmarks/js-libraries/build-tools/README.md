# JavaScript Build Tools Benchmark

Compare JavaScript (TypeScript) build tools (bundlers and checkers) with
[hyperfine](https://github.com/sharkdp/hyperfine).

View results in [here](results.md).

## Layout

```
build-tools/
├── src/index.ts                    # Bundlers fixture: toy SQLite implementation
├── src/types/index.ts              # Checkers fixture: generated node type declarations
├── scripts/benchmark.ts            # Runs every tool and writes results.md
├── scripts/diagram.mjs             # Draws diagram.svg
├── tools/<tool>/                   # One workspace per tool: its own dependencies + config
│   ├── package.json                #   dependencies, so toolchains cannot conflict
│   ├── webpack.config.js           #   webpack: four transpilers behind `--env loader=`
│   ├── tsconfig.tsload.json        #   webpack: narrowed to the single bundle entry
│   ├── tsdown.config.ts            #   tsdown
│   ├── build.config.ts             #   unbuild
│   ├── rollup.config.swc.js        #   rollup: `@rollup/plugin-swc` strips the types
│   ├── rollup.config.typescript.js #   rollup: `typescript6`, no type check
│   ├── rollup.config.esbuild.js    #   rollup: `rollup-plugin-esbuild`
│   ├── rolldown.config.ts          #   rolldown: strips types itself, no plugin
│   ├── vite.config.ts              #   vite: library mode
│   ├── tsup.config.ts              #   tsup
│   ├── rspack.config.js            #   rspack: webpack-shaped config, built-in swc
│   └── farm.config.ts              #   farm: `compilation` options only
├── tsconfig.json                   # General compiler options
├── tsconfig.check.json             # Compiler options for the checker fixture
├── diagram.svg                     # Generated: transpiler / bundler / wrapper layers
├── mise.toml                       # Tools + benchmark and diagram tasks
└── results.md                      # Generated report
```

Every tool lives in its own workspace under `tools/` with its own toolchain.
They all read the same fixture from `src/` and write to `dist/<tool>/`.

Three tools take their settings from the command line instead of a config file:

1. `esbuild` (`esbuild ... --bundle`)
2. `parcel` (its `node` target is declared in the root `package.json`, because Parcel
   reads targets from the package that owns the entry)
3. `bun` (`bun build ...`, using the Bun binary that mise provides rather than a workspace)

## How the Tools Stack

[diagram.svg](diagram.svg) draws the three layers the rows sit on: the transpiler,
the bundler, and the wrapper. Regenerate it with `mise diagram`.

Row labels follow `tool [underlying bundler] (transpiler)`, and a slot is dropped when
it would just repeat the tool name:

| Label | Reads as |
|---|---|
| `esbuild` | its own bundler and its own transpiler |
| `rolldown (oxc)` | own bundler, oxc strips the types |
| `tsdown [rolldown] (oxc)` | a wrapper over rolldown, which uses oxc |
| `rollup (typescript6)` | rollup bundling, `@typescript/typescript6` transforming |

## Two Groups

The tools are reported in two groups because they do different jobs:

- **Bundler**: bundle `src/index.ts` without generating declaration files.
- **Check**: type-check `src/types/index.ts` with `--noEmit`, on the TypeScript 7 line
  (`tsc` is the Go-native compiler, `tsrs` a Rust port of it).

> [!Note]
> Bundler output is not byte-identical between tools: `esbuild` and
> `esbuild-loader` drop comments, `rolldown`, `vite` and `bun` prepend a
> `// src/index.ts` banner, `parcel` and `farm` add their own module runtime, and
> `tsdown` / `unbuild` write `.mjs` while the rest write `.js`. No tool minifies.
>
> `parcel` runs with `--no-cache` and `farm` sets `persistentCache: false` so their
> persistent module caches do not make later runs cheaper than the uncached tools.
>
> `bun` is launched straight from the mise-installed binary, while the npm tools start
> through their `node_modules/.bin` shim, which may cost an extra process launch;
> read the top of the table with that in mind.
>
> `farm`'s Rust compiler does the bundling, but its CLI is a Node process: loading
> `@farmfe/core` alone costs roughly 150 ms on this fixture, so most of its row is
> startup rather than compilation.

> [!Note]
> Two `nub install` workarounds live in this demo:
> - `lmdb` (Parcel's cache engine) is listed as `false` in `allowScripts`. nub 0.9.6
>   runs its install script from a store path that does not exist, and the prebuilt
>   binding it would set up is already installed anyway.
> - the `rollup` and `unbuild` workspaces depend on `@typescript/typescript6@6.0.2`
>   directly: `ts.transpileModule` and `rollup-plugin-dts` both need a compiler API,
>   and the repo-wide `typescript@7.0.2` (the Go-native build) exports only `{ version }`.

## Getting Started

```sh
mise install
nub install
mise benchmark
mise diagram
```

`mise benchmark` runs hyperfine (5 warmup runs, 10 measured runs) and
regenerates [results.md](results.md). `mise diagram` regenerates [diagram.svg](diagram.svg).
