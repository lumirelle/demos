import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fixtureCopies, generateFixture } from './generate-fixture.ts'

/** Regenerated before every run so the fixture can never drift from `src/index.ts`. */
const fixture = generateFixture()

const projectRoot = fileURLToPath(new URL('..', import.meta.url))
const resultsFile = path.join(projectRoot, 'results.md')
const warmup = 5
const runs = 10

interface Tool {
  /** Label shown in the report and passed to hyperfine as the command name. */
  label: string
  /** Executable name, resolved from the owning workspace's `node_modules/.bin`. */
  name: string
  args: string[]
  /** Workspace folder under `bundlers/` that owns the executable. Omit for mise-provided binaries. */
  workspace?: string
  /** Primary file the tool writes, relative to the project root. */
  output?: string
}

interface Group {
  name: string
  summary: string
  /** Optional blockquote printed right after the summary, one string per line. */
  note?: string[]
  tools: Tool[]
}

/**
 * Tools are grouped by what they actually do; the workloads are not comparable across
 * groups.
 *
 * Labels follow `tool [underlying bundler] (transpiler)`, and a bracket or parenthesis
 * is dropped when that slot is the tool itself. So `rolldown (oxc)` says rolldown is
 * its own bundler but borrows oxc to strip types, while `tsdown [rolldown] (oxc)` says
 * tsdown is a wrapper around rolldown's oxc. Two rows can share a tool and differ only
 * in the parenthesis: `webpack (swc)` and `webpack (esbuild)`.
 *
 * TypeScript never appears bare: the slot reads `typescript6` or `typescript7`, because
 * this repo carries both the classic JS compiler and the Go-native v7 build and the
 * rows use different ones.
 */
