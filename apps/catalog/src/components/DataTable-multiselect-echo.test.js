import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import DataTable from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte'

// DataTable multi-selection with a host that echoes `selection` late (khaotik-ui#192, KP1,
// review 3 MAJOR-1). The table keeps a working selection, its own latest report, and a queue of
// reports the host has not echoed yet. Every gesture computes from the working selection. An
// incoming `selection` equal to a queued report is an echo: it and every earlier report leave the
// queue. Anything else is the host's own replacement, unless it is the working selection minus
// only ids that left `rows` (a host prune). The C1–C4 sequences and the property test's model are
// review 3's (`zz-r3-probe.test.js`, `zz-r3-prop.test.js`).

const ROW = 24
const lines = Array.from({ length: 12 }, (_, i) => ({ id: `l${i}`, text: `Line ${String.fromCharCode(97 + i)}`, scene: `Scene ${'ABC'[Math.floor(i / 4)]}` }))
const columns = [
  { key: 'text', label: 'Line', width: 'minmax(120px, 1fr)', value: (r) => r.text },
  { key: 'scene', label: 'Scene', width: '120px', value: (r) => r.scene },
]
const base = { rows: lines, columns, rowKey: (r) => r.id, label: 'Lines', viewportHeight: 480, rowHeight: ROW, overscan: 8, multiselect: true }
const num = (a) => [...a].sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)))
const ids = (from, to) => Array.from({ length: to - from + 1 }, (_, n) => `l${from + n}`)

/** A host that queues each report and echoes it later, in order, unless told otherwise. */
function lateHost(props = {}) {
  /** @type {Array<{ selection?: Set<string>, focused?: string }>} */
  const queue = []
  const onselection = vi.fn((s) => queue.push({ selection: s }))
  const onfocuschange = vi.fn((f) => queue.push({ focused: f }))
  const view = render(DataTable, { props: { ...base, selection: new Set(), focused: '', ...props, onselection, onfocuschange } })
  return {
    view,
    queue,
    onselection,
    row: (id) => view.container.querySelector(`[data-ui-id="table.row.${id}"]`),
    picked: () => num(onselection.mock.lastCall?.[0] ?? []),
    async flushOne() {
      const n = queue.shift()
      if (n) await view.rerender(n)
    },
    async flush() {
      while (queue.length) await this.flushOne()
    },
  }
}

describe('a host that echoes selection late, in order', () => {
  it('C1: two Shift-clicks before their echoes, then a shrinking Shift-click', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l4'), { shiftKey: true })
    await fireEvent.click(t.row('l6'), { shiftKey: true })
    await t.flush()
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual(['l2', 'l3'])
  })

  it('C2: a Shift-click lands while the previous one is unechoed', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { shiftKey: true })
    await fireEvent.click(t.row('l3'), { shiftKey: true })
    await t.flush()
    await fireEvent.click(t.row('l2'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual(['l2'])
  })

  it('C3: two ⌘-clicks before their echoes keep both rows', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { ctrlKey: true })
    await fireEvent.click(t.row('l7'), { ctrlKey: true })
    expect(t.picked()).toEqual(['l2', 'l5', 'l7'])
    await t.flush()
    expect(t.picked()).toEqual(['l2', 'l5', 'l7'])
  })

  it('C3b: a Shift-click and ⌘A before their echoes compute from the latest report', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l4'), { shiftKey: true })
    await fireEvent.click(t.row('l9'), { ctrlKey: true })
    expect(t.picked()).toEqual([...ids(2, 4), 'l9'])
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'a', ctrlKey: true })
    await fireEvent.click(t.row('l6'), { shiftKey: true })
    expect(t.picked()).toEqual(ids(0, 11))
    await t.flush()
    await fireEvent.click(t.row('l11'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual(ids(0, 11))
  })

  it('C4: an echo after a microtask', async () => {
    const t = lateHost()
    const tick = async () => {
      await Promise.resolve()
      await t.flush()
    }
    await fireEvent.click(t.row('l2')); await tick()
    await fireEvent.click(t.row('l4'), { shiftKey: true }); await tick()
    await fireEvent.click(t.row('l6'), { shiftKey: true }); await tick()
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await tick()
    expect(t.picked()).toEqual(['l2', 'l3'])
  })

  it('a host replacement while reports are unechoed clears them and becomes the base', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { shiftKey: true })
    t.queue.length = 0
    await t.view.rerender({ selection: new Set(['l9', 'l10']) })
    await fireEvent.click(t.row('l4'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual([...ids(2, 4), 'l9', 'l10'])
  })
})

