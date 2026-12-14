import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import DataTable from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte'

// khaotik-ui#208, the interim selection mark. The gap-12 stand-in fill measures about 1.1:1
// against the surface, so a selected row also carries a 2px leading bar in --text-secondary
// until Andrew sets surface-selected (K 2026-12-14: "Interim mark, then Andrew").
//
// jsdom resolves no stylesheets (RULES.md, "Testing and delivery", class 1), so a rendered
// assertion about the bar would pass whether the rule exists or not. These read the source.
// The rendered checks, forced colours included, are run in a real browser.

const ROOT = join(import.meta.dirname, '../../../..')
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const style = (source) => source.slice(source.indexOf('<style>'), source.indexOf('</style>'))
const uncommented = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

/** The body of the `@media (forced-colors: active)` block, braces balanced. */
function forcedColors(css) {
  const at = css.indexOf('@media (forced-colors: active)')
  if (at < 0) return ''
  const open = css.indexOf('{', at)
  let depth = 0
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i)
  }
  return ''
}

/** Every innermost rule as `{ selector, body }`, outside the forced-colours block. */
function rules(css) {
  const block = forcedColors(css)
  const flat = uncommented(block ? css.replace(block, '') : css)
  return [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }))
}

/** Rules inside the forced-colours block, comments removed. */
const forcedRules = (css) =>
  [...uncommented(forcedColors(css)).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }))

const tokens = (body) => [...body.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name)
const GOLD = /--gold-|--text-brand|--border-focus|--action-/

// Assembled, so this file is never one of the sites the retirement search lists.
const TAG = ['INTERIM (khaotik-ui', '#208'].join('')

const DATATABLE_COMMENT = `/* Neutral selection on an existing surface while harvest gap 12 is open.
     ${TAG}, K 2026-12-14): that surface is about 1.1:1 against its
     ground, so a selected row also carries a leading bar in --text-secondary. When
     Andrew sets surface-selected (harvest gap 12), he decides whether the bar stays. */`

const VOICEROW_COMMENT = `/* Selection is neutral; gold is never the selection.
     ${TAG}, K 2026-12-14): the gap-12 stand-in is about 1.1:1 against
     its ground and equals the hover fill, so a selected row also carries a leading bar
     in --text-secondary. When Andrew sets surface-selected (harvest gap 12), he decides
     whether the bar stays. */`

// The forced-colours selection rule's own one-line comment (spec, section 3).
const FORCED_COMMENT = `/* ${TAG}, K 2026-12-14): the bar in the system Highlight; the row stays forced. */`

// The layering comment on `.table__data` (spec, section 3, "Layering"; criterion 3).
const LAYERING_COMMENT = `/* ${TAG}, K 2026-12-14): the bar and the current mark paint above cell
     content. Each row is its own stacking context, so they never paint over anything
     outside the row: the sticky failure notice, host overlays. */`

const HARVEST_PARAGRAPH =`Since 2026-12-14 (khaotik-ui#208, K: "Interim mark, then Andrew"), a
selected row in \`DataTable\` and \`VoiceRow\` also carries a 2px leading bar in
\`--text-secondary\`, because that stand-in measures about 1.1:1 against the
surface. No value was minted. When \`surface-selected\` is set, whether the bar
stays is Andrew's call.`

const normalise = (text) => text.replace(/\s+/g, ' ').trim()

describe('DataTable: the interim selection bar (khaotik-ui#208)', () => {
  const source = read('components/svelte/DataTable.svelte')
  const css = style(source)
  const all = rules(css)
  const bars = all.filter((r) => /\[aria-selected='true'\][^,]*::before/.test(r.selector))

  it('keys the bar on aria-selected, so every selected row (single or multi) draws it', () => {
    expect(bars.length).toBeGreaterThan(0)
    const bar = bars.find((r) => /content:/.test(r.body))
    expect(bar?.selector).toBe(".table__data[aria-selected='true']::before")
    expect(bar.body).toMatch(/position:\s*absolute/)
    expect(bar.body).toMatch(/inset-block:\s*0/)
  })

  it('draws the bar from --text-secondary and --size-stroke-focus, and no other colour or size token', () => {
    const used = new Set(bars.flatMap((r) => tokens(r.body)))
    used.delete('--table-scroll-inline') // the runtime scroll offset, not a design token
    expect([...used].sort()).toEqual(['--size-stroke-focus', '--text-secondary'])
  })

  it('moves the bar inside the DOM-focus ring, never under it', () => {
    const inside = bars.find((r) => /:focus-visible/.test(r.selector))
    expect(inside?.body).toMatch(/inset-inline-start:\s*calc\(var\(--table-scroll-inline, 0px\) \+ var\(--size-stroke-focus\)\)/)
  })

  it('keeps the bar at the visible leading edge when the body scrolls sideways', () => {
    const bar = bars.find((r) => /content:/.test(r.body))
    expect(bar.body).toMatch(/inset-inline-start:\s*var\(--table-scroll-inline, 0px\)/)
    expect(source).toMatch(/style:--table-scroll-inline="\{scrollInline\}px"/)
  })

  it('uses no gold token in any rule that draws selection', () => {
    const selection = all.filter((r) => /selected/.test(r.selector))
    expect(selection.length).toBeGreaterThan(1)
    for (const r of selection) expect(r.body).not.toMatch(GOLD)
  })

  it('carries the retirement comment above the selection rule, as the spec words it', () => {
    expect(normalise(css)).toContain(normalise(DATATABLE_COMMENT))
  })
})