const groups: Group[] = [
  {
    name: 'Bundler',
    summary: `Bundles \`${fixture.entry}\` (${fixtureCopies} generated copies of \`src/index.ts\`) with each bundler's own configuration under \`bundlers/<bundler>/\` `
      + '(or with command-line flags for `esbuild`, `parcel` and `bun`). Only the output shape is pinned: one entry, '
      + 'one ESM file, Node target, no declaration files. The duplicate copies keep every export alive so no bundler can '
      + 'win by tree-shaking harder, and they push the fixture to ~1.5 MiB, which keeps CLI startup from dominating the '
      + 'wall time. Minification, tree shaking, source maps and caches stay at '
      + 'each tool\'s defaults, so these rows measure out-of-the-box behaviour rather than a levelled playing field. '
      + 'Labels read `tool [underlying bundler] (transpiler)`. The three `webpack` rows '
      + 'share one config and differ only in the TypeScript transpiler (`typescript6` is the one that borrows the '
      + 'classic compiler API); the three `rollup` rows differ the same way, with `typescript6` standing for '
      + '`ts.transpileModule` from `@typescript/typescript6`.',
    note: [
      '[!Note]',
      '`bun` is launched straight from the mise-installed binary, while the npm tools start',
      'through their `node_modules/.bin` shim, which may cost an extra process launch;',
      'read the top of the table with that in mind.',
      '',
      '`farm`\'s Rust compiler does the bundling, but its CLI is a Node process: loading',
      '`@farmfe/core` alone costs roughly 150 ms, and CLI startup is still about half',
      'of its row. Farm is also pinned to one output resource with',
      '`partialBundling.enforceResources`; its default partial bundling would split',
      'this fixture into several chunks.',
    ],
    tools: [
      // Three webpack rows, one per transpiler. `ts-loader` needs a TS 6 API package
      // because `typescript@7.0.2` no longer exports one; see bundlers/webpack/webpack.config.js.
      {
        label: 'webpack (typescript6)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=ts-loader', '--config', 'bundlers/webpack/webpack.config.js'],
        output: 'dist/webpack/ts-loader/index.js',
      },
      {
        label: 'webpack (swc)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=swc-loader', '--config', 'bundlers/webpack/webpack.config.js'],
        output: 'dist/webpack/swc-loader/index.js',
      },
      {
        label: 'webpack (esbuild)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=esbuild-loader', '--config', 'bundlers/webpack/webpack.config.js'],
        output: 'dist/webpack/esbuild-loader/index.js',
      },
      {
        label: 'esbuild',
        name: 'esbuild',
        workspace: 'esbuild',
        args: [fixture.entry, '--bundle', '--format=esm', '--platform=node', '--outfile=dist/esbuild/index.js'],
        output: 'dist/esbuild/index.js',
      },
      {
        label: 'parcel (swc)',
        name: 'parcel',
        workspace: 'parcel',
        args: [
          'build',
          fixture.entry,
          // The `node` target in package.json marks builtins external and pins the
          // output to one ESM file. `--cache-dir` only relocates Parcel's LMDB files
          // into the workspace; caching itself stays on, at Parcel's default.
          '--target',
          'node',
          '--cache-dir',
          'bundlers/parcel/.parcel-cache',
        ],
        output: 'dist/parcel/index.js',
      },
      {
        label: 'vite [rolldown] (oxc)',
        name: 'vite',
        workspace: 'vite',
        args: ['build', '--config', 'bundlers/vite/vite.config.ts'],
        output: 'dist/vite/index.js',
      },
      {
        label: 'tsup [esbuild]',
        name: 'tsup',
        workspace: 'tsup',
        args: ['--config', 'bundlers/tsup/tsup.config.ts'],
        output: 'dist/tsup/index.js',
      },
      {
        label: 'rspack (swc)',
        name: 'rspack',
        workspace: 'rspack',
        args: ['build', '--config', 'bundlers/rspack/rspack.config.js'],
        output: 'dist/rspack/index.js',
      },
      {
        label: 'farm (swc)',
        name: 'farm',
        workspace: 'farm',
        args: ['build', '--config', 'bundlers/farm/farm.config.ts'],
        output: 'dist/farm/index.js',
      },
      {
        // `bun build` is Bun's own bundler; the binary comes from mise, not a workspace.
        label: 'bun',
        name: 'bun',
        args: ['build', fixture.entry, '--outdir', 'dist/bun', '--format=esm', '--target=node'],
        output: 'dist/bun/index.js',
      },
      {
        label: 'rollup (swc)',
        name: 'rollup',
        workspace: 'rollup',
        args: ['--config', 'bundlers/rollup/rollup.config.swc.js'],
        output: 'dist/rollup/swc.js',
      },
      {
        // tsc as a plain transpiler: `ts.transpileModule`, no Program, no type check.
        // `@typescript/typescript6`, the same compiler the `typescript6` webpack row uses.
        label: 'rollup (typescript6)',
        name: 'rollup',
        workspace: 'rollup',
        args: ['--config', 'bundlers/rollup/rollup.config.typescript.js'],
        output: 'dist/rollup/typescript.js',
      },
      {
        label: 'rollup (esbuild)',
        name: 'rollup',
        workspace: 'rollup',
        args: ['--config', 'bundlers/rollup/rollup.config.esbuild.js'],
        output: 'dist/rollup/esbuild.js',
      },
      {
        label: 'rolldown (oxc)',
        name: 'rolldown',
        workspace: 'rolldown',
        args: ['--config', 'bundlers/rolldown/rolldown.config.ts'],
        output: 'dist/rolldown/index.js',
      },
      {
        label: 'tsdown [rolldown] (oxc)',
        name: 'tsdown',
        workspace: 'tsdown',
        args: ['--config', 'bundlers/tsdown/tsdown.config.ts'],
        output: 'dist/tsdown/index.mjs',
      },
      {
        label: 'unbuild [rollup] (esbuild)',
        name: 'unbuild',
        workspace: 'unbuild',
        args: ['--config', 'bundlers/unbuild/build.config.ts'],
        output: 'dist/unbuild/index.mjs',
      },
    ],
  },
  {
    name: 'Check',
    summary: 'Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. '
      + 'These tools only report diagnostics; they never produce a bundle. Both rows follow the TypeScript 7 '
      + 'line: `tsc` is the Go-native v7 compiler, `tsrs` a Rust port of it.',
    tools: [
      { label: 'tsc (typescript7)', name: 'tsc', args: ['--noEmit', '-p', 'tsconfig.check.json'] },
      { label: 'tsrs (typescript7)', name: 'tsrs', args: ['--noEmit', '--fast', '-p', 'tsconfig.check.json'] },
    ],
  },
]

interface HyperfineSummary {
  mean: number
  stddev: number
}

interface HyperfineResult {
  command: string
  name?: string
  summary?: { time_wall_clock?: HyperfineSummary }
  /** hyperfine 2.x records one entry per run; 1.x records a per-command `exit_codes` array. */
  measurements?: Array<{ exit_code?: number }>
  exit_codes?: number[]
  /** hyperfine 1.x fields. */
  mean?: number
  stddev?: number
}

interface Measurement {
  group: Group
  tool: Tool
  meanMs: number
  stddevMs: number
  failed: boolean
}

