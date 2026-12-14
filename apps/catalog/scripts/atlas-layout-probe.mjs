#!/usr/bin/env node
// The Atlas layout probe (#195): a manual tool for review, not a gate.
//
//   node apps/catalog/scripts/atlas-layout-probe.mjs <layout.js> <atlas.json>...
//
// For each atlas body, prints one line per placing layout (A, character, location):
//
//   <body> <layout> n=<count> <ok|THROWS> digest=<hex|-> witness=<ok|failures>
//
// It judges a layout with the tests' own witness (src/atlas-layout-witness.js), so a reviewer can
// run it against an older layout.js and against the branch on the same bodies and compare: every
// `ok` digest on the base must match the branch, and every branch line must read `witness=ok`.
// It sets no globals and passes no meter. It prints file names, never a node or story label.

import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { digest, witness } from '../src/atlas-layout-witness.js'

const [modulePath, ...bodies] = process.argv.slice(2)
if (!modulePath || !bodies.length) {
  console.error('usage: atlas-layout-probe.mjs <layout.js> <atlas.json>...')
  process.exit(2)
}
const { createLayouts } = await import(pathToFileURL(resolve(modulePath)).href)

for (const body of bodies) {
  const atlas = JSON.parse(readFileSync(body, 'utf8'))
  for (const [name, lens] of [['A', 'all'], ['character', 'character'], ['location', 'location']]) {
    const n = atlas.lenses[lens].nodes.length
    let graph
    try {
      const layouts = createLayouts(atlas)
      graph = lens === 'all' ? layouts.layout('A') : layouts.contributionLayout(lens)
    } catch {
      console.log(`${basename(body)} ${name} n=${n} THROWS digest=- witness=-`)
      continue
    }
    const failures = witness(atlas, lens, graph)
    console.log(`${basename(body)} ${name} n=${n} ok digest=${digest(graph)} witness=${failures.length ? failures.join('; ') : 'ok'}`)
  }
}