// Criterion 18, source part (review M1 at 00a07dc). A cell holding a button is positioned, so an
// opaque first-cell control painted over a bar with no z-index. The row and each cell are their
// own stacking contexts, and the bar and the current mark sit at z-index 1 inside the row.
describe('DataTable: the bar paints above cell content (khaotik-ui#208, criterion 18)', () => {
  const all = rules(style(read('components/svelte/DataTable.svelte')))
  const rule = (selector) => all.find((r) => r.selector === selector)

  it('makes each row its own stacking context, so the marks never paint outside the row', () => {
    expect(rule('.table__data')?.body).toMatch(/(^|[\s;])isolation:\s*isolate;/)
  })

  it("makes each of the row's own cells a stacking context, so host content stays below the marks", () => {
    expect(rule('.table__data > .table__cell')?.body).toMatch(/(^|[\s;])isolation:\s*isolate;/)
  })

  it('lifts the bar to z-index 1 and keeps it out of pointer events', () => {
    const bar = rule(".table__data[aria-selected='true']::before")
    expect(bar?.body).toMatch(/(^|[\s;])z-index:\s*1;/)
    expect(bar.body).toMatch(/pointer-events:\s*none;/)
  })

  it('lifts the current mark to the same layer, so it stays above the bar', () => {
    expect(rule(".table__data[aria-current='true']::after")?.body).toMatch(/(^|[\s;])z-index:\s*1;/)
  })
})

describe('VoiceRow: the interim selection bar (khaotik-ui#208)', () => {
  const css = style(read('components/svelte/VoiceRow.svelte'))
  const all = rules(css)

  it('draws the bar on a selected row, hovered or not, from --text-secondary and --size-stroke-focus only', () => {
    const selected = all.find((r) => r.selector.includes('.ui-voice-row--selected:hover') && /box-shadow/.test(r.body))
    expect(selected?.selector).toMatch(/\.ui-voice-row--selected,\s*\.ui-voice-row--selected:hover/)
    const shadow = selected.body.match(/box-shadow:\s*([^;]+);/)[1]
    expect([...new Set(tokens(shadow))].sort()).toEqual(['--size-stroke-focus', '--text-secondary'])
  })

  it('keeps hover a fill only, so a hovered row never reads as selected', () => {
    const hover = all.find((r) => r.selector === '.ui-voice-row:hover')
    expect(hover?.body).not.toMatch(/box-shadow|--text-secondary/)
  })

  it('uses no gold token in any rule that draws selection', () => {
    for (const r of all.filter((r) => /selected/.test(r.selector))) expect(r.body).not.toMatch(GOLD)
  })

  it('carries the retirement comment above the selection rule, as the spec words it', () => {
    expect(normalise(css)).toContain(normalise(VOICEROW_COMMENT))
  })
})

