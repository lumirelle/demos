import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('..', import.meta.url))
const reportFile = path.join(projectRoot, 'unused.md')

interface App {
  name: string
  dir: string
}

interface Variant {
  name: string
  config: string
}

interface ManifestEntry {
  file?: string
  imports?: string[]
}

type Manifest = Record<string, ManifestEntry>

interface PageAnalysis {
  files: Set<string>
  modules: string[]
}

interface VariantAnalysis {
  app: string
  variant: string
  pages: Map<string, PageAnalysis>
  leakage: string[]
}

const apps: App[] = [
  { name: 'Vue', dir: 'vue' },
  { name: 'React', dir: 'react' },
]

const variants: Variant[] = [
  { name: 'default', config: 'vite.config.ts' },
  { name: 'code-splitting', config: 'vite.code-splitting.config.ts' },
]

// Home imports `chunk`, About imports `kebabCase`; both also import the shared
// `sum`. Neither page should load the other page's helper module.
const sharedTool = 'math/sum'

const pageTools: Record<string, { own: string[]; forbidden: string[] }> = {
  Home: {
    own: ['array/chunk'],
    forbidden: ['string/kebabCase', 'string/words'],
  },
  About: {
    own: ['string/kebabCase'],
    forbidden: ['array/chunk'],
  },
}

function esToolkitModules(sources: string[]): string[] {
  const modules = new Set<string>()

  for (const source of sources) {
    if (!source.includes('es-toolkit')) continue

    const normalized = source.replaceAll('\\', '/')
    const marker = 'es-toolkit/'
    const index = normalized.lastIndexOf(marker)
    if (index !== -1) {
      modules.add(normalized.slice(index + marker.length))
    }
  }

  return [...modules].sort()
}

function reachableFiles(manifest: Manifest, startKey: string): Set<string> {
  const files = new Set<string>()

  const visit = (key: string): void => {
    const entry = manifest[key]
    if (!entry?.file || files.has(entry.file)) return

    files.add(entry.file)
    for (const imported of entry.imports ?? []) visit(imported)
  }

  visit(startKey)
  return files
}

function pageName(key: string): string | undefined {
  if (key.includes('views/Home.')) return 'Home'
  if (key.includes('views/About.')) return 'About'
  return undefined
}

