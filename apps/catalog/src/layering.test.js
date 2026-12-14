import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Every kit component whose own layers declare a z-index isolates its root box
// (khaos-machine/khaotik-ui#116, after #115).
//
// A z-indexed layer inside a component with no stacking context of its own competes
// with the host's layers: host content at z 1, such as Alpine's Runs drawer, painted
// under StoryAtlas's canvas. Isolating the root paints all of the component's layers
// as one box, at z 0 in the host's context.
//
// jsdom computes no stacking and resolves no stylesheets (RULES.md, "Testing and
// delivery", class 1), so this reads the source. Comments are stripped first, as in
// token-refs.test.js: prose that names `z-index` is not a z-index.
//
// A z-bearing part under internal/ counts toward every component that imports it,
// unless the part is portalled out of that component's box (PORTALLED_PARTS).
//
// Every z-bearing component needs one LAYERING entry, of one of four kinds:
//   root: sel       the unconditional `sel` rule isolates, once, and no rule that can
//                   select the root element, here or through another component's
//                   `:global()`, sets another isolation or `display: contents`;
//   overlay: true   every own z-index is a literal integer at the overlay tier, >= 20,
//                   and its floating layer renders through a bare <BodyPortal>, so
//                   no isolated root it is placed inside can cap it (rule 2; #154);
//   portalled: [p]  its z comes only from these parts, each portalled;
//   partOf: parent  it renders inside `parent`, whose root isolates.

const LIB = join(import.meta.dirname, '../../..', 'components/svelte')

const read = (file) => readFileSync(join(LIB, file), 'utf8')

const styleOf = (source) => (source.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? '')
  .replace(/\/\*[\s\S]*?\*\//g, '')

const markupOf = (source) => {
  const styleAt = source.indexOf('<style>')
  const end = styleAt === -1 ? source.length : styleAt
  const scriptEnd = source.lastIndexOf('</script>', end)
  const start = scriptEnd === -1 ? 0 : scriptEnd + '</script>'.length
  return source.slice(start, end).replace(/<!--[\s\S]*?-->/g, '')
}

// A selector list split on top-level commas only: `:is(.a, .b)` stays one item.
const selectorList = (sel) => {
  const items = []
  let depth = 0
  let current = ''
  for (const ch of sel) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) { items.push(current.trim()); current = ''; continue }
    current += ch
  }
  items.push(current.trim())
  return items.filter(Boolean)
}

// The depth-0 style rules. At-rule blocks (@media, @container, @supports...) are skipped.
const topRules = (css) => {
  const rules = []
  let i = 0
  while (i < css.length) {
    const open = css.indexOf('{', i)
    if (open === -1) break
    const prelude = css.slice(i, open).trim()
    let depth = 1
    let j = open + 1
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth++
      if (css[j] === '}') depth--
      j++
    }
    if (!prelude.startsWith('@')) rules.push({ selector: prelude, body: css.slice(open + 1, j - 1) })
    i = j
  }
  return rules
}

// The innermost rules at every depth: D108's reach, from shell.test.js's isolation case.
const allRules = (css) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map((m) => ({ selector: m[1].trim(), body: m[2] }))

