# Code Splitting

A TypeScript monorepo that hosts the same small app twice, once in Vue and once in
React, for exploring manual chunk splitting with Vite.

## Layout

```
code-splitting/
├── vue/            # @code-splitting/vue
├── react/          # @code-splitting/react
├── tsconfig.json   # Shared compiler options
├── mise.toml       # Tools + monorepo tasks
└── package.json
```

## Getting started

```sh
mise install
mise dev
```

## Tasks

| Task | Description |
| --- | --- |
| `mise dev` | Run both dev servers (`//vue:dev`, `//react:dev`) |
| `mise build` | Build both apps |
| `mise check` | Type-check both apps |
| `mise start` | Preview both production builds |
| `mise //vue:dev` | Run only the Vue app |
| `mise //react:dev` | Run only the React app |

Default ports: Vue on `5173` (preview `4173`), React on `5174` (preview `4174`).

## Notes

TypeScript is installed through [`typescript-native-bridge`](https://github.com/johnsoncodehk/typescript-native-bridge):
it exposes the TypeScript 6 JavaScript API while running the type checker on the native
`tsgo` (TypeScript 7) engine. This keeps `vue-tsc` working and uses the native checker.
