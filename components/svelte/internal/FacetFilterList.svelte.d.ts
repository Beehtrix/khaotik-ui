export default FacetFilterList;
type FacetFilterList = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const FacetFilterList: import("svelte").Component<{
    /**
     * The facet's name: the popover's and the listbox's accessible name.
     */
    label: string;
    /**
     * FacetMenu's normalised groups: every value once.
     */
    groups: readonly import("../lib/types.js").FacetGroup[];
    /**
     * The checked values.
     */
    values: readonly string[];
    /**
     * The trigger's visible text.
     */
    text: string;
    /**
     * The trigger's accessible name.
     */
    name: string;
    /**
     * Host copy at the top of the popover, named as its description.
     */
    note?: string;
    /**
     * The field's accessible name and placeholder.
     */
    filterLabel: string;
    /**
     * The no-match row, and the status at zero matches.
     */
    noMatch: string;
    /**
     * The status for 1 or more matches.
     */
    matchCount: (n: number) => string;
    /**
     * Checks or unchecks a value.
     */
    onchoose: (value: string, checked: boolean) => void;
    /**
     * Any and Clear: reports no values.
     */
    onclear: () => void;
}, {}, "">;
type Props = {
    /**
     * The facet's name: the popover's and the listbox's accessible name.
     */
    label: string;
    /**
     * FacetMenu's normalised groups: every value once.
     */
    groups: readonly import("../lib/types.js").FacetGroup[];
    /**
     * The checked values.
     */
    values: readonly string[];
    /**
     * The trigger's visible text.
     */
    text: string;
    /**
     * The trigger's accessible name.
     */
    name: string;
    /**
     * Host copy at the top of the popover, named as its description.
     */
    note?: string;
    /**
     * The field's accessible name and placeholder.
     */
    filterLabel: string;
    /**
     * The no-match row, and the status at zero matches.
     */
    noMatch: string;
    /**
     * The status for 1 or more matches.
     */
    matchCount: (n: number) => string;
    /**
     * Checks or unchecks a value.
     */
    onchoose: (value: string, checked: boolean) => void;
    /**
     * Any and Clear: reports no values.
     */
    onclear: () => void;
};