// Criterion 3: one search finds every interim site, and only those. The forced-colours focus
// outlines are not interim and carry no tag.
describe('the INTERIM tag marks the selection rules and nothing else (khaotik-ui#208, criterion 3)', () => {
  const COMPONENTS = 'components/svelte'
  const tagged = readdirSync(join(ROOT, COMPONENTS), { recursive: true })
    .filter((f) => f.endsWith('.svelte'))
    .flatMap((f) => read(join(COMPONENTS, f)).split('\n').flatMap((line, i) => (line.includes(TAG) ? [`${f}:${i + 1}`] : [])))

  it('lists three sites in DataTable (selection, forced colours, layering) and two in VoiceRow, and none elsewhere in the kit', () => {
    expect(tagged.map((site) => site.split(':')[0]).sort()).toEqual([
      'DataTable.svelte',
      'DataTable.svelte',
      'DataTable.svelte',
      'VoiceRow.svelte',
      'VoiceRow.svelte',
    ])
  })

  it('DataTable: the layering tag sits in the `.table__data` rule, worded as the spec', () => {
    const css = style(read(`${COMPONENTS}/DataTable.svelte`))
    const row = css.match(/\n\s*\.table__data\s*\{([^}]*)\}/)
    expect(normalise(row?.[1] ?? '')).toContain(normalise(LAYERING_COMMENT))
  })

  for (const [name, selector] of [
    ['DataTable', ".table__data[aria-selected='true']::before"],
    ['VoiceRow', '.ui-voice-row--selected'],
  ]) {
    it(`${name}: the forced-colours tag sits on the selection rule alone, worded as the spec`, () => {
      const block = forcedColors(style(read(`${COMPONENTS}/${name}.svelte`)))
      expect(normalise(block)).toContain(normalise(FORCED_COMMENT))
      // The comment is followed directly by the selection rule, not a focus rule.
      const after = block.slice(block.indexOf(TAG)).replace(/^[^\n]*\n/, '').trimStart()
      expect(after.startsWith(`${selector} {`)).toBe(true)
      expect(block.split(TAG).length - 1).toBe(1)
    })
  }
})

// Criterion 17b. The withdrawn rule opted the selected row out of forced colours and then had to
// repaint everything in it, host content included; a host <button> read 1:1. The row now stays
// forced, and selection is the bar alone, in Highlight. These must not appear (spec, section 3,
// "Must not appear in the #208 diff"); neither component had any of them before #208.
const BANNED = [
  ['forced-color-adjust', /forced-color-adjust/],
  ['!important', /!important/],
  ['HighlightText', /HighlightText/],
  ['SelectedItem', /SelectedItem/],
]
const REACHES_IN = [':global(*)', ':global(button)', '.table__box', '> *']

describe('forced colours: the row stays forced and nothing in it is repainted (khaotik-ui#208, criterion 17b)', () => {
  for (const [name, path] of [
    ['DataTable', 'components/svelte/DataTable.svelte'],
    ['VoiceRow', 'components/svelte/VoiceRow.svelte'],
  ]) {
    const css = uncommented(style(read(path)))
    const forced = forcedRules(style(read(path)))

    it(`${name}: no forced-color-adjust, !important, HighlightText or SelectedItem`, () => {
      expect(css.length).toBeGreaterThan(0)
      for (const [label, pattern] of BANNED) expect({ label, found: pattern.test(css) }).toEqual({ label, found: false })
    })

    it(`${name}: no forced-colours selector reaches into the row`, () => {
      expect(forced.length).toBeGreaterThan(0)
      for (const r of forced) for (const reach of REACHES_IN) expect({ selector: r.selector, reach, found: r.selector.includes(reach) }).toMatchObject({ found: false })
      // Every forced rule is on the row itself or its own pseudo-element: no descendant combinator.
      for (const r of forced) for (const part of r.selector.split(/,\s*/)) expect(part).not.toMatch(/\S\s+\S|>/)
    })

    it(`${name}: under forced colours only the bar is painted, never the selected row's fill or text`, () => {
      const onRow = forced.filter((r) => /selected/.test(r.selector) && !/::before/.test(r.selector))
      for (const r of onRow) expect(r.body).not.toMatch(/(^|[\s;])(background|background-color|color)\s*:/)
      const bar = forced.filter((r) => /::before/.test(r.selector))
      expect(bar.length).toBe(1)
      expect(bar[0].body).toMatch(/(^|[\s;])background:\s*Highlight;/)
    })
  }
})

// The spec's CSS-level contract (section 3): each component's whole forced-colours block is
// exactly the one below. Selectors are the build's.
const DATATABLE_FORCED = [
  { selector: ".table__data[aria-selected='true']::before", body: 'background: Highlight;' },
  {
    selector: '.table__data--focus',
    body: 'outline: var(--size-stroke-hairline) solid CanvasText; outline-offset: calc(-1 * var(--size-stroke-hairline));',
  },
  {
    selector: '.table:focus-visible, .table__data:focus-visible',
    body: 'outline: var(--size-stroke-focus) solid CanvasText; outline-offset: calc(-1 * var(--size-stroke-focus));',
  },
]
const VOICEROW_FORCED = [
  { selector: '.ui-voice-row--selected', body: 'position: relative;' },
  {
    selector: '.ui-voice-row--selected::before',
    body: [
      "content: '';",
      'position: absolute;',
      'inset-block: 0;',
      'inset-inline-start: 0;',
      'inline-size: var(--size-stroke-focus);',
      'border-start-start-radius: inherit;',
      'border-end-start-radius: inherit;',
      'background: Highlight;',
      'pointer-events: none;',
    ].join(' '),
  },
]
const tidy = (list) => list.map(({ selector, body }) => ({ selector: normalise(selector), body: normalise(body) }))

