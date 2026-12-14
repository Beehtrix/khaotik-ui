<script>
  // DataTable — the desktop collection (data-layer plan K5; audit §2 item 2, §3.1
  // principle 5, §3.16, §4.1).
  //
  // Virtualised: viewport rows plus `overscan` and the one focused body row are in the
  // DOM (lib/table.js `rowWindow`), while `aria-rowcount` and `aria-rowindex` stay true
  // to the whole set. Review rendered 1,912 rows and 151,287px of DOM before this.
  //
  // One persistent selection, owned by the host: a click, ↑ ↓ PageUp PageDown Home End
  // and type-ahead ASK for a row through `onselect`; Return asks to open it. With
  // `multiselect` (khaotik-ui#192), selection is a host-owned set and focus a host-owned id,
  // each asked for on its own; ranges and ⌘A run over the row model, never the DOM. The grid is
  // one collection entry: the mounted roving row, otherwise the grid. Selection is neutral; gold is never
  // the selection (audit §3.1 principle 11).
  //
  // Fixed rows use the effective height (fine 24px, coarse at least 32px, C1), making
  // the window a pure function of the scroll offset. With `wrap`, a long cell wraps:
  // each rendered row is measured; unseen rows use the same effective estimate,
  // and the window is found over the running offsets (lib/table.js `offsetWindow`).
  import { tick, untrack } from 'svelte'
  import { MediaQuery } from 'svelte/reactivity'
  import Button from './Button.svelte'
  import Icon from './Icon.svelte'
  import { fitColumns, flattenGroups, itemOffsets, leadWindow, nextShown, offsetWindow, pruneSelection, rangeIds, rowWindow, shiftSelection, textTracks, toggleIds, trackFloor, visibleRows } from './lib/table.js'

  /**
   * @typedef {import('./lib/table.js').Column<any> & { cell?: import('svelte').Snippet<[any]> }} TableColumn
   */

  /**
   * @typedef {Object} Props
   * @property {readonly any[]} [rows] Every row. Only the window is rendered.
   * @property {readonly TableColumn[]} [columns] Column definitions; `cell` is an optional snippet that draws the cell from its row.
   * @property {(row: any) => string} [rowKey] A row's stable id; the selection and the `data-ui-id` use it.
   * @property {string} [label] The grid's accessible name.
   * @property {string} [selected] The selected row's id.
   * @property {string} [current] The current row's id, independent of selection and focus. Changes scroll it into view without taking focus; absent, unknown or filtered ids draw no mark.
   * @property {(id: string) => void} [onselect] Asked with a row's id.
   * @property {(id: string) => void} [onopen] Asked with the selected row's id on Return or double-click.
   * @property {(id: string) => void} [onspace] Asked with the visible selected row's id on unmodified Space. Opts cell controls out of Tab: the host must provide their row keyboard action. Without it, native cell focus is preserved. No playback or write is performed here.
   * @property {(row: any) => boolean} [busy] Marks a pending row visually and with aria-busy; selection and existing values stay intact.
   * @property {boolean} [openOnClick] A single click opens the row too, for a list whose rows only go somewhere. The arrow keys still only move.
   * @property {string} [filter] Rows whose any column contains this text are shown.
   * @property {{ key: string, dir: 1 | -1 } | null} [sort] The sort. Controlled when given with `onsort`.
   * @property {(sort: { key: string, dir: 1 | -1 }) => void} [onsort] Asked with the sort a header click wants.
   * @property {(row: any) => string} [groupBy] Groups rows under a header row with a count, in first-seen order.
   * @property {number} [viewportHeight] The body's height in px. 0 measures it.
   * @property {number} [rowHeight] Every row's height in px; with `wrap`, the shortest row's. Coarse pointers use at least 32px (C1); explicitly taller rows stay taller.
   * @property {boolean} [wrap] Wraps long cells in full, so rows grow to fit their text; each is measured as it renders. A column with a `subtitle` measures rows the same way, without wrapping.
   * @property {number} [overscan] Rows rendered beyond each edge of the viewport.
   * @property {string} [empty] What an empty table says instead of rendering nothing.
   * @property {{ kind: 'loading' } | { kind: 'failed', message: string } | { kind: 'loaded' }} [status] The rows' read. Only a loaded read says `empty`: a table still reading says so, and a failed read shows the host's message and Try again, so a failed read never reads as an empty story. Rows already shown stay while a re-read runs or fails; a failure is said under them.
   * @property {() => void} [onretry] Try again after a failed read. Absent, the failure shows no button.
   * @property {string} [loadingLabel] What a table still reading says.
   * @property {readonly any[]} [pinned] Rows pinned above the header, set off by a hairline: never sorted, filtered or counted with the body. They take the same columns, and the keyboard walks into them from the first row.
   * @property {'above' | 'body'} [pinnedPlacement] Provisional (Cast legibility). `body` places the pinned rows under the column header, at the top of the body, where they scroll with it and read as rows (no hairline). They render in every state: with no rows, while reading and after a failed read, before the status. They are never virtualized, so pass only a few. Default `above`.
   * @property {boolean} [truncate] Provisional (Cast legibility). `false` never cuts text: cells, headers and subtitles wrap at word boundaries (never inside a word), rows grow to fit and are measured, and each `fit` column's track is measured from its text so its floor is its widest word. Floors are measured with a canvas from the table's computed fonts (letter-spacing assumed 0) when `measureRows` or the columns change; never on scroll, sort, filter, selection, focus or `current`. The fonts are read once, when the table enters this mode, and a web font that loads later is not re-measured: a host loading one must load it before mounting the table. Without a canvas (SSR) the declared widths stand. Columns then drop by `priority` against the body's own width, and below the floor the body scrolls sideways. Default `true`, the legacy ellipsis.
   * @property {readonly any[]} [measureRows] Provisional (Cast legibility). The rows `fit` floors are measured over in a `truncate={false}` table; pass the whole unfiltered set so filtering never moves a column. Defaults to `rows` plus `pinned`.
   * @property {string} [uiId] The `data-ui-id` prefix (audit §3.14).
   * @property {boolean} [multiselect] Turns on multi-selection (khaotik-ui#192): `selection` and `focused` replace `selected`, which is then ignored. Off, the table is single-select as before.
   * @property {ReadonlySet<string>} [selection] Multi-select: the selected ids, owned by the host. Drawn as the neutral selected fill with `aria-selected`; rows hidden by a filter stay selected.
   * @property {(selection: Set<string>) => void} [onselection] Multi-select: asked with the whole next selection. Click selects a row alone, Shift extends from the anchor, ⌘-click (Ctrl off a Mac) toggles, a scene header selects its scene, ↑ ↓ PageUp PageDown Home End and type-ahead select the destination alone (with Shift they extend), and ⌘A selects every row passing the filters. Ranges and ⌘A run over the body rows only: pinned rows join by click, ⌘-click or a plain move, and a Shift move never enters them. There is no keyboard toggle for one row. A Shift range is the selection as it stood when the anchor was set (or after ⌘A or a host replacement) plus the shown rows from the anchor to the target; a range never removes a row hidden by the filters. Ids that leave `rows` are pruned once a read has loaded. The host may echo `selection` back late, as long as the echoes keep the order of the reports: each gesture builds on the table's latest report. A `selection` matching no unechoed report is the host's own replacement (an earlier report echoed after a later one included); one that only drops ids leaving `rows` in the same update is a prune. A host Select all equal to the current selection does not reset the range base the way ⌘A does. Reports the host folds into no change (a row toggled on, then off) leave the first queued, so a host `selection` equal to it before the next one is read as its echo, not adopted. Only the latest 32 unechoed reports are kept. The echo of an older one settles the oldest kept report with the same ids, if there is one, together with every report before it; only if no kept report has those ids is it the host's own replacement. Past the cap, the table may briefly follow stale echoes until the host catches up.
   * @property {string} [focused] Multi-select: the focused row's id, owned by the host. It takes the keyboard, Space and Return, and is drawn by the focus ring, or a quieter outline while the grid lacks DOM focus. The host may echo it back late, keeping the order of the reports: moves, type-ahead, Space, Return and the anchor's fallback start from the table's latest focus report, and a `focused` matching no unechoed report is the host's own move, which the table adopts. Without an echo the moves still walk on from the latest focus report while the ring stays put. Reports the host folds into no change (A, then B, then back to A) leave B's queued, so a host move to B before its next `focused` is read as that echo, not adopted. Only the latest 32 unechoed reports are kept. The echo of an older one settles the oldest kept report with the same id, if there is one, together with every report before it; only if no kept report has that id is it the host's own move. Past the cap, the table may briefly follow stale echoes until the host catches up.
   * @property {(id: string) => void} [onfocuschange] Multi-select: asked with the row focus moves to, including off a row a filter hid (the next shown row in story order, else the last).
   * @property {(row: any) => boolean} [rowFilter] Hides the rows it rejects as `filter` does, while they stay in the collection, so a host's own filters keep their selection.
   */

  /** @type {Props} */
  let {
    rows = [],
    columns = [],
    rowKey = (row) => String(row?.id ?? ''),
    label = '',
    selected = '',
    current = undefined,
    onselect = undefined,
    onopen = undefined,
    onspace = undefined,
    busy = undefined,
    openOnClick = false,
    filter = '',
    sort = null,
    onsort = undefined,
    groupBy = undefined,
    viewportHeight = 0,
    // Fine-pointer density; C1's coarse minimum is applied to every geometry calculation.
    rowHeight = 24,
    overscan = 8,
    wrap = false,
    empty = 'Nothing to show.',
    pinned = [],
    status = { kind: 'loaded' },
    onretry = undefined,
    loadingLabel = 'Reading…',
    truncate = true,
    measureRows = undefined,
    pinnedPlacement = 'above',
    uiId = 'table',
    multiselect = false,
    selection = new Set(),
    onselection = undefined,
    focused = '',
    onfocuschange = undefined,
    rowFilter = undefined,
  } = $props()

  // ⌘ toggles on a Mac, where Ctrl-click is the context menu; Ctrl elsewhere.
  const mac = /Mac|iPhone|iPad|iPod/.test(globalThis.navigator?.platform ?? '') || /Macintosh/.test(globalThis.navigator?.userAgent ?? '')
  /** @param {MouseEvent | KeyboardEvent} e */
  const toggleKey = (e) => (mac ? e.metaKey : e.ctrlKey)

  /** @type {{ key: string, dir: 1 | -1 } | null} */
  let order = $state(null)
  $effect.pre(() => {
    order = sort
  })

  const coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? new MediaQuery('(pointer: coarse)', false) : { current: false }
  const effectiveRowHeight = $derived(coarse.current ? Math.max(32, rowHeight) : rowHeight)
  let width = $state(0)
  /** The body scroller's width, which excludes a classic scrollbar: what no-truncation columns fit. */
  let bodyWidth = $state(0)
  /** No-truncation mode's text metrics, or null (legacy mode, or no canvas). */
  let measurer = $state.raw(/** @type {import('./lib/table.js').TextMeasure | null} */ (null))
  /** @type {HTMLElement | undefined} */
  let probe = $state()
  const measureSource = $derived(measureRows ?? [...pinned, ...rows])
  /** The last measure's inputs and result: a prop re-sent with the same values never re-measures. */
  let lastMeasure = { columns: /** @type {unknown} */ (null), source: /** @type {unknown} */ (null), measurer: /** @type {unknown} */ (null), out: /** @type {string[] | null} */ (null) }
  const measuredWidths = $derived.by(() => {
    const source = measureSource
    const using = measurer
    if (!using) return null
    const last = lastMeasure
    if (last.columns === columns && last.source === source && last.measurer === using) return last.out
    const out = textTracks(columns, source, using)
    lastMeasure = { columns, source, measurer: using, out }
    return out
  })
  const sized = $derived(measuredWidths ? columns.map((col, i) => ({ ...col, width: measuredWidths[i] ?? col.width })) : columns)
  /** A coarse pointer selects through a leading checkbox column; a fine pointer has none. */
  const checks = $derived(multiselect && coarse.current)
  // The checkbox track is one row high, so the columns fit in what it leaves.
  const fitted = $derived(fitColumns(sized, truncate ? width : bodyWidth, checks ? effectiveRowHeight : 0))
  let scrollTop = $state(0)
  /** How far the body has scrolled from its inline start: keeps the selection bar (khaotik-ui#208) at the visible leading edge. */
  let scrollInline = $state(0)
  let measured = $state(0)
  /** @type {HTMLDivElement | undefined} */
  let scroller = $state()

  const height = $derived(viewportHeight > 0 ? viewportHeight : measured)
  const shown = $derived(visibleRows(rowFilter ? rows.filter(rowFilter) : rows, columns, filter, order?.key ?? null, order?.dir ?? 1))
  const items = $derived(flattenGroups(shown, groupBy))
  /** Measured row heights by item key, for `wrap`; replaced whole so offsets re-derive. */
  let heights = $state.raw(/** @type {Map<string, number>} */ (new Map()))
  // Each item's key: its row id, so a measured height follows the row through a sort, with an
  // occurrence suffix on a repeat. A Go producer sends a missing id as '' and never as null, so
  // ids repeat in real payloads, and a repeated key aborts the render (khaotik-ui#94).
  const keys = $derived.by(() => {
    const seen = new Map()
    return items.map((item) => {
      const base = item.kind === 'row' ? `r:${rowKey(item.row)}` : `g:${item.key}`
      const n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      return n ? `${base}#${n}` : base
    })
  })
  /** @param {number} i */
  const itemKey = (i) => keys[i] ?? ''
  /** A column with a subtitle makes rows differ in height, so they are measured as wrapped rows are. */
  const variableRows = $derived(wrap || !truncate || columns.some((c) => c.subtitle))
  const offsets = $derived(variableRows ? itemOffsets(items.length, (i) => heights.get(itemKey(i)), effectiveRowHeight) : null)
  /** Body-pinned rows sit in the scroller above the body rows, `lead` px tall. */
  const inBody = $derived(pinnedPlacement === 'body' && pinned.length > 0)
  let lead = $state(0)
  const leadPx = $derived(inBody ? lead : 0)
  const view = $derived(leadWindow(scrollTop, height, leadPx))
  const win = $derived(offsets ? offsetWindow(offsets, view.scrollTop, view.viewportHeight, overscan) : rowWindow(view.scrollTop, view.viewportHeight, effectiveRowHeight, items.length, overscan))
  /** Item `i`'s top edge in px, within the body rows. @param {number} i */
  const topOf = (i) => (offsets ? (offsets[i] ?? 0) : i * effectiveRowHeight)
  const total = $derived(offsets ? (offsets[items.length] ?? 0) : items.length * effectiveRowHeight)

  /** @type {Map<string, number>} */
  let pending = new Map()
  let flush = 0
  /** Records a rendered row's height, batched to one update per frame. @param {HTMLElement} node @param {string} key */
  function measure(node, key) {
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      const h = node.offsetHeight
      if (!h || heights.get(key) === h) return
      pending.set(key, h)
      flush ||= requestAnimationFrame(() => {
        heights = new Map([...heights, ...pending])
        pending = new Map()
        flush = 0
      })
    })
    observer.observe(node)
    return { destroy: () => observer.disconnect() }
  }
  /** Item indices of the data rows, in order — what the keyboard walks. */
  const rowItems = $derived(items.flatMap((item, i) => (item.kind === 'row' ? [i] : [])))
  // The checkbox cell is square: one row high, so it needs no size of its own.
  const tracks = $derived([...(checks ? ['var(--table-row)'] : []), ...fitted.map((c) => c.width)].join(' '))
  const floor = $derived(trackFloor(fitted.map((c) => c.width)) + (checks ? effectiveRowHeight : 0))
  $effect(() => {
    // Measurements from a different density or column layout cannot estimate offscreen rows.
    effectiveRowHeight; tracks; width
    heights = new Map()
  })
  /**
   * A canvas measurer over the probe's computed cell, header and subtitle fonts, caching each
   * width by font and text. Null without a 2D canvas (SSR, or jsdom without a stub).
   * @param {HTMLElement} node
   */
  function createMeasurer(node) {
    const ctx = node.ownerDocument.createElement('canvas').getContext?.('2d')
    if (!ctx) return null
    const view = node.ownerDocument.defaultView
    /** @param {string} selector */
    const style = (selector) => {
      const el = node.querySelector(selector)
      return el && view ? view.getComputedStyle(el) : null
    }
    /** @param {CSSStyleDeclaration | null} s */
    const font = (s) => (s ? [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].filter(Boolean).join(' ') : '')
    const cell = style('.table__cell')
    const fonts = { cell: font(cell), header: font(style('.table__header')), subtitle: font(style('.table__subtitle')) }
    /** @type {Map<string, number>} */
    const cache = new Map()
    return {
      // Unparseable padding (jsdom resolves no custom properties) counts as 0.
      padding: (parseFloat(cell?.paddingLeft ?? '') || 0) + (parseFloat(cell?.paddingRight ?? '') || 0),
      /** @param {string} text @param {'cell' | 'header' | 'subtitle'} kind */
      width(text, kind) {
        const key = `${fonts[kind]}\u0000${text}`
        let w = cache.get(key)
        if (w === undefined) {
          ctx.font = fonts[kind]
          w = ctx.measureText(text).width
          cache.set(key, w)
        }
        return w
      },
    }
  }

  /** Derived, so a re-sent `truncate` with the same value never rebuilds the measurer. */
  const measuring = $derived(!truncate)
  $effect(() => {
    if (!measuring || !probe) {
      measurer = null
      return
    }
    const node = probe
    measurer = untrack(() => createMeasurer(node))
  })

  /** @type {HTMLElement | undefined} */
  let head = $state()
  /** @type {HTMLElement | undefined} */
  let pinnedRows = $state()

  /** @param {number} i */
  const keyAt = (i) => {
    const item = items[i]
    return item?.kind === 'row' ? rowKey(item.row) : ''
  }
  let focusedKey = $state('')
  const focusedItem = $derived(focusedKey ? keys.indexOf(focusedKey) : -1)
  const mounted = $derived.by(() => {
    const indices = Array.from({ length: win.end - win.start }, (_, n) => win.start + n)
    if (focusedItem >= 0 && !indices.includes(focusedItem)) indices.push(focusedItem)
    return indices.sort((a, b) => a - b)
  })
  /** The row the focus marks are drawn on: the selection in single-select, the host's `focused` in multi-select. */
  const focusId = $derived(multiselect ? focused : selected)
  const selectedItem = $derived(focusId === '' ? -1 : items.findIndex((item) => item.kind === 'row' && rowKey(item.row) === focusId))
  /** The focused pinned row's index, or -1. */
  const pinnedAt = $derived(focusId === '' ? -1 : pinned.findIndex((row) => rowKey(row) === focusId))
  // A host may echo `focused` back late too, so the keyboard, Space and Return, the anchor's
  // fallback and the hand-off off a hidden row start from the working focus: the kit's latest
  // focus report until the host has echoed every one, or the host's own move. The marks drawn
  // (focus ring, roving tab stop) stay the host's, as the selection fill does.
  /** The focus every gesture starts from. */
  let workingFocus = $state('')
  /** The focus reports the host has not echoed yet, oldest first, at most `UNECHOED_CAP`. */
  let unechoedFocus = /** @type {string[]} */ ([])
  // Both unechoed queues keep at most the latest 32 reports, so a host that never echoes (the
  // catalog fixture, a host that drops `focused`) cannot grow them without bound. 32 is an
  // estimate, not a measurement, of a second of a held arrow key's autorepeat; nothing below
  // depends on it. A host echoing in order with at most 32 reports outstanding never loses one.
  // The echo of a report that dropped settles the oldest kept report with the same value, if there
  // is one, together with every report before it; only if no kept report has that value is it
  // taken as the host's own. Past the cap, the table may briefly follow stale echoes until the host
  // catches up.
  const UNECHOED_CAP = 32
  /** Queues an unechoed report, dropping the oldest past the cap. @template T @param {T[]} queue @param {T} sent */
  function enqueue(queue, sent) {
    queue.push(sent)
    if (queue.length > UNECHOED_CAP) queue.splice(0, queue.length - UNECHOED_CAP)
  }
  /** The row gestures start from: the selection in single-select, the working focus in multi-select. */
  const fromId = $derived(multiselect ? workingFocus : selected)
  const fromItem = $derived(fromId === '' ? -1 : items.findIndex((item) => item.kind === 'row' && rowKey(item.row) === fromId))
  const fromPinned = $derived(fromId === '' ? -1 : pinned.findIndex((row) => rowKey(row) === fromId))
  /** @param {string} id */
  const isSelected = (id) => (multiselect ? selection.has(id) : selected !== '' && id === selected)
  const intendedTabStop = $derived(pinnedAt >= 0 ? -1 : selectedItem >= 0 ? selectedItem : (rowItems[0] ?? -1))
  const tabStop = $derived(mounted.includes(intendedTabStop) ? intendedTabStop : -1)
  const pinnedTabStop = $derived(pinnedAt >= 0 ? pinnedAt : intendedTabStop < 0 && pinned.length ? 0 : -1)
  /** An unmounted roving row must not make the collection unreachable after focus leaves. */
  const gridTabStop = $derived(tabStop < 0 && pinnedTabStop < 0)

  /** @param {TableColumn} col */
  function ariaSort(col) {
    if (order?.key !== col.key) return 'none'
    return order.dir === 1 ? 'ascending' : 'descending'
  }

  /** @param {TableColumn} col */
  function sortBy(col) {
    /** @type {{ key: string, dir: 1 | -1 }} */
    const next = { key: col.key, dir: order?.key === col.key ? (order.dir === 1 ? -1 : 1) : 1 }
    order = next
    onsort?.(next)
  }

  /** Scroll only: current following must never focus or select. @param {number} i */
  function scrollIntoView(i) {
    // In the scroller's coordinates: body-pinned rows sit above the body rows.
    const top = topOf(i) + leadPx
    const bottom = (offsets ? topOf(i + 1) : topOf(i) + effectiveRowHeight) + leadPx
    if (top < scrollTop) scrollTop = top
    else if (bottom > scrollTop + height) scrollTop = Math.max(0, bottom - height)
    if (scroller) scroller.scrollTop = scrollTop
  }

  /** Follow through the initial wrapped-row measurements, then leave user scrolling alone. @param {number} i @param {string} id */
  async function followCurrent(i, id) {
    const model = items
    scrollIntoView(i)
    if (!variableRows) return
    let before
    do {
      before = offsets
      await tick()
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (current !== id || items !== model || !scroller?.isConnected) return
      scrollIntoView(i)
    } while (before !== offsets || flush)
  }

  let lastCurrent = /** @type {string | undefined} */ (undefined)
  $effect(() => {
    const id = current
    if (id === lastCurrent) return
    lastCurrent = id
    untrack(() => {
      if (!id || pinned.some((row) => rowKey(row) === id)) return
      const i = items.findIndex((item) => item.kind === 'row' && rowKey(item.row) === id)
      if (i >= 0) void followCurrent(i, id)
    })
  })

  /** Scroll item `i` into view and focus its row once it is rendered. @param {number} i */
  async function reveal(i) {
    scrollIntoView(i)
    await tick()
    const row = scroller?.querySelector(`[data-item="${i}"]`)
    row?.focus?.()
    return Boolean(row && row === row.ownerDocument.activeElement)
  }

  /** Moves the focus mark: `onselect` in single-select, `onfocuschange` in multi-select. @param {string} id */
  function askFocus(id) {
    if (id === fromId) return
    if (!multiselect) return onselect?.(id)
    workingFocus = id
    enqueue(unechoedFocus, id)
    onfocuschange?.(id)
  }

  // Multi-select (khaotik-ui#192). The anchor and the base are the kit's alone: the host never sees
  // them. Every Shift gesture computes its selection from the base (lib/table.js `shiftSelection`)
  // and never patches the last result, so a range cannot drop a row the user did not deselect.
  let anchor = ''
  /** The selection as it stood once the anchor was set, adjusted by ⌘A, host changes and prunes. */
  let base = /** @type {Set<string>} */ (new Set())
  // A host may echo `selection` back late, so every gesture computes from the working selection:
  // the kit's latest report until the host has echoed every report, then the host's `selection`.
  /** The selection every gesture computes from. */
  let working = /** @type {ReadonlySet<string>} */ (new Set())
  /** The reports the host has not echoed yet, oldest first, at most `UNECHOED_CAP`. */
  let unechoed = /** @type {Set<string>[]} */ ([])
  /** @param {ReadonlySet<string>} a @param {ReadonlySet<string>} b */
  const sameIds = (a, b) => a.size === b.size && [...a].every((id) => b.has(id))
  /** The body rows' ids in displayed order: the row model every range and ⌘A runs over. */
  const rowIds = $derived(rowItems.map((i) => keyAt(i)))
  /** @param {Set<string>} next */
  function report(next) {
    working = next
    enqueue(unechoed, next)
    onselection?.(next)
  }
  /** Sets the anchor, capturing the base as the selection after the gesture. @param {string} id @param {ReadonlySet<string>} after */
  function setAnchor(id, after) {
    anchor = id
    base = new Set(after)
  }
  /** An anchor that left the shown rows falls back to the focused row, else `id`. @param {string} id */
  function ensureAnchor(id) {
    if (!rowIds.includes(anchor)) setAnchor(rowIds.includes(fromId) ? fromId : id, working)
    return anchor
  }
  /** @param {string} id */
  function selectOnly(id) {
    const next = new Set([id])
    setAnchor(id, next)
    report(next)
  }
  /** Shift: the base, the shown range from the anchor to `id`, and the selected rows the filters hide. @param {string} id */
  function extendTo(id) {
    const from = ensureAnchor(id)
    const shownIds = new Set(rowIds)
    const hidden = new Set(rows.map((row) => rowKey(row)).filter((key) => !shownIds.has(key)))
    report(shiftSelection(base, rangeIds(rowIds, from, id), working, hidden))
  }
  /** ⌘: removes `ids` if all are selected, otherwise adds them. @param {string[]} ids @param {string} at The new anchor. */
  function toggle(ids, at) {
    const next = toggleIds(working, ids)
    setAnchor(at, next)
    report(next)
  }

  /** A move to item `i`: selects it alone in multi-select, or extends to it with Shift. @param {number} i @param {boolean} [extend] */
  function ask(i, extend = false) {
    const id = keyAt(i)
    if (!id) return
    if (multiselect) extend ? extendTo(id) : selectOnly(id)
    askFocus(id)
    void reveal(i)
  }

  const CONTROLS = 'input, textarea, select, button, a, [contenteditable]:not([contenteditable="false"])'
  /** @param {Event} e @param {string} selector */
  const within = (e, selector) => e.target instanceof Element && Boolean(e.target.closest(selector))

  /**
   * A click on a row. Single-select asks for it, as before. Multi-select: Shift extends, ⌘ (or the
   * coarse pointer's checkbox cell) toggles, a coarse tap on text moves focus only, and a plain
   * click selects the row alone. A click on a control inside the row is the control's.
   * @param {MouseEvent} e @param {string} id @param {() => unknown} focusRow
   */
  function pick(e, id, focusRow) {
    if (!multiselect) {
      endTypeAhead()
      if (id !== selected) onselect?.(id)
      if (openOnClick) onopen?.(id)
      return
    }
    if (within(e, CONTROLS)) return
    endTypeAhead()
    const plain = !e.shiftKey && !toggleKey(e)
    if (e.shiftKey && rowIds.includes(id)) extendTo(id)
    else if (toggleKey(e) || within(e, '[data-check]')) toggle([id], id)
    else if (!checks) selectOnly(id)
    askFocus(id)
    void focusRow()
    if (plain && openOnClick) onopen?.(id)
  }

  /** A Shift-press selects rows, not a run of the page's text. @param {MouseEvent} e */
  function noTextRange(e) {
    if (multiselect && e.shiftKey) e.preventDefault()
  }

  /** The item indices of group `g`'s shown rows. @param {number} g */
  function sceneRows(g) {
    const out = []
    for (let i = g + 1; items[i]?.kind === 'row'; i += 1) out.push(i)
    return out
  }
  /** A coarse header checkbox's state. @param {number} g @returns {boolean | 'mixed'} */
  function sceneChecked(g) {
    const ids = sceneRows(g).map(keyAt)
    const n = ids.filter((id) => selection.has(id)).length
    return n === 0 ? false : n === ids.length ? true : 'mixed'
  }
  /**
   * A click on scene header `g` (multi-select only): its shown rows become the selection; Shift
   * extends to the scene's far edge from the anchor; ⌘ or the coarse checkbox adds the scene, or
   * removes it when every shown row is selected. A coarse tap on the label moves focus only.
   * @param {MouseEvent} e @param {number} g
   */
  function pickScene(e, g) {
    if (!multiselect) return
    endTypeAhead()
    // A group always holds at least one row: flattenGroups builds groups from rows.
    const scene = sceneRows(g)
    const ids = scene.map(keyAt)
    let to = /** @type {number} */ (scene[0])
    if (e.shiftKey) {
      const from = rowItems[rowIds.indexOf(ensureAnchor(ids[0]))] ?? -1
      to = /** @type {number} */ (from > /** @type {number} */ (scene.at(-1)) ? scene[0] : scene.at(-1))
      extendTo(keyAt(to))
    } else if (toggleKey(e) || within(e, '[data-check]')) toggle(ids, ids[0])
    else if (!checks) {
      const next = new Set(ids)
      setAnchor(ids[0], next)
      report(next)
    }
    askFocus(keyAt(to))
    void reveal(to)
  }

  // An incoming `selection` is one of three things, told apart by its ids, so a host may echo a copy.
  // - An echo equals an unechoed report (the earliest such): it and every earlier report are
  //   settled, and once none is left the host's selection is the working one. Echoes must keep the
  //   order of the reports; an earlier report echoed after a later one matches nothing left, so it
  //   counts as the host's own.
  // - A host prune is the working selection minus only ids that have left the rows (a host
  //   deleting rows and dropping them from `selection` in one update): those ids leave the base and
  //   the unechoed reports, and the range keeps its base.
  // - Anything else is the host's own (a Select all, an undo, a replacement): the unechoed reports
  //   are dropped, and it becomes the working selection and the base. The anchor stays.
  // One equal to the working selection changes nothing, so a host Select all that matches the
  // working selection keeps the base, where the kit's ⌘A would reset it.
  // The effect can re-run on another prop's update with the same `selection`; that one has already
  // been handled, and taking it again would read a settled echo as a replacement.
  let arrived = /** @type {ReadonlySet<string> | undefined} */ (undefined)
  $effect(() => {
    if (!multiselect) return
    const now = selection
    untrack(() => {
      if (now === arrived) return
      arrived = now
      const echoed = unechoed.findIndex((sent) => sameIds(sent, now))
      if (echoed >= 0) {
        unechoed = unechoed.slice(echoed + 1)
        if (unechoed.length === 0) working = now
        return
      }
      if (sameIds(now, working)) return
      const present = new Set([...rows, ...pinned].map((row) => rowKey(row)))
      const dropped = [...working].filter((id) => !now.has(id))
      if ([...now].every((id) => working.has(id)) && dropped.every((id) => !present.has(id))) {
        base = pruneSelection(base, present) ?? base
        unechoed = unechoed.map((sent) => pruneSelection(sent, present) ?? sent)
        working = now
        return
      }
      unechoed = []
      working = now
      base = new Set(now)
    })
  })
  // Ids that leave the collection leave the selection and the base, and the host is told; that
  // report is the kit's own, so it does not replace the base. Not while a read is in flight: a
  // table re-reading may briefly hold no rows, and that is not the rows leaving. A new `selection`
  // re-runs it, after the effect above has settled the working selection.
  $effect(() => {
    if (!multiselect || status.kind !== 'loaded') return
    const present = new Set([...rows, ...pinned].map((row) => rowKey(row)))
    void selection
    untrack(() => {
      base = pruneSelection(base, present) ?? base
      const next = pruneSelection(working, present)
      if (next) report(next)
    })
  })
  // An incoming `focused` equal to an unechoed focus report is an echo: it and every earlier
  // report settle, and once none is left the host's focus is the working one. Anything else is
  // the host's own move (an earlier report echoed after a later one included), which the table
  // adopts. As with `selection`, the effect re-runs on another prop's update with the same
  // `focused`; that one has already been handled, and taking it again would read a settled echo
  // as a host move.
  let arrivedFocus = /** @type {string | undefined} */ (undefined)
  $effect(() => {
    if (!multiselect) return
    const now = focused
    untrack(() => {
      if (now === arrivedFocus) return
      arrivedFocus = now
      const echoed = unechoedFocus.indexOf(now)
      if (echoed >= 0) {
        unechoedFocus = unechoedFocus.slice(echoed + 1)
        if (unechoedFocus.length === 0) workingFocus = now
        return
      }
      unechoedFocus = []
      workingFocus = now
    })
  })
  // A focused row a filter hid hands focus to the next shown row in story order, else the last.
  $effect(() => {
    const from = workingFocus
    if (!multiselect || !from || rowIds.includes(from)) return
    const story = rows.map((row) => rowKey(row))
    if (!story.includes(from)) return
    const next = nextShown(story, new Set(rowIds), from)
    if (next) untrack(() => askFocus(next))
  })

  /** Focus pinned row `k` without changing controlled selection. @param {number} k */
  async function focusPinned(k) {
    if (inBody && scroller) {
      scrollTop = 0
      scroller.scrollTop = 0
    }
    await tick()
    const row = grid?.querySelector(`[data-pinned="${k}"]`)
    row?.focus?.()
    return Boolean(row && row === row.ownerDocument.activeElement)
  }

  /** Select pinned row `k` (alone, in multi-select) and focus it. @param {number} k */
  async function askPinned(k) {
    const id = rowKey(pinned[k])
    if (multiselect) selectOnly(id)
    askFocus(id)
    await focusPinned(k)
  }

  /** Reveal/focus the visible selection, otherwise the first pinned/body row or empty grid. Never selects or opens. @returns {Promise<boolean>} Whether the target actually received DOM focus. */
  export async function focus() {
    if (pinnedAt >= 0) return focusPinned(pinnedAt)
    if (selectedItem >= 0) return reveal(selectedItem)
    if (pinned.length) return focusPinned(0)
    if (rowItems.length) return reveal(rowItems[0])
    await tick()
    grid?.focus()
    return Boolean(grid && grid === grid.ownerDocument.activeElement)
  }

  /** @type {HTMLDivElement | undefined} */
  let grid = $state()

  /**
   * The pinned row a key moves to, or -1 when it moves in the body. The pinned rows sit above
   * the first row: Home, or Up from the first row, walks into them; Down from the last leaves.
   * @param {string} k @param {number} at The selected body row's place in the walk, or -1.
   */
  function pinnedTarget(k, at) {
    if (pinned.length === 0) return -1
    if (k === 'Home') return 0
    if (fromPinned >= 0) {
      if (k === 'ArrowUp') return Math.max(0, fromPinned - 1)
      return k === 'ArrowDown' && fromPinned < pinned.length - 1 ? fromPinned + 1 : -1
    }
    return k === 'ArrowUp' && at === 0 ? pinned.length - 1 : -1
  }

  const MOVES = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']

  let typed = ''
  /** The row the search in progress began from. */
  let typedFrom = ''
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let typedTimer
  /** Any navigation that is not type-ahead ends the search: the next letter starts afresh (#234). */
  function endTypeAhead() {
    clearTimeout(typedTimer)
    typed = ''
  }

  /**
   * The next row after row `origin` whose first column starts with `text`, wrapping. An origin that
   * is no body row (none, or a pinned row) searches from before the first body row (#234).
   * @param {string} text @param {string} origin
   */
  function typeAhead(text, origin) {
    const first = columns[0]
    if (!first || rowItems.length === 0) return -1
    const from = rowItems.findIndex((i) => keyAt(i) === origin)
    for (let step = 1; step <= rowItems.length; step += 1) {
      const i = rowItems[(from + step) % rowItems.length]
      const item = items[i]
      if (item?.kind === 'row' && String(first.value(item.row) ?? '').toLowerCase().startsWith(text)) return i
    }
    return -1
  }

  /** @param {KeyboardEvent} e */
  function key(e) {
    if (within(e, CONTROLS)) return
    // ⌘A: every body row passing the filters, off-screen included, replacing the selection. Focus
    // and the anchor stay; the new selection becomes the base.
    if (multiselect && toggleKey(e) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a') {
      e.preventDefault()
      endTypeAhead()
      const next = new Set(rowIds)
      base = new Set(next)
      report(next)
      return
    }
    // Shift extends a move; no other modifier is the table's (and none toggles one row).
    const extend = multiselect && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && MOVES.includes(e.key)
    if (!extend && (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)) return
    if (e.key === ' ') {
      if (onspace && fromId && (fromItem >= 0 || fromPinned >= 0)) {
        e.preventDefault()
        onspace(fromId)
      }
      return
    }
    if (MOVES.includes(e.key)) endTypeAhead()
    const at = rowItems.indexOf(fromItem)
    const page = Math.max(1, Math.floor(height / effectiveRowHeight) - 1)
    /** @type {number | null} */
    let to = null
    // A Shift move stays in the body rows: pinned rows are outside every range.
    const into = extend ? -1 : pinnedTarget(e.key, at)
    if (into >= 0) {
      e.preventDefault()
      void askPinned(into)
      return
    }
    if (e.key === 'ArrowDown') to = at < 0 ? 0 : Math.min(rowItems.length - 1, at + 1)
    else if (e.key === 'ArrowUp') to = at < 0 ? 0 : Math.max(0, at - 1)
    else if (e.key === 'PageDown') to = Math.min(rowItems.length - 1, Math.max(0, at) + page)
    else if (e.key === 'PageUp') to = Math.max(0, at - page)
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = rowItems.length - 1
    else if (e.key === 'Enter') {
      if (fromId && (fromItem >= 0 || fromPinned >= 0)) {
        e.preventDefault()
        onopen?.(fromId)
      }
      return
    } else if (e.key.length === 1 && e.key !== ' ') {
      clearTimeout(typedTimer)
      if (typed === '') typedFrom = fromId
      typed += e.key.toLowerCase()
      typedTimer = setTimeout(() => (typed = ''), 700)
      // The macOS list convention (#234): one letter pressed again and again cycles on from the
      // focus; any other text refines the search from the row it began on.
      const cycling = [...typed].every((c) => c === typed[0])
      const hit = cycling ? typeAhead(typed[0], fromId) : typeAhead(typed, typedFrom)
      if (hit >= 0) ask(hit)
      return
    }
    if (to === null || rowItems.length === 0) return
    e.preventDefault()
    ask(/** @type {number} */ (rowItems[to]), extend)
  }
  /** Only a host supplying a row action opts native cell controls out of Tab. @param {HTMLElement} node */
  function cellControls(node) {
    if (!onspace) return
    /** @type {Map<Element, string | null>} */
    const original = new Map()
    const exclude = () => {
      for (const control of node.querySelectorAll('button, input, select, textarea, a[href], [tabindex], [contenteditable]')) {
        if (control.getAttribute('tabindex') === '-1') continue
        if (!original.has(control)) original.set(control, control.getAttribute('tabindex'))
        control.setAttribute('tabindex', '-1')
      }
    }
    exclude()
    const observer = new MutationObserver(exclude)
    observer.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ['tabindex', 'href', 'contenteditable'] })
    return () => {
      observer.disconnect()
      for (const [control, tabindex] of original) {
        if (tabindex === null) control.removeAttribute('tabindex')
        else control.setAttribute('tabindex', tabindex)
      }
    }
  }
