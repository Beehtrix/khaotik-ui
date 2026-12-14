// Moved from Khaos App's src/ui/atlas/layout.test.ts (catalog app-coverage plan, T7), assertions unchanged.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as layout from '@khaos-machine/khaotik-ui/components/svelte/lib/atlas/layout.js'
import { atlas as captured } from './engine-capture.js'
import { EPS, witness } from './atlas-layout-witness.js'
import * as base from './atlas-layout-base-ee2c7bb.js'

const { createLayouts } = layout
const character = {
  id: 'character_a',
  kind: 'character',
  label: 'A',
  number: 0,
  state: 'missing',
  reasons: [],
  raw: {
    scene_count: 0,
    dialogue_lines: 0,
    word_count: 0,
    line_count: 0,
    slugline: '',
    content: '',
    kind: '',
    aliases: [],
  },
}
const empty = { nodes: [], edges: [] }
const atlas = {
  schemaVersion: 1,
  lenses: {
    all: { nodes: [character], edges: [] },
    character: { nodes: [character], edges: [] },
    location: empty,
    scene: empty,
  },
  neighborhoods: { character_a: { nodes: [character], edges: [] } },
  locationGroups: [{ id: 'unplaced', label: 'No linked location', memberIds: ['character_a'] }],
}
describe('Atlas geometry on small stories', () => {
  it('positions an isolated character in every arrangement', () => {
    const layouts = createLayouts(atlas)
    for (const variant of ['A', 'B', 'C', 'D', 'E']) {
      const graph = layouts.layout(variant, character.id)
      expect(graph.nodes).toHaveLength(1)
      expect(
        graph.nodes.every(
          (n) => Number.isFinite(n.x) && Number.isFinite(n.y),
        ),
      ).toBe(true)
      expect(Number.isFinite(graph.width) && graph.width > 0).toBe(true)
    }
  })
  it('keeps an empty lens finite', () => {
    const graph = createLayouts(atlas).contributionLayout('location')
    expect(graph.nodes).toEqual([])
    expect(Number.isFinite(graph.width) && graph.width > 0).toBe(true)
  })
})

// Frame ruling (g): a node's size is its own scene count over a fixed cap, the atlas keeps
// Engine's node order, and labels are kept by that order, never by a measure. Over Khaos Engine's
// captured atlas (src/data/engine-v0/atlas.json, Engine 0.11.2).
const ids = (nodes) => nodes.map((n) => n.id)
const sizes = (a) => Object.fromEntries(createLayouts(a).nodes.map((n) => [n.id, n.size]))
/** The captured atlas with every node's `scene_count` replaced by `count(node, index)`. */
const recount = (count) => {
  const lens = (g) => ({ ...g, nodes: g.nodes.map((n, i) => ({ ...n, raw: { ...n.raw, scene_count: count(n, i) } })) })
  return { ...captured, lenses: Object.fromEntries(Object.entries(captured.lenses).map(([k, g]) => [k, lens(g)])) }
}
/** A D62 node: the first captured node of `kind`, as a new node with `scene_count`. */
const added = (kind, scene_count) => {
  const base = captured.lenses.all.nodes.find((n) => n.kind === kind)
  const node = { ...base, id: `${base.id}_d62`, raw: { ...base.raw, scene_count } }
  const add = (g) => ({ ...g, nodes: [...g.nodes, node] })
  return { ...captured, lenses: { ...captured.lenses, all: add(captured.lenses.all), [kind]: add(captured.lenses[kind]) } }
}
const sizeAt = (kind, scene_count) => sizes(added(kind, scene_count))[`${captured.lenses.all.nodes.find((n) => n.kind === kind).id}_d62`]