describe('a host prune (A2)', () => {
  it('P5b through the host: deleting a row and dropping it from selection in one update keeps the range shrinking', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.flush()
    await t.view.rerender({ rows: lines.filter((r) => r.id !== 'l3'), selection: new Set(['l2', 'l4', 'l5']) })
    // The kit had nothing left to prune, so it reports nothing.
    expect(t.queue).toEqual([])
    await fireEvent.click(t.row('l2'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual(['l2'])
  })

  it('a host prune while a report is unechoed prunes the queue too', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l6'), { shiftKey: true })
    t.queue.length = 0
    await t.view.rerender({ rows: lines.filter((r) => r.id !== 'l4'), selection: new Set(['l2', 'l3', 'l5', 'l6']) })
    await fireEvent.click(t.row('l3'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual(['l2', 'l3'])
  })

  it('an earlier report echoed after a host prune is still an echo', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2'))
    await fireEvent.click(t.row('l6'), { shiftKey: true })
    const [first] = t.queue.splice(0)
    expect(num(first.selection)).toEqual(['l2'])
    await t.view.rerender({ rows: lines.filter((r) => r.id !== 'l4'), selection: new Set(['l2', 'l3', 'l5', 'l6']) })
    await t.view.rerender(first)
    await fireEvent.click(t.row('l9'), { ctrlKey: true })
    expect(t.picked()).toEqual(['l2', 'l3', 'l5', 'l6', 'l9'])
  })

  it('dropping a row that is still in rows is a replacement, not a prune', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { shiftKey: true }); await t.flush()
    await t.view.rerender({ selection: new Set(['l2', 'l4', 'l5']) })
    await fireEvent.click(t.row('l2'), { shiftKey: true }); await t.flush()
    expect(t.picked()).toEqual(['l2', 'l4', 'l5'])
  })
})

describe('echoes out of order', () => {
  // Ruling: an echo drops its report and every earlier one, so a report echoed after a later one
  // matches nothing queued. It is then the host's own selection: the table adopts it as the working
  // selection and the range base, as for any host replacement. The host shows that selection, so
  // the table follows what is drawn rather than a report the host has moved past.
  it('a late echo of an earlier report, after a later one, is a host replacement', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { shiftKey: true })
    await fireEvent.click(t.row('l9'), { ctrlKey: true })
    const [first, focusEcho, second] = t.queue.splice(0)
    expect(num(first.selection)).toEqual(ids(2, 5))
    expect(focusEcho).toEqual({ focused: 'l5' })
    expect(num(second.selection)).toEqual([...ids(2, 5), 'l9'])
    await t.view.rerender(second)
    await t.view.rerender(first)
    t.queue.length = 0
    // The base is now l2..l5 with the anchor still l9: the range from l9 to l7 adds l7..l9.
    await fireEvent.click(t.row('l7'), { shiftKey: true })
    expect(t.picked()).toEqual([...ids(2, 5), ...ids(7, 9)])
  })

  it('an echo that skips earlier reports drops them, and their late echoes then replace', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l4'), { ctrlKey: true })
    await fireEvent.click(t.row('l6'), { ctrlKey: true })
    const reports = t.queue.splice(0).filter((n) => n.selection)
    await t.view.rerender(reports[1])
    // Both reports are settled: a ⌘-click computes from the latest.
    await fireEvent.click(t.row('l8'), { ctrlKey: true })
    expect(t.picked()).toEqual(['l2', 'l4', 'l6', 'l8'])
  })
})

