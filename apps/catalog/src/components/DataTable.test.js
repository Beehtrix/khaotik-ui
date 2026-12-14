import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import DataTable from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte'
import { rowWindow, visibleRows, flattenGroups, itemOffsets, offsetWindow, trackFloor } from '@khaos-machine/khaotik-ui/components/svelte/lib/table.js'
import * as table from '@khaos-machine/khaotik-ui/components/svelte/lib/table.js'
import { createRawSnippet } from 'svelte'
import tableSource from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte?raw'

// Cast legibility K1 (§3.4, M2): `textTracks` is counted above the measure cache, so a
// recompute shows up as a call whatever the cache holds. The wrapper passes through.
vi.mock('@khaos-machine/khaotik-ui/components/svelte/lib/table.js', async (importOriginal) => {
  const mod = await importOriginal()
  return { ...mod, textTracks: vi.fn(mod.textTracks), fitColumns: vi.fn(mod.fitColumns) }
})

// DataTable (data-layer plan K5, its named failing check; audit §2 item 2, §3.1
// principle 5, §3.16, §4.1). Review rendered 1,912 rows and 151,287px of DOM. A table
// renders the rows that fit its viewport plus an overscan on each side, and keeps
// `aria-rowcount` and `aria-rowindex` true to the whole set, so a screen reader still
// hears "row 412 of 1,912".
//
// jsdom does no layout (RULES.md, "Testing and delivery", class 1), so the viewport
// height and the row height are passed in as values, and the window is a pure function
// tested on its own. Frame time is a live measurement, not a jsdom one.

const ROW = 24
const VIEWPORT = 480
const OVERSCAN = 8

const occurrences = Array.from({ length: 1912 }, (_, i) => ({
  id: `occ-${i}`,
  mention: i % 3 === 0 ? 'Des' : i % 3 === 1 ? 'Madi' : 'the kitchen',
  kind: i % 3 === 2 ? 'Places' : 'Characters',
  scene: (i % 57) + 1,
}))

/** @type {import('@khaos-machine/khaotik-ui/components/svelte/lib/table.js').Column<any>[]} */
const columns = [
  { key: 'mention', label: 'Mention', width: 'minmax(120px, 1fr)', value: (r) => r.mention },
  { key: 'kind', label: 'Kind', width: '120px', value: (r) => r.kind },
  { key: 'scene', label: 'Scene', width: '56px', align: 'end', value: (r) => r.scene },
]

const base = { rows: occurrences, columns, rowKey: (r) => r.id, label: 'Review queue', viewportHeight: VIEWPORT, rowHeight: ROW, overscan: OVERSCAN }

const dataRows = (container) => [...container.querySelectorAll('[role="row"][aria-rowindex]')].filter((r) => r.closest('[role="rowgroup"]')?.dataset.body !== undefined)

describe('the row window (the failing check)', () => {
  it('aria-rowcount is the whole set, header included', () => {
    render(DataTable, { props: base })
    expect(screen.getByRole('grid', { name: 'Review queue' })).toHaveAttribute('aria-rowcount', String(1912 + 1))
  })

  it('renders at most the rows that fit plus the overscan on each side', () => {
    const { container } = render(DataTable, { props: base })
    expect(dataRows(container).length).toBeLessThanOrEqual(VIEWPORT / ROW + 2 * OVERSCAN)
    expect(dataRows(container).length).toBeGreaterThan(0)
  })

  it('the first rendered row’s aria-rowindex matches the scroll offset', async () => {
    const { container } = render(DataTable, { props: base })
    const body = container.querySelector('[data-scroller]')
    body.scrollTop = 1000 * ROW
    await fireEvent.scroll(body)
    const rows = dataRows(container)
    // Row indices are 1-based and the header is row 1, so data row n is aria-rowindex n + 2.
    expect(rows[0]).toHaveAttribute('aria-rowindex', String(1000 - OVERSCAN + 2))
    expect(rows.length).toBeLessThanOrEqual(VIEWPORT / ROW + 2 * OVERSCAN)
  })

  it('rowWindow clamps at both ends', () => {
    expect(rowWindow(0, VIEWPORT, ROW, 1912, OVERSCAN)).toEqual({ start: 0, end: 20 + OVERSCAN })
    expect(rowWindow(1912 * ROW, VIEWPORT, ROW, 1912, OVERSCAN)).toEqual({ start: 1912 - OVERSCAN, end: 1912 })
    expect(rowWindow(0, VIEWPORT, ROW, 5, OVERSCAN)).toEqual({ start: 0, end: 5 })
    expect(rowWindow(0, 0, ROW, 0, OVERSCAN)).toEqual({ start: 0, end: 0 })
  })
})

describe('public focus without selection side effects (#175)', () => {
  it('reveals and actually focuses an offscreen controlled selection', async () => {
    const onselect = vi.fn(), onopen = vi.fn()
    const { component, container } = render(DataTable, { props: { ...base, selected: 'occ-1500', onselect, onopen } })
    expect(typeof component.focus).toBe('function')
    expect(await component.focus()).toBe(true)
    expect(container.querySelector('[data-ui-id="table.row.occ-1500"]')).toHaveFocus()
    expect(container.querySelector('[data-scroller]').scrollTop).toBeGreaterThan(0)
    expect(onselect).not.toHaveBeenCalled(); expect(onopen).not.toHaveBeenCalled()
  })
  it('focuses a selected pinned row or a visible fallback after filtering, without changing selection', async () => {
    const onselect = vi.fn()
    const { component, container, rerender } = render(DataTable, { props: { ...base, selected: 'narrator', onselect, pinned: [{ id: 'narrator', mention: 'Narrator' }] } })
    expect(typeof component.focus).toBe('function')
    expect(await component.focus()).toBe(true)
    expect(container.querySelector('[data-pinned="0"]')).toHaveFocus()
    await rerender({ pinned: [], selected: 'occ-1', filter: 'kitchen' })
    expect(await component.focus()).toBe(true)
    expect(container.querySelector('[data-ui-id="table.row.occ-2"]')).toHaveFocus()
    expect(onselect).not.toHaveBeenCalled()
  })
  it('focuses the empty grid itself and reports actual DOM focus', async () => {
    const { component } = render(DataTable, { props: { ...base, rows: [] } })
    expect(typeof component.focus).toBe('function')
    expect(await component.focus()).toBe(true)
    expect(screen.getByRole('grid')).toHaveFocus()
  })
})