describe('a node is sized by its own count, on a fixed cap (g)', () => {
  it("a node's size does not change when another node's count grows", () => {
    const [first, second] = captured.lenses.character.nodes
    const before = sizes(captured)[second.id]
    const after = sizes(recount((n) => (n.id === first.id ? 500 : n.raw.scene_count)))[second.id]
    expect(after).toBe(before)
  })
  it('A12: adding a D62 node at 60 leaves every other size unchanged', () => {
    for (const kind of ['character', 'location']) {
      const before = sizes(captured)
      const after = sizes(added(kind, 60))
      for (const id of Object.keys(before)) expect(after[id]).toBe(before[id])
    }
  })
  it('caps a character at 24 and a place at 12, and starts every kind at 64', () => {
    expect(sizeAt('character', 24)).toBe(210)
    expect(sizeAt('character', 30)).toBe(210)
    expect(sizeAt('location', 12)).toBe(210)
    expect(sizeAt('character', 0)).toBe(64)
    expect(sizeAt('location', 0)).toBe(64)
  })
  it('M6c: nodes at 1, 2, 5 and 11 draw at least 6px apart, in turn, even at the all lens\'s 0.7', () => {
    for (const kind of ['character', 'location']) {
      const at = [1, 2, 5, 11].map((n) => sizeAt(kind, n) * 0.7)
      for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeGreaterThanOrEqual(6)
    }
  })
  it('keeps a scene at 66', () => {
    const scene = captured.lenses.all.nodes.find((n) => n.kind === 'scene')
    expect(sizes(captured)[scene.id]).toBe(66)
  })
})

describe("the atlas keeps Engine's node order (g)", () => {
  it.each(['character', 'location'])("the %s lens places its nodes in the lens's order", (kind) => {
    expect(ids(createLayouts(captured).contributionLayout(kind).nodes)).toEqual(ids(captured.lenses[kind].nodes))
  })
  it.each(['character', 'location'])('A13: reversing the %s counts leaves the placement order unchanged', (kind) => {
    const n = captured.lenses[kind].nodes.length
    const reversed = recount((_, i) => n - i)
    const ascending = recount((_, i) => i)
    expect(ids(createLayouts(reversed).contributionLayout(kind).nodes)).toEqual(ids(createLayouts(ascending).contributionLayout(kind).nodes))
  })
  it("the constellation places nodes in lens all's order", () => {
    expect(ids(createLayouts(captured).layout('A').nodes)).toEqual(ids(captured.lenses.all.nodes))
  })
  it("gives each node its index in its lens's nodes", () => {
    const layouts = createLayouts(captured)
    expect(layouts.nodes.map((n) => n.order)).toEqual(captured.lenses.all.nodes.map((_, i) => i))
    expect(layouts.contributionLayout('location').nodes.map((n) => n.order)).toEqual(captured.lenses.location.nodes.map((_, i) => i))
  })
  it('A13a: neither layout.js nor thinLabels compares two nodes by scene_count', () => {
    const root = join(import.meta.dirname, '../../..', 'components/svelte/lib/atlas')
    const layoutSrc = readFileSync(join(root, 'layout.js'), 'utf8')
    const pixi = readFileSync(join(root, 'pixi-atlas.js'), 'utf8')
    const thin = pixi.slice(pixi.indexOf('function thinLabels'), pixi.indexOf('function paintPortrait'))
    expect(thin).toContain('thinLabels')
    // A comparator reads two nodes' counts in one expression; min(scene_count, CAP) reads one.
    for (const line of [...layoutSrc.split('\n'), ...thin.split('\n')]) expect(line.match(/scene_count/g)?.length ?? 0).toBeLessThan(2)
    expect(layoutSrc).not.toMatch(/nodeSize\(b\)\s*-\s*nodeSize\(a\)/)
  })
})

// Boxes in world units, `{l, r, t, b}`; a count sits under its name.
const box = (l, t, w, h) => ({ l, r: l + w, t, b: t + h })
const entry = (order, x, y, { pinned = false, count = true } = {}) => ({
  pinned,
  order,
  nameBox: box(x, y, 60, 16),
  countBox: count ? box(x, y + 16, 90, 14) : null,
})
const overlaps = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t