// A declaration's values, read the way the cascade reads them: `!important` stripped,
// trimmed and lower-cased, so `contents !important` and `CONTENTS` both read `contents`.
const declared = (body, property) => [...body.matchAll(new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+)`, 'g'))]
  .map((m) => m[1].replace(/!\s*important/i, '').trim().toLowerCase())

const zValues = (css) => [...css.matchAll(/z-index\s*:\s*([^;}]+)/g)].map((m) => m[1].replace(/!important/, '').trim())

const isLiteralInt = (value) => /^[-+]?\d+$/.test(value)

// True when a z-index can lift a layer: anything but a literal integer <= 0, which
// includes var(), calc() and keywords. Markup that sets z-index counts too.
const zBearing = (source) => {
  if (zValues(styleOf(source)).some((v) => !(isLiteralInt(v) && Number(v) <= 0))) return true
  const markup = markupOf(source)
  return /style=(?:"[^"]*|'[^']*)z-index/.test(markup) || /style:z-index/.test(markup)
}

// --- What can match a root element -------------------------------------------------
//
// A rule takes part in the root's cascade when its SUBJECT, the last compound of a
// selector, can select the root element: `.dock`, `.dock:hover`, `.dock.x` when `x` is
// on the root, `:is(.dock, .y)`. A rule whose subject is a descendant (`.dock > .x`)
// cannot set the root's own `isolation` or `display`, so it does not count.

// Splits at top-level occurrences of `at` (a predicate on one character), outside
// parentheses, brackets and quotes.
const splitTop = (text, at) => {
  const out = []
  let depth = 0
  let quote = null
  let current = ''
  for (const ch of text) {
    if (quote) { if (ch === quote) quote = null; current += ch; continue }
    if (ch === '"' || ch === "'") quote = ch
    if (ch === '(' || ch === '[') depth++
    if (ch === ')' || ch === ']') depth--
    if (depth === 0 && at(ch)) { out.push(current); current = ''; continue }
    current += ch
  }
  out.push(current)
  return out
}

// The text inside the parenthesis that opens at `open`, and the index after its close.
const group = (text, open) => {
  let depth = 0
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++
    if (text[i] === ')' && --depth === 0) return { inner: text.slice(open + 1, i), end: i + 1 }
  }
  return { inner: text.slice(open + 1), end: text.length }
}

const lastCompound = (item) => splitTop(item.trim(), (ch) => /[\s>+~]/.test(ch)).filter(Boolean).at(-1) ?? ''

// Every subject compound of a selector list, with `:is()`, `:where()` and `:global()`
// expanded into their own lists, recursively. `global` marks a compound reached through
// `:global()`: only those can select another component's element.
const subjects = (selector, global = false) => selectorList(selector).flatMap((item) => expand(lastCompound(item), global))

const expand = (compound, global) => {
  const m = compound.match(/:(is|where|global)\(/)
  if (!m) return [{ compound, global }]
  const { inner, end } = group(compound, m.index + m[0].length - 1)
  const rest = compound.slice(0, m.index) + compound.slice(end)
  return subjects(inner, global || m[1] === 'global').flatMap((s) => expand(rest + s.compound, s.global))
}

// True when every class, type and attribute selector in the compound is on the root
// element. Pseudo-classes are ignored; `:not()` is ignored with its argument only; a
// pseudo-element is not the element. The compound must name something.
const counts = (compound, root) => {
  let text = compound
  if (/::|:(before|after|first-line|first-letter)\b/.test(text)) return false
  for (let m; (m = text.match(/:[\w-]+\(/));) {
    const { end } = group(text, m.index + m[0].length - 1)
    text = text.slice(0, m.index) + text.slice(end)
  }
  text = text.replace(/:[\w-]+/g, '')
  const attrs = [...text.matchAll(/\[\s*([\w-]+)/g)].map((m) => m[1].toLowerCase())
  text = text.replace(/\[[^\]]*\]/g, '')
  if (/#/.test(text)) return false
  const classes = [...text.matchAll(/\.([\w-]+)/g)].map((m) => m[1])
  const type = text.match(/^[a-zA-Z][\w-]*/)?.[0].toLowerCase()
  if (!classes.length && !attrs.length && !type) return false
  return classes.every((c) => root.classes.has(c)) && attrs.every((a) => root.attrs.has(a)) && (!type || type === root.tag)
}

// The opening tags of the markup, with braces and quotes respected.
const openTags = (markup) => {
  const tags = []
  for (let i = markup.indexOf('<'); i !== -1; i = markup.indexOf('<', i + 1)) {
    if (!/[a-zA-Z]/.test(markup[i + 1] ?? '')) continue
    let depth = 0
    let quote = null
    let j = i + 1
    for (; j < markup.length; j++) {
      const ch = markup[j]
      if (quote) { if (ch === quote) quote = null; continue }
      if (ch === '"' || ch === "'") quote = ch
      else if (ch === '{') depth++
      else if (ch === '}') depth--
      else if (ch === '>' && depth === 0) break
    }
    tags.push(markup.slice(i + 1, j))
  }
  return tags
}

// The root element named by a root selector: its tag, every class it can carry (its
// `class="…"` and every `class:` directive) and every attribute name on it.
const rootElement = (source, rootSelector) => {
  const rootClass = rootSelector.replace(/^:global\((.*)\)$/, '$1').replace(/^\./, '')
  const tag = openTags(markupOf(source)).find((t) => {
    const cls = t.match(/\sclass="([^"]*)"/)?.[1] ?? ''
    return cls.split(/\s+/).includes(rootClass)
  })
  if (!tag) return null
  const strip = tag.replace(/\{[^{}]*\}/g, '{}')
  const classes = new Set((tag.match(/\sclass="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter((c) => c && !c.includes('{')))
  for (const m of tag.matchAll(/\sclass:([\w-]+)/g)) classes.add(m[1])
  const attrs = new Set([...strip.matchAll(/\s([a-zA-Z][\w-]*)(?==|\s|$)/g)]
    .map((m) => m[1].toLowerCase())
    .filter((a) => a !== 'class'))
  return { tag: tag.match(/^[\w:.-]+/)[0].toLowerCase(), classes, attrs }
}

// Rules, in this component or (through `:global()`) in any other, that can select the root.
const rulesOnRoot = (name, root) => {
  const own = allRules(styleOf(sources[name])).filter((r) => subjects(r.selector).some((s) => counts(s.compound, root)))
  const others = components.filter((other) => other !== name).flatMap((other) => allRules(styleOf(sources[other]))
    .filter((r) => subjects(r.selector).some((s) => s.global && counts(s.compound, root)))
    .map((r) => ({ ...r, file: other })))
  return { own, others }
}

const parts = (source) => [...source.matchAll(/from\s+['"]\.\/internal\/(\w+)\.svelte['"]/g)].map((m) => m[1])

const partBearing = new Map()
const isBearingPart = (name) => {
  if (!partBearing.has(name)) partBearing.set(name, zBearing(read(`internal/${name}.svelte`)))
  return partBearing.get(name)
}

const components = readdirSync(LIB).filter((f) => f.endsWith('.svelte')).map((f) => f.replace(/\.svelte$/, ''))
const sources = Object.fromEntries(components.map((name) => [name, read(`${name}.svelte`)]))

const computed = components
  .filter((name) => zBearing(sources[name]) || parts(sources[name]).some(isBearingPart))
  .sort()

const PORTALLED_PARTS = ['ContextualDialog', 'ProjectReferencePicker']

const LAYERING = {
  StoryAtlas: { root: '.ui-story-atlas' },
  StoryPlayback: { root: '.ui-story-playback' },
  Player: { root: '.ui-player' },
  StoryPlayer: { root: '.player' },
  Dock: { root: '.dock' },
  ProjectCard: { root: '.project' },
  SegmentedControl: { root: ':global(.ui-segmented)' },
  ShotInspector: { root: '.ui-shot' },
  // D108, #115: the host's dialogs paint above every shell layer. Moved from
  // shell.test.js, 'isolates the shell, once'.
  Shell: { root: '.ui-shell' },
  // #208: the selection bar and the current mark sit at z-index 1 inside each row.
  DataTable: { root: '.table' },

  ConfirmDialog: { overlay: true },
  Menu: { overlay: true },
  FacetMenu: { overlay: true },
  Popover: { overlay: true },
  Sheet: { overlay: true },
  Toasts: { overlay: true },
  ProviderSetup: { overlay: true },

  ComposerExportDialog: { portalled: ['ContextualDialog'] },
  PictureTimingReview: { portalled: ['ContextualDialog'] },
  SceneShotPlanner: { portalled: ['ContextualDialog'] },
  ObjectAppearanceWorkbench: { portalled: ['ProjectReferencePicker'] },
  PlaceAppearanceWorkbench: { portalled: ['ContextualDialog', 'ProjectReferencePicker'] },

  StoryAtlasCanvas: { partOf: 'StoryAtlas' },
}

const ofKind = (kind) => Object.entries(LAYERING).filter(([, entry]) => kind in entry)

describe('every z-bearing component has a layering entry (#116)', () => {
  it('the LAYERING keys are exactly the z-bearing components', () => {
    expect(Object.keys(LAYERING).sort()).toEqual(computed)
  })
})

describe('root: the component isolates its root box, once', () => {
  it.each(ofKind('root'))('%s', (name, { root }) => {
    const css = styleOf(sources[name])
    const rules = allRules(css).filter((r) => selectorList(r.selector).includes(root))
    expect(rules.flatMap((r) => declared(r.body, 'isolation')), `isolation on ${root}, at every depth`).toEqual(['isolate'])
    // Every rule whose subject can select the root element, at any depth and in any
    // component, must not contradict the isolate: no other isolation, no display: contents.
    const element = rootElement(sources[name], root)
    expect(element, `the root element for ${root} in ${name}'s markup`).not.toBeNull()
    const { own, others } = rulesOnRoot(name, element)
    for (const r of [...own, ...others]) {
      const where = r.file ? `${r.file}: ${r.selector}` : r.selector
      expect(declared(r.body, 'isolation').filter((v) => v !== 'isolate'), `isolation on ${where}`).toEqual([])
      expect(declared(r.body, 'display'), `${where} is never display: contents`).not.toContain('contents')
    }
    const isolating = topRules(css)
      .filter((r) => selectorList(r.selector).includes(root) && declared(r.body, 'isolation').includes('isolate'))
      .map((r) => selectorList(r.selector))
    expect(isolating, `the isolate sits in the bare, unconditional ${root} rule`).toEqual([[root]])
  })
})

