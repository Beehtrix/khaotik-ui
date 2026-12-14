<script>
  // DataTable — the desktop collection (data-layer plan K5; audit §2 item 2, §3.1
  // principle 5, §3.16, §4.1).
  //
  // Virtualised: viewport rows plus `overscan` and the one focused body row are in the
  // DOM (lib/table.js `rowWindow`), while `aria-rowcount` and `aria-rowindex` stay true
  // to the whole set. Review rendered 1,912 rows and 151,287px of DOM before this.
  //
  // One persistent selection, owned by the host: a click, ↑ ↓ PageUp PageDown Home End
  // and type-ahead ASK for a row through `onselect`; Return asks to open it. The grid is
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
  import { fitColumns, flattenGroups, itemOffsets, leadWindow, offsetWindow, rowWindow, textTracks, trackFloor, visibleRows } from './lib/table.js'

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
  } = $props()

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
  const fitted = $derived(fitColumns(sized, truncate ? width : bodyWidth))
  let scrollTop = $state(0)
  let measured = $state(0)
  /** @type {HTMLDivElement | undefined} */
  let scroller = $state()

  const height = $derived(viewportHeight > 0 ? viewportHeight : measured)
  const shown = $derived(visibleRows(rows, columns, filter, order?.key ?? null, order?.dir ?? 1))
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
  const tracks = $derived(fitted.map((c) => c.width).join(' '))
  const floor = $derived(trackFloor(fitted.map((c) => c.width)))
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
  const selectedItem = $derived(selected === '' ? -1 : items.findIndex((item) => item.kind === 'row' && rowKey(item.row) === selected))
  /** The selected pinned row's index, or -1. */
  const pinnedAt = $derived(selected === '' ? -1 : pinned.findIndex((row) => rowKey(row) === selected))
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

  /** @param {number} i */
  function ask(i) {
    const id = keyAt(i)
    if (!id) return
    if (id !== selected) onselect?.(id)
    void reveal(i)
  }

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

  /** Select pinned row `k` and focus it. @param {number} k */
  async function askPinned(k) {
    const id = rowKey(pinned[k])
    if (id !== selected) onselect?.(id)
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
    if (pinnedAt >= 0) {
      if (k === 'ArrowUp') return Math.max(0, pinnedAt - 1)
      return k === 'ArrowDown' && pinnedAt < pinned.length - 1 ? pinnedAt + 1 : -1
    }
    return k === 'ArrowUp' && at === 0 ? pinned.length - 1 : -1
  }

  let typed = ''
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let typedTimer

  /** The next row after the selection whose first column starts with `text`, wrapping. @param {string} text */
  function typeAhead(text) {
    const first = columns[0]
    if (!first || rowItems.length === 0) return -1
    const from = Math.max(0, rowItems.indexOf(selectedItem))
    for (let step = 1; step <= rowItems.length; step += 1) {
      const i = rowItems[(from + step) % rowItems.length]
      const item = items[i]
      if (item?.kind === 'row' && String(first.value(item.row) ?? '').toLowerCase().startsWith(text)) return i
    }
    return -1
  }

  /** @param {KeyboardEvent} e */
  function key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    if (e.target instanceof Element && e.target.closest('input, textarea, select, button, a, [contenteditable]:not([contenteditable="false"])')) return
    if (e.key === ' ') {
      if (onspace && selected && (selectedItem >= 0 || pinnedAt >= 0)) {
        e.preventDefault()
        onspace(selected)
      }
      return
    }
    const at = rowItems.indexOf(selectedItem)
    const page = Math.max(1, Math.floor(height / effectiveRowHeight) - 1)
    /** @type {number | null} */
    let to = null
    const into = pinnedTarget(e.key, at)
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
      if (selected && (selectedItem >= 0 || pinnedAt >= 0)) {
        e.preventDefault()
        onopen?.(selected)
      }
      return
    } else if (e.key.length === 1 && e.key !== ' ') {
      clearTimeout(typedTimer)
      typed += e.key.toLowerCase()
      typedTimer = setTimeout(() => (typed = ''), 700)
      const hit = typeAhead(typed)
      if (hit >= 0) ask(hit)
      return
    }
    if (to === null || rowItems.length === 0) return
    e.preventDefault()
    ask(/** @type {number} */ (rowItems[to]))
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
    class:table__data--selected={selected !== '' && id === selected}
    role="row"
    aria-rowindex={inBody ? k + 2 : k + 1}
    aria-busy={busy?.(row) || undefined}
    aria-selected={selected !== '' && id === selected}
    aria-current={current && id === current ? 'true' : undefined}
    tabindex={pinnedTabStop === k ? 0 : -1}
    data-pinned={k}
    data-ui-id="{uiId}.row.{id}"
    onclick={() => {
      if (id !== selected) onselect?.(id)
      if (openOnClick) onopen?.(id)
    }}
    ondblclick={() => openOnClick || onopen?.(id)}>
    {@render cells(row)}
  </div>
{/snippet}

{#snippet cells(/** @type {any} */ row)}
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
  aria-colcount={fitted.length}
  data-ui-id={uiId}
  style:--table-cols={tracks}
  style:--table-floor="{floor}px"
  style:--table-row={`${effectiveRowHeight}px`}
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
              <div class="table__row table__group" style:top="{topOf(i)}px" use:measure={itemKey(i)} role="row" aria-rowindex={pinned.length + i + 2} data-ui-id="{uiId}.group.{item.key}">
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
                class:table__data--selected={selected !== '' && id === selected}
                role="row"
                aria-rowindex={pinned.length + i + 2}
                aria-busy={busy?.(item.row) || undefined}
                aria-selected={selected !== '' && id === selected}
                aria-current={current && id === current ? 'true' : undefined}
                tabindex={i === tabStop ? 0 : -1}
                data-item={i}
                data-ui-id="{uiId}.row.{id}"
                onclick={() => {
                  if (id !== selected) onselect?.(id)
                  if (openOnClick) onopen?.(id)
                }}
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
  }
  /* A neutral dashed inset stays distinct from selection fill and the solid focus ring. */
  .table__data[aria-current='true']::after {
    content: '';
    position: absolute;
    inset: var(--size-stroke-focus);
    border: var(--size-stroke-hairline) dashed var(--text-secondary);
    pointer-events: none;
  }
  /* Neutral selection on an existing surface while harvest gap 12 is open. */
  .table__data--selected {
    background: var(--surface-raised);
  }
  .table:focus-visible,
  .table__data:focus-visible {
    box-shadow: inset 0 0 0 var(--size-stroke-focus) var(--text-primary);
  }
  .table__group {
    grid-template-columns: 1fr;
    color: var(--text-secondary);
    font-size: var(--caption-size);
    font-weight: 600;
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
