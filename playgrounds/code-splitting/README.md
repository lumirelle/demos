# Code Splitting

A TypeScript monorepo that hosts the same small app twice, once in Vue and once in
React, for exploring manual chunk splitting with Vite.

## Summary

Manual code splitting has one real performance benefit and three costs.

**Benefit**

- **Caching.** Stable dependencies (framework, ECharts) get their own
  content-hashed chunks. When application code changes, those chunks keep the
  same hash, so repeat visitors and CDNs can reuse them. It also narrows cache
  invalidation: changing one module no longer invalidates a large shared chunk.
  This benefit only materializes with repeat visits and frequent deployments.

**Costs**

- **More, smaller chunks.** Every extra chunk is an extra request and reduces
  cross-chunk compression; total gzip size can grow slightly.
- **Unused code if grouping is too broad.** Without `minShareCount` (or equally
  careful boundaries), a vendor/shared group can pull page-specific modules into
  a chunk loaded by every page. The `es-toolkit` check in this repo shows both
  sides: with `minShareCount: 2`, `chunk` and `kebabCase` stay on their own
  pages; forcing all of `es-toolkit` into one group makes both pages load both
  helpers.
- **More configuration to maintain.** Manual groups can also change module
  execution order, so behavior needs re-checking after group changes.

**NOTICE: It does not reduce total bundle size or initial page load; those come from
removing code and lazy-loading routes, not from grouping chunks.**

## Layout

```
code-splitting/
├── vue/                       # @code-splitting/vue
├── react/                     # @code-splitting/react
├── scripts/compare-chunks.ts  # Build both variants and write results.md
├── scripts/check-unused.ts    # Verify per-page es-toolkit code isolation
├── results.md                 # Generated chunk comparison
├── unused.md                  # Generated unused-code check
├── tsconfig.json              # Shared compiler options
├── mise.toml                  # Tools + monorepo tasks
└── package.json
```

## What's Inside

Each app has two lazy routes plus a minimal ECharts build (bar chart + canvas renderer)
that both views import. Together with the shared `message` module this already produces
a ~540 kB shared chunk, which is the starting point for the manual splitting experiments.

Home imports `chunk` from `es-toolkit`, About imports `kebabCase`, and both import the
shared `sum`. This mixes shared and page-specific helpers from the same package, which
makes it possible to check whether manual chunking pulls one page's helper into a chunk
loaded by the other page.

## Unused-Code Check

Run `mise verify:unused` to build every variant with source maps and a manifest, walk each
page's reachable chunks, and list the es-toolkit modules it actually loads. The result is
written to `unused.md`; the task exits non-zero if a page loads the other page's helper.

## Code-Splitting Config

Each app has an independent `vite.code-splitting.config.ts`; it does not import
anything from the default config. Minification, assets layout and other output-affecting
build settings stay at Vite defaults in both files, so the split vs. non-split comparison
is fair. The code-splitting config adds Rolldown `codeSplitting.groups` (framework /
echarts / vendor / source) and uses its own output dir (`dist/code-splitting/`) and ports
(dev `5273` / `5274`, preview `4273` / `4274`). Run `mise compare` to rebuild
every variant and regenerate `results.md`.

## Getting Started

```sh
mise install
mise dev
```

## Tasks

| Task | Description |
| --- | --- |
| `mise dev` | Run both dev servers (`//vue:dev`, `//react:dev`) |
| `mise build` | Build both apps |
| `mise build:code-splitting` | Build both apps with the code-splitting configs |
| `mise compare` | Build every variant and regenerate `results.md` |
| `mise verify:unused` | Check per-page es-toolkit code isolation and write `unused.md` |
| `mise check` | Type-check both apps |
| `mise start` | Preview both production builds |
| `mise start:code-splitting` | Preview the code-splitting builds |
| `mise //vue:dev` | Run only the Vue app |
| `mise //react:dev` | Run only the React app |

Default ports: Vue on `5173` (preview `4173`), React on `5174` (preview `4174`).
The code-splitting previews use `4273` for Vue and `4274` for React.

## Notes

TypeScript is installed through [`typescript-native-bridge`](https://github.com/johnsoncodehk/typescript-native-bridge):
it exposes the TypeScript 6 JavaScript API while running the type checker on the native
`tsgo` (TypeScript 7) engine. This keeps `vue-tsc` working and uses the native checker.
