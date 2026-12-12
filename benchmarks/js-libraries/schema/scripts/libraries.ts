export interface Library {
  id: string
  label: string
  runtime: string
  aot: boolean
}

export const libraries = [
  {
    id: 'arktype',
    label: 'arktype',
    runtime: 'fixtures/runtime/arktype.ts',
    aot: false,
  },
  {
    id: 'arktype-aot',
    label: 'arktype (aot)',
    runtime: 'fixtures/runtime/arktype.ts',
    aot: true,
  },
  {
    id: 'valibot',
    label: 'valibot',
    runtime: 'fixtures/runtime/valibot.ts',
    aot: false,
  },
  {
    id: 'zod',
    label: 'zod',
    runtime: 'fixtures/runtime/zod.ts',
    aot: false,
  },
  {
    id: 'zod-compiled',
    label: 'zod (compiled)',
    runtime: 'fixtures/runtime/zod-compile.ts',
    aot: false,
  },
] as const satisfies readonly Library[]

export type LibraryId = (typeof libraries)[number]['id']

export const schemas = ['user', 'order', 'event'] as const
export const apis = ['check', 'parse'] as const

export type SchemaName = (typeof schemas)[number]
export type ApiName = (typeof apis)[number]