// Cast legibility K3 repeats KP2's suite with a Narrator pinned in the body. A body
// placement only takes effect with a pinned row, so the `body` run pins one: it mounts
// inside the body rowgroup (`lead` more mounted rows) and moves every body row's
// aria-rowindex down by `lead`. jsdom measures the pinned block as 0px tall, so the
// scroll offsets are unchanged here; leadWindow carries that arithmetic and is tested
// below. The `above` run keeps KP2's unpinned suite.
describe.each(['above', 'body'])('current following without selection or focus changes (#186, pinned %s)', (pinnedPlacement) => {
  const row = (container, id) => container.querySelector(`[data-ui-id="table.row.${id}"]`)
  const entries = (container) => [...container.querySelectorAll('[role="grid"], [role="row"]')].filter((node) => node.tabIndex === 0)
  const controls = createRawSnippet(() => ({ render: () => '<span><button type="button">First action</button><button type="button">Last action</button></span>' }))
  const pinned = pinnedPlacement === 'body' ? [{ id: 'narrator', mention: 'Narrator' }] : []
  const lead = pinned.length
  const props = { ...base, viewportHeight: 96, overscan: 0, selected: 'occ-0', pinnedPlacement, pinned }

  // Without a row action, cell controls stay native Tab stops (DataTable's cellControls),
  // so a pinned row's come before the entry row, as any row above it would.
  async function tabPastPinnedControls(user, container) {
    for (const { id } of pinned) {
      for (const control of row(container, id).querySelectorAll('button:not([tabindex="-1"])')) {
        await user.tab(); expect(control).toHaveFocus()
      }
    }
  }

  function bookends(container) {
    const before = document.createElement('button'), after = document.createElement('button')
    before.textContent = 'Before grid'; after.textContent = 'After grid'
    container.prepend(before); container.append(after)
    return { before, after }
  }

  it.each(['row', 'cell control'])('current follows offscreen without moving DOM focus or selection (%s)', async (target) => {
    const user = userEvent.setup()
    const onselect = vi.fn(), onopen = vi.fn(), onspace = vi.fn()
    const { container, rerender } = render(DataTable, { props: {
      ...props, onselect, onopen, onspace: target === 'row' ? onspace : undefined,
      columns: target === 'row' ? columns : [{ ...columns[0], cell: controls }],
    } })
    const { before } = bookends(container)
    await user.tab(); expect(before).toHaveFocus()
    await tabPastPinnedControls(user, container)
    await user.tab(); expect(row(container, 'occ-0')).toHaveFocus()
    if (target === 'cell control') await user.tab()
    const focused = document.activeElement
    expect(row(container, 'occ-0').contains(focused)).toBe(true)
    const scroller = container.querySelector('[data-scroller]')
    expect(scroller.scrollTop).toBe(0)

    for (const current of ['occ-1000', 'occ-1500', 'occ-1800']) {
      await rerender({ current })
      expect(row(container, current)).toHaveAttribute('aria-current', 'true')
      expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(1)
      expect(scroller.scrollTop).toBe((Number(current.slice(4)) + 1) * ROW - 96)
      expect(document.activeElement).toBe(focused)
      expect(row(container, 'occ-0')).toHaveAttribute('aria-selected', 'true')
      expect(container.querySelectorAll('[aria-selected="true"]')).toHaveLength(1)
      const mounted = dataRows(container)
      expect(mounted).toHaveLength(5 + lead) // Four viewport rows plus only the focused row, after any pinned.
      expect(new Set(mounted.map((node) => node.dataset.uiId)).size).toBe(5 + lead)
      expect(row(container, current)).toHaveAttribute('aria-rowindex', String(Number(current.slice(4)) + 2 + lead))
    }
    expect(onselect).not.toHaveBeenCalled(); expect(onopen).not.toHaveBeenCalled(); expect(onspace).not.toHaveBeenCalled()
  })

  // user-event establishes DOM focus/Tab state only; actual visibility, scrolling and
  // native sequential navigation still require the approved Chromium witness.
  it.each([true, false])('releases retained focus on Tab exit and permits reverse Tab entry without selecting (onspace=%s)', async (rowAction) => {
    const user = userEvent.setup()
    const onselect = vi.fn(), onopen = vi.fn(), onspace = vi.fn()
    const { container, rerender } = render(DataTable, { props: {
      ...props, onselect, onopen, onspace: rowAction ? onspace : undefined,
      columns: rowAction ? columns : [{ ...columns[0], cell: controls }],
    } })
    const { before, after } = bookends(container)
    const grid = screen.getByRole('grid')
    await user.tab(); expect(before).toHaveFocus()
    await tabPastPinnedControls(user, container)
    await user.tab(); expect(row(container, 'occ-0')).toHaveFocus()
    if (!rowAction) {
      await user.tab()
      expect(row(container, 'occ-0').querySelector('button')).toHaveFocus()
    }
    const selected = row(container, 'occ-0')
    const focused = document.activeElement
    await rerender({ current: 'occ-1500' })
    expect(document.activeElement).toBe(focused)
    expect(selected).toBeInTheDocument()
    const scroller = container.querySelector('[data-scroller]')
    const followed = scroller.scrollTop
    expect(followed).toBeGreaterThan(0)
    if (!rowAction) {
      await user.tab()
      expect(selected.querySelectorAll('button')[1]).toHaveFocus()
      expect(row(container, 'occ-0')).toBe(selected)
      // A control-to-row transfer inside the grid must not release retention either.
      await user.tab({ shift: true }); await user.tab({ shift: true })
      expect(selected).toHaveFocus()
      expect(row(container, 'occ-0')).toBe(selected)
    }
    for (let n = 0; n < 20 && document.activeElement !== after; n += 1) await user.tab()
    expect(after).toHaveFocus()
    await waitFor(() => expect(selected).not.toBeInTheDocument())
    expect(dataRows(container)).toHaveLength(4 + lead)
    expect(entries(container)).toEqual([grid])
    // Chromium otherwise makes an overflow scroller a second, unnamed native Tab stop.
    expect(scroller).toHaveAttribute('tabindex', '-1')
    expect(grid).toHaveAttribute('tabindex', '0')
    expect(container.querySelector('[aria-selected="true"]')).toBeNull()

    for (let n = 0; n < 20 && document.activeElement !== grid; n += 1) await user.tab({ shift: true })
    expect(grid).toHaveFocus()
    expect(row(container, 'occ-0')).toBeNull()
    expect(row(container, 'occ-1500')).toHaveAttribute('aria-current', 'true')
    expect(scroller.scrollTop).toBe(followed)
    await user.tab({ shift: true }); expect(before).toHaveFocus()
    await user.tab(); expect(grid).toHaveFocus()
    expect(scroller.scrollTop).toBe(followed)
    expect(onselect).not.toHaveBeenCalled(); expect(onopen).not.toHaveBeenCalled(); expect(onspace).not.toHaveBeenCalled()

    await user.keyboard('{ArrowDown}')
    expect(onselect).toHaveBeenCalledExactlyOnceWith('occ-1')
    await rerender({ selected: 'occ-1' })
    await user.keyboard('{Enter}')
    expect(onopen).toHaveBeenCalledExactlyOnceWith('occ-1')
    expect(onspace).not.toHaveBeenCalled()
  })

  it('retains the row while native focusout is between two internal controls', async () => {
    const { container, rerender } = render(DataTable, { props: {
      ...props, columns: [{ ...columns[0], cell: controls }],
    } })
    const selected = row(container, 'occ-0')
    const [first, last] = selected.querySelectorAll('button')
    last.focus()
    await rerender({ current: 'occ-1500' })
    // Chromium checkpoints microtasks between focusout and focusin, with body active.
    const active = vi.spyOn(document, 'activeElement', 'get').mockReturnValue(document.body)
    try {
      await fireEvent.focusOut(last, { relatedTarget: first })
      expect(row(container, 'occ-0')).toBe(selected)
      expect(last.isConnected).toBe(true)
    } finally {
      active.mockRestore()
    }
    first.focus()
    expect(first).toHaveFocus()
    expect(row(container, 'occ-0')).toBe(selected)
  })

  it('does not steal outside focus, refollow unchanged current, or scroll for removed, unknown or pinned current', async () => {
    const user = userEvent.setup()
    const onselect = vi.fn(), onopen = vi.fn(), onspace = vi.fn()
    const { container, rerender } = render(DataTable, { props: { ...props, onselect, onopen, onspace, pinned: [{ id: 'narrator', mention: 'Narrator' }] } })
    const { before } = bookends(container)
    await user.tab(); expect(before).toHaveFocus()
    await rerender({ current: 'occ-1500' })
    expect(row(container, 'occ-1500')).toHaveAttribute('aria-current', 'true')
    expect(before).toHaveFocus()
    const scroller = container.querySelector('[data-scroller]')
    scroller.scrollTop = 100 * ROW
    await fireEvent.scroll(scroller)
    await rerender({ current: 'occ-1500', label: 'Renamed grid' })
    expect(scroller.scrollTop).toBe(100 * ROW)
    for (const current of [undefined, 'unknown', 'narrator']) {
      await rerender({ current })
      expect(scroller.scrollTop).toBe(100 * ROW)
      expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(current === 'narrator' ? 1 : 0)
      expect(before).toHaveFocus()
    }
    expect(row(container, 'narrator')).toHaveAttribute('aria-current', 'true')
    await rerender({ current: 'occ-1000' })
    expect(scroller.scrollTop).toBe(1001 * ROW - 96)
    expect(onselect).not.toHaveBeenCalled(); expect(onopen).not.toHaveBeenCalled(); expect(onspace).not.toHaveBeenCalled()
  })

  it('resolves current through rowKey and the displayed sort/group/filter model, independently of selection', async () => {
    const rows = occurrences.slice(0, 60)
    const onselect = vi.fn()
    const { container, rerender } = render(DataTable, { props: {
      ...props, rows, rowKey: (row) => `key:${row.id}`, selected: 'key:occ-0', onselect,
      sort: { key: 'scene', dir: -1 }, groupBy: (row) => row.kind,
    } })
    await rerender({ current: 'key:occ-0' })
    const current = row(container, 'key:occ-0')
    expect(current).toHaveAttribute('aria-current', 'true')
    expect(current).toHaveAttribute('aria-selected', 'true')
    const displayed = flattenGroups(visibleRows(rows, columns, '', 'scene', -1), (row) => row.kind)
    const at = displayed.findIndex((item) => item.kind === 'row' && item.row.id === 'occ-0')
    expect(current).toHaveAttribute('aria-rowindex', String(at + 2 + lead))
    const scroller = container.querySelector('[data-scroller]')
    expect(scroller.scrollTop).toBe((at + 1) * ROW - 96)
    // Filtering current out never clears the host's filter to manufacture a mark.
    scroller.scrollTop = 0
    await fireEvent.scroll(scroller)
    await rerender({ filter: 'Places' })
    expect(container.querySelector('[aria-current="true"]')).toBeNull()
    expect(scroller.scrollTop).toBe(0)
    expect(onselect).not.toHaveBeenCalled()
  })

  it.each([
    { rows: [] },
    { selected: 'missing' },
    { filter: 'no matching rows' },
    { selected: '', current: 'occ-1500' },
    { current: 'occ-1500', pinned: [{ id: 'narrator', mention: 'Narrator' }] },
    { selected: 'narrator', current: 'occ-1500', pinned: [{ id: 'narrator', mention: 'Narrator' }] },
    { rows: [], pinned: [{ id: 'narrator', mention: 'Narrator' }] },
  ])('keeps exactly one collection entry for empty, missing or offscreen fallback: %j', async (overrides) => {
    const user = userEvent.setup()
    const onselect = vi.fn()
    const { container } = render(DataTable, { props: { ...props, ...overrides, onselect } })
    const { before } = bookends(container)
    expect(entries(container)).toHaveLength(1)
    await user.tab(); expect(before).toHaveFocus()
    await user.tab(); expect(entries(container)[0]).toHaveFocus()
    expect(onselect).not.toHaveBeenCalled()
  })
})

