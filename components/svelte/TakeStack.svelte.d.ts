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
         * Measured length. Absent, null or not a finite non-negative number shows "length not known".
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
        /**
         * This row's own Chosen fact. Defined (`true` or `false`), it decides for the row; absent, the row falls back to `chosenId`. Use one of the two per list.
         */
        chosen?: boolean;
        /**
         * The host's second line ("pause 1.0 s · made 14:02"). Non-blank, it replaces the direction and voice line. Plain metadata: never describes the row.
         */
        meta?: string;
        /**
         * audiowaveform v2 peaks for a decorative waveform under the head line. Absent, null or malformed draws nothing.
         */
        peaks?: {
            version: number;
            channels: number;
            sample_rate: number;
            samples_per_pixel: number;
            bits: number;
            length: number;
            data: number[];
        } | null;
        /**
         * The row's own state. `busy`: `aria-busy`, `message` shown, and neither play nor choose. `failed`: nothing to hear; `message` drawn as a failed problem (an explicit `problem` wins), play still follows `playable`. `expired`: `message` shown and play unavailable. Absent or `ready`: `message` is ignored.
         */
        state?: "ready" | "busy" | "failed" | "expired";
        /**
         * The host's words for a busy, failed or expired row ("Speaking the line…", "Expired after a day.").
         */
        message?: string;
        /**
         * The host's actions for this row in any state ("Make candidate"), after "Use this take" and Delete and before any problem actions, reported through `onaction`. None renders without `onaction`. Ids are unique within a row across `actions` and `problem.actions`.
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
    }[];
    /**
     * The chosen take's id. Only that row shows Chosen and no "Use this take". A row's own `chosen`, when defined, decides for that row instead.
     */
    chosenId?: string;
    /**
     * The choose button's visible and accessible verb ("Use this read"). Defaults to "Use this take". Return chooses whenever `onchoose` is given.
     */
    chooseLabel?: string;
    /**
     * A header button that plays every playable row in turn, through the host. Renders only with `onplayinturn` and `onstopinturn`, and only over rows.
     */
    playInTurn?: {
        /**
         * The button's label ("Play in turn").
         */
        label: string;
        /**
         * The gap between rows, passed back to `onplayinturn` for the host's owner.
         */
        gapMs: number;
        /**
         * The label while the host's sequence runs. Defaults to "Stop playing in turn".
         */
        stopLabel?: string;
        /**
         * The host's sequence is running: the button reads `stopLabel` and calls `onstopinturn`.
         */
        playing?: boolean;
    } | null;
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
     * Reports a host action on a take (its `actions`, or its problem's), with the action's id.
     */
    onaction?: (id: string, action: string) => void;
    /**
     * Asks the host to play these rows in turn, in the host's order, with `playInTurn.gapMs` between them.
     */
    onplayinturn?: (ids: string[], gapMs: number) => void;
    /**
     * Asks the host to stop playing in turn.
     */
    onstopinturn?: () => void;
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
         * Measured length. Absent, null or not a finite non-negative number shows "length not known".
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
        /**
         * This row's own Chosen fact. Defined (`true` or `false`), it decides for the row; absent, the row falls back to `chosenId`. Use one of the two per list.
         */
        chosen?: boolean;
        /**
         * The host's second line ("pause 1.0 s · made 14:02"). Non-blank, it replaces the direction and voice line. Plain metadata: never describes the row.
         */
        meta?: string;
        /**
         * audiowaveform v2 peaks for a decorative waveform under the head line. Absent, null or malformed draws nothing.
         */
        peaks?: {
            version: number;
            channels: number;
            sample_rate: number;
            samples_per_pixel: number;
            bits: number;
            length: number;
            data: number[];
        } | null;
        /**
         * The row's own state. `busy`: `aria-busy`, `message` shown, and neither play nor choose. `failed`: nothing to hear; `message` drawn as a failed problem (an explicit `problem` wins), play still follows `playable`. `expired`: `message` shown and play unavailable. Absent or `ready`: `message` is ignored.
         */
        state?: "ready" | "busy" | "failed" | "expired";
        /**
         * The host's words for a busy, failed or expired row ("Speaking the line…", "Expired after a day.").
         */
        message?: string;
        /**
         * The host's actions for this row in any state ("Make candidate"), after "Use this take" and Delete and before any problem actions, reported through `onaction`. None renders without `onaction`. Ids are unique within a row across `actions` and `problem.actions`.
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
    }[];
    /**
     * The chosen take's id. Only that row shows Chosen and no "Use this take". A row's own `chosen`, when defined, decides for that row instead.
     */
    chosenId?: string;
    /**
     * The choose button's visible and accessible verb ("Use this read"). Defaults to "Use this take". Return chooses whenever `onchoose` is given.
     */
    chooseLabel?: string;
    /**
     * A header button that plays every playable row in turn, through the host. Renders only with `onplayinturn` and `onstopinturn`, and only over rows.
     */
    playInTurn?: {
        /**
         * The button's label ("Play in turn").
         */
        label: string;
        /**
         * The gap between rows, passed back to `onplayinturn` for the host's owner.
         */
        gapMs: number;
        /**
         * The label while the host's sequence runs. Defaults to "Stop playing in turn".
         */
        stopLabel?: string;
        /**
         * The host's sequence is running: the button reads `stopLabel` and calls `onstopinturn`.
         */
        playing?: boolean;
    } | null;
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
     * Reports a host action on a take (its `actions`, or its problem's), with the action's id.
     */
    onaction?: (id: string, action: string) => void;
    /**
     * Asks the host to play these rows in turn, in the host's order, with `playInTurn.gapMs` between them.
     */
    onplayinturn?: (ids: string[], gapMs: number) => void;
    /**
     * Asks the host to stop playing in turn.
     */
    onstopinturn?: () => void;
    /**
     * Reports the take that should hold the Tab stop, after ↑↓ or when one of its controls takes focus.
     */
    onfocustake?: (id: string) => void;
};
