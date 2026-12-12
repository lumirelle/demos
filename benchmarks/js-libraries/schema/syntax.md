# Schema Syntax Comparison

The same three logical schemas are written in each library. The source files under `fixtures/schemas/` are the benchmark inputs; this page compares their syntax, operations and compile steps.

| Schema | Shape |
| --- | --- |
| `User` | Flat object with UUID, email, optional age, literal union and optional string array. |
| `Order` | Nested customer plus ten line items, array bounds and an ISO date-time. |
| `Event` | Discriminated union with `created`, `paid` and `shipped` branches. |

## ArkType

ArkType uses a string DSL for constraints, with `?` on the key for optional properties and `.array()` for arrays. Dynamic ArkType parses the definition at runtime and compiles the validator on first use.

### User

```ts
import { type } from 'arktype'

export const User = type({
  id: 'string.uuid',
  name: '1 <= string <= 80',
  email: 'string.email',
  'age?': '0 <= number.integer <= 120',
  role: "'admin' | 'editor' | 'viewer'",
  'tags?': 'string[] <= 10',
})
```

### Order

```ts
import { type } from 'arktype'

const Customer = type({
  name: '1 <= string <= 80',
  email: 'string.email',
  'age?': '0 <= number.integer <= 120',
})

const Item = type({
  sku: 'string',
  title: '1 <= string <= 120',
  quantity: '1 <= number.integer <= 99',
  price: 'number >= 0',
})

export const Order = type({
  id: 'string.uuid',
  status: "'pending' | 'paid' | 'shipped'",
  customer: Customer,
  items: Item.array().atLeastLength(1).atMostLength(20),
  'tags?': 'string[] <= 10',
  createdAt: 'string.date.iso',
})
```

### Event

```ts
import { type } from 'arktype'

const Created = type({
  type: "'created'",
  orderId: 'string.uuid',
  at: 'string.date.iso',
})

const Paid = type({
  type: "'paid'",
  orderId: 'string.uuid',
  amount: 'number > 0',
  at: 'string.date.iso',
})

const Shipped = type({
  type: "'shipped'",
  orderId: 'string.uuid',
  carrier: "'dhl' | 'ups' | 'fedex'",
  tracking: 'string',
  at: 'string.date.iso',
})

export const Event = Created.or(Paid).or(Shipped)
```

### Build-Time AOT

The official ArkType 3 production setup precompiles definitions with `@ark/aot`. The schema source stays the same; the esbuild plugin replaces each `type()` definition with a standalone validator that imports only `arktype/runtime`.

```ts
import { precompile } from '@ark/aot/unplugin'
import { build } from 'esbuild'

await build({
  entryPoints: ['fixtures/runtime/arktype.ts'],
  bundle: true,
  outfile: 'dist/bench/arktype-aot.mjs',
  plugins: [precompile.esbuild()],
})
```

A precompiled validator keeps call, `.allows()`, `.assert()` and Standard Schema support, but it does not compose or introspect like a full Type. Methods such as `.and()`, `.or()` and `.extends()` are build-time composition helpers, not validator runtime methods.

## Valibot

Valibot composes schemas from functional validators and pipelines. There is no compile step; the bundler removes unused validators.

### User

```ts
import * as v from 'valibot'

export const User = v.object({
  id: v.pipe(v.string(), v.uuid()),
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(80)),
  email: v.pipe(v.string(), v.email()),
  age: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(120))),
  role: v.picklist(['admin', 'editor', 'viewer']),
  tags: v.optional(v.pipe(v.array(v.string()), v.maxLength(10))),
})
```

### Order

```ts
import * as v from 'valibot'

const Customer = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(80)),
  email: v.pipe(v.string(), v.email()),
  age: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(120))),
})

const Item = v.object({
  sku: v.string(),
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(120)),
  quantity: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(99)),
  price: v.pipe(v.number(), v.minValue(0)),
})

export const Order = v.object({
  id: v.pipe(v.string(), v.uuid()),
  status: v.picklist(['pending', 'paid', 'shipped']),
  customer: Customer,
  items: v.pipe(v.array(Item), v.minLength(1), v.maxLength(20)),
  tags: v.optional(v.pipe(v.array(v.string()), v.maxLength(10))),
  createdAt: v.pipe(v.string(), v.isoDateTimeSecond()),
})
```

### Event

```ts
import * as v from 'valibot'

const Created = v.object({
  type: v.literal('created'),
  orderId: v.pipe(v.string(), v.uuid()),
  at: v.pipe(v.string(), v.isoDateTimeSecond()),
})

const Paid = v.object({
  type: v.literal('paid'),
  orderId: v.pipe(v.string(), v.uuid()),
  amount: v.pipe(v.number(), v.gtValue(0)),
  at: v.pipe(v.string(), v.isoDateTimeSecond()),
})

const Shipped = v.object({
  type: v.literal('shipped'),
  orderId: v.pipe(v.string(), v.uuid()),
  carrier: v.picklist(['dhl', 'ups', 'fedex']),
  tracking: v.string(),
  at: v.pipe(v.string(), v.isoDateTimeSecond()),
})

export const Event = v.variant('type', [Created, Paid, Shipped])
```

## Zod

Zod uses method chaining for constraints and has top-level helpers for common string formats and ISO date-times.

### User

```ts
import * as z from 'zod'

export const User = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(80),
  email: z.email(),
  age: z.number().int().min(0).max(120).optional(),
  role: z.enum(['admin', 'editor', 'viewer']),
  tags: z.array(z.string()).max(10).optional(),
})
```

### Order

