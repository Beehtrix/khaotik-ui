export default DataTable;
type DataTable = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
} & {
    focus: () => Promise<boolean>;
};
declare const DataTable: import("svelte").Component<{
    /**
     * Every row. Only the window is rendered.
     */
    rows?: readonly any[];
    /**
     * Column definitions; `cell` is an optional snippet that draws the cell from its row.
     */
    columns?: readonly (import("./lib/table.js").Column<any> & {
        cell?: import("svelte").Snippet<[any]>;
    })[];
    /**
     * A row's stable id; the selection and the `data-ui-id` use it.
     */
    rowKey?: (row: any) => string;
    /**
     * The grid's accessible name.
     */
    label?: string;
    /**
     * The selected row's id.
     */
    selected?: string;
    /**
     * The current row's id, independent of selection and focus. Changes scroll it into view without taking focus; absent, unknown or filtered ids draw no mark.
     */
    current?: string;
    /**
     * Asked with a row's id.
     */
    onselect?: (id: string) => void;
    /**
     * Asked with the selected row's id on Return or double-click.
     */
    onopen?: (id: string) => void;
    /**
     * Asked with the visible selected row's id on unmodified Space. Opts cell controls out of Tab: the host must provide their row keyboard action. Without it, native cell focus is preserved. No playback or write is performed here.
     */
    onspace?: (id: string) => void;
    /**
     * Marks a pending row visually and with aria-busy; selection and existing values stay intact.
     */
    busy?: (row: any) => boolean;
    /**
     * A single click opens the row too, for a list whose rows only go somewhere. The arrow keys still only move.
     */
    openOnClick?: boolean;
    /**
     * Rows whose any column contains this text are shown.
     */
    filter?: string;
    /**
     * The sort. Controlled when given with `onsort`.
     */
    sort?: {
        key: string;
        dir: 1 | -1;
    } | null;
    /**
     * Asked with the sort a header click wants.
     */
    onsort?: (sort: {
        key: string;
        dir: 1 | -1;
    }) => void;
    /**
     * Groups rows under a header row with a count, in first-seen order.
     */
    groupBy?: (row: any) => string;
    /**
     * The body's height in px. 0 measures it.
     */
    viewportHeight?: number;
    /**
     * Every row's height in px; with `wrap`, the shortest row's. Coarse pointers use at least 32px (C1); explicitly taller rows stay taller.
     */
    rowHeight?: number;
    /**
     * Wraps long cells in full, so rows grow to fit their text; each is measured as it renders. A column with a `subtitle` measures rows the same way, without wrapping.
     */
    wrap?: boolean;
    /**
     * Rows rendered beyond each edge of the viewport.
     */
    overscan?: number;
    /**
     * What an empty table says instead of rendering nothing.
     */
    empty?: string;
    /**
     * The rows' read. Only a loaded read says `empty`: a table still reading says so, and a failed read shows the host's message and Try again, so a failed read never reads as an empty story. Rows already shown stay while a re-read runs or fails; a failure is said under them.
     */
    status?: {
        kind: "loading";
    } | {
        kind: "failed";
        message: string;
    } | {
        kind: "loaded";
    };
    /**
     * Try again after a failed read. Absent, the failure shows no button.
     */
    onretry?: () => void;
    /**
     * What a table still reading says.
     */
    loadingLabel?: string;
    /**
     * Rows pinned above the header, set off by a hairline: never sorted, filtered or counted with the body. They take the same columns, and the keyboard walks into them from the first row.
     */
    pinned?: readonly any[];
    /**
     * Provisional (Cast legibility). `body` places the pinned rows under the column header, at the top of the body, where they scroll with it and read as rows (no hairline). They render in every state: with no rows, while reading and after a failed read, before the status. They are never virtualized, so pass only a few. Default `above`.
     */
    pinnedPlacement?: "above" | "body";
    /**
     * Provisional (Cast legibility). `false` never cuts text: cells, headers and subtitles wrap at word boundaries (never inside a word), rows grow to fit and are measured, and each `fit` column's track is measured from its text so its floor is its widest word. Floors are measured with a canvas from the table's computed fonts (letter-spacing assumed 0) when `measureRows` or the columns change; never on scroll, sort, filter, selection, focus or `current`. The fonts are read once, when the table enters this mode, and a web font that loads later is not re-measured: a host loading one must load it before mounting the table. Without a canvas (SSR) the declared widths stand. Columns then drop by `priority` against the body's own width, and below the floor the body scrolls sideways. Default `true`, the legacy ellipsis.
     */
    truncate?: boolean;
    /**
     * Provisional (Cast legibility). The rows `fit` floors are measured over in a `truncate={false}` table; pass the whole unfiltered set so filtering never moves a column. Defaults to `rows` plus `pinned`.
     */
    measureRows?: readonly any[];
    /**
     * The `data-ui-id` prefix (audit §3.14).
     */
    uiId?: string;
    /**
     * Turns on multi-selection (khaotik-ui#192): `selection` and `focused` replace `selected`, which is then ignored. Off, the table is single-select as before.
     */
    multiselect?: boolean;
    /**
     * Multi-select: the selected ids, owned by the host. Drawn as the neutral selected fill with `aria-selected`; rows hidden by a filter stay selected.
     */
    selection?: ReadonlySet<string>;
    /**
     * Multi-select: asked with the whole next selection. Click selects a row alone, Shift extends from the anchor, ⌘-click (Ctrl off a Mac) toggles, a scene header selects its scene, ↑ ↓ PageUp PageDown Home End and type-ahead select the destination alone (with Shift they extend), and ⌘A selects every row passing the filters. Ranges and ⌘A run over the body rows only: pinned rows join by click, ⌘-click or a plain move, and a Shift move never enters them. There is no keyboard toggle for one row. A Shift range is the selection as it stood when the anchor was set (or after ⌘A or a host replacement) plus the shown rows from the anchor to the target; a range never removes a row hidden by the filters. Ids that leave `rows` are pruned once a read has loaded. The host may echo `selection` back late, as long as the echoes keep the order of the reports: each gesture builds on the table's latest report. A `selection` matching no unechoed report is the host's own replacement (an earlier report echoed after a later one included); one that only drops ids leaving `rows` in the same update is a prune. A host Select all equal to the current selection does not reset the range base the way ⌘A does. Reports the host folds into no change (a row toggled on, then off) leave the first queued, so a host `selection` equal to it before the next one is read as its echo, not adopted. Only the latest 32 unechoed reports are kept. The echo of an older one settles the oldest kept report with the same ids, if there is one, together with every report before it; only if no kept report has those ids is it the host's own replacement. Past the cap, the table may briefly follow stale echoes until the host catches up.
     */
    onselection?: (selection: Set<string>) => void;
    /**
     * Multi-select: the focused row's id, owned by the host. It takes the keyboard, Space and Return, and is drawn by the focus ring, or a quieter outline while the grid lacks DOM focus. The host may echo it back late, keeping the order of the reports: moves, type-ahead, Space, Return and the anchor's fallback start from the table's latest focus report, and a `focused` matching no unechoed report is the host's own move, which the table adopts. Without an echo the moves still walk on from the latest focus report while the ring stays put. Reports the host folds into no change (A, then B, then back to A) leave B's queued, so a host move to B before its next `focused` is read as that echo, not adopted. Only the latest 32 unechoed reports are kept. The echo of an older one settles the oldest kept report with the same id, if there is one, together with every report before it; only if no kept report has that id is it the host's own move. Past the cap, the table may briefly follow stale echoes until the host catches up.
     */
    focused?: string;
    /**
     * Multi-select: asked with the row focus moves to, including off a row a filter hid (the next shown row in story order, else the last).
     */
    onfocuschange?: (id: string) => void;
    /**
     * Hides the rows it rejects as `filter` does, while they stay in the collection, so a host's own filters keep their selection.
     */
    rowFilter?: (row: any) => boolean;
}, {
    focus: () => Promise<boolean>;
}, "">;
type Props = {
    /**
     * Every row. Only the window is rendered.
     */
    rows?: readonly any[];
    /**
     * Column definitions; `cell` is an optional snippet that draws the cell from its row.
     */
    columns?: readonly (import("./lib/table.js").Column<any> & {
        cell?: import("svelte").Snippet<[any]>;
    })[];
    /**
     * A row's stable id; the selection and the `data-ui-id` use it.
     */
    rowKey?: (row: any) => string;
    /**
     * The grid's accessible name.
     */
    label?: string;
    /**
     * The selected row's id.
     */
    selected?: string;
    /**
     * The current row's id, independent of selection and focus. Changes scroll it into view without taking focus; absent, unknown or filtered ids draw no mark.
     */
    current?: string;
    /**
     * Asked with a row's id.
     */
    onselect?: (id: string) => void;
    /**
     * Asked with the selected row's id on Return or double-click.
     */
    onopen?: (id: string) => void;
    /**
     * Asked with the visible selected row's id on unmodified Space. Opts cell controls out of Tab: the host must provide their row keyboard action. Without it, native cell focus is preserved. No playback or write is performed here.
     */
    onspace?: (id: string) => void;
    /**
     * Marks a pending row visually and with aria-busy; selection and existing values stay intact.
     */
    busy?: (row: any) => boolean;
    /**
     * A single click opens the row too, for a list whose rows only go somewhere. The arrow keys still only move.
     */
    openOnClick?: boolean;
    /**
     * Rows whose any column contains this text are shown.
     */
    filter?: string;
    /**
     * The sort. Controlled when given with `onsort`.
     */
    sort?: {
        key: string;
        dir: 1 | -1;
    } | null;
    /**
     * Asked with the sort a header click wants.
     */
    onsort?: (sort: {
        key: string;
        dir: 1 | -1;
    }) => void;
    /**
     * Groups rows under a header row with a count, in first-seen order.
     */
    groupBy?: (row: any) => string;
    /**
     * The body's height in px. 0 measures it.
     */
    viewportHeight?: number;
    /**
     * Every row's height in px; with `wrap`, the shortest row's. Coarse pointers use at least 32px (C1); explicitly taller rows stay taller.
     */
    rowHeight?: number;
    /**
     * Wraps long cells in full, so rows grow to fit their text; each is measured as it renders. A column with a `subtitle` measures rows the same way, without wrapping.
     */
    wrap?: boolean;
    /**
     * Rows rendered beyond each edge of the viewport.
     */
    overscan?: number;
    /**
     * What an empty table says instead of rendering nothing.
     */
    empty?: string;
    /**
     * The rows' read. Only a loaded read says `empty`: a table still reading says so, and a failed read shows the host's message and Try again, so a failed read never reads as an empty story. Rows already shown stay while a re-read runs or fails; a failure is said under them.
     */
    status?: {
        kind: "loading";
    } | {
        kind: "failed";
        message: string;
    } | {
        kind: "loaded";
    };
    /**
     * Try again after a failed read. Absent, the failure shows no button.
     */
    onretry?: () => void;
    /**
     * What a table still reading says.
     */
    loadingLabel?: string;
    /**
     * Rows pinned above the header, set off by a hairline: never sorted, filtered or counted with the body. They take the same columns, and the keyboard walks into them from the first row.
     */
    pinned?: readonly any[];
    /**
     * Provisional (Cast legibility). `body` places the pinned rows under the column header, at the top of the body, where they scroll with it and read as rows (no hairline). They render in every state: with no rows, while reading and after a failed read, before the status. They are never virtualized, so pass only a few. Default `above`.
     */
    pinnedPlacement?: "above" | "body";
    /**
     * Provisional (Cast legibility). `false` never cuts text: cells, headers and subtitles wrap at word boundaries (never inside a word), rows grow to fit and are measured, and each `fit` column's track is measured from its text so its floor is its widest word. Floors are measured with a canvas from the table's computed fonts (letter-spacing assumed 0) when `measureRows` or the columns change; never on scroll, sort, filter, selection, focus or `current`. The fonts are read once, when the table enters this mode, and a web font that loads later is not re-measured: a host loading one must load it before mounting the table. Without a canvas (SSR) the declared widths stand. Columns then drop by `priority` against the body's own width, and below the floor the body scrolls sideways. Default `true`, the legacy ellipsis.
     */
    truncate?: boolean;
    /**
     * Provisional (Cast legibility). The rows `fit` floors are measured over in a `truncate={false}` table; pass the whole unfiltered set so filtering never moves a column. Defaults to `rows` plus `pinned`.
     */
    measureRows?: readonly any[];
    /**
     * The `data-ui-id` prefix (audit §3.14).
     */
    uiId?: string;
    /**
     * Turns on multi-selection (khaotik-ui#192): `selection` and `focused` replace `selected`, which is then ignored. Off, the table is single-select as before.
     */
    multiselect?: boolean;
    /**
     * Multi-select: the selected ids, owned by the host. Drawn as the neutral selected fill with `aria-selected`; rows hidden by a filter stay selected.
     */
    selection?: ReadonlySet<string>;
    /**
     * Multi-select: asked with the whole next selection. Click selects a row alone, Shift extends from the anchor, ⌘-click (Ctrl off a Mac) toggles, a scene header selects its scene, ↑ ↓ PageUp PageDown Home End and type-ahead select the destination alone (with Shift they extend), and ⌘A selects every row passing the filters. Ranges and ⌘A run over the body rows only: pinned rows join by click, ⌘-click or a plain move, and a Shift move never enters them. There is no keyboard toggle for one row. A Shift range is the selection as it stood when the anchor was set (or after ⌘A or a host replacement) plus the shown rows from the anchor to the target; a range never removes a row hidden by the filters. Ids that leave `rows` are pruned once a read has loaded. The host may echo `selection` back late, as long as the echoes keep the order of the reports: each gesture builds on the table's latest report. A `selection` matching no unechoed report is the host's own replacement (an earlier report echoed after a later one included); one that only drops ids leaving `rows` in the same update is a prune. A host Select all equal to the current selection does not reset the range base the way ⌘A does. Reports the host folds into no change (a row toggled on, then off) leave the first queued, so a host `selection` equal to it before the next one is read as its echo, not adopted. Only the latest 32 unechoed reports are kept. The echo of an older one settles the oldest kept report with the same ids, if there is one, together with every report before it; only if no kept report has those ids is it the host's own replacement. Past the cap, the table may briefly follow stale echoes until the host catches up.
     */
    onselection?: (selection: Set<string>) => void;
    /**
     * Multi-select: the focused row's id, owned by the host. It takes the keyboard, Space and Return, and is drawn by the focus ring, or a quieter outline while the grid lacks DOM focus. The host may echo it back late, keeping the order of the reports: moves, type-ahead, Space, Return and the anchor's fallback start from the table's latest focus report, and a `focused` matching no unechoed report is the host's own move, which the table adopts. Without an echo the moves still walk on from the latest focus report while the ring stays put. Reports the host folds into no change (A, then B, then back to A) leave B's queued, so a host move to B before its next `focused` is read as that echo, not adopted. Only the latest 32 unechoed reports are kept. The echo of an older one settles the oldest kept report with the same id, if there is one, together with every report before it; only if no kept report has that id is it the host's own move. Past the cap, the table may briefly follow stale echoes until the host catches up.
     */
    focused?: string;
    /**
     * Multi-select: asked with the row focus moves to, including off a row a filter hid (the next shown row in story order, else the last).
     */
    onfocuschange?: (id: string) => void;
    /**
     * Hides the rows it rejects as `filter` does, while they stay in the collection, so a host's own filters keep their selection.
     */
    rowFilter?: (row: any) => boolean;
};