function build(app: App, variant: Variant): string {
  const workspace = path.join(projectRoot, app.dir)
  const outDir = `dist/analyze/${variant.name}`
  const viteBin = path.join(workspace, 'node_modules', 'vite', 'bin', 'vite.js')

  console.log(`> ${app.name} - ${variant.name}`)

  const result = spawnSync(
    process.execPath,
    [
      viteBin,
      'build',
      '--config',
      variant.config,
      '--sourcemap',
      '--manifest',
      '--outDir',
      outDir,
    ],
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

  return path.join(workspace, outDir)
}

function analyze(app: App, variant: Variant, outDir: string): VariantAnalysis {
  const manifest = JSON.parse(
    readFileSync(path.join(outDir, '.vite', 'manifest.json'), 'utf8'),
  ) as Manifest

  const modulesByChunk = new Map<string, string[]>()

  for (const entry of Object.values(manifest)) {
    if (!entry.file?.endsWith('.js')) continue

    let sources: string[] = []
    try {
      const map = JSON.parse(readFileSync(path.join(outDir, `${entry.file}.map`), 'utf8')) as {
        sources?: string[]
      }
      sources = map.sources ?? []
    } catch {
      // A missing map means the chunk cannot be inspected; treat it as empty.
    }

    modulesByChunk.set(entry.file, esToolkitModules(sources))
  }

  const initialFiles = reachableFiles(manifest, 'index.html')
  const pages = new Map<string, PageAnalysis>()

  for (const key of Object.keys(manifest)) {
    const page = pageName(key)
    if (!page) continue

    const files = new Set([...initialFiles, ...reachableFiles(manifest, key)])
    const modules = new Set<string>()

    for (const file of files) {
      for (const module of modulesByChunk.get(file) ?? []) {
        modules.add(module)
      }
    }

    pages.set(page, { files, modules: [...modules].sort() })
  }

  const leakage: string[] = []

  for (const [page, tool] of Object.entries(pageTools)) {
    const analysis = pages.get(page)
    if (!analysis) {
      leakage.push(`${page}: page chunk not found in the manifest`)
      continue
    }

    if (!tool.own.some((module) => analysis.modules.some((loaded) => loaded.includes(module)))) {
      leakage.push(`${page}: expected its own es-toolkit module (${tool.own.join(' / ')}) but did not load it`)
    }

    if (!analysis.modules.some((module) => module.includes(sharedTool))) {
      leakage.push(`${page}: expected the shared es-toolkit module (${sharedTool}) but did not load it`)
    }

    for (const forbidden of tool.forbidden) {
      if (analysis.modules.some((module) => module.includes(forbidden))) {
        leakage.push(`${page}: loads the other page's es-toolkit module (${forbidden})`)
      }
    }
  }

  return { app: app.name, variant: variant.name, pages, leakage }
}

function modulesOf(analysis: VariantAnalysis, page: string): string {
  const modules = analysis.pages.get(page)?.modules ?? []
  return modules.length > 0 ? modules.join(', ') : 'none'
}

function variantLabel(name: string): string {
  return name.replace(
    /(^|-)([a-z])/g,
    (_match: string, separator: string, character: string) => separator + character.toUpperCase(),
  )
}

function hasModule(analysis: VariantAnalysis, page: string, module: string): boolean {
  return (analysis.pages.get(page)?.modules ?? []).some((loaded) => loaded.includes(module))
}

const analyses = apps.flatMap((app) =>
  variants.map((variant) => analyze(app, variant, build(app, variant))),
)

const markdown: string[] = [
  '# es-toolkit Unused-Code Check',
  '',
  '> Generated file: run `mise verify:unused` to regenerate it.',
  '',
  `Generated on ${new Date().toISOString()}.`,
  '',
  'Home imports `chunk` from `es-toolkit`, About imports `kebabCase`, and both import '
    + 'the shared `sum`. Both are lazy routes, so each page should only load its own helper '
    + 'plus the shared `sum`. The check builds every variant with source maps + a manifest, '
    + 'then walks each page\'s reachable chunks and their source maps.',
  '',
  '## Summary',
  '',
  '| App | Variant | Home es-toolkit modules | About es-toolkit modules | Shared `sum` | Cross-page leakage |',
  '| --- | --- | --- | --- | --- | --- |',
]

for (const analysis of analyses) {
  const sharedLoaded = hasModule(analysis, 'Home', sharedTool)
    && hasModule(analysis, 'About', sharedTool)

  markdown.push(
    `| ${analysis.app} | ${analysis.variant} | ${modulesOf(analysis, 'Home')} | `
    + `${modulesOf(analysis, 'About')} | ${sharedLoaded ? 'yes' : 'no'} | `
    + `${analysis.leakage.length === 0 ? 'none' : analysis.leakage.join('; ')} |`,
  )
}

for (const analysis of analyses) {
  markdown.push(
    '',
    `<details><summary>${analysis.app} / ${variantLabel(analysis.variant)} Reachable Chunks</summary>`,
    '',
    '| Page | Reachable chunks |',
    '| --- | --- |',
  )

  for (const page of ['Home', 'About']) {
    const files = [...(analysis.pages.get(page)?.files ?? [])].sort()
    markdown.push(`| ${page} | ${files.join('<br>') || 'none'} |`)
  }

  markdown.push('', '</details>')
}

writeFileSync(reportFile, `${markdown.join('\n')}\n`)

for (const analysis of analyses) {
  if (analysis.leakage.length > 0) {
    console.error(`${analysis.app} / ${analysis.variant}: ${analysis.leakage.join('; ')}`)
  }
}

console.log(`\nWrote ${path.relative(projectRoot, reportFile)}`)

if (analyses.some((analysis) => analysis.leakage.length > 0)) {
  process.exitCode = 1
} else {
  console.log('No cross-page es-toolkit leakage detected.')
}
