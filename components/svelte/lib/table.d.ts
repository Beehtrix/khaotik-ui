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
export function visibleRows<T>(rows: readonly T[], columns: readonly Column<T>[], query: string, sortKey: string | null, dir: 1 | -1): T[];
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
export function rowWindow(scrollTop: number, viewportHeight: number, rowHeight: number, count: number, overscan: number): {
    start: number;
    end: number;
};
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
export function flattenGroups<T>(rows: readonly T[], groupBy: ((row: T) => string) | undefined): TableItem<T>[];
/**
 * Each item's top edge, and the total height last: `count + 1` running offsets over rows
 * whose heights differ (DataTable `wrap`). A row not yet measured counts as `estimate`.
 *
 * @param {number} count
 * @param {(i: number) => number | undefined} heightAt A measured height, or undefined.
 * @param {number} estimate
 * @returns {Float64Array}
 */
export function itemOffsets(count: number, heightAt: (i: number) => number | undefined, estimate: number): Float64Array;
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
export function offsetWindow(offsets: Float64Array, scrollTop: number, viewportHeight: number, overscan: number): {
    start: number;
    end: number;
};
/**
 * The narrowest the columns can go, in px: each track's minimum summed. A `minmax(Npx, …)` or a
 * plain `Npx` track counts N; `fr`, `auto` and anything else count 0. Below this width the body
 * scrolls sideways and the header follows, instead of the table widening the page.
 * @param {readonly string[]} widths The columns' CSS grid tracks.
 * @returns {number}
 */
export function trackFloor(widths: readonly string[]): number;
/**
 * Fit optional columns to a measured width, preserving definition order and mandatory columns.
 * Before measurement (width 0), render every column. All original definitions still drive reads.
 * @template {Column<any>} T
 * @param {readonly T[]} columns
 * @param {number} width
 * @param {number} [reserved] Px of the width taken by tracks that are not columns (DataTable's coarse checkbox).
 * @returns {T[]}
 */
export function fitColumns<T extends Column<any>>(columns: readonly T[], width: number, reserved?: number): T[];
/**
 * The pieces a line of text may break into, a subset of the browser's break opportunities, so
 * the widest piece is never narrower than the browser needs.
 * @param {string} text
 * @returns {string[]}
 */
export function textTokens(text: string): string[];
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
export function textTracks<T>(columns: readonly Column<T>[], rows: readonly T[], measure: TextMeasure | null | undefined): string[];
/**
 * The body rows' own scroll offset and visible height when a block of `lead` px (DataTable's
 * body-pinned rows) sits above them inside the same scroller: the block scrolls away first,
 * and while any of it shows, it takes that much of the viewport.
 * @param {number} scrollTop The scroller's offset.
 * @param {number} viewportHeight The scroller's height.
 * @param {number} lead The pinned block's height in px.
 * @returns {{ scrollTop: number, viewportHeight: number }}
 */
export function leadWindow(scrollTop: number, viewportHeight: number, lead: number): {
    scrollTop: number;
    viewportHeight: number;
};
/**
 * The ids from `from` to `to` inclusive, in `order` (the displayed order), whichever comes
 * first. Empty when either end is not in `order`: a range covers only what is shown.
 * @param {readonly string[]} order
 * @param {string} from
 * @param {string} to
 * @returns {string[]}
 */
export function rangeIds(order: readonly string[], from: string, to: string): string[];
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
export function shiftSelection(base: ReadonlySet<string>, range: readonly string[], selection: ReadonlySet<string>, hidden: ReadonlySet<string>): Set<string>;
/**
 * Removes `ids` when every one is selected, otherwise adds them all: a ⌘-click on a row or a
 * scene header.
 * @param {ReadonlySet<string>} selection
 * @param {readonly string[]} ids
 * @returns {Set<string>}
 */
export function toggleIds(selection: ReadonlySet<string>, ids: readonly string[]): Set<string>;
/**
 * The selection without the ids no longer `present`, or null when nothing left.
 * @param {ReadonlySet<string>} selection
 * @param {ReadonlySet<string>} present
 * @returns {Set<string> | null}
 */
export function pruneSelection(selection: ReadonlySet<string>, present: ReadonlySet<string>): Set<string> | null;
/**
 * The first id after `id` in `story` that is `shown`, else the nearest shown one before it,
 * else ''.
 * @param {readonly string[]} story
 * @param {ReadonlySet<string>} shown
 * @param {string} id
 * @returns {string}
 */
export function nextShown(story: readonly string[], shown: ReadonlySet<string>, id: string): string;
/**
 * One column. `value` drives filtering, sorting and the default cell.
 */
export type Column<T> = {
    key: string;
    label: string;
    /**
     * A CSS grid track, such as `56px` or `minmax(120px, 1fr)`.
     */
    width: string;
    /**
     * `end` right-aligns the column, for numbers.
     */
    align?: "end";
    value: (row: T) => string | number | null | undefined;
    /**
     * False turns sorting off for this column. Sortable by default.
     */
    sortable?: boolean;
    /**
     * Positive values allow the column to drop when its tracks do not fit, highest first. Omitted or zero columns always stay; dropped values remain searchable and sortable.
     */
    priority?: number;
    /**
     * A second, quieter line under the cell, for the rows that have one. Filtered on, never sorted on.
     */
    subtitle?: (row: T) => string | null | undefined;
    /**
     * Provisional (Cast legibility). Only in a `truncate={false}` table: the track is measured from the column's text. `content` gives `minmax(widest word, widest whole value)`; `fill` gives `minmax(the larger of the widest word and the declared px minimum, 1fr)`. Without it the declared `width` stands.
     */
    fit?: "content" | "fill";
    /**
     * Provisional (Cast legibility). Px added to a `fit` column's measured widths, for a cell that draws more than its text, such as a glyph beside a name.
     */
    fitInset?: number;
    /**
     * Provisional (Cast legibility). The header draws no text but keeps `label` as visually hidden text, so a glyph column (Play, Current voice) is still named; a sortable one names its sort button the same way. The label is never measured.
     */
    labelHidden?: boolean;
};
export type TableItem<T> = {
    kind: "group";
    key: string;
    label: string;
    count: number;
} | {
    kind: "row";
    row: T;
};
/**
 * Text metrics for `textTracks`: a px width for a string in the cell, header or subtitle
 * font, and the inline padding (both sides) a cell adds. Letter-spacing is assumed 0.
 */
export type TextMeasure = {
    width: (text: string, font: "cell" | "header" | "subtitle") => number;
    padding?: number;
};
