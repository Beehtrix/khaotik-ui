/**
 * A node's size from its own `scene_count`: 64 at 0, 210 at its kind's cap and above, by area in
 * between. A scene is 66.
 */
export function nodeSizeFor(node: any): number;
/**
 * Geometry only: every lens, neighborhood and region membership is Khaos Engine's
 * (`GET /v0/stories/{id}/atlas`). Nodes are placed in each lens's own order, and each carries
 * that index as `order`, by which its label is kept (frame ruling (g)).
 *
 * Each placing owner (contributionLayout, and variant A's free map) searches a capped spiral for
 * each node. At its first failed search it lays out a grid beyond everything placed, and every
 * later node takes the grid's next slot without searching (#195).
 * @param {any} atlas
 * @param {{ attempts: number, searches: number, spilled: number }} [meter] A diagnostic: when
 *   given, every placing call adds its spiral searches, their attempts and its spilled nodes to
 *   it. It never changes the output.
 */
export function createLayouts(atlas: any, meter?: {
    attempts: number;
    searches: number;
    spilled: number;
}): {
    layout: (variant: any, selectedId: any) => any;
    contributionLayout: (kind: any) => {
        nodes: any[];
        edges: any;
        width: number;
        height: number;
        contribution: boolean;
    };
    sequenceLayout: () => {
        nodes: any;
        edges: any;
        sequence: any;
        labelSpacing: number;
        width: number;
        height: number;
    };
    withSequence: (graph: any) => any;
    neighbors: (id: any) => Set<any>;
    nodes: any;
};
/**
 * keepLabels' input from the canvas's label records, as geometry alone: each record's name box and,
 * when its count is drawn, its count box, padded by `gap`, with its node's `order` (Engine's order,
 * from createLayouts) and whether it is pinned. A node's counts play no part.
 * @param {readonly { node: { order?: number }, group: { x: number, y: number }, label: { y: number, width: number, height: number }, count: { y: number, width: number, height: number, visible: boolean } }[]} records
 * @param {{ isPinned: (record: any) => boolean, gap: number }} options
 */
export function labelEntries(records: readonly {
    node: {
        order?: number;
    };
    group: {
        x: number;
        y: number;
    };
    label: {
        y: number;
        width: number;
        height: number;
    };
    count: {
        y: number;
        width: number;
        height: number;
        visible: boolean;
    };
}[], { isPinned, gap }: {
    isPinned: (record: any) => boolean;
    gap: number;
}): {
    pinned: boolean;
    order: number;
    nameBox: {
        l: number;
        r: number;
        t: number;
        b: number;
    };
    countBox: {
        l: number;
        r: number;
        t: number;
        b: number;
    } | null;
}[];
/**
 * Which labels to keep, as geometry alone (frame ruling (g), M7). Each entry is
 * `{pinned, order, nameBox, countBox}`, boxes as `{l, r, t, b}` and `countBox` null when no count
 * is drawn. Pinned entries go first, then by `order`, Engine's node order. A pinned entry keeps its
 * name and count. Otherwise the name with its count is kept if it collides with nothing kept; if
 * it does, the name is kept alone if that fits; otherwise both are hidden. A count is never kept
 * without its name. Returns `{name, count}` per entry, in the entries' order.
 * @param {readonly { pinned: boolean, order: number, nameBox: { l: number, r: number, t: number, b: number }, countBox: { l: number, r: number, t: number, b: number } | null }[]} entries
 * @returns {{ name: boolean, count: boolean }[]}
 */
export function keepLabels(entries: readonly {
    pinned: boolean;
    order: number;
    nameBox: {
        l: number;
        r: number;
        t: number;
        b: number;
    };
    countBox: {
        l: number;
        r: number;
        t: number;
        b: number;
    } | null;
}[]): {
    name: boolean;
    count: boolean;
}[];
export namespace SIZE_CAP {
    let character: number;
    let location: number;
}