describe('keepLabels: Engine order first, and a count gives way before its name (g, M7)', () => {
  it('of two colliding unpinned names, the lower order keeps its name', () => {
    const kept = layout.keepLabels([entry(1, 0, 0), entry(0, 10, 0)])
    expect(kept.map((k) => k.name)).toEqual([false, true])
  })
  it('a pinned entry keeps its name and count, whatever its order', () => {
    const kept = layout.keepLabels([entry(0, 0, 0), entry(5, 10, 0, { pinned: true })])
    expect(kept[1]).toEqual({ name: true, count: true })
    expect(kept[0].name).toBe(false)
  })
  it("hides a count, not its name, when only the count collides (9c)", () => {
    // The second name sits clear of the first; its count runs under the first's name row's count.
    const kept = layout.keepLabels([entry(0, 0, 0), entry(1, 70, 0)])
    expect(kept[1]).toEqual({ name: true, count: false })
  })
  it('hides a name only when the name alone collides', () => {
    const kept = layout.keepLabels([entry(0, 0, 0), entry(1, 30, 4)])
    expect(kept[1]).toEqual({ name: false, count: false })
  })
  it('an entry with no count keeps its name when it fits', () => {
    expect(layout.keepLabels([entry(0, 0, 0, { count: false })])).toEqual([{ name: true, count: false }])
  })
  it('A8b: no count without its name, and every hidden name collides with a label kept before it', () => {
    const entries = Array.from({ length: 24 }, (_, i) => entry(i, (i * 37) % 200, Math.floor(i / 3) * 12))
    const kept = layout.keepLabels(entries)
    const rank = entries.map((_, i) => i).sort((a, b) => entries[a].order - entries[b].order)
    for (const [i, k] of kept.entries()) if (k.count) expect(k.name).toBe(true)
    for (const i of rank) {
      if (kept[i].name) continue
      const before = rank.slice(0, rank.indexOf(i)).filter((j) => kept[j].name)
      const boxes = before.flatMap((j) => [entries[j].nameBox, ...(kept[j].count ? [entries[j].countBox] : [])])
      expect(boxes.some((b) => overlaps(entries[i].nameBox, b))).toBe(true)
    }
    expect(kept.some((k) => k.name && !k.count)).toBe(true)
  })
})

describe('keepLabels keeps every pinned label (F1)', () => {
  it('two colliding pinned entries, the selection and the hovered node, both keep name and count', () => {
    const kept = layout.keepLabels([entry(0, 0, 0, { pinned: true }), entry(1, 10, 0, { pinned: true })])
    expect(kept).toEqual([{ name: true, count: true }, { name: true, count: true }])
  })
})

// N2: the labels kept depend on Engine's order and the geometry alone, never on a node's count.
// labelEntries builds keepLabels' input from the canvas's records; here the records are the
// captured character lens, packed tight so the labels collide, with fixed text sizes.
describe("labelEntries orders labels by Engine's order, never by scene_count (g)", () => {
  const nodes = createLayouts(captured).contributionLayout('character').nodes
  const records = (counts) =>
    nodes.map((node, i) => ({
      node: { ...node, raw: { ...node.raw, scene_count: counts[i] } },
      group: { x: (i % 6) * 30, y: Math.floor(i / 6) * 20 },
      label: { y: 0, width: 60, height: 16, visible: true },
      count: { y: 16, width: 90, height: 14, visible: true },
    }))
  const keptFor = (counts, isPinned = () => false) => layout.keepLabels(layout.labelEntries(records(counts), { isPinned, gap: 2 }))
  const captureCounts = nodes.map((n) => n.raw.scene_count)
  it('keeps the same labels when the counts are reversed or permuted', () => {
    const base = keptFor(captureCounts)
    expect(base.some((k) => !k.name)).toBe(true)
    expect(base.some((k) => k.name && !k.count)).toBe(true)
    expect(keptFor(captureCounts.toReversed())).toEqual(base)
    expect(keptFor(captureCounts.map((_, i) => (i * 7) % 31))).toEqual(base)
  })
  it("gives each entry its node's order, and its pin", () => {
    const entries = layout.labelEntries(records(captureCounts), { isPinned: (r) => r.node.id === nodes[3].id, gap: 2 })
    expect(entries.map((e) => e.order)).toEqual(nodes.map((_, i) => i))
    expect(entries.map((e) => e.pinned)).toEqual(nodes.map((_, i) => i === 3))
  })
  it('gives a hidden count no box', () => {
    const r = records(captureCounts).slice(0, 1)
    r[0].count.visible = false
    expect(layout.labelEntries(r, { isPinned: () => false, gap: 2 })[0].countBox).toBeNull()
  })
})