```ts
import * as z from 'zod'

const Customer = z.object({
  name: z.string().min(1).max(80),
  email: z.email(),
  age: z.number().int().min(0).max(120).optional(),
})

const Item = z.object({
  sku: z.string(),
  title: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(99),
  price: z.number().min(0),
})

export const Order = z.object({
  id: z.uuid(),
  status: z.enum(['pending', 'paid', 'shipped']),
  customer: Customer,
  items: z.array(Item).min(1).max(20),
  tags: z.array(z.string()).max(10).optional(),
  createdAt: z.iso.datetime({ local: true }),
})
```

### Event

```ts
import * as z from 'zod'

const Created = z.object({
  type: z.literal('created'),
  orderId: z.uuid(),
  at: z.iso.datetime({ local: true }),
})

const Paid = z.object({
  type: z.literal('paid'),
  orderId: z.uuid(),
  amount: z.number().positive(),
  at: z.iso.datetime({ local: true }),
})

const Shipped = z.object({
  type: z.literal('shipped'),
  orderId: z.uuid(),
  carrier: z.enum(['dhl', 'ups', 'fedex']),
  tracking: z.string(),
  at: z.iso.datetime({ local: true }),
})

export const Event = z.discriminatedUnion('type', [Created, Paid, Shipped])
```

### Compiled Zod

`z.compile()` returns a compiled copy of a schema. The compiled schema keeps the same `.parse()`, `.safeParse()`, `.validate()`, `.extend()` and type-inference APIs.

```ts
import * as z from 'zod'
import { User as ZodUser } from '../zod/user.ts'

export const User = z.compile(ZodUser)
```

Compilation is runtime code generation through `new Function`. It adds the Zod compiler to the bundle and keeps the normal Zod runtime for the fallback path. The generated fast path validates valid input; when it rejects an input, Zod runs the ordinary parser to produce the same issues and messages.

Compile the final schema. A derived schema created after compilation, such as `z.compile(User).refine(...)`, is not compiled. Async refinements, recursive schemas, coercion, `z.xor()` and some custom checks fall back to the standard parser. `z.compile(schema, { strict: true })` throws instead of falling back.

## Operation Cheat Sheet

| Operation | ArkType | Valibot | Zod |
| --- | --- | --- | --- |
| Define | `type({ name: 'string' })` | `v.object({ name: v.string() })` | `z.object({ name: z.string() })` |
| Boolean check | `User.allows(data)` | `v.is(User, data)` | `User.validate(data)` |
| Result parse | `User(data)` → data or `ArkErrors` | `v.safeParse(User, data)` | `User.safeParse(data)` |
| Throwing parse | `User.assert(data)` | `v.parse(User, data)` | `User.parse(data)` |
| Inferred type | `typeof User.infer` | `v.InferOutput<typeof User>` | `z.infer<typeof User>` |
| Error issues | `errors.issues` | `result.issues` | `result.error.issues` |
| Compile step | `@ark/aot` build plugin | None | `z.compile(User)` |
| Shipped runtime | Parser in dynamic mode; runtime only in AOT | Only imported validators | Zod runtime; plus compiler when compiled |

## Feature Matrix

| Feature | ArkType | Valibot | Zod |
| --- | --- | --- | --- |
| Definition style | String DSL plus chained methods | Functional pipelines | Method chaining |
| Nested objects | Pass another `type()` as a value | Pass a schema to `v.object` | Pass a schema to `z.object` |
| Optional field | `"age?": "number"` | `v.optional(schema)` | `.optional()` |
| Array bounds | `Item.array().atLeastLength(1).atMostLength(20)` | `v.pipe(v.array(Item), v.minLength(1), v.maxLength(20))` | `z.array(Item).min(1).max(20)` |
| UUID | `string.uuid` | `v.pipe(v.string(), v.uuid())` | `z.uuid()` |
| Email | `string.email` | `v.pipe(v.string(), v.email())` | `z.email()` |
| ISO date-time | `string.date.iso` | `v.pipe(v.string(), v.isoDateTimeSecond())` | `z.iso.datetime({ local: true })` |
| Integer bounds | `1 <= number.integer <= 99` | `v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(99))` | `z.number().int().min(1).max(99)` |
| Literal union | `'pending' / 'paid' / 'shipped'` | `v.picklist([...])` | `z.enum([...])` |
| Discriminated union | `.or()` over object types | `v.variant('type', [...])` | `z.discriminatedUnion('type', [...])` |
| Custom check | `.narrow((value, ctx) => ...)` | `v.check(fn)` | `.refine(fn)` |
| Transform | `.pipe(fn)` | `v.transform(fn)` | `.transform(fn)` |
| Error reporting | `ArkErrors` with `.issues`, `.summary` | `result.issues` | `SafeParseResult` or `ZodError.issues` |
| Compile / AOT | `@ark/aot` build plugin | None | `z.compile()` runtime JIT |

## Compile Notes

- ArkType dynamic mode compiles on first use and ships the parser. ArkType AOT moves compilation to the build and ships only `arktype/runtime`.
- Valibot has no official AOT or compile step. Its runtime footprint comes from the validators the bundle actually imports.
- Zod's default runtime has no compile step. `z.compile()` is official but opt-in; it compiles at runtime and adds the compiler to the bundle.
- Compiled Zod and ArkType AOT both avoid per-call interpretation, but only ArkType AOT removes the parser and compiler from the shipped bundle.
- The benchmark payload uses a local ISO date-time without a timezone offset. Valibot's `isoDateTimeSecond` expects that shape, Zod selects it with `{ local: true }`, and ArkType's `string.date.iso` is broader than both.