describe('forced colours: the bar in Highlight, focus as CanvasText outlines (khaotik-ui#208, criteria 17a, 17d, 17e)', () => {
  const dataTable = style(read('components/svelte/DataTable.svelte'))
  const voiceRow = style(read('components/svelte/VoiceRow.svelte'))

  it('DataTable: the forced-colours block is the spec contract, rule for rule', () => {
    expect(tidy(forcedRules(dataTable))).toEqual(tidy(DATATABLE_FORCED))
  })

  it('DataTable: focus outlines are on every row, not only selected ones', () => {
    for (const r of forcedRules(dataTable).filter((r) => /outline/.test(r.body))) expect(r.selector).not.toMatch(/selected/)
  })

  it('DataTable: the block comes after `.table__data { outline: none }`, so the outlines win by order', () => {
    const plain = uncommented(dataTable)
    const reset = plain.search(/\.table__data\s*\{[^}]*outline:\s*none;/)
    expect(reset).toBeGreaterThan(0)
    expect(plain.indexOf('@media (forced-colors: active)')).toBeGreaterThan(reset)
  })

  it('DataTable: the forced block leaves the bar where normal mode puts it, inside the ring', () => {
    // The normal-mode rule moving the bar inside the ring applies in forced colours too.
    const inside = rules(dataTable).find((r) => r.selector === ".table__data:focus-visible[aria-selected='true']::before")
    expect(inside?.body).toMatch(/inset-inline-start:/)
    for (const r of forcedRules(dataTable)) expect(r.body).not.toMatch(/inset|display|content/)
  })

  it('VoiceRow: the forced-colours block is the spec contract: a positioned bar in Highlight, following the radius', () => {
    expect(tidy(forcedRules(voiceRow))).toEqual(tidy(VOICEROW_FORCED))
  })

  it('VoiceRow: hover gets no forced-colours rule; the bar depends only on --selected', () => {
    for (const r of forcedRules(voiceRow)) expect(r.selector).not.toMatch(/:hover|:dir\(/)
  })
})

describe('harvest gap 12 records the interim mark (khaotik-ui#208)', () => {
  it('appends the paragraph after the stand-in sentence', () => {
    const doc = normalise(read('docs/harvest-khaos-machine-tokens.md'))
    const stand = normalise('Meanwhile the kit uses the existing `--surface-raised` for a selected row.')
    expect(doc).toContain(stand)
    const after = doc.indexOf(stand) + stand.length
    expect(doc.indexOf(normalise(HARVEST_PARAGRAPH))).toBeGreaterThan(after)
    expect(doc.indexOf(normalise(HARVEST_PARAGRAPH))).toBeLessThan(doc.indexOf('13. **No alternate-row surface.**'))
  })
})

describe('DataTable: the bar follows the visible leading edge (khaotik-ui#208)', () => {
  const columns = [
    { key: 'name', label: 'Name', width: '400px', value: (r) => r.name },
    { key: 'scene', label: 'Scene', width: '400px', value: (r) => r.scene },
  ]
  const rows = [{ id: 'a', name: 'Des', scene: 1 }, { id: 'b', name: 'Madi', scene: 2 }]
  const props = { rows, columns, rowKey: (r) => r.id, label: 'Cast', selected: 'a', viewportHeight: 240, rowHeight: 24 }

  it('publishes the body\'s sideways scroll to the rows, pinned rows included', async () => {
    const { container } = render(DataTable, { props })
    const grid = container.querySelector('[role="grid"]')
    expect(grid.style.getPropertyValue('--table-scroll-inline')).toBe('0px')
    const body = container.querySelector('[data-scroller]')
    body.scrollLeft = 40
    await fireEvent.scroll(body)
    expect(grid.style.getPropertyValue('--table-scroll-inline')).toBe('40px')
  })

  it('measures from the inline start in a right-to-left table, where scrollLeft is negative', async () => {
    const { container } = render(DataTable, { props })
    const body = container.querySelector('[data-scroller]')
    body.scrollLeft = -40
    await fireEvent.scroll(body)
    expect(container.querySelector('[role="grid"]').style.getPropertyValue('--table-scroll-inline')).toBe('40px')
  })
})
