export default TakeStack;
type TakeStack = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const TakeStack: import("svelte").Component<{
    /**
     * The line's takes, newest first, in the host's order. Never sorted or renumbered here.
     */
    takes?: readonly {
        /**
         * The host's stable take id. Passed back to every callback unchanged.
         */
        id: string;
        /**
         * The host's visible name ("Take 3"). Numbering is the host's.
         */
        name: string;
        /**
         * The host's full accessible name ("Take 3, AI-generated"). Names the item and, after the verb, its actions. Defaults to `name`.
         */
        accessibleName?: string;
        /**
         * Measured length. Absent, null or not a finite non-negative number shows "Duration unknown".
         */
        durationMs?: number | null;
        /**
         * The direction the take was performed with. Blank shows "no direction".
         */
        direction?: string;
        /**
         * The voice the take was recorded with.
         */
        voice?: string;
        /**
         * The host has audio for this take. Without it the play control is unavailable.
         */
        playable?: boolean;
        /**
         * Why this take can't be played, in the host's words.
         */
        unavailableReason?: string;
        /**
         * The take predates a change to its line.
         */
        stale?: boolean;
        /**
         * The host's explanation for the stale mark.
         */
        staleReason?: string;
        /**
         * A choose request for this take is in flight: the row is `aria-busy` and offers no second choose. Without a `chooseReason` it says "Choosing…".
         */
        pending?: boolean;
        /**
         * Why this take can't be chosen now, in the host's words ("Read the takes before choosing."). Shown in the row and describes the take and its "Use this take", which stays focusable, `aria-disabled`, and sends nothing; Return sends nothing either.
         */
        chooseReason?: string;
        /**
         * A failed or uncertain take, with the host's words and actions.
         */
        problem?: {
            /**
             * A take that failed, or one whose outcome the host cannot confirm.
             */
            kind: "failed" | "uncertain";
            /**
             * The host's explanation, shown on the row.
             */
            text: string;
            /**
             * The host's actions for this row, reported through `onaction`. None renders without `onaction`.
             */
            actions?: readonly {
                /**
                 * Passed back to `onaction` unchanged.
                 */
                id: string;
                /**
                 * The visible label, in the host's words ("Try again").
                 */
                label: string;
                /**
                 * The host's full accessible name, when the label alone is ambiguous ("Try take 2 again").
                 */
                accessibleName?: string;
            }[];
        };
    }[];
    /**
     * The chosen take's id. Only that row shows Chosen and no "Use this take".
     */
    chosenId?: string;
    /**
     * The take holding the list's Tab stop. Given, focus is controlled: ↑↓ and focus moves report through `onfocustake` and wait for the host. Absent, the list keeps its own.
     */
    focusedId?: string;
    /**
     * The one shared owner's snapshot, as every PlayToggle draws it.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * A provenance line describing the list ("Voices are AI-generated"), shown whenever given.
     */
    caption?: string;
    /**
     * The list's accessible name.
     */
    label?: string;
    /**
     * The host's read status. Reading and error replace the list.
     */
    status?: "ready" | "reading" | "error";
    /**
     * The host's words for the reading, error or empty state.
     */
    message?: string;
    /**
     * Play this take through the shared owner.
     */
    onplay?: (id: string) => void;
    /**
     * Stop this take.
     */
    onstop?: (id: string) => void;
    /**
     * Asks to choose this take. Without it no row offers "Use this take".
     */
    onchoose?: (id: string) => void;
    /**
     * Asks to delete this take. Confirms nothing. Without it no Delete renders.
     */
    ondelete?: (id: string) => void;
    /**
     * Reports a host action on a failed or uncertain take, with the action's id.
     */
    onaction?: (id: string, action: string) => void;
    /**
     * Reports the take that should hold the Tab stop, after ↑↓ or when one of its controls takes focus.
     */
    onfocustake?: (id: string) => void;
}, {}, "">;
type Props = {
    /**
     * The line's takes, newest first, in the host's order. Never sorted or renumbered here.
     */
    takes?: readonly {
        /**
         * The host's stable take id. Passed back to every callback unchanged.
         */
        id: string;
        /**
         * The host's visible name ("Take 3"). Numbering is the host's.
         */
        name: string;
        /**
         * The host's full accessible name ("Take 3, AI-generated"). Names the item and, after the verb, its actions. Defaults to `name`.
         */
        accessibleName?: string;
        /**
         * Measured length. Absent, null or not a finite non-negative number shows "Duration unknown".
         */
        durationMs?: number | null;
        /**
         * The direction the take was performed with. Blank shows "no direction".
         */
        direction?: string;
        /**
         * The voice the take was recorded with.
         */
        voice?: string;
        /**
         * The host has audio for this take. Without it the play control is unavailable.
         */
        playable?: boolean;
        /**
         * Why this take can't be played, in the host's words.
         */
        unavailableReason?: string;
        /**
         * The take predates a change to its line.
         */
        stale?: boolean;
        /**
         * The host's explanation for the stale mark.
         */
        staleReason?: string;
        /**
         * A choose request for this take is in flight: the row is `aria-busy` and offers no second choose. Without a `chooseReason` it says "Choosing…".
         */
        pending?: boolean;
        /**
         * Why this take can't be chosen now, in the host's words ("Read the takes before choosing."). Shown in the row and describes the take and its "Use this take", which stays focusable, `aria-disabled`, and sends nothing; Return sends nothing either.
         */
        chooseReason?: string;
        /**
         * A failed or uncertain take, with the host's words and actions.
         */
        problem?: {
            /**
             * A take that failed, or one whose outcome the host cannot confirm.
             */
            kind: "failed" | "uncertain";
            /**
             * The host's explanation, shown on the row.
             */
            text: string;
            /**
             * The host's actions for this row, reported through `onaction`. None renders without `onaction`.
             */
            actions?: readonly {
                /**
                 * Passed back to `onaction` unchanged.
                 */
                id: string;
                /**
                 * The visible label, in the host's words ("Try again").
                 */
                label: string;
                /**
                 * The host's full accessible name, when the label alone is ambiguous ("Try take 2 again").
                 */
                accessibleName?: string;
            }[];
        };
    }[];
    /**
     * The chosen take's id. Only that row shows Chosen and no "Use this take".
     */
    chosenId?: string;
    /**
     * The take holding the list's Tab stop. Given, focus is controlled: ↑↓ and focus moves report through `onfocustake` and wait for the host. Absent, the list keeps its own.
     */
    focusedId?: string;
    /**
     * The one shared owner's snapshot, as every PlayToggle draws it.
     */
    playback?: import("./lib/types.js").PlaybackState | null;
    /**
     * A provenance line describing the list ("Voices are AI-generated"), shown whenever given.
     */
    caption?: string;
    /**
     * The list's accessible name.
     */
    label?: string;
    /**
     * The host's read status. Reading and error replace the list.
     */
    status?: "ready" | "reading" | "error";
    /**
     * The host's words for the reading, error or empty state.
     */
    message?: string;
    /**
     * Play this take through the shared owner.
     */
    onplay?: (id: string) => void;
    /**
     * Stop this take.
     */
    onstop?: (id: string) => void;
    /**
     * Asks to choose this take. Without it no row offers "Use this take".
     */
    onchoose?: (id: string) => void;
    /**
     * Asks to delete this take. Confirms nothing. Without it no Delete renders.
     */
    ondelete?: (id: string) => void;
    /**
     * Reports a host action on a failed or uncertain take, with the action's id.
     */
    onaction?: (id: string, action: string) => void;
    /**
     * Reports the take that should hold the Tab stop, after ↑↓ or when one of its controls takes focus.
     */
    onfocustake?: (id: string) => void;
};