describe('a host Select all equal to the current selection (A9)', () => {
  it('does not reset the range base the way ⌘A does', async () => {
    const a = lateHost()
    await fireEvent.click(a.row('l0')); await a.flush()
    await fireEvent.click(a.row('l11'), { shiftKey: true }); await a.flush()
    await a.view.rerender({ selection: new Set(ids(0, 11)) })
    await fireEvent.click(a.row('l3'), { shiftKey: true }); await a.flush()
    expect(a.picked()).toEqual(ids(0, 3))
    a.view.unmount()
    const b = lateHost()
    await fireEvent.click(b.row('l0')); await b.flush()
    await fireEvent.click(b.row('l11'), { shiftKey: true }); await b.flush()
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'a', ctrlKey: true }); await b.flush()
    await fireEvent.click(b.row('l3'), { shiftKey: true }); await b.flush()
    expect(b.picked()).toEqual(ids(0, 11))
  })
})

// Focus takes the same model as selection: the table keeps its own latest focus report and the
// reports the host has not echoed yet. Moves, the anchor's fallback, Space and Return, and the
// hand-off off a hidden row all start from that focus. An incoming `focused` equal to an unechoed
// report is an echo (it and every earlier report settle); anything else is the host's own move,
// which the table adopts.
describe('focus under a host that echoes late', () => {
  const key = (k, mods = {}) => fireEvent.keyDown(screen.getByRole('grid'), { key: k, ...mods })
  const focusReports = (t) => t.queue.filter((n) => n.focused !== undefined).map((n) => n.focused)

  it('two ↓ before their echoes move two rows', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l3', 'l4'])
    expect(t.picked()).toEqual(['l4'])
    await t.flush()
    await key('ArrowDown', { shiftKey: true })
    expect(t.picked()).toEqual(['l4', 'l5'])
  })

  it('a move back to the row the host still shows is reported', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'))
    await fireEvent.click(t.row('l2'))
    expect(focusReports(t)).toEqual(['l5', 'l2'])
    await t.flush()
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l3'])
  })

  it('an echo of an earlier report is not a host move: moves keep building on the latest', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    await key('ArrowDown')
    // Deliver the first move's selection and focus only; the second is still unechoed.
    await t.flushOne(); await t.flushOne()
    await key('ArrowDown')
    expect(focusReports(t).at(-1)).toBe('l5')
  })

  it('the host moving focus while a report is unechoed is adopted', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    t.queue.length = 0
    await t.view.rerender({ focused: 'l8' })
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l9'])
  })

  it('an earlier focus report echoed after a later one is a host move', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    await key('ArrowDown')
    t.queue.length = 0
    await t.view.rerender({ focused: 'l4' })
    await t.view.rerender({ focused: 'l3' })
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l4'])
  })

  it('Return and Space act on the latest focus', async () => {
    const onopen = vi.fn(), onspace = vi.fn()
    const t = lateHost({ onopen, onspace })
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    await key('Enter')
    await key(' ')
    expect(onopen).toHaveBeenLastCalledWith('l3')
    expect(onspace).toHaveBeenLastCalledWith('l3')
  })

  it('a filter hiding the latest focus hands it on, and an anchor it hid falls back to it', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await fireEvent.click(t.row('l5'), { ctrlKey: true })
    // The host still shows focus on l2; the table's focus and anchor are l5.
    await t.view.rerender({ rowFilter: (r) => r.id !== 'l5' })
    expect(focusReports(t)).toEqual(['l5', 'l6'])
    await fireEvent.click(t.row('l8'), { shiftKey: true })
    expect(t.picked()).toEqual(['l2', 'l5', ...ids(6, 8)])
  })

  it('the pinned rows are walked from the latest focus', async () => {
    const pinned = [{ id: 'p0', text: 'Narrator', scene: '' }, { id: 'p1', text: 'Crowd', scene: '' }]
    const t = lateHost({ pinned })
    await fireEvent.click(t.row('l0')); await t.flush()
    await key('ArrowUp')
    await key('ArrowUp')
    await key('ArrowUp')
    expect(focusReports(t)).toEqual(['p1', 'p0'])
    await key('ArrowDown')
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['p1', 'p0', 'p1', 'l0'])
  })

  it('Return and Space do nothing once the latest focus has left the rows', async () => {
    const onopen = vi.fn(), onspace = vi.fn()
    const t = lateHost({ onopen, onspace })
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    await t.view.rerender({ rows: lines.filter((r) => r.id !== 'l3') })
    await key('Enter')
    await key(' ')
    expect(onopen).not.toHaveBeenCalled()
    expect(onspace).not.toHaveBeenCalled()
  })

  it('a re-sent focused prop with the same id changes nothing', async () => {
    const t = lateHost()
    await fireEvent.click(t.row('l2')); await t.flush()
    await key('ArrowDown')
    await t.view.rerender({ focused: 'l2' })
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l3', 'l4'])
  })
})

