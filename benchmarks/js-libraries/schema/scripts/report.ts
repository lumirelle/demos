import { readFileSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { ApiName, SchemaName } from './libraries.ts'
import { apis, libraries, schemas } from './libraries.ts'
import type { SpeedMeasurement } from './benchmark.ts'
import { runBenchmark } from './benchmark.ts'
import type { SizeMeasurement } from './size.ts'
import { runSize } from './size.ts'
import { projectRoot } from './paths.ts'
import { speedCases } from './cases.ts'

const versionOf = (packageName: string): string => {
  const file = path.join(projectRoot, 'node_modules', packageName, 'package.json')
  return JSON.parse(readFileSync(file, 'utf8')).version as string
}

const hostLine = (): string => {
  const cpus = os.cpus()
  const cpu = cpus[0]?.model.trim() ?? 'unknown CPU'
  const osName = os.version().startsWith('Windows')
    ? os.version()
    : `${os.type()} ${os.release()}`
  const memoryGiB = (os.totalmem() / 1024 ** 3).toFixed(1)
  return `Host: ${osName} (${os.arch()}) · ${cpu} (${cpus.length} threads) · ${memoryGiB} GiB RAM · Node ${process.version}`
}

const formatNs = (value: number): string => value >= 100
  ? value.toFixed(0)
  : value.toFixed(1)

const formatKb = (bytes: number): string => (bytes / 1000).toFixed(1)

const capitalize = (value: string) => `${value[0]!.toUpperCase()}${value.slice(1)}`

const schemaLabel = (schema: SchemaName) => capitalize(schema)

const speedKey = (library: string, group: string, caseId: string) =>
  `${library}:${group}:${caseId}`

const sizeKey = (library: string, schema: SchemaName, api: ApiName) =>
  `${library}:${schema}:${api}`

const speedTable = (
  group: 'check' | 'parse',
  measurements: Map<string, SpeedMeasurement>,
): string[] => {
  const cases = speedCases.filter((candidate) => candidate.group === group)
  const lines = [
    `| Case | ${libraries.map((library) => `\`${library.label}\``).join(' | ')} |`,
    `| --- | ${libraries.map(() => '---:').join(' | ')} |`,
  ]

  for (const speedCase of cases) {
    const values = libraries.map((library) =>
      measurements.get(speedKey(library.id, group, speedCase.id)))
    const fastest = Math.min(
      ...values
        .filter((value): value is SpeedMeasurement => value !== undefined)
        .map((value) => value.p50),
    )

    const cells = values.map((value) => {
      if (value === undefined) return '—'

      const factor = value.p50 / fastest
      const cell = `${formatNs(value.p50)} [${formatNs(value.p75)}] (${factor.toFixed(2)}×)`
      return value.p50 === fastest ? `**${cell}**` : cell
    })

    lines.push(`| ${speedCase.label} | ${cells.join(' | ')} |`)
  }

  return lines
}

const sizeTable = (
  api: ApiName,
  measurements: Map<string, SizeMeasurement>,
): string[] => {
  const lines = [
    `| Schema | ${libraries.map((library) => `\`${library.label}\``).join(' | ')} |`,
    `| --- | ${libraries.map(() => '---:').join(' | ')} |`,
  ]

  for (const schema of schemas) {
    const values = libraries.map((library) =>
      measurements.get(sizeKey(library.id, schema, api)))
    const fastest = Math.min(
      ...values
        .filter((value): value is SizeMeasurement => value !== undefined)
        .map((value) => value.gzipBytes),
    )

    const cells = values.map((value) => {
      if (value === undefined) return '—'

      const cell = `${formatKb(value.minBytes)} / ${formatKb(value.gzipBytes)} / ${formatKb(value.brotliBytes)}`
      return value.gzipBytes === fastest ? `**${cell}**` : cell
    })

    lines.push(`| ${schemaLabel(schema)} | ${cells.join(' | ')} |`)
  }

  return lines
}

const measurements = await runBenchmark()
const sizes = await runSize()

const speedByKey = new Map(
  measurements.map((measurement) => [
    speedKey(measurement.library, measurement.group, measurement.caseId),
    measurement,
  ]),
)
const sizeByKey = new Map(
  sizes.map((measurement) => [
    sizeKey(measurement.library, measurement.schema, measurement.api),
    measurement,
  ]),
)

const requiredSize = (library: string, schema: SchemaName, api: ApiName): SizeMeasurement => {
  const measurement = sizeByKey.get(sizeKey(library, schema, api))
  if (measurement === undefined) {
    throw new Error(`missing size measurement for ${library}/${schema}/${api}`)
  }
  return measurement
}

const arktypeDynamic = requiredSize('arktype', 'order', 'check')
const arktypeAot = requiredSize('arktype-aot', 'order', 'check')
const valibotOrder = requiredSize('valibot', 'order', 'check')
const zodOrder = requiredSize('zod', 'order', 'check')
const zodCompiledOrder = requiredSize('zod-compiled', 'order', 'check')
const zodUser = requiredSize('zod', 'user', 'check')
const zodCompiledUser = requiredSize('zod-compiled', 'user', 'check')

const packageBytes = (measurement: SizeMeasurement): number =>
  Object.values(measurement.packages).reduce((total, bytes) => total + bytes, 0)

const packageRows = [
  ['`arktype`', arktypeDynamic],
  ['`arktype (aot)`', arktypeAot],
  ['`valibot`', valibotOrder],
  ['`zod`', zodOrder],
  ['`zod (compiled)`', zodCompiledOrder],
] as const

const markdown: string[] = [
  '# Schema Validator Benchmark',
  '',
  '> Generated file: run `mise report` to regenerate it.',
  '',
  `Generated on ${new Date().toISOString()}.`,
  '',
  hostLine(),
  '',
  `Versions: arktype ${versionOf('arktype')}, @ark/aot ${versionOf('@ark/aot')}, valibot ${versionOf('valibot')}, zod ${versionOf('zod')}.`,
  '',
  '## Official Paths',
  '',
  '| Row | Official role |',
  '| --- | --- |',
  '| `arktype` | Zero-config dynamic mode. |',
  '| `arktype (aot)` | ArkType 3 production recommendation: build-time precompilation with `@ark/aot`. |',
  '| `valibot` | Official runtime path: modular validators, tree-shaken at build time. |',
  '| `zod` | Default Zod runtime. |',
  '| `zod (compiled)` | Official opt-in `z.compile()`, which compiles at runtime. |',
  '',
  'The five rows therefore compare each library through its own official setup rather than through five identical zero-config defaults.',
  '',
  '## Schema Fixtures',
  '',
  '| Schema | Shape |',
  '| --- | --- |',
  '| `User` | Flat object with UUID, email, optional age, literal union and optional string array. |',
  '| `Order` | Nested customer plus ten line items, array bounds and an ISO date-time. |',
  '| `Event` | Discriminated union with `created`, `paid` and `shipped` branches. |',
  '',
  'Each timed closure rotates eight payload instances. The invalid `Order` payloads fail either at the first field or at the last line item; the invalid `Event` payload has a non-positive amount.',
  '',
  '## Execution Speed',
  '',
  'Each library runs in its own Node process with `--expose-gc`, importing an esbuild bundle built with production conditions. The hot bundles are not minified, so the table measures library code rather than minifier choices. `check` uses the boolean API (`allows`, `validate` or `is`); `parse` uses the non-throwing result API (`arktype` call or `safeParse`). Cells are median [p75] nanoseconds per operation with the factor against the fastest median in parentheses. Medians are used because a few GC pauses make the arithmetic mean unstable.',
  '',
  '### Check',
  '',
  ...speedTable('check', speedByKey),
  '',
  '### Parse',
  '',
  ...speedTable('parse', speedByKey),
  '',
  'Compiled Zod falls back to the standard Zod parser when the fast path rejects an input, so invalid-input rows include both the fast check and the fallback parser.',
  '',
  '## Runtime Payload',
  '',
  'Each bundle contains one schema definition and one API entry point, bundled by esbuild with `platform: node`, production conditions and minification. Sizes are raw minified bytes / gzip / brotli in kilobytes. The ArkType AOT bundles use the official `precompile.esbuild()` plugin; the compiled Zod bundles call `z.compile()` at module load.',
  '',
  '### Check Bundles',
  '',
  ...sizeTable('check', sizeByKey),
  '',
  '### Parse Bundles',
  '',
  ...sizeTable('parse', sizeByKey),
  '',
  '### Package Contribution',
  '',
  'The `Order` check bundle, split between package code and the generated entry plus schema code:',
  '',
  '| Library | Package [min] | Bundle [min] | Package share |',
  '| --- | ---: | ---: | ---: |',
  ...packageRows.map(([label, measurement]) => {
    const packageSize = packageBytes(measurement)
    const share = (packageSize / measurement.minBytes) * 100
    return `| ${label} | ${formatKb(packageSize)} kB | ${formatKb(measurement.minBytes)} kB | ${share.toFixed(1)}% |`
  }),
  '',
  'For compiled Zod the compiler lives inside the `zod` package, so this table cannot separate it from the runtime; the plain-Zod row is the baseline for that delta.',
  '',
  '### Runtime Model',
  '',
  '| Library | Mode | Parser or compiler shipped | Compilation point | Runtime code generation |',
  '| --- | --- | --- | --- | --- |',
  '| `arktype` | Runtime JIT | ArkType parser and compiler | First use | Yes, `new Function` |',
  '| `arktype (aot)` | Build-time AOT | No parser; only `arktype/runtime` | Build | No |',
  '| `valibot` | Runtime interpreter | Only imported validators | None | No |',
  '| `zod` | Runtime interpreter | Zod runtime | None | No |',
  '| `zod (compiled)` | Runtime JIT | Zod runtime and compiler | Module load | Yes, `new Function` |',
  '',
  '### Key Observations',
  '',
  `- On the \`Order\` check bundle, dynamic ArkType is ${formatKb(arktypeDynamic.gzipBytes)} kB gzip; ArkType AOT is ${formatKb(arktypeAot.gzipBytes)} kB. The parser is the difference.`,
  `- Valibot's \`Order\` check bundle is ${formatKb(valibotOrder.gzipBytes)} kB gzip; it is the smallest bundle that still ships a general-purpose runtime validator.`,
  `- Compiled Zod adds ${formatKb(zodCompiledUser.gzipBytes - zodUser.gzipBytes)} kB gzip over plain Zod on the \`User\` check bundle. It still ships the full Zod runtime, so compilation increases payload instead of removing it.`,
  '- ArkType AOT parse bundles are larger than its check bundles because the parse path includes error reporting. The check path is the smallest in the table.',
  '',
  '## Notes',
  '',
  '- `arktype (aot)` validates through a standalone validator built by `@ark/aot`; its parser and runtime compiler are not present in the bundle.',
  '- `zod (compiled)` generates its fast path with `new Function` at runtime, so it requires an environment that permits dynamic code generation. Its invalid path reuses the ordinary Zod parser for error reporting.',
  '- `zod` and Valibot clone or otherwise build output objects in their parse APIs; ArkType returns its validated output through its callable API. The boolean `check` rows are the most directly comparable speed metric.',
  '- The `parse` rows for ArkType are its native callable result API; Zod and Valibot use `safeParse`, which is their non-throwing result API.',
  '- All numbers are machine-specific. Compare ratios between rows, not absolute nanoseconds across hosts.',
  '',
]

const resultsFile = path.join(projectRoot, 'results.md')
writeFileSync(resultsFile, `${markdown.join('\n')}\n`)
console.log(`Wrote ${path.relative(projectRoot, resultsFile)}`)
