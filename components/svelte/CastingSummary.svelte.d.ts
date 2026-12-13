export default CastingSummary;
type CastingSummary = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const CastingSummary: import("svelte").Component<{
    /**
     * Explicit authoritative read state, never inferred from catalog membership.
     */
    state?: "named" | "notCast" | "reading" | "unknown";
    /**
     * Stored name and host-resolved sample availability.
     */
    voice?: import("./lib/types.js").CastVoice | null;
    /**
     * Toggle this voice through the shared window owner.
     */
    onplay?: () => void;
    /**
     * Shared window snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Host-owned navigation. No route is guessed when absent.
     */
    castHref?: string;
    /**
     * The story lacks a screenplay; renders the fixed explanation instead.
     */
    unavailable?: boolean;
    /**
     * Host-owned retry for unknown cast reads.
     */
    onretry?: () => void;
}, {}, "">;
type Props = {
    /**
     * Explicit authoritative read state, never inferred from catalog membership.
     */
    state?: "named" | "notCast" | "reading" | "unknown";
    /**
     * Stored name and host-resolved sample availability.
     */
    voice?: import("./lib/types.js").CastVoice | null;
    /**
     * Toggle this voice through the shared window owner.
     */
    onplay?: () => void;
    /**
     * Shared window snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Host-owned navigation. No route is guessed when absent.
     */
    castHref?: string;
    /**
     * The story lacks a screenplay; renders the fixed explanation instead.
     */
    unavailable?: boolean;
    /**
     * Host-owned retry for unknown cast reads.
     */
    onretry?: () => void;
};