// N2's call site: Pixi does not run in jsdom, so a source read pins that thinLabels hands
// keepLabels only what labelEntries builds, and builds no entry, box or order of its own.
describe('thinLabels builds its entries only through labelEntries (N2)', () => {
  const pixi = readFileSync(join(import.meta.dirname, '../../..', 'components/svelte/lib/atlas/pixi-atlas.js'), 'utf8')
  const thin = pixi.slice(pixi.indexOf('function thinLabels'), pixi.indexOf('function paintPortrait'))
  it('passes keepLabels the entries labelEntries returns', () => {
    expect(thin).toContain('function thinLabels')
    expect(thin).toMatch(/const entries = labelEntries\(shown, /)
    expect(thin.match(/keepLabels\(([^)]*)\)/)?.[1]).toBe('entries')
  })
  it('builds no entry of its own', () => {
    expect(thin).not.toMatch(/\bnameBox\b|\bcountBox\b|\border\s*:|scene_count/)
  })
})

// #195: every node is placed, on any story. Synthetic atlases shaped like the investigator's
// threshold probe; none of this is live data. A contribution test leaves the `all` lens empty, so
// createLayouts does not run the force pass over it.
const KINDS = ['character', 'location', 'scene']
const synthNode = (kind, i, scene_count) => ({
  id: `${kind}_${i}`,
  kind,
  label: `${kind} ${i}`,
  number: i,
  state: 'unknown',
  reasons: [],
  raw: { scene_count },
})
/** `n` nodes of `kind`, each at `sceneCount`, in their lens; in the `all` lens too when `all`. */
const synthetic = (kind, n, sceneCount, { all = false } = {}) => {
  const nodes = Array.from({ length: n }, (_, i) => synthNode(kind, i, sceneCount))
  const lenses = Object.fromEntries(KINDS.map((k) => [k, { nodes: k === kind ? nodes : [], edges: [] }]))
  return { schemaVersion: 1, lenses: { ...lenses, all: { nodes: all ? nodes : [], edges: [] } }, neighborhoods: {}, locationGroups: [] }
}
/** An `all` lens of `n` nodes in S76's kind proportions (59 / 76 / 119 of 254), counts cycling. */
const mix = (n) => {
  const characters = Math.round((n * 59) / 254),
    places = Math.round((n * 76) / 254)
  const byKind = {
    character: Array.from({ length: characters }, (_, i) => synthNode('character', i, i % 25)),
    location: Array.from({ length: places }, (_, i) => synthNode('location', i, i % 13)),
    scene: Array.from({ length: n - characters - places }, (_, i) => synthNode('scene', i, 1)),
  }
  const lenses = Object.fromEntries(KINDS.map((k) => [k, { nodes: byKind[k], edges: [] }]))
  return { schemaVersion: 1, lenses: { ...lenses, all: { nodes: KINDS.flatMap((k) => byKind[k]), edges: [] } }, neighborhoods: {}, locationGroups: [] }
}
const meter = () => ({ attempts: 0, searches: 0, spilled: 0 })
/** The lens's graph: contributionLayout for a kind, freeMap (variant A) for `all`. */
const graphOf = (layouts, lens) => (lens === 'all' ? layouts.layout('A') : layouts.contributionLayout(lens))
/** Lay `atlas`'s `lens` out with a fresh meter; returns the graph and the meter. */
const measured = (atlas, lens) => {
  const m = meter()
  return { graph: graphOf(createLayouts(atlas, m), lens), meter: m }
}

// G1 and G1b run the base layout, frozen from ee2c7bb, beside the live one in the same process, so
// they prove "unchanged by the fix" on any architecture. A digest recorded on one machine cannot:
// V8's Math.sin and Math.cos differ by one ulp between arm64 and x64 (#195 F2).
/** #195's error for the lens: contributionLayout cannot "position" a node, freeMap cannot "place" one. */
const capError = (lens) => (lens === 'all' ? /^Could not place / : /^Could not position /)
/**
 * The lens's layout of `atlas` by the base and by the live layout. `before` is null and `baseError`
 * holds the error when the base throws #195's error; any other error is rethrown.
 */
