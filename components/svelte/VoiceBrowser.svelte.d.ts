export default VoiceBrowser;
type VoiceBrowser = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
} & {
    focus: () => Promise<boolean>;
};
declare const VoiceBrowser: import("svelte").Component<{
    /**
     * Supplied catalog only; never fetched or repaired here.
     */
    voices?: readonly import("./lib/types.js").Voice[];
    /**
     * Read state; failed message is the host's exact voices failure copy.
     */
    status?: import("./lib/types.js").CastReadStatus;
    /**
     * Host catalog retry.
     */
    onretry?: () => void;
    /**
     * Controlled candidate id.
     */
    selected?: string;
    /**
     * Selection only, never a cast.
     */
    onselect?: (id: string) => void;
    /**
     * Explicit Return or fine-pointer double-click. Touch double taps never open/cast.
     */
    onopen?: (id: string) => void;
    /**
     * Authoritative current/role associations supplied by the host.
     */
    marks?: {
        current?: string;
        usedBy?: Record<string, readonly string[]>;
    };
    /**
     * The window owner's shared snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Explicit candidate/current-listen gesture; host chooses the current voice for alt.
     */
    onplay?: (id: string, options: {
        alt: boolean;
    }) => void;
    /**
     * Explicit shared-owner stop.
     */
    onstop?: () => void;
    /**
     * Provisional (Cast legibility). The host's trait fields, in order: each draws a column, a facet and a search term unless opted out, and the profile's lines. Without them, today's five (Tone, Gender, Age, Accent, Language) apply. A field that never drops (Tone) is always drawn; any other draws a column or facet only with 2 or more distinct values over `voices`. Columns are measured over every voice, so filtering never moves them, and nothing is ever truncated.
     */
    fields?: readonly import("./lib/types.js").VoiceField[];
    /**
     * Controlled search, even over dropped columns; never ids or URLs (`id`, `providerId`, `sampleURL`). Without `fields` it covers every other supplied text field; with `fields`, the name, the description and each field whose `search` is not false.
     */
    query?: string;
    /**
     * Controlled multi-value filters, keyed by field key. No demographic values are inferred. A voice with no value for a faceted field shows only while that facet has no selection.
     */
    facets?: Partial<Record<string, readonly string[]>>;
    /**
     * Requested filter; nothing locally commits.
     */
    onfilter?: (filter: {
        query: string;
        facets: Partial<Record<string, readonly string[]>>;
    }) => void;
    /**
     * Sort passed through to DataTable; Name A–Z by default.
     */
    sort?: {
        key: string;
        dir: 1 | -1;
    };
    /**
     * Host-owned Cast bar or other header.
     */
    header?: import("svelte").Snippet;
    /**
     * Automation prefix.
     */
    uiId?: string;
    /**
     * Draws Cast's two columns, Current voice and Used in this story (#250). When false, neither is drawn and `marks` draws nothing; their keys stay reserved. Defaults to true.
     */
    castColumns?: boolean;
    /**
     * What the table says while the voices are read. Defaults to Cast's 'Reading the voices…'.
     */
    loadingLabel?: string;
    /**
     * What a loaded, unfiltered, empty catalog says. Defaults to Cast's 'Engine offers no voices to cast.'. A filtered empty table always says 'No voices match.'.
     */
    empty?: string;
}, {
    focus: () => Promise<boolean>;
}, "">;
type Props = {
    /**
     * Supplied catalog only; never fetched or repaired here.
     */
    voices?: readonly import("./lib/types.js").Voice[];
    /**
     * Read state; failed message is the host's exact voices failure copy.
     */
    status?: import("./lib/types.js").CastReadStatus;
    /**
     * Host catalog retry.
     */
    onretry?: () => void;
    /**
     * Controlled candidate id.
     */
    selected?: string;
    /**
     * Selection only, never a cast.
     */
    onselect?: (id: string) => void;
    /**
     * Explicit Return or fine-pointer double-click. Touch double taps never open/cast.
     */
    onopen?: (id: string) => void;
    /**
     * Authoritative current/role associations supplied by the host.
     */
    marks?: {
        current?: string;
        usedBy?: Record<string, readonly string[]>;
    };
    /**
     * The window owner's shared snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Explicit candidate/current-listen gesture; host chooses the current voice for alt.
     */
    onplay?: (id: string, options: {
        alt: boolean;
    }) => void;
    /**
     * Explicit shared-owner stop.
     */
    onstop?: () => void;
    /**
     * Provisional (Cast legibility). The host's trait fields, in order: each draws a column, a facet and a search term unless opted out, and the profile's lines. Without them, today's five (Tone, Gender, Age, Accent, Language) apply. A field that never drops (Tone) is always drawn; any other draws a column or facet only with 2 or more distinct values over `voices`. Columns are measured over every voice, so filtering never moves them, and nothing is ever truncated.
     */
    fields?: readonly import("./lib/types.js").VoiceField[];
    /**
     * Controlled search, even over dropped columns; never ids or URLs (`id`, `providerId`, `sampleURL`). Without `fields` it covers every other supplied text field; with `fields`, the name, the description and each field whose `search` is not false.
     */
    query?: string;
    /**
     * Controlled multi-value filters, keyed by field key. No demographic values are inferred. A voice with no value for a faceted field shows only while that facet has no selection.
     */
    facets?: Partial<Record<string, readonly string[]>>;
    /**
     * Requested filter; nothing locally commits.
     */
    onfilter?: (filter: {
        query: string;
        facets: Partial<Record<string, readonly string[]>>;
    }) => void;
    /**
     * Sort passed through to DataTable; Name A–Z by default.
     */
    sort?: {
        key: string;
        dir: 1 | -1;
    };
    /**
     * Host-owned Cast bar or other header.
     */
    header?: import("svelte").Snippet;
    /**
     * Automation prefix.
     */
    uiId?: string;
    /**
     * Draws Cast's two columns, Current voice and Used in this story (#250). When false, neither is drawn and `marks` draws nothing; their keys stay reserved. Defaults to true.
     */
    castColumns?: boolean;
    /**
     * What the table says while the voices are read. Defaults to Cast's 'Reading the voices…'.
     */
    loadingLabel?: string;
    /**
     * What a loaded, unfiltered, empty catalog says. Defaults to Cast's 'Engine offers no voices to cast.'. A filtered empty table always says 'No voices match.'.
     */
    empty?: string;
};