// The rules other components aim at a root through :global(). Each is held to the
// root's contradiction clause above; this pins the set, so a scan that silently stops
// finding them fails here rather than passing vacuously.
describe('root: the rules other components aim at a root', () => {
  it('are the nine known today', () => {
    const found = ofKind('root').flatMap(([name, { root }]) => rulesOnRoot(name, rootElement(sources[name], root)).others
      .map((r) => `${r.file}: ${r.selector.replace(/\s+/g, ' ')} -> ${name}`))
    expect(found.sort()).toEqual([
      'CharacterDetail: .ui-character-detail__head :global(.ui-segmented) -> SegmentedControl',
      'ObjectDetail: .ui-object-detail__head :global(.ui-segmented) -> SegmentedControl',
      'PlaceDetail: .ui-place-detail__head :global(.ui-segmented) -> SegmentedControl',
      'Player: .ui-player :global(.player) -> StoryPlayer',
      'SceneDetail: .ui-scene-detail__head :global(.ui-segmented) -> SegmentedControl',
      'Shell: .ui-shell__dock > :global(.dock) -> Dock',
      'StoryPlayback: .ui-story-playback--composing .ui-story-playback__timeline :global(.player) -> StoryPlayer',
      'Toolbar: .toolbar__button, .toolbar__toggle, .toolbar__filter, .toolbar :global(.ui-segmented), .toolbar :global(.switcher__fit), .toolbar :global(.ui-command-menu__trigger) -> SegmentedControl',
      'Toolbar: .toolbar__button, .toolbar__toggle, .toolbar__filter, .toolbar :global(.ui-segmented), .toolbar :global(.switcher__fit), .toolbar :global(.ui-command-menu__trigger) -> SegmentedControl',
    ])
  })
})