describe('filter, sort and grouping', () => {
  it('filters on any column and sorts by one, numbers as numbers', () => {
    const rows = [{ n: 10, s: 'b' }, { n: 9, s: 'a' }, { n: 100, s: 'c' }]
    const cols = [{ key: 'n', label: 'N', width: '1fr', value: (r) => r.n }, { key: 's', label: 'S', width: '1fr', value: (r) => r.s }]
    expect(visibleRows(rows, cols, '', 'n', 1).map((r) => r.n)).toEqual([9, 10, 100])
    expect(visibleRows(rows, cols, '', 'n', -1).map((r) => r.n)).toEqual([100, 10, 9])
    expect(visibleRows(rows, cols, 'B', null, 1)).toEqual([{ n: 10, s: 'b' }])
  })

  // #77: a missing value (null) sorts as '': before every number ascending, after every
  // number descending, and apart from a real 0.
  it('sorts a null value apart from the numbers, in both directions', () => {
    const rows = [{ id: 'a', n: 5 }, { id: 'b', n: null }, { id: 'c', n: 0 }, { id: 'd', n: 12 }]
    const cols = [{ key: 'n', label: 'N', width: '1fr', value: (r) => r.n }]
    expect(visibleRows(rows, cols, '', 'n', 1).map((r) => r.id)).toEqual(['b', 'c', 'a', 'd'])
    expect(visibleRows(rows, cols, '', 'n', -1).map((r) => r.id)).toEqual(['d', 'a', 'c', 'b'])
  })

  it('groups keep their first-seen order and carry their count', () => {
    const flat = flattenGroups(occurrences.slice(0, 6), (r) => r.kind)
    expect(flat.filter((x) => x.kind === 'group').map((g) => [g.label, g.count])).toEqual([['Characters', 4], ['Places', 2]])
    expect(flat).toHaveLength(8)
  })

  it('a sortable header reports its sort and asks for the other direction', async () => {
    const onsort = vi.fn()
    render(DataTable, { props: { ...base, sort: { key: 'scene', dir: 1 }, onsort } })
    const header = screen.getByRole('columnheader', { name: /Scene/ })
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    expect(screen.getByRole('columnheader', { name: /Mention/ })).toHaveAttribute('aria-sort', 'none')
    await fireEvent.click(header.querySelector('button'))
    expect(onsort).toHaveBeenCalledWith({ key: 'scene', dir: -1 })
  })

  it('a group header row names its group and count', () => {
    render(DataTable, { props: { ...base, rows: occurrences.slice(0, 6), groupBy: (r) => r.kind } })
    expect(screen.getByRole('row', { name: /^Characters 4$/ })).toBeInTheDocument()
    expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', String(6 + 2 + 1))
  })
})

describe('selection and the keyboard', () => {
  it('the selected row is aria-selected and the grid’s one tab stop', () => {
    const { container } = render(DataTable, { props: { ...base, selected: 'occ-2' } })
    const row = container.querySelector('[data-ui-id="table.row.occ-2"]')
    expect(row).toHaveAttribute('aria-selected', 'true')
    expect(row).toHaveAttribute('tabindex', '0')
    expect(container.querySelectorAll('[role="row"][tabindex="0"]')).toHaveLength(1)
  })

  it('↓ and ↑ ask for the next and previous row, Home and End for the ends', async () => {
    const onselect = vi.fn()
    const { container } = render(DataTable, { props: { ...base, selected: 'occ-2', onselect } })
    const grid = screen.getByRole('grid')
    await fireEvent.keyDown(grid, { key: 'ArrowDown' })
    expect(onselect).toHaveBeenLastCalledWith('occ-3')
    await fireEvent.keyDown(grid, { key: 'ArrowUp' })
    expect(onselect).toHaveBeenLastCalledWith('occ-1')
    await fireEvent.keyDown(grid, { key: 'End' })
    expect(onselect).toHaveBeenLastCalledWith('occ-1911')
    await fireEvent.keyDown(grid, { key: 'Home' })
    expect(onselect).toHaveBeenLastCalledWith('occ-0')
    expect(container).toBeTruthy()
  })

  it('type-ahead asks for the next row whose first column starts with the typed text', async () => {
    const onselect = vi.fn()
    render(DataTable, { props: { ...base, selected: 'occ-0', onselect } })
    const grid = screen.getByRole('grid')
    await fireEvent.keyDown(grid, { key: 't' })
    await fireEvent.keyDown(grid, { key: 'h' })
    expect(onselect).toHaveBeenLastCalledWith('occ-2')
  })

  it('Return asks the host to open the selected row', async () => {
    const onopen = vi.fn()
    render(DataTable, { props: { ...base, selected: 'occ-5', onopen } })
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'Enter' })
    expect(onopen).toHaveBeenCalledWith('occ-5')
  })

  it('a click asks for its row', async () => {
    const onselect = vi.fn()
    const { container } = render(DataTable, { props: { ...base, onselect } })
    await fireEvent.click(container.querySelector('[data-ui-id="table.row.occ-3"]'))
    expect(onselect).toHaveBeenCalledWith('occ-3')
  })

  it('openOnClick opens a row on one click, and a double click still opens it once per click', async () => {
    const onopen = vi.fn()
    const { container } = render(DataTable, { props: { ...base, openOnClick: true, onopen } })
    const row = container.querySelector('[data-ui-id="table.row.occ-3"]')
    await fireEvent.click(row)
    expect(onopen).toHaveBeenCalledExactlyOnceWith('occ-3')
    await fireEvent.dblClick(row)
    expect(onopen).toHaveBeenCalledOnce()
  })

  it('without openOnClick a click only selects', async () => {
    const onopen = vi.fn()
    const { container } = render(DataTable, { props: { ...base, onopen } })
    await fireEvent.click(container.querySelector('[data-ui-id="table.row.occ-3"]'))
    expect(onopen).not.toHaveBeenCalled()
  })
})