// Both unechoed queues are bounded (khaotik-ui#233): past 32 reports the oldest drop, so a host
// that never echoes, such as the catalog fixture, cannot grow them without bound. A host echoing in
// order with at most 32 reports outstanding loses nothing. Each case sends one unique first report,
// l1, then `extra` reports alternating l6 and l5, all unechoed, and then echoes l1 alone. While l1
// is still queued its echo settles it and the gestures keep building on the latest report; once it
// has dropped, no kept report is l1, so its echo is taken as the host's own.
describe('the unechoed queues are bounded at 32', () => {
  const CAP = 32
  const key = (k, mods = {}) => fireEvent.keyDown(screen.getByRole('grid'), { key: k, ...mods })
  const focusReports = (t) => t.queue.filter((n) => n.focused !== undefined).map((n) => n.focused)
  /** Clicks l0 and settles it, then reports l1 and `extra` alternating l6/l5 reports, none echoed. */
  async function unechoedRun(extra) {
    const t = lateHost()
    await fireEvent.click(t.row('l0')); await t.flush()
    await key('ArrowDown')
    for (let n = 0; n < extra; n++) await fireEvent.click(t.row(n % 2 ? 'l5' : 'l6'))
    expect(focusReports(t)).toHaveLength(1 + extra)
    expect(t.onselection).toHaveBeenCalledTimes(2 + extra)
    t.queue.length = 0
    return t
  }

  it('a focus echo with 32 reports outstanding still settles: the next move walks from the latest', async () => {
    const t = await unechoedRun(CAP - 1)
    await t.view.rerender({ focused: 'l1' })
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l7'])
  })

  it('a focus report 33 back has dropped: its echo is the host moving focus there', async () => {
    const t = await unechoedRun(CAP)
    await t.view.rerender({ focused: 'l1' })
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l2'])
  })

  it('a selection echo with 32 reports outstanding still settles: a ⌘-click builds on the latest', async () => {
    const t = await unechoedRun(CAP - 1)
    await t.view.rerender({ selection: new Set(['l1']) })
    await fireEvent.click(t.row('l9'), { ctrlKey: true })
    expect(t.picked()).toEqual(['l6', 'l9'])
  })

  it('a selection report 33 back has dropped: its echo is the host replacing the selection', async () => {
    const t = await unechoedRun(CAP)
    await t.view.rerender({ selection: new Set(['l1']) })
    await fireEvent.click(t.row('l9'), { ctrlKey: true })
    expect(t.picked()).toEqual(['l1', 'l9'])
  })

  // The echo lookup matches by value (review of khaotik-ui#233). Here the dropped first report, l1,
  // recurs among the 32 kept: l1, 16 reports alternating l6/l5, l1 again, then 15 more, 33 in all.
  // The echo of l1 settles the kept l1 and every report before it, so the gestures keep building on
  // the latest report (l6); it is not taken as the host's own.
  /** Reports l1, 16 alternating l6/l5, l1 again and 15 more, none echoed; the first l1 drops. */
  async function recurringRun() {
    const t = lateHost()
    await fireEvent.click(t.row('l0')); await t.flush()
    await key('ArrowDown')
    for (let n = 0; n < 16; n++) await fireEvent.click(t.row(n % 2 ? 'l5' : 'l6'))
    await fireEvent.click(t.row('l1'))
    for (let n = 0; n < 15; n++) await fireEvent.click(t.row(n % 2 ? 'l5' : 'l6'))
    expect(focusReports(t)).toHaveLength(CAP + 1)
    expect(focusReports(t).at(-1)).toBe('l6')
    t.queue.length = 0
    return t
  }

  it('a dropped focus report whose value recurs among the kept: its echo settles the kept copy', async () => {
    const t = await recurringRun()
    await t.view.rerender({ focused: 'l1' })
    await key('ArrowDown')
    expect(focusReports(t)).toEqual(['l7'])
  })

  it('a dropped selection report whose value recurs among the kept: its echo settles the kept copy', async () => {
    const t = await recurringRun()
    await t.view.rerender({ selection: new Set(['l1']) })
    await fireEvent.click(t.row('l9'), { ctrlKey: true })
    expect(t.picked()).toEqual(['l6', 'l9'])
  })
})

