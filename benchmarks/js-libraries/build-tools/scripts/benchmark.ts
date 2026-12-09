import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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
  /** Workspace folder under `tools/` that owns the executable. Omit for mise-provided binaries. */
  workspace?: string
}

interface Group {
  name: string
  summary: string
  tools: Tool[]
}

/** Tools are grouped by what they actually do; the workloads are not comparable across groups. */
const groups: Group[] = [
  {
    name: 'Bundler',
    summary: 'Bundles `src/index.ts` with each bundler\'s own configuration under `tools/<bundler>/`, '
      + 'with no minification, no tree shaking and no declaration files. The four `webpack` rows share one '
      + 'config and differ only in the TypeScript transpiler.',
    tools: [
      // Four webpack rows, one per transpiler. `ts-loader` needs a TS 6 API package
      // because `typescript@7` no longer exports one; see tools/webpack/webpack.config.js.
      {
        label: 'webpack (ts-loader + typescript6)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=ts-loader', '--config', 'tools/webpack/webpack.config.js'],
      },
      {
        label: 'webpack (ts-loader + native bridge)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=ts-loader-native', '--config', 'tools/webpack/webpack.config.js'],
      },
      {
        label: 'webpack (swc-loader)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=swc-loader', '--config', 'tools/webpack/webpack.config.js'],
      },
      {
        label: 'webpack (esbuild-loader)',
        name: 'webpack',
        workspace: 'webpack',
        args: ['--env', 'loader=esbuild-loader', '--config', 'tools/webpack/webpack.config.js'],
      },
      { label: 'rollup (swc)', name: 'rollup', workspace: 'rollup', args: ['--config', 'tools/rollup/rollup.config.js'] },
      { label: 'rolldown', name: 'rolldown', workspace: 'rolldown', args: ['--config', 'tools/rolldown/rolldown.config.ts'] },
      { label: 'tsdown', name: 'tsdown', workspace: 'tsdown', args: ['--config', 'tools/tsdown/tsdown.config.ts'] },
      { label: 'unbuild', name: 'unbuild', workspace: 'unbuild', args: ['--config', 'tools/unbuild/build.config.ts'] },
    ],
  },
  {
    name: 'Check',
    summary: 'Type-checks the type-heavy `src/types/` fixture (`tsconfig.check.json`) without emitting files. These tools only report diagnostics; they never produce a bundle.',
    tools: [
      { label: 'tsc --noEmit -p tsconfig.check.json', name: 'tsc', args: ['--noEmit', '-p', 'tsconfig.check.json'] },
      { label: 'tsrs --noEmit --fast -p tsconfig.check.json', name: 'tsrs', args: ['--noEmit', '--fast', '-p', 'tsconfig.check.json'] },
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
  const workDir = mkdtempSync(path.join(tmpdir(), 'build-tools-benchmark-'))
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
  const shim = withWindowsExt(tool.name)
  // Forward slashes: hyperfine on Windows resolves the program itself and chokes on `\`.
  const bin = tool.workspace ? `tools/${tool.workspace}/node_modules/.bin/${shim}` : shim
  return [bin, ...tool.args].join(' ')
}

/**
 * hyperfine spawns the program directly, so the Windows shim suffix has to be explicit.
 * Names that already carry an extension (e.g. `bun.exe`) are left alone.
 */
function withWindowsExt(name: string): string {
  if (process.platform !== 'win32' || name.includes('.')) {
    return name
  }

  return `${name}.cmd`
}

function formatMs(value: number): string {
  return value.toFixed(1)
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
  'Tools are reported in two groups because they do different jobs: the **Bundler** group bundles application code, '
    + 'while the **Check** group only type-checks a separate, type-heavy fixture and emits nothing. '
    + 'Each group is compared against its own fastest tool; timings across groups use different inputs and are not comparable.',
  '',
  '## Summary',
  '',
  '| Group | Tool | Mean wall time [ms] | Relative | Factor |',
  '| --- | --- | ---: | ---: | --- |',
]

for (const { group, measurements: groupMeasurements } of grouped) {
  const baseline = groupMeasurements[0]

  for (const measurement of groupMeasurements) {
    const comparison = compare(measurement.meanMs, baseline.meanMs)

    markdown.push(
      `| ${group.name} | \`${measurement.tool.label}\` | ${formatMs(measurement.meanMs)} | `
      + `${comparison.relative} | ${comparison.factor} |`,
    )
  }
}

for (const { group, measurements: groupMeasurements } of grouped) {
  const baseline = groupMeasurements[0]

  markdown.push(
    '',
    `## ${group.name}`,
    '',
    group.summary,
    '',
    '| Command | Mean wall time [ms] | Relative | Factor |',
    '| --- | ---: | ---: | --- |',
  )

  for (const measurement of groupMeasurements) {
    const comparison = compare(measurement.meanMs, baseline.meanMs)
    const mean = `${formatMs(measurement.meanMs)} ± ${formatMs(measurement.stddevMs)}`

    markdown.push(
      `| \`${measurement.tool.label}\` | ${mean} | ${comparison.relative} | ${comparison.factor} |`,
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
