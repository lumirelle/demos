import { bench, do_not_optimize, run } from 'mitata'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { payloads } from '../fixtures/payload.ts'
import type { RuntimeModule } from '../fixtures/runtime/types.ts'
import { speedCases } from './cases.ts'
import { libraries } from './libraries.ts'
import { projectRoot } from './paths.ts'

interface MitataStats {
  samples: number[]
  avg: number
  p50: number
  p75: number
  p99: number
  min: number
  max: number
  ticks: number
}

interface MitataBenchmark {
  alias: string
  runs: Array<{ stats?: MitataStats; error?: unknown; name: string }>
}

interface MitataResult {
  benchmarks: MitataBenchmark[]
}

const id = process.argv[2]
const library = libraries.find((candidate) => candidate.id === id)

if (library === undefined) {
  throw new Error(`unknown library: ${id ?? '(missing)'}`)
}

const module = await import(
  pathToFileURL(path.join(projectRoot, 'dist/bench', `${library.id}.mjs`)).href
) as RuntimeModule

for (const speedCase of speedCases) {
  const inputs = payloads[speedCase.payload]
  let index = 0

  bench(`${speedCase.group}/${speedCase.id}`, () => {
    const input = inputs[index++ % inputs.length]!
    return do_not_optimize(
      (module[speedCase.fn] as (value: unknown) => unknown)(input),
    )
  })
}

const { benchmarks } = await run({ format: 'quiet', throw: true }) as MitataResult

const measurements = benchmarks.map((entry) => {
  const result = entry.runs[0]

  if (result?.stats === undefined) {
    throw new Error(`mitata did not report stats for ${entry.alias}`)
  }

  const { samples, avg, p50, p75, p99, min, max, ticks } = result.stats
  const variance = samples.reduce((sum, value) => sum + (value - avg) ** 2, 0) / samples.length

  return {
    name: entry.alias,
    avg,
    stddev: Math.sqrt(variance),
    p50,
    p75,
    p99,
    min,
    max,
    ticks,
  }
})

console.log(JSON.stringify(measurements))
