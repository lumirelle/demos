// Renders `diagram.svg`: the three layers the bundled tools in this demo sit on
// (transpiler -> bundler -> wrapper), with one edge per pairing that the benchmark
// actually exercises.
//
// Run with: node scripts/diagram.mjs

import { writeFileSync } from 'node:fs'

const WIDTH = 960
const HEIGHT = 944

const columns = [
  { key: 'transpiler', title: '1 · Transpiler', x: 50, width: 180 },
  { key: 'bundler', title: '2 · Bundler', x: 370, width: 230 },
  { key: 'wrapper', title: '3 · Wrapper', x: 700, width: 210 },
]

/** Engine families are colour-coded so the crossing edges stay readable. */
const colors = {
  tsc: '#c92a2a',
  swc: '#e8590c',
  oxc: '#2f9e44',
  esbuild: '#1971c2',
  rollup: '#7048e8',
  self: '#868e96',
}

const nodes = [
  // 1 · transpilers
  { id: 'tsc', column: 'transpiler', y: 130, label: 'TypeScript 6', sub: '6.0.2 · tsc / ts-loader' },
  { id: 'esbuild-t', column: 'transpiler', y: 210, label: 'esbuild', sub: 'Go · same package as the bundler' },
  { id: 'swc', column: 'transpiler', y: 340, label: 'swc', sub: 'Rust · transform + minify' },
  { id: 'oxc', column: 'transpiler', y: 480, label: 'oxc', sub: "Rust · rolldown's core" },

  // 2 · bundlers
  { id: 'webpack', column: 'bundler', y: 130, label: 'webpack', sub: 'JS · one loader per transpiler' },
  { id: 'rollup', column: 'bundler', y: 220, label: 'rollup', sub: 'JS · one plugin per transpiler' },
  { id: 'esbuild', column: 'bundler', y: 320, label: 'esbuild', sub: 'Go · built-in transform' },
  { id: 'rolldown', column: 'bundler', y: 410, label: 'rolldown', sub: 'Rust · built-in oxc' },
  { id: 'rspack', column: 'bundler', y: 510, label: 'rspack', sub: 'Rust · built-in swc loader' },
  { id: 'farm', column: 'bundler', y: 610, label: 'farm', sub: 'Rust · swc transform' },
  { id: 'parcel', column: 'bundler', y: 710, label: 'parcel', sub: 'Rust core · swc transform' },
  { id: 'bun', column: 'bundler', y: 810, label: 'bun', sub: 'Zig · transform and bundling included' },

  // 3 · wrappers
  { id: 'tsdown', column: 'wrapper', y: 380, label: 'tsdown', sub: 'thin config layer over rolldown' },
  { id: 'vite', column: 'wrapper', y: 460, label: 'vite', sub: 'rolldown since v8' },
  { id: 'tsup', column: 'wrapper', y: 560, label: 'tsup', sub: 'esbuild does the bundling' },
  { id: 'unbuild', column: 'wrapper', y: 660, label: 'unbuild', sub: 'rollup + mkdist' },
]

const edges = [
  // transpiler -> bundler. These are the pairings the benchmark runs.
  { from: 'tsc', to: 'webpack', color: colors.tsc },
  { from: 'tsc', to: 'rollup', color: colors.tsc },
  { from: 'esbuild-t', to: 'webpack', color: colors.esbuild },
  { from: 'esbuild-t', to: 'rollup', color: colors.esbuild },
  { from: 'esbuild-t', to: 'esbuild', color: colors.self, dash: '6 5' },
  { from: 'swc', to: 'webpack', color: colors.swc },
  { from: 'swc', to: 'rollup', color: colors.swc },
  { from: 'swc', to: 'rspack', color: colors.swc },
  { from: 'swc', to: 'farm', color: colors.swc },
  { from: 'swc', to: 'parcel', color: colors.swc },
  { from: 'oxc', to: 'rolldown', color: colors.oxc },

  // bundler -> wrapper
  { from: 'rolldown', to: 'tsdown', color: colors.self },
  { from: 'rolldown', to: 'vite', color: colors.self },
  { from: 'esbuild', to: 'tsup', color: colors.esbuild },
  { from: 'rollup', to: 'unbuild', color: colors.rollup },
  { from: 'rollup', to: 'vite', color: colors.rollup, dash: '6 5' },
  { from: 'rollup', to: 'tsup', color: colors.rollup, dash: '6 5' },
]