// The portal tags: the source imports the kit's BodyPortal (#154), and its markup holds
// a bare <BodyPortal>…</BodyPortal>. Returns the markup and the tags' offsets.
const portalTags = (source) => {
  expect(source).toMatch(/import\s+BodyPortal\s+from\s*['"]\.\/(?:internal\/)?BodyPortal\.svelte['"]/)
  const markup = markupOf(source)
  const open = markup.indexOf('<BodyPortal>')
  const close = markup.indexOf('</BodyPortal>', open)
  expect(open, 'a bare <BodyPortal> open tag').toBeGreaterThan(-1)
  expect(close, 'a </BodyPortal> close tag').toBeGreaterThan(open)
  return { markup, open, close }
}

// The portal clauses, shared by PORTALLED_PARTS and the overlay tier: the portal tags,
// and every class a z-index rule names renders only between those tags.
const portalCheck = (source) => {
  const { markup, open, close } = portalTags(source)
  const zRules = allRules(styleOf(source)).filter((r) => declared(r.body, 'z-index').length > 0)
  expect(zRules.length).toBeGreaterThan(0)
  for (const rule of zRules) {
    const classes = [...rule.selector.matchAll(/\.([\w-]+)/g)].map((m) => m[1])
    expect(classes.length, `${rule.selector} names a class`).toBeGreaterThan(0)
    for (const cls of classes) {
      const at = [...markup.matchAll(new RegExp(`(?<![\\w-])${cls}(?![\\w-])`, 'g'))].map((m) => m.index)
      expect(at.length, `${cls} appears in the markup`).toBeGreaterThan(0)
      for (const i of at) {
        expect(i > open && i < close, `${cls} at ${i} renders inside <BodyPortal> (${open}-${close})`).toBe(true)
      }
    }
  }
}

describe('overlay: every own z-index is at the overlay tier, and the layer is portalled', () => {
  it.each(ofKind('overlay'))('%s', (name) => {
    const values = zValues(styleOf(sources[name]))
    expect(values.length).toBeGreaterThan(0)
    for (const v of values) {
      expect(isLiteralInt(v), `z-index: ${v} is a literal integer`).toBe(true)
      expect(Number(v), `z-index: ${v}`).toBeGreaterThanOrEqual(20)
    }
    portalCheck(sources[name])
  })
})

describe('portalled: the z comes only from portalled parts', () => {
  it.each(ofKind('portalled'))('%s', (name, { portalled }) => {
    const source = sources[name]
    expect(zBearing(source), `${name} declares a z-index itself`).toBe(false)
    expect(parts(source).filter(isBearingPart).sort()).toEqual([...portalled].sort())
    for (const part of portalled) expect(PORTALLED_PARTS).toContain(part)
  })
})

describe('PORTALLED_PARTS: every z-indexed class renders inside a bare <BodyPortal>', () => {
  it.each(PORTALLED_PARTS)('%s', (part) => {
    portalCheck(read(`internal/${part}.svelte`))
  })
})

// #154: Ark's Portal mounts its content as a separate root effect, outside the host's
// effect tree, so a host's prop getters could run against torn-down state. Every file,
// internal/ included, so a site that is not z-bearing is caught too. BodyPortal is the one
// place that moves a node under body by hand.
describe('no kit component portals around BodyPortal (#154)', () => {
  const files = readdirSync(LIB, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.svelte'))
    .sort()

  it('walks the kit, internal/ included', () => {
    expect(files).toContain('internal/BodyPortal.svelte')
    expect(files).toContain('Popover.svelte')
  })

  it('no file imports Ark\'s Portal', () => {
    const offenders = files.filter((f) => /from\s*['"]@ark-ui\/svelte\/portal['"]/.test(read(f)))
    expect(offenders, 'files that import @ark-ui/svelte/portal').toEqual([])
  })

  it('no file but internal/BodyPortal.svelte moves a node under document.body', () => {
    const offenders = files
      .filter((f) => f !== 'internal/BodyPortal.svelte')
      .filter((f) => /document\.body\.(?:append|appendChild|prepend|insertBefore)\b/.test(read(f)))
    expect(offenders, 'files that append to document.body by hand').toEqual([])
  })
})

describe('partOf: the component renders inside an isolating parent', () => {
  it.each(ofKind('partOf'))('%s', (name, { partOf }) => {
    expect(sources[partOf]).toMatch(new RegExp(`from\\s+['"]\\./${name}\\.svelte['"]`))
    expect(LAYERING[partOf]).toHaveProperty('root')
  })
})

// #228 (M5, PR-B): FacetMenu's filtered variant is its own part. It takes FacetMenu's
// z-index through the shared `facet-menu__content` class, so it must declare none, and it
// must render inside a bare <BodyPortal>. portalCheck requires a z-index rule, so only the
// portal tags are checked here.
describe('FacetMenu\'s filtered part', () => {
  it('FacetMenu\'s filtered part renders inside a bare <BodyPortal> (#228)', () => {
    const source = read('internal/FacetFilterList.svelte')
    portalTags(source)
    expect(zBearing(source), 'FacetFilterList declares a z-index').toBe(false)
  })
})