function runBenchmark(): Measurement[] {
  const workDir = mkdtempSync(path.join(os.tmpdir(), 'build-tools-benchmark-'))
  const binDir = path.join(projectRoot, 'node_modules', '.bin')

  try {
    // One hyperfine invocation per group, so the live terminal output stays grouped too.
    return groups.flatMap((group) => {
      const jsonFile = path.join(workDir, `${group.name.toLowerCase()}.json`)
      const args = ['--warmup', String(warmup), '--runs', String(runs), '--export-json', jsonFile]

      for (const tool of group.tools) {
        args.push('--command-name', tool.label, executable(tool))
      }

      console.log(`\n=== ${group.name} ===`)
      console.log(`> hyperfine ${args.join(' ')}`)

      const result = spawnSync('hyperfine', args, {
        cwd: projectRoot,
        encoding: 'utf8',
        timeout: 900_000,
        // Resolve the tool shims even when the task is started outside of mise.
        env: { ...process.env, PATH: `${binDir}${path.delimiter}${process.env.PATH ?? ''}` },
        stdio: ['ignore', 'inherit', 'inherit'],
      })

      if (result.error) {
        throw result.error
      }

      if (result.status !== 0) {
        throw new Error(`hyperfine exited with status ${result.status} for the ${group.name} group`)
      }

      const parsed = JSON.parse(readFileSync(jsonFile, 'utf8')) as { results: HyperfineResult[] }

      return group.tools.map((tool) => {
        const entry = parsed.results.find(
          (candidate) => (candidate.name ?? candidate.command) === tool.label
            || candidate.command === executable(tool),
        )

        if (!entry) {
          throw new Error(`hyperfine did not report results for ${tool.label}`)
        }

        // hyperfine 2.x keeps timings under summary.time_wall_clock; 1.x put them at the top level.
        const timing = entry.summary?.time_wall_clock
        const mean = timing?.mean ?? entry.mean
        const stddev = timing?.stddev ?? entry.stddev

        if (mean === undefined || stddev === undefined) {
          throw new Error(`hyperfine reported no wall-clock timing for ${tool.label}`)
        }

        return {
          group,
          tool,
          meanMs: mean * 1000,
          stddevMs: stddev * 1000,
          failed: [...(entry.exit_codes ?? []), ...(entry.measurements ?? []).map((run) => run.exit_code ?? 0)]
            .some((code) => code !== 0),
        }
      })
    })
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

/** The executable hyperfine should run, including the workspace-local shim. */
function executable(tool: Tool): string {
  return [resolveShim(tool), ...tool.args].join(' ')
}

/**
 * Finds the program hyperfine should spawn. Workspace tools resolve from that
 * workspace's own `node_modules/.bin`; mise-provided tools (e.g. `bun`) resolve
 * from `PATH`. The concrete file is probed rather than assumed because Windows
 * shims carry a suffix (`rollup.cmd`) while native binaries do not (`bun.exe`).
 */
function resolveShim(tool: Tool): string {
  if (tool.workspace) {
    const dir = `bundlers/${tool.workspace}/node_modules/.bin`
    const shim = probe(path.join(projectRoot, dir), tool.name)
    if (shim === undefined) throw new Error(`could not find ${tool.name} in ${dir}`)
    // Forward slashes: hyperfine on Windows resolves the program itself and chokes on `\`.
    return `${dir}/${shim}`
  }

  const localBin = path.join(projectRoot, 'node_modules', '.bin')
  const local = probe(localBin, tool.name)
  if (local !== undefined) return local

  for (const entry of (process.env.PATH ?? '').split(path.delimiter)) {
    if (entry === '') continue
    const shim = probe(entry, tool.name)
    if (shim !== undefined) return toPosix(path.join(entry, shim))
  }

  throw new Error(`could not find ${tool.name} in node_modules/.bin or on PATH`)
}

/** The file name that actually exists in `dir` for `name`, suffix-aware. */
function probe(dir: string, name: string): string | undefined {
  const suffixes = process.platform === 'win32' ? ['.cmd', '.exe', ''] : ['']
  return suffixes
    .map((suffix) => `${name}${suffix}`)
    .find((candidate) => existsSync(path.join(dir, candidate)))
}

function toPosix(value: string): string {
  return value.split(path.sep).join('/')
}

/** Host metadata, so a report can be read against the machine that produced it. */
function hostLine(): string {
  const cpus = os.cpus()
  const cpu = cpus[0]?.model.trim() ?? 'unknown CPU'
  const osName = os.version().startsWith('Windows') ? os.version() : `${os.type()} ${os.release()}`
  const memoryGiB = (os.totalmem() / 1024 ** 3).toFixed(1)
  return `Host: ${osName} (${os.arch()}) · ${cpu} (${cpus.length} threads) · ${memoryGiB} GiB RAM · Node ${process.version}`
}

function formatMs(value: number): string {
  return value.toFixed(1)
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1000).toFixed(1)} kB`
}

interface Artifact {
  /** Output path relative to the project root, with forward slashes. */
  file: string
  bytes: number
  sourceMap: boolean
}

/** Reads the primary output recorded for `tool`; undefined when the build wrote nothing. */
function readArtifact(tool: Tool): Artifact | undefined {
  if (tool.output === undefined) return undefined

  const file = path.join(projectRoot, tool.output)
  if (!existsSync(file)) return undefined

  return {
    file: toPosix(tool.output),
    bytes: statSync(file).size,
    // Parcel writes an external map; watch for inline ones too.
    sourceMap: existsSync(`${file}.map`) || readFileSync(file, 'utf8').includes('sourceMappingURL=data:'),
  }
}

function compare(meanMs: number, baselineMs: number): { relative: string; factor: string } {
  if (meanMs === baselineMs) {
    return { relative: '—', factor: '—' }
  }

  const change = ((meanMs - baselineMs) / baselineMs) * 100
  return {
    relative: `${change >= 0 ? '+' : '-'}${Math.abs(change).toFixed(1)}%`,
    factor: `${(meanMs / baselineMs).toFixed(1)}x slower`,
  }
}

const measurements = runBenchmark()

/** Each group sorted fastest first, so the head of each list is that group's baseline. */
const grouped = groups.map((group) => ({
  group,
  measurements: measurements
    .filter((measurement) => measurement.group === group)
    .sort((a, b) => a.meanMs - b.meanMs),
}))

const markdown: string[] = [
  '# Build Tools Benchmark',
  '',
  '> Generated file: run `mise benchmark` to regenerate it.',
  '',
  `Generated on ${new Date().toISOString()} with hyperfine (${warmup} warmup runs, ${runs} measured runs).`,
  '',
  hostLine(),
  '',
  `Bundler fixture: ${fixture.copies} generated copies of \`src/index.ts\` (${(fixture.sourceBytes / 1024 ** 2).toFixed(1)} MiB), regenerated before this run.`,
  '',
  'Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, '
    + 'while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. '
    + 'Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.',
]