const beside = (atlas, lens) => {
  let before = null,
    baseError = null
  try {
    before = graphOf(base.createLayouts(atlas), lens)
  } catch (error) {
    if (!capError(lens).test(error.message)) throw error
    baseError = error
  }
  return { before, baseError, after: graphOf(createLayouts(atlas), lens) }
}
/**
 * Lays `atlas` out by the base and the live layout, and asserts what `baseDoes`: 'completes', and the
 * live layout equals it; or 'throws' #195's error, and the live layout places every node. Either way
 * the live layout passes the witness.
 */
const expectAgainstBase = (atlas, lens, baseDoes) => {
  const { before, baseError, after } = beside(atlas, lens)
  if (baseDoes === 'completes') {
    expect(baseError?.message ?? null).toBeNull()
    expect(after).toStrictEqual(before)
  } else {
    expect(before).toBeNull()
    expect(baseError?.message).toMatch(capError(lens))
    expect(after.nodes).toHaveLength(atlas.lenses[lens].nodes.length)
  }
  expect(witness(atlas, lens, after)).toEqual([])
}

describe('G1: the captured atlas lays out exactly as the base did (#195)', () => {
  // Real data, far from any threshold: the base completes, so this is an equality, not a witness.
  it.each(['all', 'character', 'location'])('the %s layout equals the base layout', (lens) => {
    expectAgainstBase(captured, lens, 'completes')
  })
})

// G1b: the base's hardest successful searches. The base must complete on each, so the case reds if
// the fix spills early or lowers either cap below what these searches need.
describe('G1b: near-threshold layouts equal the base, which completes on each (#195)', () => {
  it.each([
    ['location', 49, 3],
    ['character', 56, 3],
    ['all', 85, 12],
  ])('%s, %i nodes at scene_count %i', (lens, n, sceneCount) => {
    const atlas = lens === 'all' ? synthetic('location', n, sceneCount, { all: true }) : synthetic(lens, n, sceneCount)
    expectAgainstBase(atlas, lens, 'completes')
  })
})

// R1-R3: the throws #195 reported. The frozen base throws "Could not position" (contributionLayout)
// or "Could not place" (freeMap) on each; the live layout places every node.
describe('every node is placed past the search cap (#195)', () => {
  it.each([
    ['R1', 'location', 66, 3],
    ['R2', 'character', 60, 3],
    ['R3', 'all', 100, 12],
  ])('%s: the base throws on the %s layout of %i nodes at scene_count %i; the live layout places every node', (_, lens, n, sceneCount) => {
    const atlas = lens === 'all' ? synthetic('location', n, sceneCount, { all: true }) : synthetic(lens, n, sceneCount)
    expectAgainstBase(atlas, lens, 'throws')
  })
})

// W1-W4: the work bound, counted rather than timed. Each owner searches until its first failure,
// then every later node takes the next grid slot without searching.
const places1200 = synthetic('location', 1200, 0)
const mix500 = mix(500)
const cap160 = synthetic('location', 160, 12, { all: true })

describe('W1: exactly one search fails, then nothing searches (#195)', () => {
  it.each([
    ['places 1,200 at scene_count 0', places1200, 'location'],
    ['the 500-node mix', mix500, 'all'],
    ['160 places at the cap', cap160, 'all'],
  ])('%s', (_, atlas, lens) => {
    const { meter: m } = measured(atlas, lens)
    const n = atlas.lenses[lens].nodes.length
    expect(m.spilled).toBeGreaterThan(0)
    expect(m.searches).toBe(n - m.spilled + 1)
  })
})

describe('W2: the search stays within its stated ceiling (#195)', () => {
  it('contributionLayout: at most 12,000 attempts a search, and 780,000 in all', () => {
    const { meter: m } = measured(places1200, 'location')
    expect(m.attempts).toBeLessThanOrEqual(m.searches * 12000)
    expect(m.attempts).toBeLessThanOrEqual(780000)
  })
  it('freeMap: at most 20,000 attempts a search', () => {
    const { meter: m } = measured(mix500, 'all')
    expect(m.attempts).toBeLessThanOrEqual(m.searches * 20000)
  })
})

describe('W3: the spill tail adds no attempts (#195)', () => {
  it('150 and 1,200 places at scene_count 0 make the same attempts', () => {
    const at150 = measured(synthetic('location', 150, 0), 'location').meter
    const at1200 = measured(places1200, 'location').meter
    expect(at150.spilled).toBeGreaterThan(0)
    expect(at1200.attempts).toBe(at150.attempts)
  })
})

