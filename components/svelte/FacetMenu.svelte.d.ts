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
};
