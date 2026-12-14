export default StatusBar;
type StatusBar = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const StatusBar: import("svelte").Component<{
    /**
     * The engine's state and what the bar says about it. None renders no engine item.
     */
    engine?: {
        /**
         * Drives the dot's tone.
         */
        state: "ready" | "starting" | "offline" | string;
        /**
         * What the bar says about the engine, in the host's words.
         */
        label: string;
    } | null;
    /**
     * Running jobs, the one to show first. None renders no bar.
     */
    jobs?: readonly {
        id: string;
        label: string;
        /**
         * Real counts only. Omit when the engine has not stated them, and the bar is indeterminate.
         */
        progress?: {
            readonly completed: number;
            readonly total: number;
        };
        /**
         * How long the job has run.
         */
        elapsedMs?: number;
        /**
         * The host's projection. Omit until there is one.
         */
        remainingMs?: number;
        /**
         * Present only when the host can stop the job; adds a Cancel button.
         */
        cancel?: () => void;
        /**
         * The Cancel button's text, in the host's words, when "Cancel" would say more than the engine does: "Stop after these lines" for a job that finishes what is in flight. Unset or empty, it reads "Cancel".
         */
        cancelLabel?: string;
    }[];
    /**
     * The last action's result.
     */
    result?: {
        /**
         * What the last action did.
         */
        text: string;
        tone?: "info" | "error";
        /**
         * Present only when the engine can reverse the write.
         */
        undo?: () => void;
        /**
         * Present when the host can withdraw the result; adds a Dismiss button.
         */
        dismiss?: () => void;
    } | null;
    /**
     * Adds the details icon button, and a click anywhere on the bar outside its controls asks for the same.
     */
    ondetails?: () => void;
    /**
     * The details button's accessible name and tooltip.
     */
    detailsLabel?: string;
    /**
     * The details button's Phosphor glyph.
     */
    detailsIcon?: string;
    /**
     * Whether what the details button opens is open: its `aria-expanded`, and a pressed look when true. Unset, the button states nothing.
     */
    detailsExpanded?: boolean;
    /**
     * The id of what the details button opens: its `aria-controls`.
     */
    detailsControls?: string;
    /**
     * Shows `detailsLabel` beside the icon, from 600px up.
     */
    detailsText?: boolean;
    /**
     * `'leading'` makes the details button the bar's first item, so its place never depends on a result or a job. Unset, it follows the result's controls.
     */
    detailsPlacement?: "leading";
    /**
     * The story budget. None draws no budget item.
     */
    budget?: ({
        kind: "reading";
    } | {
        kind: "none";
    } | {
        kind: "failed";
        message: string;
    } | {
        kind: "loaded";
        usd: string;
        spentUsd: string;
        remainingUsd: string;
    }) | null;
    /**
     * Opens the story's budget to set or change it.
     */
    onchangebudget?: () => void;
    /**
     * The budget item's accessible-name prefix: "Story budget" unless the host names its own budget.
     */
    budgetName?: string;
    /**
     * `'spent'` reads "$spent of $limit"; `'left'` reads `remainingUsd`: "$46.83 left", "under $0.01 left", "$0.00 left", "under $0.01 over" or "$1.20 over".
     */
    budgetReads?: "spent" | "left";
    /**
     * The `data-ui-id` prefix (audit §3.14).
     */
    uiId?: string;
}, {}, "">;
type Props = {
    /**
     * The engine's state and what the bar says about it. None renders no engine item.
     */
    engine?: {
        /**
         * Drives the dot's tone.
         */
        state: "ready" | "starting" | "offline" | string;
        /**
         * What the bar says about the engine, in the host's words.
         */
        label: string;
    } | null;
    /**
     * Running jobs, the one to show first. None renders no bar.
     */
    jobs?: readonly {
        id: string;
        label: string;
        /**
         * Real counts only. Omit when the engine has not stated them, and the bar is indeterminate.
         */
        progress?: {
            readonly completed: number;
            readonly total: number;
        };
        /**
         * How long the job has run.
         */
        elapsedMs?: number;
        /**
         * The host's projection. Omit until there is one.
         */
        remainingMs?: number;
        /**
         * Present only when the host can stop the job; adds a Cancel button.
         */
        cancel?: () => void;
        /**
         * The Cancel button's text, in the host's words, when "Cancel" would say more than the engine does: "Stop after these lines" for a job that finishes what is in flight. Unset or empty, it reads "Cancel".
         */
        cancelLabel?: string;
    }[];
    /**
     * The last action's result.
     */
    result?: {
        /**
         * What the last action did.
         */
        text: string;
        tone?: "info" | "error";
        /**
         * Present only when the engine can reverse the write.
         */
        undo?: () => void;
        /**
         * Present when the host can withdraw the result; adds a Dismiss button.
         */
        dismiss?: () => void;
    } | null;
    /**
     * Adds the details icon button, and a click anywhere on the bar outside its controls asks for the same.
     */
    ondetails?: () => void;
    /**
     * The details button's accessible name and tooltip.
     */
    detailsLabel?: string;
    /**
     * The details button's Phosphor glyph.
     */
    detailsIcon?: string;
    /**
     * Whether what the details button opens is open: its `aria-expanded`, and a pressed look when true. Unset, the button states nothing.
     */
    detailsExpanded?: boolean;
    /**
     * The id of what the details button opens: its `aria-controls`.
     */
    detailsControls?: string;
    /**
     * Shows `detailsLabel` beside the icon, from 600px up.
     */
    detailsText?: boolean;
    /**
     * `'leading'` makes the details button the bar's first item, so its place never depends on a result or a job. Unset, it follows the result's controls.
     */
    detailsPlacement?: "leading";
    /**
     * The story budget. None draws no budget item.
     */
    budget?: ({
        kind: "reading";
    } | {
        kind: "none";
    } | {
        kind: "failed";
        message: string;
    } | {
        kind: "loaded";
        usd: string;
        spentUsd: string;
        remainingUsd: string;
    }) | null;
    /**
     * Opens the story's budget to set or change it.
     */
    onchangebudget?: () => void;
    /**
     * The budget item's accessible-name prefix: "Story budget" unless the host names its own budget.
     */
    budgetName?: string;
    /**
     * `'spent'` reads "$spent of $limit"; `'left'` reads `remainingUsd`: "$46.83 left", "under $0.01 left", "$0.00 left", "under $0.01 over" or "$1.20 over".
     */
    budgetReads?: "spent" | "left";
    /**
     * The `data-ui-id` prefix (audit §3.14).
     */
    uiId?: string;
};
