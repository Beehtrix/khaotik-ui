// Test-only. The Atlas layout witness (#195), shared by lib-atlas-layout.test.js and the manual
// probe, scripts/atlas-layout-probe.mjs, so the two can never judge a layout by different rules.
// It imports nothing from the kit: a layout is judged by its output alone.
//
// `witness(atlas, lens, graph)` returns the layout's failures, empty when it passes. `lens` is
// 'character' or 'location' for contributionLayout's graph, and 'all' for freeMap's (variant A).

import { createHash } from 'node:crypto'

/** Float tolerance in world units. Measured float error in the padding is about 5.7e-13. */
export const EPS = 1e-9

/** Overlaps reported before the witness stops looking; one is already a failure. */
const MAX_OVERLAPS = 20

const size = (n) => n.size ?? 66

/** contributionLayout's own collision rule (layout.js, `separateX || separateY`). */
const contributionClear = (a, b) => {
  const separateX = Math.abs(a.x - b.x) > (Math.max(220, size(a)) + Math.max(220, size(b))) / 2 + 20
  const separateY =
    a.y - size(a) / 2 > b.y + size(b) / 2 + 145 || b.y - size(b) / 2 > a.y + size(a) / 2 + 145
  return separateX || separateY
}

/** freeMap's own collision rule: discs apart. */
const freeMapClear = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) > a.radius + b.radius

function contributionBounds(graph) {
  const { nodes, width, height } = graph
  const gaps = {
    left: Math.min(...nodes.map((n) => n.x - size(n) / 2)) - 100,
    top: Math.min(...nodes.map((n) => n.y - size(n) / 2)) - 80,
    right: width - Math.max(...nodes.map((n) => n.x + size(n) / 2)) - 100,
    bottom: height - Math.max(...nodes.map((n) => n.y + size(n) / 2)) - 190,
  }
  return Object.entries(gaps)
    .filter(([, gap]) => !(Math.abs(gap) <= EPS))
    .map(([side, gap]) => `${side} padding off by ${gap}`)
}

function freeMapBounds(graph) {
  const { width, height } = graph
  return graph.nodes
    .filter(
      (n) =>
        !(n.x - n.radius >= 40 - EPS) ||
        !(n.y - n.radius >= 40 - EPS) ||
        !(n.x + n.radius + 40 <= width + EPS) ||
        !(n.y + n.radius + 40 <= height + EPS),
    )
    .map((n) => `${n.id} outside the canvas`)
}

/** Every failure of `graph` as `lens`'s layout of `atlas`; an empty list is a pass. */
export function witness(atlas, lens, graph) {
  const failures = []
  const expected = atlas.lenses[lens].nodes.map((n) => n.id)
  const actual = graph.nodes.map((n) => n.id)
  if (JSON.stringify(actual) !== JSON.stringify(expected)) failures.push('ids differ from the lens order')
  const coordinates = [graph.width, graph.height, ...graph.nodes.flatMap((n) => [n.x, n.y])]
  if (!coordinates.every(Number.isFinite)) failures.push('a coordinate is not finite')
  if (!graph.nodes.length) return failures
  const freeMap = lens === 'all'
  failures.push(...(freeMap ? freeMapBounds(graph) : contributionBounds(graph)))
  const clear = freeMap ? freeMapClear : contributionClear
  const { nodes } = graph
  const overlaps = []
  for (let i = 0; i < nodes.length && overlaps.length < MAX_OVERLAPS; i++)
    for (let j = i + 1; j < nodes.length && overlaps.length < MAX_OVERLAPS; j++)
      if (!clear(nodes[i], nodes[j])) overlaps.push(`${nodes[i].id} overlaps ${nodes[j].id}`)
  return [...failures, ...overlaps]
}

/**
 * SHA-256 over every node's `{id, x, y}`, then `width` and `height`. For the probe, which prints it
 * so a reviewer can compare two layouts run on one machine. Never compare it to a value recorded
 * on another: the raw doubles differ by one ulp between arm64 and x64 (#195 F2).
 */
export function digest(graph) {
  const body = JSON.stringify({
    nodes: graph.nodes.map(({ id, x, y }) => ({ id, x, y })),
    width: graph.width,
    height: graph.height,
  })
  return createHash('sha256').update(body).digest('hex')
}