// Type-ahead refines (khaotik-ui#234), the macOS list convention: within the timeout, letters
// refine one search from the row it began on; one letter pressed again and again cycles through
// its rows; after the timeout a new search starts. The host echoes every ask, as Alpine does.
describe('type-ahead refining (#234)', () => {
  const names = ['Apple', 'Lamp', 'Line one', 'Linear', 'Line two', 'Lid', 'Zed']
  const rows = names.map((name, i) => ({ id: `r${i}`, name }))
  const props = { rows, columns: [{ key: 'name', label: 'Name', width: '1fr', value: (r) => r.name }], rowKey: (r) => r.id, label: 'Names', viewportHeight: VIEWPORT, rowHeight: ROW, overscan: OVERSCAN }

  afterEach(() => vi.useRealTimers())

  /** A single-select host that echoes each ask back as `selected`; `type` types each letter. */
  function echoing(selected = 'r0') {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const onselect = vi.fn()
    const view = render(DataTable, { props: { ...props, selected, onselect } })
    const type = async (letters) => {
      for (const k of letters) {
        await fireEvent.keyDown(screen.getByRole('grid'), { key: k })
        if (onselect.mock.lastCall) await view.rerender({ selected: onselect.mock.lastCall[0] })
      }
    }
    return { onselect, type, at: () => onselect.mock.lastCall?.[0] }
  }

  it('refines: "line" lands on the first row starting with "line" after where the search began', async () => {
    const t = echoing()
    await t.type('li')
    expect(t.at()).toBe('r2')
    await t.type('ne')
    expect(t.at()).toBe('r2')
  })

  it('one letter pressed again and again cycles through its rows, wrapping', async () => {
    const t = echoing()
    const seen = []
    for (let n = 0; n < 6; n += 1) {
      await t.type('l')
      seen.push(t.at())
    }
    expect(seen).toEqual(['r1', 'r2', 'r3', 'r4', 'r5', 'r1'])
  })

  it('a pause past the timeout starts a new search from the focused row', async () => {
    const t = echoing()
    await t.type('li')
    expect(t.at()).toBe('r2')
    vi.advanceTimersByTime(699)
    await t.type('n')
    expect(t.at()).toBe('r2') // still refining "lin"
    vi.advanceTimersByTime(701)
    await t.type('li')
    expect(t.at()).toBe('r3') // a new "li" search from r2
  })

  it('no match leaves the focus where it is', async () => {
    const t = echoing('r3')
    await t.type('q')
    expect(t.onselect).not.toHaveBeenCalled()
    vi.advanceTimersByTime(701)
    await t.type('lx')
    expect(t.at()).toBe('r4') // "l" moved on from r3; "lx" found nothing and stayed
    expect(t.onselect).toHaveBeenCalledTimes(1)
  })

  // The search origin (#234): with no focus, or focus on a pinned row, the search starts before the
  // first body row, so row 0 is a candidate; a second "a" row proves it is found first, not last.
  describe('search origin', () => {
    const fruit = ['Apple', 'Lamp', 'Avocado', 'Lid'].map((name, i) => ({ id: `f${i}`, name }))
    const pinned = [{ id: 'narrator', name: 'Narrator' }]
    const typeA = async (selected, extra = {}) => {
      const onselect = vi.fn()
      render(DataTable, { props: { ...props, rows: fruit, selected, onselect, ...extra } })
      await fireEvent.keyDown(screen.getByRole('grid'), { key: 'a' })
      return onselect
    }

    it('with no focus, the first row is found', async () => {
      expect(await typeA('')).toHaveBeenLastCalledWith('f0')
    })

    it('with focus on a pinned row, the first row is found', async () => {
      expect(await typeA('narrator', { pinned })).toHaveBeenLastCalledWith('f0')
    })

    it('with focus on the first row, its letter cycles on to the next match', async () => {
      expect(await typeA('f0')).toHaveBeenLastCalledWith('f2')
    })
  })

  // Any navigation that is not type-ahead ends the search (#234 review, N1): the next letter starts
  // a fresh search from the new focus. "l" from r0 lands on Lamp (r2) and began at r0; resuming that
  // search, "li" would jump back to Line (r3); a fresh "i" from the new focus finds Ivy (r6).
  describe('navigation ends the search', () => {
    const words = ['Apple', 'Iris', 'Lamp', 'Line', 'Log', 'Lute', 'Ivy', 'Zed'].map((name, i) => ({ id: `r${i}`, name }))
    function words1() {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      const onselect = vi.fn()
      const view = render(DataTable, { props: { ...props, rows: words, selected: 'r0', onselect } })
      const echo = async () => { if (onselect.mock.lastCall) await view.rerender({ selected: onselect.mock.lastCall[0] }) }
      const press = async (k) => { await fireEvent.keyDown(screen.getByRole('grid'), { key: k }); await echo() }
      const click = async (id) => { await fireEvent.click(view.container.querySelector(`[data-ui-id="table.row.${id}"]`)); await echo() }
      return { press, click, at: () => onselect.mock.lastCall?.[0] }
    }

    it('arrow keys: the next letter searches from the new focus', async () => {
      const t = words1()
      await t.press('l')
      expect(t.at()).toBe('r2')
      for (let n = 0; n < 3; n += 1) await t.press('ArrowDown')
      expect(t.at()).toBe('r5')
      await t.press('i') // within the timeout
      expect(t.at()).toBe('r6')
    })

    it('a click: the next letter searches from the clicked row', async () => {
      const t = words1()
      await t.press('l')
      expect(t.at()).toBe('r2')
      await t.click('r5')
      expect(t.at()).toBe('r5')
      await t.press('i') // within the timeout
      expect(t.at()).toBe('r6')
    })
  })
})

