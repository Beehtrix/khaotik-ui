import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import { createRawSnippet } from 'svelte'
import DataTable from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte'
import { rangeIds, shiftSelection, toggleIds, pruneSelection, nextShown } from '@khaos-machine/khaotik-ui/components/svelte/lib/table.js'
import tableSource from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte?raw'

// DataTable multi-selection (khaotik-ui#192, KP1). The settled semantics are the designer's
// (khaos-home `design-open-items.md` §2) and K's keyboard ruling "macOS convention": arrows
// move, Shift extends, ⌘A selects what the filters show, scene headers select a scene, and
// there is no keyboard toggle for a single row. Three marks stay independent: selection
// (host-controlled set), focus (host-controlled id) and current (KP2). The anchor is the kit's.
//
// jsdom is not a Mac, so the platform's toggle modifier is Ctrl here; the ⌘ case stubs the
// platform before rendering.

afterEach(() => vi.unstubAllGlobals())

const ROW = 24
const lines = Array.from({ length: 12 }, (_, i) => ({ id: `l${i}`, text: `Line ${String.fromCharCode(97 + i)}`, scene: `Scene ${'ABC'[Math.floor(i / 4)]}` }))
const columns = [
  { key: 'text', label: 'Line', width: 'minmax(120px, 1fr)', value: (r) => r.text },
  { key: 'scene', label: 'Scene', width: '120px', value: (r) => r.scene },
]
const base = { rows: lines, columns, rowKey: (r) => r.id, label: 'Lines', viewportHeight: 480, rowHeight: ROW, overscan: 8, multiselect: true }

/** Renders a controlled host that echoes every report back, as Alpine will. */
function host(props = {}) {
  const onselection = vi.fn(), onfocuschange = vi.fn()
  const view = render(DataTable, { props: { ...base, selection: new Set(), focused: '', ...props, onselection, onfocuschange } })
  return {
    ...view,
    onselection,
    onfocuschange,
    row: (id) => view.container.querySelector(`[data-ui-id="table.row.${id}"]`),
    group: (key) => view.container.querySelector(`[data-ui-id="table.group.${key}"]`),
    /** The last reported selection, as sorted ids. */
    picked: () => [...(onselection.mock.lastCall?.[0] ?? [])].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1))),
    /** Echo the last reports into the props. */
    async echo() {
      const next = {}
      if (onselection.mock.lastCall) next.selection = onselection.mock.lastCall[0]
      if (onfocuschange.mock.lastCall) next.focused = onfocuschange.mock.lastCall[0]
      await view.rerender(next)
    },
  }
}
const ids = (from, to) => Array.from({ length: to - from + 1 }, (_, n) => `l${from + n}`)

describe('accessible selection state', () => {
  it('marks the grid multiselectable and every rendered row selected or not', () => {
    const { row } = host({ selection: new Set(['l1', 'l3']) })
    expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true')
    expect(row('l1')).toHaveAttribute('aria-selected', 'true')
    expect(row('l3')).toHaveAttribute('aria-selected', 'true')
    expect(row('l2')).toHaveAttribute('aria-selected', 'false')
    expect(row('l1')).toHaveClass('table__data--selected')
    expect(row('l2')).not.toHaveClass('table__data--selected')
  })

  it('leaves the count and its announcement to the host: the kit renders no live region', () => {
    const { container } = host({ selection: new Set(ids(0, 11)) })
    expect(container.querySelector('[aria-live], [role="status"], [role="log"]')).toBeNull()
  })

  it('keeps focus, selection and current as three marks', () => {
    const { row } = host({ selection: new Set(['l1']), focused: 'l4', current: 'l7' })
    expect(row('l4')).toHaveClass('table__data--focus')
    expect(row('l4')).toHaveAttribute('tabindex', '0')
    expect(row('l4')).toHaveAttribute('aria-selected', 'false')
    expect(row('l1')).not.toHaveClass('table__data--focus')
    expect(row('l7')).toHaveAttribute('aria-current', 'true')
    expect(row('l7')).toHaveAttribute('aria-selected', 'false')
  })
})

