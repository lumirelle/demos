import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const projectRoot = fileURLToPath(new URL('..', import.meta.url))
const resultsFile = path.join(projectRoot, 'results.md')
const kb = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

interface Variant {
  name: string
  config: string
  outDir: string
  /** Relative directory to exclude when collecting the default build. */
  exclude?: string
}

interface App {
  name: string
  dir: string
  variants: [Variant, Variant]
}

interface Asset {
  file: string
  chunk: string
  raw: number
  gzip: number
}

interface Build {
  variant: Variant
  assets: Asset[]
}

const apps: App[] = [
  {
    name: 'Vue',
    dir: 'vue',
    variants: [
      { name: 'default', config: 'vite.config.ts', outDir: 'dist', exclude: 'code-splitting' },
      { name: 'code-splitting', config: 'vite.code-splitting.config.ts', outDir: 'dist/code-splitting' },
    ],
  },
  {
    name: 'React',
    dir: 'react',
    variants: [
      { name: 'default', config: 'vite.config.ts', outDir: 'dist', exclude: 'code-splitting' },
      { name: 'code-splitting', config: 'vite.code-splitting.config.ts', outDir: 'dist/code-splitting' },
    ],
  },
]

function formatKb(bytes: number): string {
  return `${kb.format(bytes / 1000)} kB`
}

function variantLabel(name: string): string {
  return name.replace(
    /(^|-)([a-z])/g,
    (_match: string, separator: string, character: string) => separator + character.toUpperCase(),
  )
}

function chunkName(file: string): string {
  return path.basename(file).replace(/-[A-Za-z0-9_-]{8}(\.[A-Za-z0-9]+)$/i, '$1')
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(fullPath) : [fullPath]
  })
}

function collectAssets(workspace: string, variant: Variant): Asset[] {
  const outDir = path.join(workspace, variant.outDir)

  return walk(outDir)
    .map((file) => {
      const relative = path.relative(outDir, file).split(path.sep).join('/')
      return { file: relative, absolute: file }
    })
    .filter(({ file }) => !variant.exclude || !file.startsWith(`${variant.exclude}/`))
    .map(({ file, absolute }) => {
      const contents = readFileSync(absolute)
      return {
        file,
        chunk: chunkName(file),
        raw: contents.byteLength,
        gzip: gzipSync(contents).byteLength,
      }
    })
    .sort((a, b) => b.gzip - a.gzip)
}

function runBuild(app: App, variant: Variant): Build {
  const workspace = path.join(projectRoot, app.dir)
  const viteBin = path.join(workspace, 'node_modules', 'vite', 'bin', 'vite.js')

  console.log(`> ${app.name} - ${variant.name} (${variant.config})`)

  const result = spawnSync(
    process.execPath,
    [viteBin, 'build', '--config', variant.config],
    { cwd: workspace, encoding: 'utf8', timeout: 120_000 },
  )

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    process.stderr.write(result.stdout ?? '')
    process.stderr.write(result.stderr ?? '')
    throw new Error(`${app.name}: build failed for ${variant.name}`)
  }

  return { variant, assets: collectAssets(workspace, variant) }
}

interface Totals {
  files: number
  jsFiles: number
  jsRaw: number
  jsGzip: number
  totalRaw: number
  totalGzip: number
  largest: Asset | undefined
}

function totals(build: Build): Totals {
  const js = build.assets.filter((asset) => asset.chunk.endsWith('.js'))

  return {
    files: build.assets.length,
    jsFiles: js.length,
    jsRaw: js.reduce((sum, asset) => sum + asset.raw, 0),
    jsGzip: js.reduce((sum, asset) => sum + asset.gzip, 0),
    totalRaw: build.assets.reduce((sum, asset) => sum + asset.raw, 0),
    totalGzip: build.assets.reduce((sum, asset) => sum + asset.gzip, 0),
    largest: build.assets[0],
  }
}

function aggregate(assets: Asset[]): Map<string, { raw: number; gzip: number }> {
  const chunks = new Map<string, { raw: number; gzip: number }>()

  for (const asset of assets) {
    const current = chunks.get(asset.chunk) ?? { raw: 0, gzip: 0 }
    chunks.set(asset.chunk, {
      raw: current.raw + asset.raw,
      gzip: current.gzip + asset.gzip,
    })
  }

  return chunks
}

const results = apps.map((app) => ({
  app,
  builds: app.variants.map((variant) => runBuild(app, variant)),
}))