describe('Cast collection contracts (#174)', () => {
  it('Space asks with the selected body or pinned id, without opening or selecting', async () => {
    const onspace = vi.fn(), onopen = vi.fn(), onselect = vi.fn()
    const { rerender } = render(DataTable, { props: { ...base, selected: 'occ-2', onspace, onopen, onselect, pinned: [{ id: 'narrator', mention: 'Narrator' }] } })
    expect(await fireEvent.keyDown(screen.getByRole('grid'), { key: ' ' })).toBe(false)
    expect(onspace).toHaveBeenLastCalledWith('occ-2')
    await rerender({ selected: 'narrator' })
    await fireEvent.keyDown(screen.getByRole('grid'), { key: ' ' })
    expect(onspace).toHaveBeenLastCalledWith('narrator')
    expect(onopen).not.toHaveBeenCalled()
    expect(onselect).not.toHaveBeenCalled()
  })

  it('leaves Space alone without a callback or a visible selection', async () => {
    const onspace = vi.fn()
    const { rerender } = render(DataTable, { props: { ...base, selected: 'occ-2' } })
    expect(await fireEvent.keyDown(screen.getByRole('grid'), { key: ' ' })).toBe(true)
    await rerender({ onspace, selected: 'absent' })
    expect(await fireEvent.keyDown(screen.getByRole('grid'), { key: ' ' })).toBe(true)
    expect(onspace).not.toHaveBeenCalled()
  })

  it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'])('modified arrows and Space bubble (%s)', async (modifier) => {
    const onspace = vi.fn(), onselect = vi.fn()
    render(DataTable, { props: { ...base, selected: 'occ-2', onspace, onselect } })
    for (const key of ['ArrowDown', 'ArrowUp', ' ']) expect(await fireEvent.keyDown(screen.getByRole('grid'), { key, [modifier]: true })).toBe(true)
    expect(onspace).not.toHaveBeenCalled()
    expect(onselect).not.toHaveBeenCalled()
  })

  it('editable cells own their keys; in-cell controls are outside the grid tab walk', async () => {
    const onselect = vi.fn(), onspace = vi.fn(), onopen = vi.fn()
    const cell = createRawSnippet(() => ({ render: () => '<span><input aria-label="Edit mention" /><button type="button">Play sample</button><span contenteditable="true" tabindex="0">Editable</span></span>' }))
    const { container } = render(DataTable, { props: { ...base, rows: occurrences.slice(0, 2), columns: [{ ...columns[0], cell }], selected: 'occ-0', onselect, onspace, onopen } })
    for (const control of container.querySelectorAll('input, button:not(.table__sort), [contenteditable]')) {
      expect(control).toHaveAttribute('tabindex', '-1')
      for (const key of ['ArrowDown', 'Enter', ' ']) expect(await fireEvent.keyDown(control, { key })).toBe(true)
    }
    expect(onselect).not.toHaveBeenCalled()
    expect(onspace).not.toHaveBeenCalled()
    expect(onopen).not.toHaveBeenCalled()
    expect(container.querySelectorAll('[role="row"][tabindex="0"]')).toHaveLength(1)
  })

  it('preserves native control access unless the host opts into row Space actions, and restores it afterward', async () => {
    const cell = createRawSnippet(() => ({ render: () => '<span><input aria-label="Legacy include" type="checkbox" /><button type="button">Legacy action</button><a href="#legacy">Details</a><span contenteditable="true" tabindex="0">Edit</span><button tabindex="-1">Explicitly excluded</button></span>' }))
    const { container, rerender } = render(DataTable, { props: { ...base, rows: occurrences.slice(0, 1), columns: [{ ...columns[0], cell }] } })
    const controls = [.../** @type {NodeListOf<HTMLElement>} */ (container.querySelectorAll('[role="gridcell"] input, [role="gridcell"] button, [role="gridcell"] a, [contenteditable]'))]
    expect(controls.map((control) => control.tabIndex)).toEqual([0, 0, 0, 0, -1])
    await rerender({ onspace: () => {} })
    expect(controls.map((control) => control.tabIndex)).toEqual([-1, -1, -1, -1, -1])
    await rerender({ onspace: undefined })
    expect(controls.map((control) => control.tabIndex)).toEqual([0, 0, 0, 0, -1])
    expect(controls[0]).not.toHaveAttribute('tabindex')
    expect(controls[3]).toHaveAttribute('tabindex', '0')
  })

  it('marks only pending rows busy, including pinned rows, without changing selection', async () => {
    const { container, rerender } = render(DataTable, { props: { ...base, rows: occurrences.slice(0, 2), selected: 'occ-0', pinned: [{ id: 'narrator', mention: 'Narrator' }], busy: (row) => row.id !== 'occ-0' } })
    for (const id of ['occ-1', 'narrator']) {
      const row = container.querySelector(`[data-ui-id="table.row.${id}"]`)
      expect(row).toHaveAttribute('aria-busy', 'true')
      expect(row.querySelector('[data-busy]')).not.toBeNull()
    }
    expect(container.querySelector('[aria-selected="true"]')).toHaveAttribute('data-ui-id', 'table.row.occ-0')
    await rerender({ busy: undefined })
    expect(container.querySelector('[aria-busy="true"]')).toBeNull()
    expect(container.querySelector('[data-busy]')).toBeNull()
  })

  it('drops highest priority first, retaining mandatory tracks and original order', () => {
    const cols = [
      { ...columns[0], width: 'minmax(120px, 1fr)' },
      { ...columns[1], width: '80px', priority: 1 },
      { ...columns[2], width: '56px', priority: 2 },
    ]
    expect(table.fitColumns?.(cols, 256)).toEqual(cols)
    expect(table.fitColumns?.(cols, 220)).toEqual(cols.slice(0, 2))
    expect(table.fitColumns?.(cols, 120)).toEqual(cols.slice(0, 1))
    expect(table.fitColumns?.(cols, 1)).toEqual(cols.slice(0, 1))
    expect(table.fitColumns?.(cols, 0)).toEqual(cols)
    expect(table.fitColumns?.(columns, 1)).toEqual(columns)
    // Hidden fields remain searchable and sortable through the original definitions.
    expect(visibleRows(occurrences, cols, 'Places', 'scene', 1).length).toBeGreaterThan(0)
  })
})

describe('empty', () => {
  it('says so instead of rendering nothing', () => {
    render(DataTable, { props: { ...base, rows: [], empty: 'No objects in this story.' } })
    expect(screen.getByText('No objects in this story.')).toBeInTheDocument()
  })
})

