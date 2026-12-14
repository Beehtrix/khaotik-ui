// DataTable's pure parts (data-layer plan K5), carried from the khaos-app desktop
// prototype's `table.ts` (`Column`, `visibleRows`) and joined by the row window that
// virtualises the table, and by grouping.

/**
 * One column. `value` drives filtering, sorting and the default cell.
 *
 * @template T
 * @typedef {Object} Column
 * @property {string} key
 * @property {string} label
 * @property {string} width A CSS grid track, such as `56px` or `minmax(120px, 1fr)`.
 * @property {'end'} [align] `end` right-aligns the column, for numbers.
 * @property {(row: T) => string | number | null | undefined} value
 * @property {boolean} [sortable] False turns sorting off for this column. Sortable by default.
 * @property {number} [priority] Positive values allow the column to drop when its tracks do not fit, highest first. Omitted or zero columns always stay; dropped values remain searchable and sortable.
 * @property {(row: T) => string | null | undefined} [subtitle] A second, quieter line under the cell, for the rows that have one. Filtered on, never sorted on.
 * @property {'content' | 'fill'} [fit] Provisional (Cast legibility). Only in a `truncate={false}` table: the track is measured from the column's text. `content` gives `minmax(widest word, widest whole value)`; `fill` gives `minmax(the larger of the widest word and the declared px minimum, 1fr)`. Without it the declared `width` stands.
 * @property {number} [fitInset] Provisional (Cast legibility). Px added to a `fit` column's measured widths, for a cell that draws more than its text, such as a glyph beside a name.
 * @property {boolean} [labelHidden] Provisional (Cast legibility). The header draws no text but keeps `label` as visually hidden text, so a glyph column (Play, Current voice) is still named; a sortable one names its sort button the same way. The label is never measured.
 */

/**
 * The rows whose any column value contains `query` (case-insensitive), sorted by the
 * column `sortKey` in direction `dir`. Numbers sort as numbers, text by locale with
 * numeric collation, and an unknown key leaves the order alone.
 *
 * @template T
 * @param {readonly T[]} rows
 * @param {readonly Column<T>[]} columns
 * @param {string} query
 * @param {string | null} sortKey
 * @param {1 | -1} dir
 * @returns {T[]}
 */
export function visibleRows(rows, columns, query, sortKey, dir) {
  const q = query.trim().toLowerCase()
  const out = q ? rows.filter((r) => columns.some((c) => [c.value(r), c.subtitle?.(r)].some((v) => String(v ?? '').toLowerCase().includes(q)))) : [...rows]
  const col = columns.find((c) => c.key === sortKey)
  if (!col) return out
  return out.sort((a, b) => {
    const x = col.value(a) ?? ''
    const y = col.value(b) ?? ''
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * dir
  })
}

/**
 * Which rows to render: the ones in the viewport plus `overscan` on each side,
 * as `[start, end)` over a list of `count` rows of equal height.
 *
 * @param {number} scrollTop
 * @param {number} viewportHeight
 * @param {number} rowHeight
 * @param {number} count
 * @param {number} overscan
 * @returns {{ start: number, end: number }}
 */
export function rowWindow(scrollTop, viewportHeight, rowHeight, count, overscan) {
  if (count <= 0 || rowHeight <= 0) return { start: 0, end: 0 }
  const first = Math.min(count, Math.max(0, Math.floor(scrollTop / rowHeight)))
  const visible = Math.ceil(Math.max(0, viewportHeight) / rowHeight)
  return { start: Math.max(0, first - overscan), end: Math.min(count, first + visible + overscan) }
}

/**
 * @template T
 * @typedef {{ kind: 'group', key: string, label: string, count: number } | { kind: 'row', row: T }} TableItem
 */

/**
 * The rows as one list with a header item before each group, groups in the order
 * their first row appears. Without `groupBy` every item is a row.
 *
 * @template T
 * @param {readonly T[]} rows
 * @param {((row: T) => string) | undefined} groupBy
 * @returns {TableItem<T>[]}
 */
export function flattenGroups(rows, groupBy) {
  if (!groupBy) return rows.map((row) => ({ kind: 'row', row }))
  /** @type {Map<string, T[]>} */
  const groups = new Map()
  for (const row of rows) {
    const key = groupBy(row)
    const list = groups.get(key)
    if (list) list.push(row)
    else groups.set(key, [row])
  }
  /** @type {TableItem<T>[]} */
  const out = []
  for (const [key, list] of groups) {
    out.push({ kind: 'group', key, label: key, count: list.length })
    for (const row of list) out.push({ kind: 'row', row })
  }
  return out
}

