export default CastBar;
type CastBar = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const CastBar: import("svelte").Component<{
    /**
     * The host-selected role's visible name.
     */
    role?: string;
    /**
     * Confirmed current voice, independent of catalog membership.
     */
    current?: import("./lib/types.js").CastVoice | "notCast" | "reading" | "unknown";
    /**
     * Controlled candidate; changing a role/resetting it belongs to the host.
     */
    candidate?: import("./lib/types.js").Voice | null;
    /**
     * This role's pending write, retaining its confirmed current name.
     */
    pending?: boolean;
    /**
     * Host-owned write refusal/admission reason; listening is unaffected.
     */
    disabledReason?: string;
    /**
     * Host's exact status/refusal/outcome and optional action. No Engine error decoding.
     */
    note?: import("./lib/types.js").CastNote | null;
    /**
     * Shared window snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Explicit listen/toggle gesture.
     */
    onplay?: (which: "current" | "candidate") => void;
    /**
     * Explicit cast request. Never called on selection/play/prop updates.
     */
    oncast?: () => void;
    /**
     * Optional explicit remove; absent hides the menu entirely.
     */
    onuncast?: () => void;
}, {}, "">;
type Props = {
    /**
     * The host-selected role's visible name.
     */
    role?: string;
    /**
     * Confirmed current voice, independent of catalog membership.
     */
    current?: import("./lib/types.js").CastVoice | "notCast" | "reading" | "unknown";
    /**
     * Controlled candidate; changing a role/resetting it belongs to the host.
     */
    candidate?: import("./lib/types.js").Voice | null;
    /**
     * This role's pending write, retaining its confirmed current name.
     */
    pending?: boolean;
    /**
     * Host-owned write refusal/admission reason; listening is unaffected.
     */
    disabledReason?: string;
    /**
     * Host's exact status/refusal/outcome and optional action. No Engine error decoding.
     */
    note?: import("./lib/types.js").CastNote | null;
    /**
     * Shared window snapshot.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * Explicit listen/toggle gesture.
     */
    onplay?: (which: "current" | "candidate") => void;
    /**
     * Explicit cast request. Never called on selection/play/prop updates.
     */
    oncast?: () => void;
    /**
     * Optional explicit remove; absent hides the menu entirely.
     */
    onuncast?: () => void;
};