const markdown: string[] = [
  '# Chunk Splitting Comparison',
  '',
  '> Generated file: run `mise compare` to regenerate it.',
  '',
  `Generated on ${new Date().toISOString()}.`,
  '',
  'Both variants use the same production settings (minification on, default assets layout). '
    + 'Only chunking, the output directory and the preview ports differ. '
    + 'Gzip sizes are computed with Node\'s `zlib.gzipSync`.',
  '',
  '## Summary',
  '',
  '| App | Variant | Files | JS files | JS raw | JS gzip | Total raw | Total gzip | Largest chunk |',
  '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
]

for (const { app, builds } of results) {
  for (const build of builds) {
    const summary = totals(build)
    const largest = summary.largest
      ? `${summary.largest.chunk} (${formatKb(summary.largest.gzip)})`
      : '—'

    markdown.push(
      `| ${app.name} | ${build.variant.name} | ${summary.files} | ${summary.jsFiles} | `
      + `${formatKb(summary.jsRaw)} | ${formatKb(summary.jsGzip)} | `
      + `${formatKb(summary.totalRaw)} | ${formatKb(summary.totalGzip)} | ${largest} |`,
    )
  }
}

for (const { app, builds } of results) {
  const [base, split] = builds
  const baseTotals = totals(base)
  const splitTotals = totals(split)

  markdown.push(
    '',
    `## ${app.name}`,
    '',
    '| Metric | Default | Code splitting |',
    '| --- | ---: | ---: |',
    `| Files | ${baseTotals.files} | ${splitTotals.files} |`,
    `| JS files | ${baseTotals.jsFiles} | ${splitTotals.jsFiles} |`,
    `| JS raw | ${formatKb(baseTotals.jsRaw)} | ${formatKb(splitTotals.jsRaw)} |`,
    `| JS gzip | ${formatKb(baseTotals.jsGzip)} | ${formatKb(splitTotals.jsGzip)} |`,
    `| Total raw | ${formatKb(baseTotals.totalRaw)} | ${formatKb(splitTotals.totalRaw)} |`,
    `| Total gzip | ${formatKb(baseTotals.totalGzip)} | ${formatKb(splitTotals.totalGzip)} |`,
    '',
    '### Chunk Comparison',
    '',
    '| Chunk | Default raw | Default gzip | Split raw | Split gzip | Delta gzip |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
  )

  const baseChunks = aggregate(base.assets)
  const splitChunks = aggregate(split.assets)
  const chunkNames = [...new Set([...baseChunks.keys(), ...splitChunks.keys()])].sort(
    (a, b) => {
      const aSize = Math.max(baseChunks.get(a)?.gzip ?? 0, splitChunks.get(a)?.gzip ?? 0)
      const bSize = Math.max(baseChunks.get(b)?.gzip ?? 0, splitChunks.get(b)?.gzip ?? 0)
      return bSize - aSize
    },
  )

  for (const name of chunkNames) {
    const baseChunk = baseChunks.get(name)
    const splitChunk = splitChunks.get(name)
    const delta = baseChunk && splitChunk ? splitChunk.gzip - baseChunk.gzip : undefined

    markdown.push(
      `| ${name} | ${baseChunk ? formatKb(baseChunk.raw) : 'n/a'} | `
      + `${baseChunk ? formatKb(baseChunk.gzip) : 'n/a'} | `
      + `${splitChunk ? formatKb(splitChunk.raw) : 'n/a'} | `
      + `${splitChunk ? formatKb(splitChunk.gzip) : 'n/a'} | `
      + `${delta === undefined ? 'n/a' : `${delta >= 0 ? '+' : '-'}${formatKb(Math.abs(delta))}`} |`,
    )
  }

  for (const build of builds) {
    markdown.push(
      '',
      `<details><summary>${variantLabel(build.variant.name)} Output (${build.assets.length} files)</summary>`,
      '',
      '| File | Raw | Gzip |',
      '| --- | ---: | ---: |',
    )

    for (const asset of build.assets) {
      markdown.push(`| ${asset.file} | ${formatKb(asset.raw)} | ${formatKb(asset.gzip)} |`)
    }

    markdown.push('', '</details>')
  }
}

writeFileSync(resultsFile, `${markdown.join('\n')}\n`)
console.log(`\nWrote ${path.relative(projectRoot, resultsFile)}`)
