import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildBench } from './build.ts'
import type { SpeedGroup } from './cases.ts'
import { speedCases } from './cases.ts'
import { libraries } from './libraries.ts'
import { projectRoot } from './paths.ts'

export interface SpeedMeasurement {
  library: string
  group: SpeedGroup
  caseId: string
  label: string
  avg: number
  stddev: number
  p50: number
  p75: number
}

interface ChildMeasurement {
  name: string
  avg: number
  stddev: number
  p50: number
  p75: number
}

export async function runBenchmark(): Promise<SpeedMeasurement[]> {
  await buildBench()

  const benchOne = path.join(projectRoot, 'scripts/bench-one.ts')
  const measurements: SpeedMeasurement[] = []

  for (const library of libraries) {
    console.error(`Benchmarking ${library.label}...`)

    const result = spawnSync(
      process.execPath,
      ['--expose-gc', '--experimental-strip-types', benchOne, library.id],
      {
        cwd: projectRoot,
        encoding: 'utf8',
        timeout: 600_000,
        env: { ...process.env },
      },
    )

    if (result.error) {
      throw result.error
    }

    if (result.status !== 0) {
      throw new Error(
        `benchmark failed for ${library.label}\n${result.stderr || result.stdout}`,
      )
    }

    const childMeasurements = JSON.parse(result.stdout) as ChildMeasurement[]

    for (const measurement of childMeasurements) {
      const speedCase = speedCases.find(
        (candidate) => `${candidate.group}/${candidate.id}` === measurement.name,
      )

      if (speedCase === undefined) {
        throw new Error(`unknown benchmark case: ${measurement.name}`)
      }

      measurements.push({
        library: library.id,
        group: speedCase.group,
        caseId: speedCase.id,
        label: speedCase.label,
        avg: measurement.avg,
        stddev: measurement.stddev,
        p50: measurement.p50,
        p75: measurement.p75,
      })
    }
  }

  return measurements
}

const invokedDirectly =
  process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  const measurements = await runBenchmark()
  console.log(JSON.stringify(measurements, null, 2))
}
