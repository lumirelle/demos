export type Pretty<T> = { readonly [K in keyof T]: T[K] }

export declare function handle<T extends Record<string, unknown>>(
  input: T,
): Pretty<{ [K in keyof T]: T[K] extends string ? `s_${T[K]}` : T[K] }>
