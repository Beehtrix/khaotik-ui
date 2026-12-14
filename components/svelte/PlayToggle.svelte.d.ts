export default PlayToggle;
type PlayToggle = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const PlayToggle: import("svelte").Component<{
    /**
     * Voice identity in the shared owner.
     */
    voiceId?: string;
    /**
     * Stored or catalog voice name.
     */
    name?: string;
    /**
     * The host has a sample; no URL belongs in a glyph.
     */
    playable?: boolean;
    /**
     * The same window owner's snapshot as every other glyph.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Explicit play gesture, never selection or casting.
     */
    onplay?: () => void;
    /**
     * Explicit stop gesture for the active voice.
     */
    onstop?: () => void;
    /**
     * Excludes the glyph from Tab; the row supplies its keyboard action.
     */
    inRow?: boolean;
    /**
     * An unavailable action's accessible explanation.
     */
    disabledReason?: string;
    /**
     * The host's full accessible name for play ("Play Take 3, AI-generated"). Blank keeps "Play {name}'s sample".
     */
    playLabel?: string;
    /**
     * The host's full accessible name for stop. Blank keeps "Stop {name}'s sample".
     */
    stopLabel?: string;
    /**
     * Optional stored voice name inside a combined voice cell's whole target.
     */
    children?: import("svelte").Snippet;
    /**
     * Provisional (Cast legibility). The label wraps at word boundaries and is never ellipsized; the glyph and label align to the start and the button grows with its cell. For a no-truncation table's voice cell. Default false: one line, ellipsized.
     */
    wrapLabel?: boolean;
}, {}, "">;
type Props = {
    /**
     * Voice identity in the shared owner.
     */
    voiceId?: string;
    /**
     * Stored or catalog voice name.
     */
    name?: string;
    /**
     * The host has a sample; no URL belongs in a glyph.
     */
    playable?: boolean;
    /**
     * The same window owner's snapshot as every other glyph.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Explicit play gesture, never selection or casting.
     */
    onplay?: () => void;
    /**
     * Explicit stop gesture for the active voice.
     */
    onstop?: () => void;
    /**
     * Excludes the glyph from Tab; the row supplies its keyboard action.
     */
    inRow?: boolean;
    /**
     * An unavailable action's accessible explanation.
     */
    disabledReason?: string;
    /**
     * The host's full accessible name for play ("Play Take 3, AI-generated"). Blank keeps "Play {name}'s sample".
     */
    playLabel?: string;
    /**
     * The host's full accessible name for stop. Blank keeps "Stop {name}'s sample".
     */
    stopLabel?: string;
    /**
     * Optional stored voice name inside a combined voice cell's whole target.
     */
    children?: import("svelte").Snippet;
    /**
     * Provisional (Cast legibility). The label wraps at word boundaries and is never ellipsized; the glyph and label align to the start and the button grows with its cell. For a no-truncation table's voice cell. Default false: one line, ellipsized.
     */
    wrapLabel?: boolean;
};
