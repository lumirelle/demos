import { precompile } from '@ark/aot/unplugin'
import { build } from 'esbuild'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { libraries } from './libraries.ts'
import { projectRoot } from './paths.ts'

export async function buildBench(): Promise<void> {
  await Promise.all(libraries.map((library) => build({
    absWorkingDir: projectRoot,
    entryPoints: [path.join(projectRoot, library.runtime)],
    outfile: path.join(projectRoot, 'dist/bench', `${library.id}.mjs`),
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node26',
    conditions: ['production'],
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: library.aot ? [precompile.esbuild()] : [],
    logLevel: 'silent',
  })))
}

const invokedDirectly =
  process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  await buildBench()
  console.log('Built speed bundles in dist/bench')
}