</script>

{#snippet failure(/** @type {string} */ message)}
  <div class="table__failed" role="alert" data-ui-id="{uiId}.failed">
    <p>{message}</p>
    {#if onretry}<Button onclick={() => onretry?.()}>Try again</Button>{/if}
  </div>
{/snippet}

{#snippet pinnedRow(/** @type {any} */ row, /** @type {number} */ k)}
  {@const id = rowKey(row)}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div
    class="table__row table__data"
    class:table__data--selected={isSelected(id)}
    class:table__data--focus={multiselect && id === focusId}
    role="row"
    aria-rowindex={inBody ? k + 2 : k + 1}
    aria-busy={busy?.(row) || undefined}
    aria-selected={isSelected(id)}
    aria-current={current && id === current ? 'true' : undefined}
    tabindex={pinnedTabStop === k ? 0 : -1}
    data-pinned={k}
    data-ui-id="{uiId}.row.{id}"
    onmousedown={noTextRange}
    onclick={(e) => pick(e, id, () => focusPinned(k))}
    ondblclick={() => openOnClick || onopen?.(id)}>
    {@render cells(row)}
  </div>
{/snippet}

{#snippet cells(/** @type {any} */ row)}
  {#if checks}
    {@const id = rowKey(row)}
    <div class="table__cell table__check" role="gridcell" data-check>
      <span class="table__box" role="checkbox" aria-checked={selection.has(id)} aria-label="Select {columns[0]?.value(row) ?? id}">{#if selection.has(id)}<Icon name="check" />{/if}</span>
    </div>
  {/if}
  {#each fitted as col, n (col.key)}
    <div class="table__cell" class:table__cell--end={col.align === 'end'} role="gridcell" {@attach cellControls}>
      {#if n === 0 && busy?.(row)}<span class="table__busy" data-busy aria-hidden="true"><Icon name="circle-notch" /></span>{/if}
      {#if col.cell}{@render col.cell(row)}{:else}{col.value(row) ?? ''}{/if}
      {#if col.subtitle?.(row)}<span class="table__subtitle" data-subtitle>{col.subtitle(row)}</span>{/if}
    </div>
  {/each}
{/snippet}

<div
  class="table"
  class:table--wrap={wrap}
  class:table--measured={variableRows}
  class:table--no-truncate={!truncate}
  role="grid"
  aria-label={label}
  aria-rowcount={pinned.length + items.length + 1}
  aria-colcount={fitted.length + (checks ? 1 : 0)}
  aria-multiselectable={multiselect ? 'true' : undefined}
  data-ui-id={uiId}
  style:--table-cols={tracks}
  style:--table-floor="{floor}px"
  style:--table-row={`${effectiveRowHeight}px`}
  style:--table-scroll-inline="{scrollInline}px"
  bind:clientWidth={width}
  tabindex={gridTabStop ? 0 : -1}
  bind:this={grid}
  onfocusin={(e) => {
    const row = e.target instanceof Element ? e.target.closest('[data-item]') : null
    focusedKey = row ? itemKey(Number(row.getAttribute('data-item'))) : ''
  }}
  onfocusout={(e) => {
    // Native Tab checkpoints microtasks before focusin; relatedTarget already names an internal transfer.
    if (e.relatedTarget instanceof Node && grid?.contains(e.relatedTarget)) return
    queueMicrotask(() => {
      if (!grid?.contains(grid.ownerDocument.activeElement)) focusedKey = ''
    })
  }}
  onkeydown={key}>
  {#if !truncate}
    <!-- The fonts the floors are measured in, read once from the real cell, header and subtitle rules. -->
    <div class="table__probe" aria-hidden="true" inert bind:this={probe}>
      <span class="table__header">M</span><span class="table__cell">M</span><span class="table__subtitle">M</span>
    </div>
  {/if}
  {#if pinned.length && !inBody}
    <div class="table__pinned" role="rowgroup" bind:this={pinnedRows}>
      {#each pinned as row, k (rowKey(row))}{@render pinnedRow(row, k)}{/each}
    </div>
  {/if}
  <div class="table__head" role="rowgroup" bind:this={head}>
    <div class="table__row" role="row" aria-rowindex={inBody ? 1 : pinned.length + 1}>
      {#if checks}<div class="table__header" role="columnheader"><span class="visually-hidden">Selected</span></div>{/if}
      {#each fitted as col (col.key)}
        <div class="table__header" class:table__cell--end={col.align === 'end'} role="columnheader" aria-sort={ariaSort(col)} data-ui-id="{uiId}.header.{col.key}">
          {#if col.sortable === false}
            {#if col.labelHidden}<span class="visually-hidden">{col.label}</span>{:else}{col.label}{/if}
          {:else}
            <button type="button" class="table__sort" tabindex="-1" onclick={() => sortBy(col)}>
              {#if col.labelHidden}<span class="visually-hidden">{col.label}</span>{:else}{col.label}{/if}{#if order?.key === col.key}<span aria-hidden="true">{order.dir === 1 ? ' ▴' : ' ▾'}</span>{/if}
            </button>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <div
    class="table__body"
    role="rowgroup"
    data-body
    data-scroller
    tabindex="-1"
    bind:this={scroller}
    bind:clientHeight={measured}
    bind:clientWidth={bodyWidth}
    style:height={viewportHeight > 0 ? `${viewportHeight}px` : undefined}
    onscroll={(e) => {
      scrollTop = e.currentTarget.scrollTop
      // Negative in a right-to-left body; the bar is placed from the inline start either way.
      scrollInline = Math.abs(e.currentTarget.scrollLeft)
      // The header and the pinned rows sit outside the scroller; they follow it sideways.
      // Body-pinned rows scroll with the body; only rows pinned above need following.
      if (head) head.scrollLeft = e.currentTarget.scrollLeft
      if (pinnedRows && !inBody) pinnedRows.scrollLeft = e.currentTarget.scrollLeft
    }}>
    {#if inBody}
      <!-- Before every status branch, so the pinned rows show with no rows, reading or failed. -->
      <div class="table__lead" role="none" bind:offsetHeight={lead}>
        {#each pinned as row, k (rowKey(row))}{@render pinnedRow(row, k)}{/each}
      </div>
    {/if}{#if items.length === 0 && status.kind === 'loading'}
      <p class="table__empty" role="status">{loadingLabel}</p>
    {:else if items.length === 0 && status.kind === 'failed'}
      {@render failure(status.message)}
    {:else if items.length === 0}
      <p class="table__empty">{empty}</p>
    {:else}
      <div class="table__spacer" style:height="{total}px">
        <div class="table__window">
          {#each mounted as i (itemKey(i))}
            {@const item = items[i]}
            {#if item.kind === 'group'}
              <!-- A scene header is the pointer's way to select its scene; the keyboard selects
                   through ranges and ⌘A (khaotik-ui#192). -->
              <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
              <div class="table__row table__group" class:table__group--checks={checks} style:top="{topOf(i)}px" use:measure={itemKey(i)} role="row" aria-rowindex={pinned.length + i + 2} data-ui-id="{uiId}.group.{item.key}" onmousedown={noTextRange} onclick={(e) => pickScene(e, i)}>
                {#if checks}
                  {@const state = sceneChecked(i)}
                  <div class="table__cell table__check" role="gridcell" data-check>
                    <span class="table__box" class:table__box--mixed={state === 'mixed'} role="checkbox" aria-checked={state} aria-label="Select {item.label}">{#if state === true}<Icon name="check" />{/if}</span>
                  </div>
                {/if}
                <div class="table__cell table__group-cell" role="gridcell" aria-colspan={fitted.length}>
                  <span>{item.label}</span> <span class="table__count">{item.count}</span>
                </div>
              </div>
            {:else}
              {@const id = rowKey(item.row)}
              <!-- The grid owns the keyboard (role="grid" with onkeydown and a roving tabindex);
                   a row's click is the pointer's shortcut to the same selection. -->
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <div
                class="table__row table__data"
                style:top="{topOf(i)}px"
                use:measure={itemKey(i)}
                class:table__data--selected={isSelected(id)}
                class:table__data--focus={multiselect && id === focusId}
                role="row"
                aria-rowindex={pinned.length + i + 2}
                aria-busy={busy?.(item.row) || undefined}
                aria-selected={isSelected(id)}
                aria-current={current && id === current ? 'true' : undefined}
                tabindex={i === tabStop ? 0 : -1}
                data-item={i}
                data-ui-id="{uiId}.row.{id}"
                onmousedown={noTextRange}
                onclick={(e) => pick(e, id, () => reveal(i))}
                ondblclick={() => openOnClick || onopen?.(id)}>
                {@render cells(item.row)}
              </div>
            {/if}
          {/each}
        </div>
      </div>
      <!-- A re-read that failed keeps the rows it has, and says so under them: after the spacer,
           so no row's offset moves, and stuck to the bottom of the view. -->
      {#if status.kind === 'failed'}{@render failure(status.message)}{/if}
    {/if}
  </div>
</div>

<style>
  .table {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    flex: 1;
    font-size: var(--data-md-size);
    color: var(--text-primary);
    outline: none;
    /* The table's layers paint as one box at z 0 in the host's context (#116): the rows'
       selection bar and current mark sit at z-index 1. */
    isolation: isolate;
  }
  .table__pinned {
    flex: none;
    overflow: hidden;
    border-bottom: var(--size-stroke-hairline) solid var(--border-default);
  }
  .table__lead {
    min-width: var(--table-floor, 0);
  }
  .table__head {
    flex: none;
    overflow: hidden;
    border-bottom: var(--size-stroke-hairline) solid var(--border-default);
  }
  .table__body {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
  .table__spacer {
    position: relative;
    min-width: var(--table-floor, 0);
  }
  .table__window {
    position: absolute;
    inset: 0 0 auto 0;
    min-width: var(--table-floor, 0);
  }
  .table__window > .table__row {
    position: absolute;
    inset-inline: 0;
  }
  .table__row {
    display: grid;
    grid-template-columns: var(--table-cols);
    /* Never narrower than the columns: below that the body scrolls sideways, the header following. */
    min-width: var(--table-floor, 0);
    height: var(--table-row);
    align-items: center;
  }
  .table__header,
  .table__cell {
    padding: 0 var(--spacing-xs);
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* Wrapped rows grow to fit their text; a single line keeps the effective minimum. A
     table with subtitles grows only the rows that have one, and its cells do not wrap. */
  .table--measured .table__row {
    height: auto;
    min-height: var(--table-row);
  }
  .table--measured .table__cell:not(:has(:global(button))) {
    padding-block: calc((var(--table-row) - 1lh) / 2);
  }
  .table__subtitle {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: var(--caption-size);
    color: var(--text-secondary);
  }
  .table--wrap .table__row {
    height: auto;
    min-height: var(--table-row);
    align-items: start;
  }
  .table--wrap .table__cell {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  /* No-truncation mode (Cast legibility): text wraps at spaces and after a hyphen, never inside a
     word and never under an ellipsis, because each fit column is floored at its widest word.
     Rows grow and are top-aligned. Placed after `.table--wrap`, so it wins when both are set. */
  .table--no-truncate .table__row {
    height: auto;
    min-height: var(--table-row);
    align-items: start;
  }
  .table--no-truncate .table__head .table__row {
    align-items: center;
  }
  .table--no-truncate .table__header,
  .table--no-truncate .table__cell,
  .table--no-truncate .table__subtitle {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    overflow-wrap: normal;
    word-break: normal;
  }
  /* A hidden header label (EngineDetails' recipe, kept local): named, never drawn. */
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .table__probe {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
    visibility: hidden;
    pointer-events: none;
  }
  .table__cell:has(:global(button)) {
    position: relative;
    align-self: stretch;
    padding: 0;
  }
  /* The table owns cell geometry, ahead of a kit control's standalone variant sizing. */
  .table .table__cell :global(button) {
    width: 100%;
    height: 100%;
    min-height: 0;
    min-width: 0;
    border-radius: 0;
    box-sizing: border-box;
  }
  .table__busy {
    display: inline-block;
    margin-inline-end: var(--spacing-2xs);
    color: var(--text-secondary);
  }
  /* A glyph cell's pending mark must not push its full-cell button onto a clipped line. */
  .table__cell:has(:global(button)) .table__busy {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    margin: 0;
    font-size: var(--caption-size);
    pointer-events: none;
  }
  .table__cell--end {
    text-align: end;
    /* D57's tabular numeral token has not landed (harvest gap 7). */
    font-variant-numeric: tabular-nums;
  }
  .table__header {
    font-size: var(--caption-size);
    color: var(--text-secondary);
  }
  .table__sort {
    all: unset;
    cursor: default;
  }
  .table__data {
    position: relative;
    cursor: default;
    outline: none;
    /* INTERIM (khaotik-ui#208, K 2026-12-14): the bar and the current mark paint above cell
       content. Each row is its own stacking context, so they never paint over anything
       outside the row: the sticky failure notice, host overlays. */
    isolation: isolate;
  }
  /* Each cell is its own stacking context, so host content, whatever its z-index, stays
     below the row's marks. */
  .table__data > .table__cell {
    isolation: isolate;
  }
  /* A neutral dashed inset stays distinct from selection fill and the solid focus ring. */
  .table__data[aria-current='true']::after {
    content: '';
    position: absolute;
    inset: var(--size-stroke-focus);
    border: var(--size-stroke-hairline) dashed var(--text-secondary);
    pointer-events: none;
    /* Same layer as the bar and later in tree order, so the current mark stays above it. */
    z-index: 1;
  }
  /* Neutral selection on an existing surface while harvest gap 12 is open.
     INTERIM (khaotik-ui#208, K 2026-12-14): that surface is about 1.1:1 against its
     ground, so a selected row also carries a leading bar in --text-secondary. When
     Andrew sets surface-selected (harvest gap 12), he decides whether the bar stays. */
  .table__data--selected {
    background: var(--surface-raised);
  }
  /* Multi-select's focused row while the grid lacks DOM focus: a quieter solid hairline, so the
     subject stays findable. The DOM-focus ring below replaces it. */
  .table__data--focus {
    box-shadow: inset 0 0 0 var(--size-stroke-hairline) var(--text-secondary);
  }
  /* The bar is paint only, full height, on the inline-start edge of every row with
     aria-selected="true", single- or multi-select, pinned or body. It is offset by the body's
     sideways scroll, so it stays at the visible leading edge, and abutting rows join into one
     unbroken bar. It covers the blurred-focus hairline's leading edge; the current mark (::after)
     is drawn above it. */
  .table__data[aria-selected='true']::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline-start: var(--table-scroll-inline, 0px);
    inline-size: var(--size-stroke-focus);
    background: var(--text-secondary);
    pointer-events: none;
    z-index: 1;
  }
  .table:focus-visible,
  .table__data:focus-visible {
    box-shadow: inset 0 0 0 var(--size-stroke-focus) var(--text-primary);
  }
  /* Immediately inside the DOM-focus ring, so the ring never hides it. */
  .table__data:focus-visible[aria-selected='true']::before {
    inset-inline-start: calc(var(--table-scroll-inline, 0px) + var(--size-stroke-focus));
  }
  @media (forced-colors: active) {
    /* INTERIM (khaotik-ui#208, K 2026-12-14): the bar in the system Highlight; the row stays forced. */
    .table__data[aria-selected='true']::before {
      background: Highlight;
    }
    /* Forced colours drops box-shadow, so the focus marks are system-colour outlines, same insets. */
    .table__data--focus {
      outline: var(--size-stroke-hairline) solid CanvasText;
      outline-offset: calc(-1 * var(--size-stroke-hairline));
    }
    .table:focus-visible,
    .table__data:focus-visible {
      outline: var(--size-stroke-focus) solid CanvasText;
      outline-offset: calc(-1 * var(--size-stroke-focus));
    }
  }
  .table__group {
    grid-template-columns: 1fr;
    color: var(--text-secondary);
    font-size: var(--caption-size);
    font-weight: 600;
  }
  .table__group--checks {
    grid-template-columns: var(--table-row) 1fr;
  }
  /* The coarse pointer's checkbox: the whole cell is the hit area. Neutral, never gold. */
  .table__check {
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: stretch;
    padding: 0;
  }
  .table__box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1lh;
    block-size: 1lh;
    box-sizing: border-box;
    border: var(--size-stroke-hairline) solid var(--text-secondary);
    border-radius: var(--radius-sm);
    font-size: var(--caption-size);
    pointer-events: none;
  }
  .table__box[aria-checked='true'] {
    background: var(--text-primary);
    border-color: var(--text-primary);
    color: var(--surface-base);
  }
  .table__box--mixed::after {
    content: '';
    inline-size: 50%;
    block-size: var(--size-stroke-focus);
    background: var(--text-primary);
  }
  .table__count {
    margin-left: var(--spacing-xs);
    font-weight: 400;
    font-variant-numeric: tabular-nums;
  }
  .table__failed {
    position: sticky;
    bottom: 0;
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm);
    background: var(--surface-base);
    border-top: var(--size-stroke-hairline) solid var(--border-default);
    color: var(--text-primary);
  }
  .table__failed p {
    margin: 0;
    flex: 1;
    min-width: 0;
  }
  .table__empty {
    margin: 0;
    padding: var(--spacing-sm);
    color: var(--text-secondary);
  }
</style>