// Review 3's independent property test, with its model, seeds and gesture mix, run twice: with a
// host that echoes at once, and with a host that echoes each report in order after 0 to 3 gestures.
// After every step the table's own selection (its latest report, or the host's replacement) and its
// own focus (its latest focus report) must equal the model. The model's moves and anchor fallback
// step from its own focus, never from the host's possibly stale one.
const N = 40
const all = Array.from({ length: N }, (_, i) => ({ id: `r${i}`, text: `Row ${i}`, scene: `Scene ${'ABCD'[Math.floor(i / 10)]}` }))
const propColumns = [
  { key: 'text', label: 'Row', width: 'minmax(120px, 1fr)', value: (r) => r.text },
  { key: 'scene', label: 'Scene', width: '120px', value: (r) => r.scene },
]
const srt = (a) => [...a].sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)))
function rng(seed) {
  let x = seed >>> 0
  return () => {
    x ^= x << 13
    x >>>= 0
    x ^= x >>> 17
    x ^= x << 5
    x >>>= 0
    return x / 4294967296
  }
}
const STEPS = 700

describe('the Shift model holds whenever the host echoes, in order (review 3 property)', () => {
  for (const mode of ['immediate', 'late']) {
    for (const SEED of [0xbeef5eed, 0x5eedf00d]) {
      it(`${mode} echoes, seed 0x${SEED.toString(16)}, ${STEPS} steps`, async () => {
        const r = rng(SEED)
        // The delays draw from their own stream, so both modes run the same gestures.
        const delayRng = rng(SEED ^ 0x9e3779b9)
        const delay = mode === 'late' ? () => Math.floor(delayRng() * 4) : () => 0
        const pick = (l) => l[Math.floor(r() * l.length)]
        let present = [...all], hidden = new Set(), query = ''
        // What the host has given the table, and the table's own selection.
        let sel = new Set(), focus = '', kit = new Set()
        // The model's focus, and the table's latest focus report.
        let mfocus = '', kitFocus = ''
        /** @type {Array<{ due: number, selection?: Set<string>, focused?: string }>} */
        const pending = []
        let step = 0, lastDue = 0, maxPending = 0
        const enqueue = (n) => {
          lastDue = Math.max(lastDue, step + delay())
          pending.push({ ...n, due: lastDue })
          maxPending = Math.max(maxPending, pending.length)
        }
        const onselection = vi.fn((s) => {
          kit = new Set(s)
          enqueue({ selection: s })
        })
        const onfocuschange = vi.fn((f) => {
          kitFocus = f
          enqueue({ focused: f })
        })
        const props = () => ({ rows: present, rowFilter: hidden.size ? (x) => !hidden.has(x.id) : undefined, filter: query, selection: sel, focused: focus })
        const view = render(DataTable, { props: { columns: propColumns, rowKey: (x) => x.id, label: 'R', viewportHeight: 480, rowHeight: 24, overscan: 80, multiselect: true, groupBy: (x) => x.scene, onselection, onfocuschange, ...props() } })
        const grid = screen.getByRole('grid')
        const el = (id) => view.container.querySelector(`[data-ui-id="table.row.${id}"]`)
        const hd = (k) => view.container.querySelector(`[data-ui-id="table.group.${k}"]`)
        /** Delivers every echo that is due, in order, then lets the table settle. */
        const settle = async (upTo = step) => {
          for (let i = 0; i < 4; i++) {
            while (pending.length && pending[0].due <= upTo) {
              const n = pending.shift()
              if (n.selection) sel = n.selection
              if (n.focused !== undefined) focus = n.focused
              await view.rerender(props())
            }
            await view.rerender(props())
          }
        }
        const vis = () => present.filter((x) => !hidden.has(x.id) && (!query || x.scene.includes(query))).map((x) => x.id)
        const sceneOf = (id) => all.find((x) => x.id === id).scene
        let anchor = '', mbase = new Set()
        const ensure = (target) => {
          const v = vis()
          if (!v.includes(anchor)) {
            anchor = v.includes(mfocus) ? mfocus : target
            mbase = new Set(kit)
          }
        }
        const shift = (target) => {
          ensure(target)
          const v = vis(), a = v.indexOf(anchor), b = v.indexOf(target)
          const out = new Set(mbase)
          for (const id of v.slice(Math.min(a, b), Math.max(a, b) + 1)) out.add(id)
          const shown = new Set(v)
          for (const id of kit) if (!shown.has(id) && present.some((x) => x.id === id)) out.add(id)
          return out
        }
        const toggle = (s, list) => {
          const allIn = list.every((id) => s.has(id))
          const n = new Set(s)
          for (const id of list) allIn ? n.delete(id) : n.add(id)
          return n
        }
        const G = ['click', 'ctrl', 'shiftClick', 'shiftClick', 'shiftClick', 'head', 'shiftHead', 'shiftHead', 'ctrlHead', 'down', 'sDown', 'sUp', 'sHome', 'sEnd', 'sPgDn', 'sPgUp', 'cmdA', 'rowFilter', 'rowFilter', 'query', 'prune', 'replace']
        const seen = {}
        let guarded = 0, unechoed = 0
        for (step = 0; step < STEPS; step++) {
          const g = pick(G)
          seen[g] = (seen[g] ?? 0) + 1
          const v = vis(), before = new Set(kit)
          const shown = new Set(v)
          const hiddenSel = [...before].filter((id) => !shown.has(id) && present.some((x) => x.id === id))
          let exp = before
          if (v.length === 0 && !['rowFilter', 'query', 'prune', 'replace'].includes(g)) {
            await settle()
            continue
          }
          if (pending.some((n) => n.selection)) unechoed++
          if (g.startsWith('s') && g !== 'shiftHead' && hiddenSel.length) guarded++
          const page = 19, at = v.indexOf(mfocus)
          if (g === 'click') {
            const id = pick(v)
            await fireEvent.click(el(id))
            exp = new Set([id])
            mfocus = id
            anchor = id
            mbase = new Set(exp)
          } else if (g === 'ctrl') {
            const id = pick(v)
            await fireEvent.click(el(id), { ctrlKey: true })
            exp = toggle(before, [id])
            mfocus = id
            anchor = id
            mbase = new Set(exp)
          } else if (g === 'shiftClick') {
            const id = pick(v)
            exp = shift(id)
            mfocus = id
            await fireEvent.click(el(id), { shiftKey: true })
          } else if (g === 'head' || g === 'shiftHead' || g === 'ctrlHead') {
            const sc = sceneOf(pick(v)), list = v.filter((id) => sceneOf(id) === sc)
            if (g === 'head') {
              exp = new Set(list)
              mfocus = list[0]
              anchor = list[0]
              mbase = new Set(exp)
              await fireEvent.click(hd(sc))
            } else if (g === 'ctrlHead') {
              exp = toggle(before, list)
              mfocus = list[0]
              anchor = list[0]
              mbase = new Set(exp)
              await fireEvent.click(hd(sc), { ctrlKey: true })
            } else {
              ensure(list[0])
              const from = v.indexOf(anchor)
              const last = v.indexOf(list.at(-1))
              const to = from > last ? list[0] : list.at(-1)
              exp = shift(to)
              mfocus = to
              await fireEvent.click(hd(sc), { shiftKey: true })
            }
          } else if (['down', 'sDown', 'sUp', 'sHome', 'sEnd', 'sPgDn', 'sPgUp'].includes(g)) {
            const k = { down: 'ArrowDown', sDown: 'ArrowDown', sUp: 'ArrowUp', sHome: 'Home', sEnd: 'End', sPgDn: 'PageDown', sPgUp: 'PageUp' }[g]
            const n = v.length
            const to = k === 'ArrowDown' ? (at < 0 ? 0 : Math.min(n - 1, at + 1)) : k === 'ArrowUp' ? (at < 0 ? 0 : Math.max(0, at - 1)) : k === 'Home' ? 0 : k === 'End' ? n - 1 : k === 'PageDown' ? Math.min(n - 1, Math.max(0, at) + page) : Math.max(0, at - page)
            if (g === 'down') {
              exp = new Set([v[to]])
              anchor = v[to]
              mbase = new Set(exp)
            } else exp = shift(v[to])
            mfocus = v[to]
            await fireEvent.keyDown(grid, { key: k, shiftKey: g !== 'down' })
          } else if (g === 'cmdA') {
            await fireEvent.keyDown(grid, { key: 'a', ctrlKey: true })
            exp = new Set(v)
            mbase = new Set(exp)
          } else if (g === 'rowFilter') {
            hidden = hidden.size ? new Set() : new Set(Array.from({ length: 1 + Math.floor(r() * 8) }, () => pick(present).id))
          } else if (g === 'query') {
            query = query ? '' : pick(['Scene A', 'Scene B', 'Scene C', 'Scene D'])
          } else if (g === 'prune') {
            if (present.length <= 12) present = [...all]
            else {
              const gone = pick(present).id
              present = present.filter((x) => x.id !== gone)
              exp = new Set([...before].filter((id) => id !== gone))
              mbase.delete(gone)
            }
          } else if (g === 'replace') {
            // The host settles what it owes before it replaces the selection with its own.
            await settle(Infinity)
            let next
            do {
              next = new Set(present.filter(() => r() < 0.2).map((x) => x.id))
            } while (next.size === kit.size && [...next].every((id) => kit.has(id)))
            sel = next
            kit = new Set(next)
            exp = new Set(next)
            mbase = new Set(next)
          }
          // A focused row the filters hide hands focus to the next shown row in story order, else the
          // nearest before it; a focused row that left the rows keeps focus where it is.
          const vNow = vis()
          if (mfocus && vNow.length && !vNow.includes(mfocus) && present.some((x) => x.id === mfocus)) {
            const story = present.map((x) => x.id), at2 = story.indexOf(mfocus)
            mfocus = story.slice(at2 + 1).find((id) => vNow.includes(id)) ?? story.slice(0, at2).reverse().find((id) => vNow.includes(id))
          }
          await settle()
          const where = `${mode} seed ${SEED.toString(16)} step ${step} ${g}`
          expect(srt(kit), where).toEqual(srt(exp))
          expect(kitFocus, `${where} focus`).toBe(mfocus)
          if (!['click', 'cmdA', 'head', 'replace', 'prune'].includes(g) && g !== 'down') for (const id of hiddenSel) expect(kit.has(id), `${where} dropped hidden ${id}`).toBe(true)
          if (pending.length === 0) {
            expect(srt(sel), `${where} host and table agree`).toEqual(srt(kit))
            expect(focus, `${where} host and table agree on focus`).toBe(mfocus)
            const marked = [...view.container.querySelectorAll('.table__data--focus')].map((node) => node.getAttribute('data-ui-id'))
            expect(marked, `${where} focus mark`).toEqual(present.some((x) => x.id === mfocus) ? [`table.row.${mfocus}`] : [])
            const vv = vis()
            if (vv.length && present.some((x) => x.id === focus)) expect(vv.includes(focus), `${where} focus ${focus} not shown`).toBe(true)
          }
        }
        await settle(Infinity)
        expect(srt(sel), `${mode} seed ${SEED.toString(16)}: the host ends on the table's selection`).toEqual(srt(kit))
        expect(focus, `${mode} seed ${SEED.toString(16)}: the host ends on the table's focus`).toBe(kitFocus)
        console.log(`echo property ${mode} 0x${SEED.toString(16)}: steps ${STEPS}, gestures ${JSON.stringify(seen)}, guarded ${guarded}, steps with an unechoed report ${unechoed}, most pending ${maxPending}`)
        expect(Object.keys(seen).length).toBe(new Set(G).size)
        expect(guarded).toBeGreaterThan(20)
        if (mode === 'late') expect(unechoed).toBeGreaterThan(100)
      }, 240000)
    }
  }
})
