export default CastTable;
type CastTable = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
} & {
    focus: () => Promise<boolean>;
};
declare const CastTable: import("svelte").Component<{
    /**
     * Every supplied character, including no dialogue, plus an explicitly kind-tagged Narrator.
     */
    roles?: readonly import("./lib/types.js").CastRole[];
    /**
     * Selection by both kind and id; neither the legacy narrator sentinel nor a character id is implicitly converted.
     */
    selected?: import("./lib/types.js").CastTarget | null;
    /**
     * Selection request only.
     */
    onselect?: (target: import("./lib/types.js").CastTarget) => void;
    /**
     * Explicit Return or fine-pointer double-click.
     */
    onopen?: (target: import("./lib/types.js").CastTarget) => void;
    /**
     * Toggle the role's confirmed voice through the host's one owner.
     */
    onplay?: (target: import("./lib/types.js").CastTarget) => void;
    /**
     * Shared window snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Read status; a failed message is the host's exact character/cast failure copy.
     */
    status?: import("./lib/types.js").CastReadStatus;
    /**
     * Host read retry.
     */
    onretry?: () => void;
    /**
     * Automation prefix.
     */
    uiId?: string;
}, {
    focus: () => Promise<boolean>;
}, "">;
type Props = {
    /**
     * Every supplied character, including no dialogue, plus an explicitly kind-tagged Narrator.
     */
    roles?: readonly import("./lib/types.js").CastRole[];
    /**
     * Selection by both kind and id; neither the legacy narrator sentinel nor a character id is implicitly converted.
     */
    selected?: import("./lib/types.js").CastTarget | null;
    /**
     * Selection request only.
     */
    onselect?: (target: import("./lib/types.js").CastTarget) => void;
    /**
     * Explicit Return or fine-pointer double-click.
     */
    onopen?: (target: import("./lib/types.js").CastTarget) => void;
    /**
     * Toggle the role's confirmed voice through the host's one owner.
     */
    onplay?: (target: import("./lib/types.js").CastTarget) => void;
    /**
     * Shared window snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Read status; a failed message is the host's exact character/cast failure copy.
     */
    status?: import("./lib/types.js").CastReadStatus;
    /**
     * Host read retry.
     */
    onretry?: () => void;
    /**
     * Automation prefix.
     */
    uiId?: string;
};