/**
 * Each item's top edge, and the total height last: `count + 1` running offsets over rows
 * whose heights differ (DataTable `wrap`). A row not yet measured counts as `estimate`.
 *
 * @param {number} count
 * @param {(i: number) => number | undefined} heightAt A measured height, or undefined.
 * @param {number} estimate
 * @returns {Float64Array}
 */
export function itemOffsets(count, heightAt, estimate) {
  const out = new Float64Array(Math.max(0, count) + 1)
  for (let i = 0; i < count; i += 1) out[i + 1] = out[i] + (heightAt(i) ?? estimate)
  return out
}

/**
 * Which rows to render over running `offsets` (from `itemOffsets`): the rows the viewport
 * crosses plus `overscan` on each side, as `[start, end)`. Binary search, so a scroll costs
 * O(log n) however long the list.
 *
 * @param {Float64Array} offsets
 * @param {number} scrollTop
 * @param {number} viewportHeight
 * @param {number} overscan
 * @returns {{ start: number, end: number }}
 */
export function offsetWindow(offsets, scrollTop, viewportHeight, overscan) {
  const count = offsets.length - 1
  if (count <= 0 || viewportHeight <= 0) return { start: 0, end: 0 }
  /** The first item whose top is above `y`'s next item: the last i with offsets[i] <= y. @param {number} y */
  const at = (y) => {
    let lo = 0
    let hi = count - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (offsets[mid] <= y) lo = mid
      else hi = mid - 1
    }
    return lo
  }
  const first = at(Math.max(0, scrollTop))
  const last = at(Math.max(0, scrollTop + viewportHeight - 1))
  return { start: Math.max(0, first - overscan), end: Math.min(count, last + 1 + overscan) }
}

/**
 * The narrowest the columns can go, in px: each track's minimum summed. A `minmax(Npx, …)` or a
 * plain `Npx` track counts N; `fr`, `auto` and anything else count 0. Below this width the body
 * scrolls sideways and the header follows, instead of the table widening the page.
 * @param {readonly string[]} widths The columns' CSS grid tracks.
 * @returns {number}
 */