// Wrapped rows (data-layer Story fixes): a long line reads in full instead of ending in
// "…", so rows differ in height. Each rendered row is measured once it lays out; a row
// not yet measured counts as `rowHeight`, and the window is found over the running offsets.
describe('distinct neutral current, selection and focus marks (#186)', () => {
  const style = tableSource.split('<style>')[1].split('</style>')[0]

  it('keeps current separate from selection fill and the row/grid focus ring', () => {
    expect(style).toMatch(/\.table__data--selected\s*\{\s*background: var\(--surface-raised\);/)
    const current = style.match(/\.table__data\[aria-current='true'\]::after\s*\{([^}]*)\}/)?.[1]
    expect(current).toBeDefined()
    expect(current).toContain('border: var(--size-stroke-hairline) dashed var(--text-secondary)')
    expect(current).toContain('inset: var(--size-stroke-focus)')
    expect(current).toContain('pointer-events: none')
    expect(style).toMatch(/\.table:focus-visible,\s*\.table__data:focus-visible\s*\{\s*box-shadow: inset 0 0 0 var\(--size-stroke-focus\) var\(--text-primary\);/)
  })
})

describe('text/control cell padding (#175)', () => {
  const style = tableSource.split('<style>')[1].split('</style>')[0]
  const rules = [...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)]

  it('excludes full-cell buttons from every measured or wrap text-padding rule', () => {
    const paddingRules = rules.filter(([, selector, body]) => /table--(?:measured|wrap)/.test(selector) && /padding-block:/.test(body))
    expect(paddingRules.length).toBeGreaterThan(0)
    for (const [, selector] of paddingRules) {
      expect(selector.trim()).toMatch(/\.table__cell:not\(:has\(:global\(button\)\)\)/)
    }
    expect(tableSource).toContain('wrap || !truncate || columns.some((c) => c.subtitle)')
  })

  it('retains measured text padding and horizontal inset as positive controls', () => {
    expect(style).toMatch(/\.table--measured\s+\.table__cell[^{}]*\{\s*padding-block: calc\(\(var\(--table-row\) - 1lh\) \/ 2\);/)
    expect(style).toMatch(/\.table__header,\s*\.table__cell\s*\{\s*padding: 0 var\(--spacing-xs\);/)
    expect(style).toMatch(/\.table--wrap \.table__cell\s*\{[^{}]*white-space: normal;[^{}]*overflow-wrap: anywhere;/)
    expect(style).toMatch(/\.table__cell:has\(:global\(button\)\)\s*\{[^{}]*align-self: stretch;[^{}]*padding: 0;/)
  })
})

describe('wrapped rows', () => {
  it('offsets run over measured heights, estimating the rows not yet measured', () => {
    const measured = new Map([[1, 72], [3, 48]])
    expect([...itemOffsets(5, (i) => measured.get(i), ROW)]).toEqual([0, 24, 96, 120, 168, 192])
  })

  it('the window covers the rows the viewport crosses, plus the overscan', () => {
    const offsets = itemOffsets(100, (i) => (i % 2 ? 72 : 24), ROW)
    // 0,24 | 24,96 | 96,120 | 120,192 | 192,216 ... scrolled to 100 with a 100px viewport.
    expect(offsetWindow(offsets, 100, 100, 0)).toEqual({ start: 2, end: 5 })
    expect(offsetWindow(offsets, 100, 100, 2)).toEqual({ start: 0, end: 7 })
    expect(offsetWindow(offsets, 0, 0, 0)).toEqual({ start: 0, end: 0 })
    expect(offsetWindow(itemOffsets(0, () => undefined, ROW), 0, 480, 8)).toEqual({ start: 0, end: 0 })
  })

  it('a wrapping table lets its cells wrap and still renders only a window', () => {
    const lines = Array.from({ length: 500 }, (_, i) => ({ id: `l${i}`, text: 'A line long enough to wrap. '.repeat(i % 4 + 1) }))
    const { container } = render(DataTable, {
      props: { rows: lines, columns: [{ key: 'text', label: 'Line', width: '1fr', value: (r) => r.text }], label: 'Lines', wrap: true, viewportHeight: VIEWPORT, rowHeight: ROW, overscan: OVERSCAN },
    })
    expect(container.querySelector('[role="grid"]')).toHaveClass('table--wrap')
    expect(dataRows(container).length).toBe(VIEWPORT / ROW + OVERSCAN)
    expect(screen.getAllByText(lines[3].text.trim())[0]).toBeInTheDocument()
  })
})

// A column's subtitle: a second, quieter line under the cell's value, for the rows that
// have one (khaos-app: an analysed scene's title above its heading). A row without one
// draws exactly as before, so rows differ in height and are measured as wrapped rows are.
describe('subtitles', () => {
  const scenes = [
    { id: 's1', title: 'Locked Out', heading: 'INT. APARTMENT - NIGHT' },
    { id: 's2', title: '', heading: 'EXT. STREET - DAY' },
  ]
  const sceneColumns = [
    {
      key: 'scene',
      label: 'Scene',
      width: '1fr',
      value: (r) => r.title || r.heading,
      subtitle: (r) => (r.title ? r.heading : null),
    },
  ]
  const props = { rows: scenes, columns: sceneColumns, label: 'Scenes', viewportHeight: VIEWPORT, rowHeight: ROW, overscan: OVERSCAN }

  it('draws the subtitle below the value, and the cell names both', () => {
    render(DataTable, { props })
    const cell = screen.getByText('Locked Out').closest('[role="gridcell"]')
    expect(cell.querySelector('[data-subtitle]')).toHaveTextContent('INT. APARTMENT - NIGHT')
    expect(cell).toHaveTextContent(/Locked Out\s*INT\. APARTMENT - NIGHT/)
    expect(screen.getByRole('row', { name: /Locked Out.*INT\. APARTMENT - NIGHT/ })).toBeInTheDocument()
  })

  it('a row without a subtitle draws its value alone, as before', () => {
    render(DataTable, { props })
    const cell = screen.getByText('EXT. STREET - DAY').closest('[role="gridcell"]')
    expect(cell.querySelector('[data-subtitle]')).toBeNull()
    expect(cell).toHaveTextContent(/^EXT\. STREET - DAY$/)
  })

  it('a table with subtitles measures its rows but does not wrap them', () => {
    const { container } = render(DataTable, { props })
    const grid = container.querySelector('[role="grid"]')
    expect(grid).toHaveClass('table--measured')
    expect(grid).not.toHaveClass('table--wrap')
  })

  it('the filter finds a row by its subtitle', () => {
    expect(visibleRows(scenes, sceneColumns, 'apartment', null, 1).map((r) => r.id)).toEqual(['s1'])
  })
})

// Phone width: a table narrower than its columns scrolls sideways inside its body, and the header
// and the pinned rows follow, instead of the table widening the page (CharacterRecordings, 588px
// of columns at 320).
describe('narrower than its columns', () => {
  it('floors at the sum of the tracks\' px minimums', () => {
    expect(trackFloor(['minmax(180px, 1fr)', '120px', '168px', '64px', '56px'])).toBe(588)
    expect(trackFloor(['1fr', 'auto', 'minmax(0, 1fr)', '40.5px'])).toBe(40.5)
  })

  it('carries the floor, and the header follows the body sideways', async () => {
    const { container } = render(DataTable, { props: base })
    const grid = screen.getByRole('grid')
    expect(grid.style.getPropertyValue('--table-floor')).toBe('296px')
    const body = container.querySelector('[data-body]')
    const head = container.querySelector('.table__head')
    body.scrollLeft = 40
    await fireEvent.scroll(body)
    expect(head.scrollLeft).toBe(40)
  })
})

// Cast legibility K1: the no-truncation mode (khaotik-ui plan 2026-12-13, §3.1-§3.4). A canvas
// stub stands in for text metrics (jsdom has none): each character is `per` px wide.
function stubCanvas(per = 7) {
  const state = { per, fonts: /** @type {string[]} */ ([]) }
  const ctx = {
    font: '',
    measureText(/** @type {string} */ text) {
      state.fonts.push(ctx.font)
      return { width: [...text].length * state.per }
    },
  }
  const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => /** @type {any} */ (ctx))
  return { state, restore: () => spy.mockRestore() }
}
const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
const tracksOf = () => screen.getByRole('grid').style.getPropertyValue('--table-cols')

describe('no-truncation mode (Cast legibility K1)', () => {
  const nameColumn = { key: 'name', label: 'Name', width: '120px', fit: /** @type {const} */ ('content'), value: (/** @type {any} */ r) => r.name }

  it('no-truncation mode floors a fit column at its widest word across all rows, not the window', async () => {
    const canvas = stubCanvas()
    try {
      const rows = Array.from({ length: 1000 }, (_, i) => ({ id: `r${i}`, name: i === 900 ? 'Zubenelgenubi' : `Row ${i}` }))
      const { container } = render(DataTable, { props: { rows, columns: [nameColumn], rowKey: (r) => r.id, label: 'Long', viewportHeight: 240, overscan: 0, truncate: false } })
      // 13 characters × 7px, plus 0 padding (jsdom resolves no --spacing-xs), ceiled, plus 1.
      await waitFor(() => expect(tracksOf()).toMatch(/^minmax\(92px, /))
      expect(container.textContent).not.toContain('Zubenelgenubi')
      const grid = screen.getByRole('grid')
      expect(grid).toHaveClass('table--no-truncate')
      expect(grid).not.toHaveClass('table--wrap')
    } finally {
      canvas.restore()
    }
  })

  it('no-truncation selectors clip nothing and never break inside a word; anywhere stays under table--wrap', () => {
    const style = tableSource.split('<style>')[1].split('</style>')[0]
    const rules = [...style.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }))
    const untruncated = rules.filter((r) => r.selector.includes('.table--no-truncate')).map((r) => r.body).join('\n')
    expect(untruncated).toMatch(/text-overflow:\s*clip/)
    expect(untruncated).toMatch(/overflow-wrap:\s*normal/)
    expect(untruncated).toMatch(/white-space:\s*normal/)
    expect(untruncated).toMatch(/overflow:\s*visible/)
    const anywhere = rules.filter((r) => /overflow-wrap:\s*anywhere/.test(r.body))
    expect(anywhere.length).toBeGreaterThan(0)
    for (const rule of anywhere) expect(rule.selector).toContain('.table--wrap')
  })

  it('without a canvas the declared widths stand and nothing throws', () => {
    render(DataTable, { props: { rows: [{ id: 'a', name: 'Zubenelgenubi' }], columns: [nameColumn], rowKey: (r) => r.id, label: 'No canvas', truncate: false } })
    expect(tracksOf()).toBe('120px')
    expect(screen.getByRole('grid')).toHaveClass('table--no-truncate')
  })

  it('the default path keeps its tracks and class list, and never measures', () => {
    vi.mocked(table.textTracks).mockClear()
    const canvas = stubCanvas()
    try {
      render(DataTable, { props: base })
      const grid = screen.getByRole('grid')
      expect(tracksOf()).toBe('minmax(120px, 1fr) 120px 56px')
      expect([...grid.classList].filter((c) => !c.startsWith('svelte-'))).toEqual(['table'])
      expect(table.textTracks).not.toHaveBeenCalled()
    } finally {
      canvas.restore()
    }
  })

  it('re-measures on none of scroll, selection, focus, current, filter or a rows change under unchanged measureRows', async () => {
    const canvas = stubCanvas()
    try {
      const all = Array.from({ length: 300 }, (_, i) => ({ id: `r${i}`, name: i === 250 ? 'Zubenelgenubi' : `Row ${i}` }))
      const { container, rerender } = render(DataTable, { props: { rows: all, measureRows: all, columns: [nameColumn], rowKey: (r) => r.id, label: 'Gates', viewportHeight: 240, overscan: 0, truncate: false } })
      await waitFor(() => expect(tracksOf()).toMatch(/^minmax\(92px, /))
      await frame()
      const calls = vi.mocked(table.textTracks).mock.calls.length
      const before = tracksOf()
      const body = container.querySelector('[data-body]')
      body.scrollTop = 4000
      await fireEvent.scroll(body)
      await rerender({ selected: 'r5' })
      await rerender({ current: 'r200' })
      container.querySelector('[data-item]')?.focus()
      await rerender({ filter: 'Row 1' })
      await rerender({ filter: '', rows: all.slice(0, 40) })
      await frame()
      expect(vi.mocked(table.textTracks).mock.calls.length).toBe(calls)
      expect(tracksOf()).toBe(before)
    } finally {
      canvas.restore()
    }
  })

  it('fits columns over the scroller width, not the grid width', () => {
    expect(tableSource).toMatch(/bind:clientWidth=\{bodyWidth\}/)
  })

  // KP1 (#192) on a coarse pointer leads every row with a checkbox track one row high, so the
  // columns fit in what is left of the width.
  it('fits the columns beside a coarse multi-select checkbox column, reserving its row-high track', () => {
    const media = Object.assign(new EventTarget(), { matches: true, media: '(pointer: coarse)' })
    vi.stubGlobal('matchMedia', () => media)
    try {
      for (const truncate of [false, true]) {
        vi.mocked(table.fitColumns).mockClear()
        const { unmount } = render(DataTable, { props: { ...base, rowHeight: 24, multiselect: true, selection: new Set(), truncate } })
        expect(vi.mocked(table.fitColumns).mock.lastCall?.[2], `truncate ${truncate}`).toBe(32)
        unmount()
      }
      vi.mocked(table.fitColumns).mockClear()
      const { unmount } = render(DataTable, { props: { ...base, rowHeight: 24, truncate: false } })
      expect(vi.mocked(table.fitColumns).mock.lastCall?.[2] ?? 0).toBe(0)
      unmount()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('textTracks and textTokens (Cast legibility K1, §3.1)', () => {
  /** @param {Record<string, number>} [per] */
  const measurer = (per = { cell: 7, header: 6, subtitle: 5 }, padding = 0) => ({ width: (/** @type {string} */ text, /** @type {'cell'|'header'|'subtitle'} */ kind) => [...text].length * per[kind], padding })
  const col = (/** @type {any} */ extra) => ({ key: 'k', label: 'K', width: '40px', sortable: false, value: (/** @type {any} */ r) => r.v, ...extra })

  it('splits after a hyphen only before a letter, and never on NBSP, U+202F or U+2007', () => {
    expect(table.textTokens('Easy-going 30-40 a b c d 1 2 x‐y')).toEqual(['Easy-', 'going', '30-40', 'a b', 'c d', '1 2', 'x‐', 'y'])
  })

  it('collapses whitespace runs, line breaks and U+2000-U+200A', () => {
    expect(table.textTokens('  a \t\n b c d  ')).toEqual(['a', 'b', 'c', 'd'])
    expect(table.textTokens('')).toEqual([])
  })

  it('floors at the widest token and stretches to the widest whole value for content columns', () => {
    const rows = [{ v: 'Easy-going voice' }, { v: null }, { v: '' }, { v: 42 }, {}]
    // Tokens: Easy- (5), going (5), voice (5), 42 (2) → 35 + 1; whole: 16 chars → 112 + 1.
    expect(table.textTracks([col({ fit: 'content' })], rows, measurer())).toEqual(['minmax(36px, 113px)'])
  })

  it('measures end-aligned columns with every digit as 0, as tabular figures render', () => {
    const narrowOnes = { width: (/** @type {string} */ text) => [...text].reduce((w, c) => w + (c === '1' ? 3 : 7), 0), padding: 0 }
    expect(table.textTracks([col({ fit: 'content', align: 'end' })], [{ v: 1111 }], narrowOnes)).toEqual(['minmax(29px, 29px)'])
    expect(table.textTracks([col({ fit: 'content' })], [{ v: 1111 }], narrowOnes)).toEqual(['minmax(13px, 13px)'])
  })

  it('adds the sort arrow to a sortable header, and measures headers in the header font', () => {
    // "Lines ▾" in the 6px header font is 42; the value "8" is 7.
    expect(table.textTracks([col({ label: 'Lines', sortable: undefined, fit: 'content' })], [{ v: '8' }], measurer())).toEqual(['minmax(31px, 43px)'])
    expect(table.textTracks([col({ label: 'Lines', fit: 'content' })], [{ v: '8' }], measurer())).toEqual(['minmax(31px, 31px)'])
  })

  it('measures subtitles in the caption font', () => {
    const c = col({ fit: 'content', subtitle: (/** @type {any} */ r) => r.s })
    // "description" is 11 characters: 55 in the 5px caption font, never 77.
    expect(table.textTracks([c], [{ v: 'A', s: 'Action and description' }], measurer())).toEqual(['minmax(56px, 111px)'])
  })

  it('adds the padding and fitInset, ceiled, plus one', () => {
    expect(table.textTracks([col({ fit: 'content', fitInset: 20.2 })], [{ v: 'abc' }], measurer(undefined, 8.5))).toEqual(['minmax(51px, 51px)'])
  })

  it('keeps the declared minimum of a fill column, as a px literal trackFloor reads', () => {
    const fill = col({ fit: 'fill', width: 'minmax(120px, 1fr)' })
    expect(table.textTracks([fill], [{ v: 'short' }], measurer())).toEqual(['minmax(120px, 1fr)'])
    const tracks = table.textTracks([fill], [{ v: 'Zubenelgenubi-Extraordinaire-Longest' }], measurer())
    // The widest token, "Extraordinaire-", is 105 + 1: under the declared 120, which stands.
    expect(tracks).toEqual(['minmax(120px, 1fr)'])
    const wide = table.textTracks([fill], [{ v: 'Supercalifragilisticexpialidocious' }], measurer())
    expect(wide).toEqual(['minmax(239px, 1fr)'])
    expect(trackFloor(wide)).toBe(239)
  })

  it('leaves columns without fit at their declared width, and declares every width with no measurer', () => {
    const cols = [col({ width: '32px' }), col({ key: 'b', fit: 'content', width: 'minmax(60px, 1fr)' })]
    expect(table.textTracks(cols, [{ v: 'abc' }], measurer())[0]).toBe('32px')
    expect(table.textTracks(cols, [{ v: 'abc' }], null)).toEqual(['32px', 'minmax(60px, 1fr)'])
  })

  it('fitColumns drops by priority over measured tracks at stepped widths', () => {
    const cols = [col({ key: 'name', fit: 'fill', width: 'minmax(100px, 1fr)' }), col({ key: 'lines', fit: 'content', priority: 1 }), col({ key: 'scenes', fit: 'content', priority: 2 })]
    const measured = table.textTracks(cols, [{ v: 'abcdefghij' }], measurer()).map((width, i) => ({ ...cols[i], width }))
    // name 100, lines 71, scenes 71.
    expect(table.fitColumns(measured, 242).map((c) => c.key)).toEqual(['name', 'lines', 'scenes'])
    expect(table.fitColumns(measured, 241).map((c) => c.key)).toEqual(['name', 'lines'])
    expect(table.fitColumns(measured, 170).map((c) => c.key)).toEqual(['name'])
  })

  it('fitColumns reserves px outside the columns, and still renders every column before measurement', () => {
    const cols = [col({ key: 'name', width: '100px' }), col({ key: 'lines', width: '71px', priority: 1 })]
    expect(table.fitColumns(cols, 203, 32).map((c) => c.key)).toEqual(['name', 'lines'])
    expect(table.fitColumns(cols, 202, 32).map((c) => c.key)).toEqual(['name'])
    expect(table.fitColumns(cols, 0, 32).map((c) => c.key)).toEqual(['name', 'lines'])
  })
})

// Cast legibility K2: a glyph column (Play, Current voice) draws no header text, but its
// header keeps its accessible name in visually hidden text (§3.5).
describe('hidden header labels (Cast legibility K2)', () => {
  const glyphRows = [{ id: 'a', name: 'Achernar' }, { id: 'b', name: 'Zubenelgenubi' }]
  const glyphColumns = [
    { key: 'play', label: 'Play', width: '32px', sortable: false, labelHidden: true, value: (/** @type {any} */ r) => r.name },
    { key: 'mark', label: 'Current voice', width: '24px', labelHidden: true, value: (/** @type {any} */ r) => (r.id === 'a' ? '✓' : '') },
    { key: 'name', label: 'Name', width: '1fr', value: (/** @type {any} */ r) => r.name },
  ]

  it('a glyph column hides its header text but keeps its accessible name', () => {
    render(DataTable, { props: { rows: glyphRows, columns: glyphColumns, rowKey: (r) => r.id, label: 'Voices' } })
    const play = screen.getByRole('columnheader', { name: 'Play' })
    const hidden = play.querySelector('.visually-hidden')
    expect(hidden).toHaveTextContent(/^Play$/)
    expect(play.textContent?.trim()).toBe('Play')
    expect(screen.getByRole('columnheader', { name: 'Name' }).querySelector('.visually-hidden')).toBeNull()
  })

  it('a sortable hidden-label header names its sort button with the hidden text, and aria-sort is unchanged', async () => {
    const onsort = vi.fn()
    render(DataTable, { props: { rows: glyphRows, columns: glyphColumns, rowKey: (r) => r.id, label: 'Voices', onsort } })
    const header = screen.getByRole('columnheader', { name: 'Current voice' })
    expect(header).toHaveAttribute('aria-sort', 'none')
    const button = screen.getByRole('button', { name: 'Current voice' })
    expect(button.querySelector('.visually-hidden')).toHaveTextContent('Current voice')
    await fireEvent.click(button)
    expect(onsort).toHaveBeenLastCalledWith({ key: 'mark', dir: 1 })
    expect(header).toHaveAttribute('aria-sort', 'ascending')
  })

  it('keeps the visually hidden recipe local to the table', () => {
    const style = tableSource.split('<style>')[1].split('</style>')[0]
    const rule = /\.visually-hidden\s*\{([^}]*)\}/.exec(style)?.[1] ?? ''
    for (const decl of ['position: absolute', 'width: 1px', 'height: 1px', 'overflow: hidden', 'clip-path: inset(50%)', 'white-space: nowrap']) expect(rule).toContain(decl)
  })

  it('measures no hidden label: the floor comes from the cells alone', () => {
    const measure = { width: (/** @type {string} */ text) => [...text].length * 7, padding: 0 }
    const col = { key: 'mark', label: 'Current voice', width: '24px', fit: /** @type {const} */ ('content'), sortable: false, value: (/** @type {any} */ r) => r.v }
    expect(table.textTracks([{ ...col, labelHidden: true }], [{ v: 'ab' }], measure)).toEqual(['minmax(15px, 15px)'])
    expect(table.textTracks([col], [{ v: 'ab' }], measure)).toEqual(['minmax(50px, 92px)'])
  })
})

// Cast legibility K3: the Narrator reads as a role, so its pinned row sits under the column
// header, inside the body, and scrolls with it (K #81 sketch; §3.5).
describe('pinned rows under the header (Cast legibility K3)', () => {
  const narrator = { id: 'narrator', mention: 'Narrator' }
  const props = { ...base, pinned: [narrator], pinnedPlacement: 'body', viewportHeight: 96, overscan: 0 }
  const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
  const tabStops = (container) => [...container.querySelectorAll('[role="row"]')].filter((node) => node.tabIndex === 0)

  it('pinned rows in the body follow the header, scroll with the body and keep their keyboard', async () => {
    const onselect = vi.fn()
    const { container, rerender } = render(DataTable, { props: { ...props, selected: 'occ-0', onselect } })
    const body = container.querySelector('[data-body]')
    const pinnedRow = container.querySelector('[data-pinned="0"]')
    const header = container.querySelector('.table__head [role="row"]')
    expect(body.contains(pinnedRow)).toBe(true)
    expect(follows(header, pinnedRow)).toBe(true)
    expect(header).toHaveAttribute('aria-rowindex', '1')
    expect(pinnedRow).toHaveAttribute('aria-rowindex', '2')
    expect(container.querySelector('[data-item="0"]')).toHaveAttribute('aria-rowindex', '3')
    expect(container.querySelector('.table__pinned')).toBeNull()
    const grid = screen.getByRole('grid')
    await fireEvent.keyDown(grid, { key: 'ArrowUp' })
    expect(onselect).toHaveBeenLastCalledWith('narrator')
    await rerender({ selected: 'occ-5' })
    await fireEvent.keyDown(grid, { key: 'Home' })
    expect(onselect).toHaveBeenLastCalledWith('narrator')
    await rerender({ sort: { key: 'scene', dir: -1 }, filter: 'kitchen' })
    const first = body.querySelector('[role="row"]')
    expect(first).toBe(container.querySelector('[data-pinned="0"]'))
    expect(follows(first, container.querySelector('[data-item="0"]'))).toBe(true)
    const kitchen = occurrences.filter((o) => o.mention === 'the kitchen').length
    expect(grid).toHaveAttribute('aria-rowcount', String(1 + kitchen + 1))
  })

  it.each([
    [{ kind: 'loaded' }, 'No objects.'],
    [{ kind: 'loading' }, 'Reading…'],
    [{ kind: 'failed', message: 'Couldn’t read the objects.' }, 'Couldn’t read the objects.'],
  ])('body-pinned rows render with zero rows, while loading and on failure: %j', async (status, text) => {
    const onselect = vi.fn(), onspace = vi.fn(), onopen = vi.fn(), onretry = vi.fn()
    const { container, rerender } = render(DataTable, { props: { ...props, rows: [], status, empty: 'No objects.', onretry, onselect, onspace, onopen } })
    const body = container.querySelector('[data-body]')
    const pinnedRow = container.querySelector('[data-pinned="0"]')
    const said = screen.getByText(text)
    expect(body.contains(pinnedRow)).toBe(true)
    expect(body.contains(said)).toBe(true)
    expect(follows(pinnedRow, said)).toBe(true)
    expect(pinnedRow).toHaveAttribute('aria-rowindex', '2')
    expect(tabStops(container)).toEqual([pinnedRow])
    if (status.kind === 'failed') expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    await fireEvent.click(pinnedRow)
    expect(onselect).toHaveBeenLastCalledWith('narrator')
    await rerender({ selected: 'narrator' })
    await fireEvent.keyDown(screen.getByRole('grid'), { key: ' ' })
    expect(onspace).toHaveBeenLastCalledWith('narrator')
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'Enter' })
    expect(onopen).toHaveBeenLastCalledWith('narrator')
  })

  it.each([{ kind: 'loaded' }, { kind: 'loading' }, { kind: 'failed', message: 'Couldn’t read the objects.' }])('the default placement keeps pinned rows above the header in every state (control): %j', async (status) => {
    const onselect = vi.fn()
    const { container } = render(DataTable, { props: { ...props, pinnedPlacement: undefined, rows: [], status, onselect } })
    const pinnedRow = container.querySelector('[data-pinned="0"]')
    expect(container.querySelector('.table__pinned').contains(pinnedRow)).toBe(true)
    expect(container.querySelector('[data-body]').contains(pinnedRow)).toBe(false)
    expect(pinnedRow).toHaveAttribute('aria-rowindex', '1')
    expect(container.querySelector('.table__head [role="row"]')).toHaveAttribute('aria-rowindex', '2')
    expect(tabStops(container)).toEqual([pinnedRow])
    await fireEvent.click(pinnedRow)
    expect(onselect).toHaveBeenLastCalledWith('narrator')
  })

  it('leadWindow: the body rows start below the pinned block, which scrolls away', () => {
    expect(table.leadWindow(0, 96, 24)).toEqual({ scrollTop: 0, viewportHeight: 72 })
    expect(table.leadWindow(10, 96, 24)).toEqual({ scrollTop: 0, viewportHeight: 82 })
    expect(table.leadWindow(24, 96, 24)).toEqual({ scrollTop: 0, viewportHeight: 96 })
    expect(table.leadWindow(100, 96, 24)).toEqual({ scrollTop: 76, viewportHeight: 96 })
    expect(table.leadWindow(100, 96, 0)).toEqual({ scrollTop: 100, viewportHeight: 96 })
    // A wrapped pinned subtitle grows the lead, and the window recomputes over it.
    const offsets = itemOffsets(100, () => ROW, ROW)
    const at = (lead) => { const v = table.leadWindow(48, 96, lead); return offsetWindow(offsets, v.scrollTop, v.viewportHeight, 0) }
    expect(at(24)).toEqual({ start: 1, end: 5 })
    expect(at(72)).toEqual({ start: 0, end: 3 })
  })

  it('draws no hairline under body-pinned rows; the header still follows the body sideways', async () => {
    const style = tableSource.split('<style>')[1].split('</style>')[0]
    expect(/\.table__lead\s*\{[^}]*border/.test(style)).toBe(false)
    const { container } = render(DataTable, { props })
    const body = container.querySelector('[data-body]')
    body.scrollLeft = 40
    await fireEvent.scroll(body)
    expect(container.querySelector('.table__head').scrollLeft).toBe(40)
  })
})
