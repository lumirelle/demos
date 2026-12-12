import { precompile } from '@ark/aot/unplugin'
import { build } from 'esbuild'
import { brotliCompressSync, gzipSync } from 'node:zlib'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ApiName, Library, LibraryId, SchemaName } from './libraries.ts'
import { apis, libraries, schemas } from './libraries.ts'
import { projectRoot } from './paths.ts'

export interface SizeMeasurement {
  library: string
  schema: SchemaName
  api: ApiName
  minBytes: number
  gzipBytes: number
  brotliBytes: number
  packages: Record<string, number>
}

const capitalize = (value: string) => `${value[0]!.toUpperCase()}${value.slice(1)}`

const functionName = (api: ApiName, schema: SchemaName) =>
  `${api}${capitalize(schema)}` as const

const packageOf = (input: string): string | undefined => {
  const normalized = input.replaceAll('\\', '/')
  const marker = 'node_modules/'
  const index = normalized.lastIndexOf(marker)
  if (index === -1) return undefined

  const parts = normalized.slice(index + marker.length).split('/')
  if (parts[0]?.startsWith('@')) return `${parts[0]}/${parts[1]}`
  return parts[0]
}

const attributePackages = (
  metafile: Awaited<ReturnType<typeof build>>['metafile'],
  outfile: string,
): Record<string, number> => {
  if (metafile === undefined) return {}

  const relativeOutfile = path.relative(projectRoot, outfile).replaceAll('\\', '/')
  const output = metafile.outputs[relativeOutfile]
    ?? Object.entries(metafile.outputs).find(([key]) => key.endsWith(path.basename(outfile)))?.[1]

  if (output === undefined) return {}

  const packages: Record<string, number> = {}
  for (const [input, info] of Object.entries(output.inputs)) {
    const name = packageOf(input)
    if (name === undefined) continue
    packages[name] = (packages[name] ?? 0) + info.bytesInOutput
  }

  return packages
}

const schemaModule = (library: LibraryId, schema: SchemaName): string => {
  const source = library === 'arktype-aot'
    ? 'arktype'
    : library === 'zod-compiled'
      ? 'zod'
      : library
  const entriesDir = path.join(projectRoot, 'dist/size/entries')
  const schemaFile = path.join(projectRoot, 'fixtures/schemas', source, `${schema}.ts`)
  let relative = path.relative(entriesDir, schemaFile).replaceAll('\\', '/')
  if (!relative.startsWith('.')) relative = `./${relative}`
  return relative
}

const entrySource = (
  library: LibraryId,
  schema: SchemaName,
  api: ApiName,
): string => {
  const name = capitalize(schema)
  const fn = functionName(api, schema)
  const modulePath = schemaModule(library, schema)

  if (library === 'arktype' || library === 'arktype-aot') {
    return api === 'check'
      ? `import { ${name} } from '${modulePath}'\nexport const ${fn} = (input: unknown): boolean => ${name}.allows(input)\n`
      : `import { ${name} } from '${modulePath}'\nexport const ${fn} = (input: unknown): unknown => ${name}(input)\n`
  }

  if (library === 'valibot') {
    return api === 'check'
      ? `import * as v from 'valibot'\nimport { ${name} } from '${modulePath}'\nexport const ${fn} = (input: unknown): boolean => v.is(${name}, input)\n`
      : `import * as v from 'valibot'\nimport { ${name} } from '${modulePath}'\nexport const ${fn} = (input: unknown): unknown => v.safeParse(${name}, input)\n`
  }

  if (library === 'zod') {
    return api === 'check'
      ? `import { ${name} } from '${modulePath}'\nexport const ${fn} = (input: unknown): boolean => ${name}.validate(input)\n`
      : `import { ${name} } from '${modulePath}'\nexport const ${fn} = (input: unknown): unknown => ${name}.safeParse(input)\n`
  }

  return api === 'check'
    ? `import * as z from 'zod'\nimport { ${name} as Zod${name} } from '${modulePath}'\nconst ${name} = z.compile(Zod${name})\nexport const ${fn} = (input: unknown): boolean => ${name}.validate(input)\n`
    : `import * as z from 'zod'\nimport { ${name} as Zod${name} } from '${modulePath}'\nconst ${name} = z.compile(Zod${name})\nexport const ${fn} = (input: unknown): unknown => ${name}.safeParse(input)\n`
}

const buildSizeEntry = async (
  library: Library,
  schema: SchemaName,
  api: ApiName,
): Promise<SizeMeasurement> => {
  const entriesDir = path.join(projectRoot, 'dist/size/entries')
  const entryFile = path.join(entriesDir, `${library.id}-${schema}-${api}.ts`)
  const outfile = path.join(projectRoot, 'dist/size', library.id, `${schema}-${api}.mjs`)

  mkdirSync(entriesDir, { recursive: true })
  writeFileSync(entryFile, entrySource(library.id as LibraryId, schema, api))

  const result = await build({
    absWorkingDir: projectRoot,
    entryPoints: [entryFile],
    outfile,
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node26',
    conditions: ['production'],
    define: { 'process.env.NODE_ENV': '"production"' },
    minify: true,
    metafile: true,
    plugins: library.aot ? [precompile.esbuild()] : [],
    logLevel: 'silent',
  })

  const contents = readFileSync(outfile)

  return {
    library: library.id,
    schema,
    api,
    minBytes: statSync(outfile).size,
    gzipBytes: gzipSync(contents, { level: 9 }).length,
    brotliBytes: brotliCompressSync(contents).length,
    packages: attributePackages(result.metafile, outfile),
  }
}

export async function runSize(): Promise<SizeMeasurement[]> {
  rmSync(path.join(projectRoot, 'dist/size'), { recursive: true, force: true })

  const measurements: SizeMeasurement[] = []
  for (const library of libraries) {
    for (const schema of schemas) {
      for (const api of apis) {
        console.error(`Measuring ${library.label} / ${schema} / ${api}`)
        measurements.push(await buildSizeEntry(library, schema, api))
      }
    }
  }

  return measurements
}

const invokedDirectly =
  process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  const measurements = await runSize()
  console.log(JSON.stringify(measurements, null, 2))
}