for (const { group, measurements: groupMeasurements } of grouped) {
  const baseline = groupMeasurements[0]
  if (baseline === undefined) continue

  markdown.push(
    '',
    `## ${group.name}`,
    '',
    group.summary,
  )

  if (group.note !== undefined) {
    markdown.push('', ...group.note.map((line) => (line === '' ? '>' : `> ${line}`)))
  }

  // Only groups whose tools produce a bundle get artifact columns.
  const withArtifacts = group.tools.some((tool) => tool.output !== undefined)

  markdown.push(
    '',
    withArtifacts
      ? '| Command | Mean wall time [ms] | Relative | Factor | Output | Size | Source map |'
      : '| Command | Mean wall time [ms] | Relative | Factor |',
    withArtifacts
      ? '| --- | ---: | ---: | --- | --- | ---: | :---: |'
      : '| --- | ---: | ---: | --- |',
  )

  for (const measurement of groupMeasurements) {
    const comparison = compare(measurement.meanMs, baseline.meanMs)
    const mean = `${formatMs(measurement.meanMs)} ± ${formatMs(measurement.stddevMs)}`
    const artifact = readArtifact(measurement.tool)
    const cells = artifact === undefined
      ? ['—', '—', '—']
      : [`\`${artifact.file}\``, formatBytes(artifact.bytes), artifact.sourceMap ? 'yes' : 'no']

    markdown.push(
      `| \`${measurement.tool.label}\` | ${mean} | ${comparison.relative} | ${comparison.factor} |`
        + (withArtifacts ? ` ${cells.join(' | ')} |` : ''),
    )
  }
}

const failed = measurements.filter((measurement) => measurement.failed)

if (failed.length > 0) {
  markdown.push(
    '',
    '> Some commands exited non-zero; their timings only measure the failure path: '
      + failed.map((measurement) => `\`${measurement.tool.label}\``).join(', ') + '.',
  )
}

writeFileSync(resultsFile, `${markdown.join('\n')}\n`)
console.log(`\nWrote ${path.relative(projectRoot, resultsFile)}`)