const byId = new Map(nodes.map((node) => [node.id, node]))
const boxHeight = 52
const labelFont = 10.5

function geometry(node) {
  const column = columns.find((candidate) => candidate.key === node.column)
  return {
    left: column.x,
    right: column.x + column.width,
    middle: column.x + column.width / 2,
    top: node.y,
    bottom: node.y + boxHeight,
    center: node.y + boxHeight / 2,
  }
}

/** Labels are latin-only, so a rough per-character width is enough to size the plate. */
function textWidth(value) {
  return value.length * labelFont * 0.56
}

const parts = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif">`,
  `<rect width="${WIDTH}" height="${HEIGHT}" fill="#ffffff" />`,
  `<text x="${WIDTH / 2}" y="38" text-anchor="middle" font-size="20" font-weight="700" fill="#212529">How the Benchmarked Build Tools Stack</text>`,
]

for (const column of columns) {
  const middle = column.x + column.width / 2
  parts.push(
    `<text x="${middle}" y="80" text-anchor="middle" font-size="17" font-weight="600" fill="#212529">${column.title}</text>`,
    `<line x1="${column.x}" y1="96" x2="${column.x + column.width}" y2="96" stroke="#dee2e6" stroke-width="2" />`,
  )
}

for (const edge of edges) {
  const source = geometry(byId.get(edge.from))
  const target = geometry(byId.get(edge.to))
  const forward = source.right <= target.left
  const startX = forward ? source.right : source.middle
  const startY = forward ? source.center : (source.center < target.center ? source.bottom : source.top)
  const endX = forward ? target.left : target.middle
  const endY = forward ? target.center : (source.center < target.center ? target.top : target.bottom)
  const bend = Math.max(30, Math.abs(endX - startX) / 2)
  const dash = edge.dash === undefined ? '' : ` stroke-dasharray="${edge.dash}"`

  parts.push(
    `<path d="M ${startX} ${startY} C ${startX + (forward ? bend : 0)} ${startY}, ${endX - (forward ? bend : 0)} ${endY}, ${endX} ${endY}" fill="none" stroke="${edge.color}" stroke-width="1.8" opacity="0.8"${dash} />`,
    `<circle cx="${endX}" cy="${endY}" r="3" fill="${edge.color}" />`,
  )

  if (edge.label !== undefined) {
    const width = textWidth(edge.label) + 8
    const midX = (startX + endX) / 2 + (edge.dx ?? 0)
    const midY = (startY + endY) / 2 + (edge.dy ?? -6)
    parts.push(
      `<rect x="${midX - width / 2}" y="${midY - 10}" width="${width}" height="14" rx="2" fill="#ffffff" opacity="0.92" />`,
      `<text x="${midX}" y="${midY + 1}" text-anchor="middle" font-size="${labelFont}" fill="${edge.color}">${edge.label}</text>`,
    )
  }
}

for (const node of nodes) {
  const box = geometry(node)
  parts.push(
    `<rect x="${box.left}" y="${box.top}" width="${box.right - box.left}" height="${boxHeight}" rx="7" fill="#f8f9fa" stroke="#adb5bd" stroke-width="1.2" />`,
    `<text x="${box.middle}" y="${box.top + 22}" text-anchor="middle" font-size="15" font-weight="600" fill="#212529">${node.label}</text>`,
    `<text x="${box.middle}" y="${box.top + 40}" text-anchor="middle" font-size="10" fill="#6c757d">${node.sub}</text>`,
  )
}

parts.push(
  `<text x="50" y="${HEIGHT - 42}" font-size="11" fill="#868e96">Solid = current runtime path; dashed = the same engine used twice, or historical path (vite 7 and earlier).</text>`,
  `<text x="50" y="${HEIGHT - 24}" font-size="11" fill="#868e96">Thin wrappers are not separate boxes: the rspack / farm / parcel CLIs only read config and drive their own core.</text>`,
  '</svg>',
)

writeFileSync(new URL('../diagram.svg', import.meta.url), `${parts.join('\n')}\n`)
console.log('wrote diagram.svg')