export function trackFloor(widths) {
  return widths.reduce((sum, width) => {
    const px = /^\s*(?:minmax\(\s*)?(\d+(?:\.\d+)?)px/.exec(width ?? '')
    return sum + (px ? Number(px[1]) : 0)
  }, 0)
}

/**
 * Fit optional columns to a measured width, preserving definition order and mandatory columns.
 * Before measurement (width 0), render every column. All original definitions still drive reads.
 * @template {Column<any>} T
 * @param {readonly T[]} columns
 * @param {number} width
 * @param {number} [reserved] Px of the width taken by tracks that are not columns (DataTable's coarse checkbox).
 * @returns {T[]}
 */
export function fitColumns(columns, width, reserved = 0) {
  const shown = new Set(columns)
  const optional = columns.filter((col) => (col.priority ?? 0) > 0).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
  for (const col of optional) {
    if (width <= 0 || trackFloor([...shown].map((c) => c.width)) + reserved <= width) break
    shown.delete(col)
  }
  return columns.filter((col) => shown.has(col))
}

/**
 * Text metrics for `textTracks`: a px width for a string in the cell, header or subtitle
 * font, and the inline padding (both sides) a cell adds. Letter-spacing is assumed 0.
 * @typedef {Object} TextMeasure
 * @property {(text: string, font: 'cell' | 'header' | 'subtitle') => number} width
 * @property {number} [padding]
 */

// Breaking whitespace only: space, tab, the line breaks and U+2000-U+200A except U+2007.
// U+00A0, U+202F and U+2007 never split, as the browser keeps them unbroken.
const BREAKING_SPACE = /[ \t\n\r\f\u2028\u2029\u2000-\u2006\u2008-\u200A]+/
// After a hyphen (or U+2010) only when a letter follows: "Easy-going" breaks, "30-40" never does.
const HYPHEN_BREAK = /(?<=[-\u2010])(?=\p{L})/u

/**
 * The pieces a line of text may break into, a subset of the browser's break opportunities, so
 * the widest piece is never narrower than the browser needs.
 * @param {string} text
 * @returns {string[]}
 */
export function textTokens(text) {
  return String(text).split(BREAKING_SPACE).flatMap((word) => (word ? word.split(HYPHEN_BREAK) : []))
}

/**
 * Each column's CSS grid track, measured from its text for `fit` columns (DataTable's
 * no-truncation mode), and declared for the rest. The floor is the widest unbreakable piece
 * across every row, the header (with the sort arrow when sortable) and any subtitle, so no
 * word is ever cut; end-aligned columns measure each digit as `0`, as tabular figures draw.
 * Without a measurer every declared width stands.
 * @template T
 * @param {readonly Column<T>[]} columns
 * @param {readonly T[]} rows
 * @param {TextMeasure | null | undefined} measure
 * @returns {string[]}
 */
export function textTracks(columns, rows, measure) {
  if (!measure) return columns.map((col) => col.width)
  const padding = Number.isFinite(measure.padding) ? Number(measure.padding) : 0
  return columns.map((col) => {
    if (!col.fit) return col.width
    let floor = 0
    let content = 0
    /** @param {unknown} raw @param {'cell' | 'header' | 'subtitle'} font */
    const take = (raw, font) => {
      if (raw === null || raw === undefined || raw === '') return
      const text = col.align === 'end' && font === 'cell' ? String(raw).replace(/[0-9]/g, '0') : String(raw)
      for (const token of textTokens(text)) floor = Math.max(floor, measure.width(token, font))
      content = Math.max(content, measure.width(text, font))
    }
    if (!col.labelHidden) take(col.sortable === false ? col.label : `${col.label} ▾`, 'header')
    for (const row of rows) {
      take(col.value(row), 'cell')
      if (col.subtitle) take(col.subtitle(row), 'subtitle')
    }
    const px = (/** @type {number} */ w) => Math.ceil(w + padding + (col.fitInset ?? 0)) + 1
    if (col.fit === 'fill') return `minmax(${Math.max(px(floor), trackFloor([col.width]))}px, 1fr)`
    return `minmax(${px(floor)}px, ${px(Math.max(floor, content))}px)`
  })
}

/**
 * The body rows' own scroll offset and visible height when a block of `lead` px (DataTable's
 * body-pinned rows) sits above them inside the same scroller: the block scrolls away first,
 * and while any of it shows, it takes that much of the viewport.
 * @param {number} scrollTop The scroller's offset.
 * @param {number} viewportHeight The scroller's height.
 * @param {number} lead The pinned block's height in px.
 * @returns {{ scrollTop: number, viewportHeight: number }}
 */
export function leadWindow(scrollTop, viewportHeight, lead) {
  const shown = Math.max(0, lead - Math.max(0, scrollTop))
  return { scrollTop: Math.max(0, scrollTop - lead), viewportHeight: Math.max(0, viewportHeight - shown) }
}

// Multi-selection arithmetic (khaotik-ui#192). Pure, over ids, so a range or a select-all is
// computed over the row model and never over the rendered window.

/**
 * The ids from `from` to `to` inclusive, in `order` (the displayed order), whichever comes
 * first. Empty when either end is not in `order`: a range covers only what is shown.
 * @param {readonly string[]} order
 * @param {string} from
 * @param {string} to
 * @returns {string[]}
 */
export function rangeIds(order, from, to) {
  const a = order.indexOf(from)
  const b = order.indexOf(to)
  if (a < 0 || b < 0) return []
  return order.slice(Math.min(a, b), Math.max(a, b) + 1)
}

/**
 * A Shift gesture's selection: `base` (the selection when the anchor was set), the shown `range`
 * from the anchor to the target, and every selected id in `hidden` (the rows the filters hide).
 * The range decides only the shown rows between its ends, so it never removes a hidden row.
 * @param {ReadonlySet<string>} base
 * @param {readonly string[]} range
 * @param {ReadonlySet<string>} selection
 * @param {ReadonlySet<string>} hidden
 * @returns {Set<string>}
 */
export function shiftSelection(base, range, selection, hidden) {
  return new Set([...base, ...range, ...[...selection].filter((id) => hidden.has(id))])
}

/**
 * Removes `ids` when every one is selected, otherwise adds them all: a ⌘-click on a row or a
 * scene header.
 * @param {ReadonlySet<string>} selection
 * @param {readonly string[]} ids
 * @returns {Set<string>}
 */
export function toggleIds(selection, ids) {
  const all = ids.length > 0 && ids.every((id) => selection.has(id))
  const next = new Set(selection)
  for (const id of ids) all ? next.delete(id) : next.add(id)
  return next
}

/**
 * The selection without the ids no longer `present`, or null when nothing left.
 * @param {ReadonlySet<string>} selection
 * @param {ReadonlySet<string>} present
 * @returns {Set<string> | null}
 */
export function pruneSelection(selection, present) {
  const next = new Set([...selection].filter((id) => present.has(id)))
  return next.size === selection.size ? null : next
}

/**
 * The first id after `id` in `story` that is `shown`, else the nearest shown one before it,
 * else ''.
 * @param {readonly string[]} story
 * @param {ReadonlySet<string>} shown
 * @param {string} id
 * @returns {string}
 */
export function nextShown(story, shown, id) {
  const at = story.indexOf(id)
  for (let i = at + 1; i < story.length; i += 1) if (shown.has(story[i])) return story[i]
  for (let i = at - 1; i >= 0; i -= 1) if (shown.has(story[i])) return story[i]
  return ''
}