describe('fine pointer', () => {
  it('a click selects its row alone, dropping hidden selected rows, and moves focus', async () => {
    const t = host({ selection: new Set(['l0', 'l9']), filter: 'Scene A' })
    await fireEvent.click(t.row('l2'))
    expect(t.picked()).toEqual(['l2'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l2')
  })

  it('Shift-click selects the visible range from the anchor, replacing the previous Shift range', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(2, 5))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l5')
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(2, 3))
    await fireEvent.click(t.row('l0'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 2))
  })

  it('rows ⌘-selected before a Shift range stay when the range is replaced', async () => {
    const t = host()
    await fireEvent.click(t.row('l9')); await t.echo()
    await fireEvent.click(t.row('l2'), { ctrlKey: true }); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual([...ids(2, 5), 'l9'])
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual([...ids(2, 3), 'l9'])
  })

  it('a range never adds a row hidden by a filter', async () => {
    const t = host({ filter: 'Scene A' })
    await fireEvent.click(t.row('l0')); await t.echo()
    await t.rerender({ filter: '', rowFilter: (r) => r.id !== 'l2' })
    await fireEvent.click(t.row('l4'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l0', 'l1', 'l3', 'l4'])
  })

  it('⌘-click (Ctrl off a Mac) toggles a row and moves focus, also when it deselects', async () => {
    const t = host({ selection: new Set(['l1']) })
    await fireEvent.click(t.row('l4'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l1', 'l4'])
    await fireEvent.click(t.row('l1'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l4'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l1')
    // The toggled row is the new anchor.
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(1, 4))
  })

  it('on a Mac ⌘ toggles and Ctrl does not', async () => {
    vi.stubGlobal('navigator', { ...navigator, platform: 'MacIntel', userAgent: 'Macintosh' })
    const t = host({ selection: new Set(['l1']) })
    await fireEvent.click(t.row('l4'), { metaKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l1', 'l4'])
    await fireEvent.click(t.row('l6'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l6'])
  })

  it('a click on a control inside a row leaves selection, focus and anchor alone', async () => {
    const play = vi.fn()
    const cell = createRawSnippet(() => ({ render: () => '<span><button type="button">Play</button></span>', setup: (node) => { node.querySelector('button').addEventListener('click', play) } }))
    const t = host({ columns: [{ ...columns[0], cell }, columns[1]], selection: new Set(['l1']), focused: 'l1' })
    await fireEvent.click(t.row('l5').querySelector('button'))
    expect(play).toHaveBeenCalledOnce()
    expect(t.onselection).not.toHaveBeenCalled()
    expect(t.onfocuschange).not.toHaveBeenCalled()
  })

  it('Shift-click with nothing focused or anchored selects the clicked row alone', async () => {
    const t = host()
    await fireEvent.click(t.row('l8'), { shiftKey: true })
    expect(t.picked()).toEqual(['l8'])
  })

  it('Shift-click without a prior click extends from the focused row', async () => {
    const t = host({ focused: 'l6' })
    await fireEvent.click(t.row('l8'), { shiftKey: true })
    expect(t.picked()).toEqual(ids(6, 8))
  })
})

describe('scene headers', () => {
  const grouped = { groupBy: (r) => r.scene }

  it('a click selects the scene’s visible rows and moves focus and anchor to its first', async () => {
    const t = host({ ...grouped, selection: new Set(['l0']), rowFilter: (r) => r.id !== 'l4' })
    await fireEvent.click(t.group('Scene B')); await t.echo()
    expect(t.picked()).toEqual(['l5', 'l6', 'l7'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l5')
    await fireEvent.click(t.row('l9'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(5, 9))
  })

  it('Shift-click extends to the scene’s far edge by the replace rule', async () => {
    const t = host(grouped)
    await fireEvent.click(t.row('l5')); await t.echo()
    await fireEvent.click(t.group('Scene C'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(5, 11))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l11')
    await fireEvent.click(t.group('Scene A'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 5))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l0')
  })

  it('⌘-click adds the scene, and removes it once every visible row is selected', async () => {
    const t = host({ ...grouped, selection: new Set(['l1', 'l9']) })
    await fireEvent.click(t.group('Scene A'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual([...ids(0, 3), 'l9'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l0')
    await fireEvent.click(t.group('Scene A'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l9'])
  })
})

describe('keyboard (macOS convention)', () => {
  const key = (k, mods = {}) => fireEvent.keyDown(screen.getByRole('grid'), { key: k, ...mods })

  it('move keys select the destination alone and move focus', async () => {
    const t = host({ selection: new Set(['l0', 'l1', 'l9']), focused: 'l1' })
    await key('ArrowDown'); await t.echo()
    expect(t.picked()).toEqual(['l2'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l2')
    await key('ArrowUp'); await t.echo()
    expect(t.picked()).toEqual(['l1'])
    await key('End'); await t.echo()
    expect(t.picked()).toEqual(['l11'])
    await key('Home'); await t.echo()
    expect(t.picked()).toEqual(['l0'])
    await key('PageDown'); await t.echo()
    expect(t.picked()).toHaveLength(1)
    expect(t.onfocuschange.mock.lastCall[0]).toBe(t.picked()[0])
  })

  it('with Shift they extend from the anchor, replacing the previous range', async () => {
    const t = host({ focused: 'l4' })
    await key('ArrowDown'); await t.echo() // l5 alone, anchor l5
    await key('ArrowDown', { shiftKey: true }); await t.echo()
    await key('ArrowDown', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(5, 7))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l7')
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(5, 6))
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l4', 'l5'])
    await key('End', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(5, 11))
    await key('Home', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 5))
  })

  it('type-ahead selects the found row alone', async () => {
    const t = host({ focused: 'l0', selection: new Set(['l0', 'l1']) })
    // "line" refines one search from where it began (#234), so it lands on l1, not l4.
    for (const k of 'line') await key(k)
    await key(' ')
    // Space is a host action, never type-ahead or a toggle.
    expect(t.onselection).toHaveBeenLastCalledWith(new Set(['l1']))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l1')
  })

  const typeRows = ['Apple', 'Line one', 'Lamp', 'Linear', 'Lid'].map((text, i) => ({ id: `l${i}`, text, scene: 'S' }))

  it('type-ahead refines before a late echo, from the table’s latest focus report (#234)', async () => {
    const t = host({ rows: typeRows, focused: 'l0' })
    await key('l'); await key('i') // typed quickly; the host echoes neither yet
    expect(t.onselection).toHaveBeenLastCalledWith(new Set(['l1']))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l1')
    await t.echo()
    await key('n')
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l1')
    expect(t.picked()).toEqual(['l1'])
  })

  it('type-ahead cycles one letter from the latest focus report, echo or not (#234)', async () => {
    const t = host({ rows: typeRows, focused: 'l0', selection: new Set(['l0']) })
    await key('l'); await key('l') // no echo between
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l2')
    expect(t.onselection).toHaveBeenLastCalledWith(new Set(['l2']))
    await t.echo()
    await key('l')
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l3')
    expect(t.picked()).toEqual(['l3'])
  })

  // The search origin (#234): no focus, or focus on a pinned row, searches from before the first
  // body row; a second "a" row proves row 0 is found first, not last.
  const fruitRows = ['Apple', 'Lamp', 'Avocado', 'Lid'].map((text, i) => ({ id: `l${i}`, text, scene: 'S' }))
  const fruitPinned = [{ id: 'narrator', text: 'Narrator', scene: '' }]

  it('type-ahead with no focus finds the first row (#234)', async () => {
    const t = host({ rows: fruitRows })
    await key('a')
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l0')
    expect(t.onselection).toHaveBeenLastCalledWith(new Set(['l0']))
  })

  it('type-ahead with focus on a pinned row finds the first row (#234)', async () => {
    const t = host({ rows: fruitRows, pinned: fruitPinned, focused: 'narrator' })
    await key('a')
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l0')
    expect(t.onselection).toHaveBeenLastCalledWith(new Set(['l0']))
  })

  it('type-ahead with focus on the first row cycles on to the next match (#234)', async () => {
    const t = host({ rows: fruitRows, focused: 'l0' })
    await key('a')
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l2')
    expect(t.onselection).toHaveBeenLastCalledWith(new Set(['l2']))
  })

  // Any navigation that is not type-ahead ends the search (#234 review, N1): "l" from l0 lands on
  // Lamp (l2) and began at l0; resuming it, "li" would jump back to Line (l3); a fresh "i" from the
  // new focus finds Ivy (l6).
  const wordRows = ['Apple', 'Iris', 'Lamp', 'Line', 'Log', 'Lute', 'Ivy', 'Zed'].map((text, i) => ({ id: `l${i}`, text, scene: 'S' }))
  const typedThen = async (between, extra = {}) => {
    const t = host({ rows: wordRows, focused: 'l0', selection: new Set(['l0']), ...extra })
    await key('l'); await t.echo()
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l2')
    await between(t)
    await key('i'); await t.echo() // within the timeout
    return t
  }

  it('arrow keys end a type-ahead search: the next letter searches from the new focus (#234)', async () => {
    const t = await typedThen(async (t) => { for (let n = 0; n < 3; n += 1) { await key('ArrowDown'); await t.echo() } })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l6')
    expect(t.picked()).toEqual(['l6'])
  })

  it('Shift-arrow keys end a type-ahead search (#234)', async () => {
    const t = await typedThen(async (t) => { for (let n = 0; n < 3; n += 1) { await key('ArrowDown', { shiftKey: true }); await t.echo() } })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l6')
  })

  it('⌘A ends a type-ahead search: the next letter searches from the focus (#234)', async () => {
    const t = await typedThen(async (t) => { await key('a', { ctrlKey: true }); await t.echo() })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l6')
  })

  it('a click ends a type-ahead search: the next letter searches from the clicked row (#234)', async () => {
    const t = await typedThen(async (t) => { await fireEvent.click(t.row('l5')); await t.echo() })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l6')
    expect(t.picked()).toEqual(['l6'])
  })

  it('a scene header click ends a type-ahead search: the next letter searches from its first row (#234)', async () => {
    const t = await typedThen(async (t) => { await fireEvent.click(t.group('S')); await t.echo() }, { groupBy: (r) => r.scene })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l1') // a fresh "i" from l0 finds Iris
  })

  it('⌘A selects every row passing the filters, off-screen included, and replaces the selection', async () => {
    const many = Array.from({ length: 1912 }, (_, i) => ({ id: `l${i}`, text: i % 2 ? 'odd' : 'even', scene: 'S' }))
    const t = host({ rows: many, filter: 'odd', selection: new Set(['l0', 'l3']), focused: 'l1' })
    const before = t.onfocuschange.mock.calls.length
    expect(await key('a', { ctrlKey: true })).toBe(false)
    const picked = t.onselection.mock.lastCall[0]
    expect(picked.size).toBe(956)
    expect(picked.has('l0')).toBe(false)
    expect(picked.has('l1911')).toBe(true)
    expect(t.onfocuschange.mock.calls.length).toBe(before)
  })

  it('a Shift range 1,000 rows apart is exact, computed over the row model', async () => {
    const many = Array.from({ length: 1912 }, (_, i) => ({ id: `l${i}`, text: `t${i}`, scene: 'S' }))
    const t = host({ rows: many, focused: 'l10' })
    await key('ArrowDown'); await t.echo()
    await t.rerender({ focused: 'l1010' })
    await key('ArrowDown', { shiftKey: true })
    const picked = t.onselection.mock.lastCall[0]
    expect(picked.size).toBe(1001)
    expect(picked.has('l11') && picked.has('l1011')).toBe(true)
  })

  it('there is no keyboard toggle for one row; Space and Return stay host actions on the focused row', async () => {
    const onspace = vi.fn(), onopen = vi.fn()
    const t = host({ focused: 'l3', selection: new Set(['l1', 'l3']), onspace, onopen })
    for (const mods of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { shiftKey: true }]) await key(' ', mods)
    expect(t.onselection).not.toHaveBeenCalled()
    await key(' ')
    expect(onspace).toHaveBeenCalledExactlyOnceWith('l3')
    await key('Enter')
    expect(onopen).toHaveBeenCalledExactlyOnceWith('l3')
    await key('Escape')
    expect(t.onselection).not.toHaveBeenCalled()
  })
})

describe('the row model', () => {
  it('prunes an id that leaves the rows and reports it, but never while a read is in flight', async () => {
    const t = host({ selection: new Set(['l1', 'l2']) })
    await t.rerender({ rows: [], status: { kind: 'loading' } })
    expect(t.onselection).not.toHaveBeenCalled()
    await t.rerender({ rows: lines.filter((r) => r.id !== 'l2'), status: { kind: 'loaded' } })
    expect(t.picked()).toEqual(['l1'])
  })

  it('keeps a selected row hidden by a filter', async () => {
    const t = host({ selection: new Set(['l1', 'l9']) })
    await t.rerender({ filter: 'Scene A', rowFilter: (r) => r.id !== 'l1' })
    expect(t.onselection).not.toHaveBeenCalled()
  })

  it('moves focus off a filtered-out row to the next visible row in story order, else the last', async () => {
    const t = host({ focused: 'l5', sort: { key: 'text', dir: -1 } })
    await t.rerender({ rowFilter: (r) => !['l5', 'l6'].includes(r.id) })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l7')
    await t.rerender({ focused: 'l11', rowFilter: (r) => r.id !== 'l11' && r.id !== 'l10' })
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l9')
  })
})

describe('coarse pointer', () => {
  function coarse() {
    const media = Object.assign(new EventTarget(), { matches: true, media: '(pointer: coarse)' })
    vi.stubGlobal('matchMedia', () => media)
  }
  const checkCell = (row) => row.querySelector('[data-check]')

  it('leads each row with a checkbox; a tap on its cell toggles and moves focus and anchor', async () => {
    coarse()
    const t = host({ selection: new Set(['l1']) })
    expect(checkCell(t.row('l1')).querySelector('[role="checkbox"]')).toHaveAttribute('aria-checked', 'true')
    expect(checkCell(t.row('l2')).querySelector('[role="checkbox"]')).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('grid')).toHaveAttribute('aria-colcount', '3')
    await fireEvent.click(checkCell(t.row('l4'))); await t.echo()
    expect(t.picked()).toEqual(['l1', 'l4'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l4')
    await fireEvent.click(checkCell(t.row('l6')), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l1', ...ids(4, 6)])
  })

  it('a tap on a row’s text moves focus only; Shift or ⌘ held act as on a fine pointer', async () => {
    coarse()
    const t = host({ selection: new Set(['l1']), focused: 'l1' })
    await fireEvent.click(t.row('l3').querySelector('[role="gridcell"]:not([data-check])'))
    expect(t.onselection).not.toHaveBeenCalled()
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l3')
    await t.echo()
    await fireEvent.click(t.row('l7'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l1', 'l7'])
  })

  it('scene headers carry a tri-state checkbox that adds the scene unless it is checked', async () => {
    coarse()
    const t = host({ groupBy: (r) => r.scene, selection: new Set(['l0', 'l1', 'l2', 'l3', 'l5']) })
    const box = (key) => t.group(key).querySelector('[role="checkbox"]')
    expect(box('Scene A')).toHaveAttribute('aria-checked', 'true')
    expect(box('Scene B')).toHaveAttribute('aria-checked', 'mixed')
    expect(box('Scene C')).toHaveAttribute('aria-checked', 'false')
    await fireEvent.click(checkCell(t.group('Scene B'))); await t.echo()
    expect(t.picked()).toEqual(ids(0, 7))
    await fireEvent.click(checkCell(t.group('Scene A'))); await t.echo()
    expect(t.picked()).toEqual(ids(4, 7))
  })

  it('a tap on a scene header’s label moves focus to its first row only', async () => {
    coarse()
    const t = host({ groupBy: (r) => r.scene, selection: new Set(['l1']) })
    await fireEvent.click(t.group('Scene B').querySelector('.table__group-cell'))
    expect(t.onselection).not.toHaveBeenCalled()
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l4')
  })

  it('a fine pointer has no checkboxes at all', () => {
    const t = host({ groupBy: (r) => r.scene, selection: new Set(['l0']) })
    expect(t.container.querySelector('[role="checkbox"]')).toBeNull()
  })
})

describe('pinned rows and pointer details', () => {
  const pinned = [{ id: 'narrator', text: 'Narrator', scene: '' }]

  it('a pinned row joins the selection by click or move, outside ranges and ⌘A', async () => {
    const t = host({ pinned, focused: 'l0' })
    await fireEvent.click(t.row('narrator')); await t.echo()
    expect(t.picked()).toEqual(['narrator'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('narrator')
    await fireEvent.click(t.row('l2'), { ctrlKey: true }); await t.echo()
    expect([...t.onselection.mock.lastCall[0]].sort()).toEqual(['l2', 'narrator'])
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'a', ctrlKey: true })
    expect(t.onselection.mock.lastCall[0].has('narrator')).toBe(false)
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'Home' })
    expect(t.picked()).toEqual(['narrator'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('narrator')
  })

  it('a Shift-press keeps the page’s text unselected; a plain press does not interfere', async () => {
    const t = host()
    expect(await fireEvent.mouseDown(t.row('l3'), { shiftKey: true })).toBe(false)
    expect(await fireEvent.mouseDown(t.row('l3'))).toBe(true)
  })

  it('openOnClick still opens on a plain click, never on a modified one', async () => {
    const onopen = vi.fn()
    const t = host({ openOnClick: true, onopen })
    await fireEvent.click(t.row('l3'), { ctrlKey: true })
    expect(onopen).not.toHaveBeenCalled()
    await fireEvent.click(t.row('l3'))
    expect(onopen).toHaveBeenCalledExactlyOnceWith('l3')
  })
})

describe('a Shift range is the base plus the shown range (reviews of #192)', () => {
  const key = (k, mods = {}) => fireEvent.keyDown(screen.getByRole('grid'), { key: k, ...mods })
  const pinned = [{ id: 'narrator', text: 'Narrator', scene: '' }]

  it('P1: after ⌘A, a Shift-click keeps every row, since ⌘A becomes the base', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await key('a', { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 11))
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 11))
  })

  it('P1b: after the host replaces the selection, that selection becomes the base', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    // A host Select all button.
    await t.rerender({ selection: new Set(ids(0, 11)) })
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 11))
    // A host replacement that keeps part of the earlier range.
    await t.rerender({ selection: new Set(['l4', 'l5', 'l9']) })
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual([...ids(2, 5), 'l9'])
  })

  it('P4: a second Shift range from the same anchor still replaces the first, also when the host echoes a copy', async () => {
    const t = host()
    const copy = async () => t.rerender({ selection: new Set(t.onselection.mock.lastCall[0]) })
    await fireEvent.click(t.row('l2')); await copy()
    await fireEvent.click(t.row('l7'), { shiftKey: true }); await copy()
    expect(t.picked()).toEqual(ids(2, 7))
    await fireEvent.click(t.row('l4'), { shiftKey: true }); await copy()
    expect(t.picked()).toEqual(ids(2, 4))
  })

  it('pinned: Shift+Home extends to the first body row, never into the pinned rows', async () => {
    const t = host({ pinned })
    await fireEvent.click(t.row('l3')); await t.echo()
    await key('Home', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 3))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l0')
  })

  it('pinned: Shift+↑ from the first body row keeps the range instead of entering the pinned rows', async () => {
    const t = host({ pinned })
    await fireEvent.click(t.row('l2')); await t.echo()
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 2))
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 2))
    expect(t.onfocuschange).not.toHaveBeenCalledWith('narrator')
  })

  it('pinned: Shift+PageUp stops at the first body row, never entering the pinned rows', async () => {
    const t = host({ pinned })
    await fireEvent.click(t.row('l3')); await t.echo()
    await key('PageUp', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 3))
    expect(t.onfocuschange).toHaveBeenLastCalledWith('l0')
    expect(t.onfocuschange).not.toHaveBeenCalledWith('narrator')
  })

  it('P4 reversed: a host echoing the Shift result in another order is still the table’s own result', async () => {
    const t = host()
    const reversed = async () => t.rerender({ selection: new Set([...t.onselection.mock.lastCall[0]].reverse()) })
    await fireEvent.click(t.row('l2')); await reversed()
    await fireEvent.click(t.row('l7'), { shiftKey: true }); await reversed()
    await fireEvent.click(t.row('l4'), { shiftKey: true }); await reversed()
    expect(t.picked()).toEqual(ids(2, 4))
  })

  it('P2: Shift, ⌘-click, Shift ranges from the ⌘-clicked row and keeps the first range', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await fireEvent.click(t.row('l9'), { ctrlKey: true }); await t.echo()
    await fireEvent.click(t.row('l7'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual([...ids(2, 5), ...ids(7, 9)])
    await fireEvent.click(t.row('l8'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual([...ids(2, 5), 'l8', 'l9'])
  })

  it('P2b: a ⌘-click that deselects inside a range anchors there, and later ranges keep the rest of the first', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await fireEvent.click(t.row('l4'), { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l2', 'l3', 'l5'])
    await fireEvent.click(t.row('l6'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(2, 6))
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(2, 5))
  })

  it('P3a: a range never removes a selected row the filters hide', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await t.rerender({ rowFilter: (r) => r.id !== 'l4' })
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(2, 5))
  })

  it('P3b: extending past a hidden selected row keeps it', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await t.rerender({ rowFilter: (r) => r.id !== 'l4' })
    await fireEvent.click(t.row('l7'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(2, 7))
    // Shown again, the row is the range's to decide.
    await t.rerender({ rowFilter: undefined })
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l2', 'l3'])
  })

  it('P5: after the kit prunes a row, the next range still extends from the anchor', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await t.rerender({ rows: lines.filter((r) => r.id !== 'l3') }); await t.echo()
    expect(t.picked()).toEqual(['l2', 'l4', 'l5'])
    await fireEvent.click(t.row('l7'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l2', ...ids(4, 7)])
  })

  it('P5b: a prune the kit reports is not a host replacement, so the range still shrinks', async () => {
    const t = host()
    await fireEvent.click(t.row('l2')); await t.echo()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.echo()
    await t.rerender({ rows: lines.filter((r) => r.id !== 'l3') }); await t.echo()
    await fireEvent.click(t.row('l2'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['l2'])
  })

  it('a focused row hidden with no other row shown keeps focus where it is', async () => {
    const t = host({ focused: 'l5' })
    await t.rerender({ rowFilter: () => false })
    expect(t.onfocuschange).not.toHaveBeenCalled()
  })
})

// Multi-selection inside the Cast legibility modes: K3's body-placed pinned rows, K2's hidden
// header labels and K1's no-truncation fit (khaotik-ui#192 rebased onto #115 K1–K7).
describe('with the Cast legibility modes', () => {
  const key = (k, mods = {}) => fireEvent.keyDown(screen.getByRole('grid'), { key: k, ...mods })
  const pinned = [{ id: 'narrator', text: 'Narrator', scene: '' }]
  function coarse() {
    const media = Object.assign(new EventTarget(), { matches: true, media: '(pointer: coarse)' })
    vi.stubGlobal('matchMedia', () => media)
  }
  const cellsOf = (row) => [...row.children].filter((cell) => ['gridcell', 'columnheader'].includes(cell.getAttribute('role')))

  it('names the checkbox column "Selected" in visually hidden text, as a hidden header label is', () => {
    coarse()
    host()
    const header = screen.getByRole('columnheader', { name: 'Selected' })
    expect(header).not.toHaveAttribute('aria-label')
    expect(header.querySelector('.visually-hidden')).toHaveTextContent(/^Selected$/)
  })

  for (const placement of ['above', 'body']) {
    it(`keeps the grid's row and column indices whole with pinnedPlacement="${placement}" and the checkbox column`, () => {
      coarse()
      const t = host({ pinned, pinnedPlacement: placement, groupBy: (r) => r.scene })
      const grid = screen.getByRole('grid')
      const header = screen.getAllByRole('columnheader')[0].parentElement
      const narrator = t.row('narrator')
      expect(grid).toHaveAttribute('aria-colcount', '3')
      expect(header).toHaveAttribute('aria-rowindex', placement === 'body' ? '1' : '2')
      expect(narrator).toHaveAttribute('aria-rowindex', placement === 'body' ? '2' : '1')
      expect(t.group('Scene A')).toHaveAttribute('aria-rowindex', '3')
      expect(t.row('l0')).toHaveAttribute('aria-rowindex', '4')
      const rows = [...grid.querySelectorAll('[role="row"]')]
      const indices = rows.map((row) => Number(row.getAttribute('aria-rowindex'))).sort((a, b) => a - b)
      expect(new Set(indices).size).toBe(indices.length)
      expect(Math.max(...indices)).toBeLessThanOrEqual(Number(grid.getAttribute('aria-rowcount')))
      for (const row of rows) {
        const span = cellsOf(row).reduce((n, cell) => n + Number(cell.getAttribute('aria-colspan') ?? 1), 0)
        expect(span, row.getAttribute('data-ui-id') ?? 'header').toBe(3)
      }
    })
  }

  it('leads a body-placed pinned row with the checkbox, which toggles it and moves focus', async () => {
    coarse()
    const t = host({ pinned, pinnedPlacement: 'body', selection: new Set(['l1']) })
    const narrator = t.row('narrator')
    expect(narrator.closest('[data-body]')).not.toBeNull()
    const box = narrator.querySelector('[data-check] [role="checkbox"]')
    expect(box).toHaveAttribute('aria-checked', 'false')
    await fireEvent.click(narrator.querySelector('[data-check]')); await t.echo()
    expect([...t.onselection.mock.lastCall[0]].sort()).toEqual(['l1', 'narrator'])
    expect(t.onfocuschange).toHaveBeenLastCalledWith('narrator')
    expect(t.row('narrator').querySelector('[role="checkbox"]')).toHaveAttribute('aria-checked', 'true')
    expect(t.row('narrator')).toHaveClass('table__data--focus')
  })

  it('keeps body-placed pinned rows out of ranges and ⌘A, and a Shift-press selects no page text', async () => {
    const t = host({ pinned, pinnedPlacement: 'body' })
    expect(await fireEvent.mouseDown(t.row('narrator'), { shiftKey: true })).toBe(false)
    await fireEvent.click(t.row('l3')); await t.echo()
    await key('Home', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 3))
    await key('ArrowUp', { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 3))
    await key('a', { ctrlKey: true }); await t.echo()
    expect(t.picked()).toEqual(ids(0, 11))
    await fireEvent.click(t.row('narrator'), { ctrlKey: true }); await t.echo()
    expect(t.onselection.mock.lastCall[0].has('narrator')).toBe(true)
    expect(t.row('narrator')).toHaveAttribute('aria-selected', 'true')
    // A Shift-click on a body-placed pinned row extends no range: it selects the row alone.
    await fireEvent.click(t.row('l3')); await t.echo()
    await fireEvent.click(t.row('narrator'), { shiftKey: true }); await t.echo()
    expect(t.picked()).toEqual(['narrator'])
  })
})

describe('a seeded run of random gestures holds the Shift model', () => {
  // The model, kept here apart from the kit: a gesture that sets the anchor captures `base` as
  // the selection after it; ⌘A and the kit's prune adjust `base`; every Shift result is
  // base ∪ range(anchor, target, shown rows) ∪ (selection ∩ rows the filters hide).
  const SEED = 0x192c0de
  const STEPS = 500
  /** mulberry32: a small seeded generator, so a failure replays exactly. @param {number} seed */
  function random(seed) {
    let a = seed >>> 0
    return () => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  const sorted = (ids) => [...ids].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))

  it(`${STEPS} gestures from seed 0x${SEED.toString(16)}: hidden rows survive, and every Shift result is the formula`, async () => {
    const rnd = random(SEED)
    const pick = (list) => list[Math.floor(rnd() * list.length)]
    let present = [...lines]
    let hiddenIds = new Set()
    let sel = new Set()
    let focus = ''
    const onselection = vi.fn((next) => { sel = next })
    const onfocuschange = vi.fn((id) => { focus = id })
    const rowFilter = () => (hiddenIds.size ? (r) => !hiddenIds.has(r.id) : undefined)
    const view = render(DataTable, { props: { ...base, selection: sel, focused: focus, onselection, onfocuschange } })
    const grid = screen.getByRole('grid')
    const row = (id) => view.container.querySelector(`[data-ui-id="table.row.${id}"]`)
    // Echo until the kit stops asking: a filter can move focus, a prune reports a selection.
    const settle = async () => {
      for (let n = 0; n < 3; n += 1) await view.rerender({ rows: present, rowFilter: rowFilter(), selection: sel, focused: focus })
    }
    const shown = () => present.map((r) => r.id).filter((id) => !hiddenIds.has(id))
    const hidden = () => present.map((r) => r.id).filter((id) => hiddenIds.has(id))

    // The model's own anchor and base.
    let anchor = ''
    let modelBase = new Set()
    const shiftModel = (target) => {
      const vis = shown()
      if (!vis.includes(anchor)) {
        anchor = vis.includes(focus) ? focus : target
        modelBase = new Set(sel)
      }
      const a = vis.indexOf(anchor), b = vis.indexOf(target)
      const range = vis.slice(Math.min(a, b), Math.max(a, b) + 1)
      return new Set([...modelBase, ...range, ...hidden().filter((id) => sel.has(id))])
    }

    const gestures = ['click', 'toggle', 'shiftClick', 'shiftClick', 'shiftDown', 'shiftUp', 'selectAll', 'filter', 'filter', 'prune']
    const counts = {}
    let guarded = 0
    for (let step = 0; step < STEPS; step += 1) {
      const g = pick(gestures)
      counts[g] = (counts[g] ?? 0) + 1
      const before = new Set(sel)
      const hiddenBefore = hidden().filter((id) => before.has(id))
      let expected = before
      const vis = shown()
      if (g.startsWith('shift') && hiddenBefore.length) guarded += 1
      if (g === 'click') {
        const id = pick(vis)
        await fireEvent.click(row(id))
        anchor = id
        modelBase = new Set([id])
        expected = new Set([id])
      } else if (g === 'toggle') {
        const id = pick(vis)
        await fireEvent.click(row(id), { ctrlKey: true })
        expected = toggleIds(before, [id])
        anchor = id
        modelBase = new Set(expected)
      } else if (g === 'shiftClick') {
        const id = pick(vis)
        expected = shiftModel(id)
        await fireEvent.click(row(id), { shiftKey: true })
      } else if (g === 'shiftDown' || g === 'shiftUp') {
        const at = vis.indexOf(focus)
        const to = at < 0 ? 0 : g === 'shiftDown' ? Math.min(vis.length - 1, at + 1) : Math.max(0, at - 1)
        expected = shiftModel(vis[to])
        await fireEvent.keyDown(grid, { key: g === 'shiftDown' ? 'ArrowDown' : 'ArrowUp', shiftKey: true })
      } else if (g === 'selectAll') {
        await fireEvent.keyDown(grid, { key: 'a', ctrlKey: true })
        expected = new Set(vis)
        modelBase = new Set(expected)
      } else if (g === 'filter') {
        // On: hide up to four present rows, always leaving one shown. Off: show everything.
        if (hiddenIds.size) hiddenIds = new Set()
        else {
          const ids = present.map((r) => r.id)
          hiddenIds = new Set(Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pick(ids)))
          if (hiddenIds.size >= ids.length) hiddenIds.delete(ids[0])
        }
      } else {
        // Prune one row; once few are left, the host brings every row back instead.
        if (present.length <= 5) present = [...lines]
        else {
          const gone = pick(present).id
          present = present.filter((r) => r.id !== gone)
          modelBase.delete(gone)
        }
        const ids = new Set(present.map((r) => r.id))
        expected = new Set([...before].filter((id) => ids.has(id)))
      }
      await settle()
      const where = `step ${step} (${g})`
      const ids = new Set(present.map((r) => r.id))
      if (g !== 'selectAll' && g !== 'click') {
        for (const id of hiddenBefore) if (ids.has(id)) expect(sel.has(id), `${where}: hidden ${id} was dropped`).toBe(true)
      }
      expect(sorted(sel), where).toEqual(sorted(expected))
    }
    // Every kind of gesture ran.
    expect(Object.keys(counts).sort()).toEqual([...new Set(gestures)].sort())
    // And Shift ran with hidden selected rows to keep, so the first property was exercised.
    expect(guarded).toBeGreaterThan(0)
  }, 60000)
})

describe('single-select callers are unchanged', () => {
  it('ignores the multi-select props and treats modified clicks as plain clicks', async () => {
    const onselect = vi.fn(), onselection = vi.fn()
    const { container } = render(DataTable, { props: { ...base, multiselect: false, selected: 'l2', selection: new Set(['l4']), onselect, onselection } })
    expect(screen.getByRole('grid')).not.toHaveAttribute('aria-multiselectable')
    expect(container.querySelector('[data-ui-id="table.row.l4"]')).toHaveAttribute('aria-selected', 'false')
    expect(container.querySelector('[data-ui-id="table.row.l2"]')).toHaveAttribute('aria-selected', 'true')
    for (const mods of [{ shiftKey: true }, { ctrlKey: true }, {}]) await fireEvent.click(container.querySelector('[data-ui-id="table.row.l6"]'), mods)
    expect(onselect).toHaveBeenCalledWith('l6')
    expect(await fireEvent.keyDown(screen.getByRole('grid'), { key: 'a', ctrlKey: true })).toBe(true)
    expect(onselection).not.toHaveBeenCalled()
  })

  it('scene headers do nothing and pinned rows are asked for through onselect', async () => {
    const onselect = vi.fn(), onselection = vi.fn()
    const { container } = render(DataTable, { props: { ...base, multiselect: false, selected: 'l0', groupBy: (r) => r.scene, pinned: [{ id: 'narrator', text: 'Narrator', scene: '' }], onselect, onselection } })
    await fireEvent.click(container.querySelector('[data-ui-id="table.group.Scene B"]'))
    expect(onselect).not.toHaveBeenCalled()
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'Home' })
    expect(onselect).toHaveBeenCalledExactlyOnceWith('narrator')
    expect(onselection).not.toHaveBeenCalled()
  })
})

describe('the focus mark (source: jsdom resolves no stylesheet)', () => {
  const style = tableSource.split('<style>')[1].split('</style>')[0]
  it('draws a quieter 1px inset outline on the focused row while the grid lacks DOM focus', () => {
    expect(style).toMatch(/\.table__data--focus\s*\{\s*box-shadow: inset 0 0 0 var\(--size-stroke-hairline\) var\(--text-secondary\);/)
    // The DOM-focus ring still wins, declared after the quiet outline.
    expect(style.indexOf('.table__data--focus {')).toBeLessThan(style.indexOf('.table__data:focus-visible'))
  })
})

describe('selection arithmetic (lib/table.js)', () => {
  const order = ['a', 'b', 'c', 'd', 'e']
  it('rangeIds is inclusive in displayed order, either direction, and empty for a missing end', () => {
    expect(rangeIds(order, 'b', 'd')).toEqual(['b', 'c', 'd'])
    expect(rangeIds(order, 'd', 'b')).toEqual(['b', 'c', 'd'])
    expect(rangeIds(order, 'x', 'b')).toEqual([])
  })
  it('shiftSelection is the base, the range and the selected hidden ids, and nothing else', () => {
    const next = shiftSelection(new Set(['a', 'x']), ['c', 'd'], new Set(['a', 'b', 'e', 'h', 'x']), new Set(['h', 'z']))
    expect([...next].sort()).toEqual(['a', 'c', 'd', 'h', 'x'])
    expect([...shiftSelection(new Set(), [], new Set(), new Set())]).toEqual([])
  })
  it('toggleIds removes ids that are all selected, otherwise adds them', () => {
    expect([...toggleIds(new Set(['a']), ['a'])]).toEqual([])
    expect([...toggleIds(new Set(['a']), ['a', 'b'])].sort()).toEqual(['a', 'b'])
  })
  it('pruneSelection returns null when nothing left', () => {
    expect(pruneSelection(new Set(['a']), new Set(['a', 'b']))).toBeNull()
    expect([...pruneSelection(new Set(['a', 'z']), new Set(['a']))]).toEqual(['a'])
  })
  it('nextShown walks story order forward, then back', () => {
    expect(nextShown(order, new Set(['a', 'e']), 'c')).toBe('e')
    expect(nextShown(order, new Set(['a', 'b']), 'd')).toBe('b')
    expect(nextShown(order, new Set(), 'c')).toBe('')
  })
})
