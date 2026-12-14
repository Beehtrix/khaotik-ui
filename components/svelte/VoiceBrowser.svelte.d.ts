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
     * Controlled search across every supplied descriptive text field, even dropped columns; never ids or URLs (`id`, `providerId`, `sampleURL`).
     */
    query?: string;
    /**
     * Controlled multi-value filters. No demographic values are inferred.
     */
    facets?: Partial<Record<"accent" | "tone" | "gender" | "ageRange" | "language", readonly string[]>>;
    /**
     * Requested filter; nothing locally commits.
     */
    onfilter?: (filter: {
        query: string;
        facets: Partial<Record<"accent" | "tone" | "gender" | "ageRange" | "language", readonly string[]>>;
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
     * Controlled search across every supplied descriptive text field, even dropped columns; never ids or URLs (`id`, `providerId`, `sampleURL`).
     */
    query?: string;
    /**
     * Controlled multi-value filters. No demographic values are inferred.
     */
    facets?: Partial<Record<"accent" | "tone" | "gender" | "ageRange" | "language", readonly string[]>>;
    /**
     * Requested filter; nothing locally commits.
     */
    onfilter?: (filter: {
        query: string;
        facets: Partial<Record<"accent" | "tone" | "gender" | "ageRange" | "language", readonly string[]>>;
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
};