/** Whether each spilled node sits on its slot, `x0 + (k mod c)·pitchX`, `y0 + floor(k/c)·pitchY`. */
const onGrid = (spilled, { x0, y0, columns, pitchX, pitchY }) =>
  spilled.every(
    (n, k) =>
      Math.abs(n.x - (x0 + (k % columns) * pitchX)) <= EPS &&
      Math.abs(n.y - (y0 + Math.floor(k / columns) * pitchY)) <= EPS,
  )

describe('W4: spilled nodes sit on their grid (#195)', () => {
  it('contributionLayout: 260 apart in a row, 360 between rows', () => {
    const { graph, meter: m } = measured(places1200, 'location')
    const searched = graph.nodes.slice(0, -m.spilled),
      spilled = graph.nodes.slice(-m.spilled)
    const xs = searched.map((n) => n.x)
    const columns = Math.max(Math.floor((Math.max(...xs) - Math.min(...xs)) / 260) + 1, Math.ceil(Math.sqrt(m.spilled)))
    expect(onGrid(spilled, { x0: spilled[0].x, y0: spilled[0].y, columns, pitchX: 260, pitchY: 360 })).toBe(true)
  })
  it.each([
    ['the 500-node mix', mix500],
    ['160 places at the cap', cap160],
  ])('freeMap, %s: from x 133.5, 190 apart', (_, atlas) => {
    const { graph, meter: m } = measured(atlas, 'all')
    const spilled = graph.nodes.slice(-m.spilled)
    const columns = Math.max(12, Math.ceil(Math.sqrt(m.spilled)))
    expect(onGrid(spilled, { x0: 133.5, y0: spilled[0].y, columns, pitchX: 190, pitchY: 190 })).toBe(true)
  })
})

// G2: a hang guard only; W1-W4 witness the work bound. The layout call alone is timed, after
// createLayouts returns.
describe('G2: large lenses lay out whole and promptly (#195)', () => {
  it.each([
    ['150 places at the cap', synthetic('location', 150, 12), 'location'],
    ['120 characters at the cap', synthetic('character', 120, 24), 'character'],
    ['the 500-node mix', mix500, 'all'],
  ])('%s', (_, atlas, lens) => {
    const layouts = createLayouts(atlas)
    const start = performance.now()
    const graph = graphOf(layouts, lens)
    const elapsed = performance.now() - start
    expect(witness(atlas, lens, graph)).toEqual([])
    expect(elapsed).toBeLessThan(1500)
  })
})

// The witness itself must fail a broken layout, or every pass above is vacuous.
describe('the layout witness rejects a broken layout (#195)', () => {
  const places = synthetic('location', 3, 0)
  const good = createLayouts(places).contributionLayout('location')
  const broken = (change) => ({ ...good, ...change(good) })
  it('passes the real layout and an empty lens', () => {
    expect(witness(places, 'location', good)).toEqual([])
    const none = synthetic('location', 0, 0)
    expect(witness(none, 'location', createLayouts(none).contributionLayout('location'))).toEqual([])
  })
  it('names nodes out of the lens order, a non-finite coordinate, a padding gap and an overlap', () => {
    const [a, b, c] = good.nodes
    expect(witness(places, 'location', broken((g) => ({ nodes: g.nodes.toReversed() })))).toContain('ids differ from the lens order')
    expect(witness(places, 'location', broken(() => ({ width: Number.NaN })))).toContain('a coordinate is not finite')
    expect(witness(places, 'location', broken((g) => ({ width: g.width + 50 })))).toContain('right padding off by 50')
    expect(witness(places, 'location', broken(() => ({ nodes: [a, { ...b, x: a.x, y: a.y }, c] })))).toContain(`${a.id} overlaps ${b.id}`)
  })
  it('names a free-map node outside the canvas', () => {
    const all = synthetic('location', 3, 0, { all: true })
    const map = createLayouts(all).layout('A')
    const [first, ...rest] = map.nodes
    expect(witness(all, 'all', map)).toEqual([])
    expect(witness(all, 'all', { ...map, nodes: [{ ...first, x: 0 }, ...rest] })).toContain(`${first.id} outside the canvas`)
  })
})
