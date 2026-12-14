export default FacetMenu;
type FacetMenu = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const FacetMenu: import("svelte").Component<{
    /**
     * Served field's name, e.g. Tone.
     */
    label?: string;
    /**
     * Distinct nonempty supplied values; the host decides whether to offer the facet.
     */
    options?: readonly string[];
    /**
     * Controlled checked values. Selection never locally commits.
     */
    values?: readonly string[];
    /**
     * Reports a check, Any or Clear.
     */
    onselect?: (values: string[]) => void;
    /**
     * Provisional (Cast legibility). Host copy shown at the top of the open menu, as plain text outside `role="menu"`, and named as the menu's description (`aria-describedby`). The kit never infers it.
     */
    note?: string;
    /**
     * Provisional (Cast legibility). How the trigger names the chosen values: `list` (default) joins them all; `count` lists up to two and then says "3 chosen", keeping every value in the accessible name ("Tone: 3 chosen: Bright, Firm, Warm").
     */
    summary?: "list" | "count";
    /**
     * Options under headings, in the order given; when set, it replaces `options`. A value is kept the first time it appears, and an emptied group is dropped. Headings show only above 12 options, in the filtered variant; a shorter menu lists the values flat, in group order (#228).
     */
    groups?: readonly import("./lib/types.js").FacetGroup[];
    /**
     * The filter field's accessible name and placeholder, above 12 options. Default `Filter ${label}`.
     */
    filterLabel?: string;
    /**
     * The line, and the status, when the filter matches nothing. Default "No options match."
     */
    noMatch?: string;
    /**
     * The polite status for 1 or more matches, 500 ms after typing stops. Default "1 option" / "{n} options".
     */
    matchCount?: (n: number) => string;
}, {}, "">;
type Props = {
    /**
     * Served field's name, e.g. Tone.
     */
    label?: string;
    /**
     * Distinct nonempty supplied values; the host decides whether to offer the facet.
     */
    options?: readonly string[];
    /**
     * Controlled checked values. Selection never locally commits.
     */
    values?: readonly string[];
    /**
     * Reports a check, Any or Clear.
     */
    onselect?: (values: string[]) => void;
    /**
     * Provisional (Cast legibility). Host copy shown at the top of the open menu, as plain text outside `role="menu"`, and named as the menu's description (`aria-describedby`). The kit never infers it.
     */
    note?: string;
    /**
     * Provisional (Cast legibility). How the trigger names the chosen values: `list` (default) joins them all; `count` lists up to two and then says "3 chosen", keeping every value in the accessible name ("Tone: 3 chosen: Bright, Firm, Warm").
     */
    summary?: "list" | "count";
    /**
     * Options under headings, in the order given; when set, it replaces `options`. A value is kept the first time it appears, and an emptied group is dropped. Headings show only above 12 options, in the filtered variant; a shorter menu lists the values flat, in group order (#228).
     */
    groups?: readonly import("./lib/types.js").FacetGroup[];
    /**
     * The filter field's accessible name and placeholder, above 12 options. Default `Filter ${label}`.
     */
    filterLabel?: string;
    /**
     * The line, and the status, when the filter matches nothing. Default "No options match."
     */
    noMatch?: string;
    /**
     * The polite status for 1 or more matches, 500 ms after typing stops. Default "1 option" / "{n} options".
     */
    matchCount?: (n: number) => string;
};
