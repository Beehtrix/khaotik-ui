export default OutcomeBanner;
type OutcomeBanner = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const OutcomeBanner: import("svelte").Component<{
    /**
     * Default `'success'`. An outcome is done (`success`) or it failed (`error`); `info` is a calm notice that is neither, drawn in the neutral tone and announced politely. There is no `warning`. Drives the tint, the icon, and whether a screen reader is interrupted (`alert`, only for `error`) or waits (`status`).
     */
    tone?: "success" | "info" | "error";
    /**
     * The short human summary — "Project deleted", "Could not delete project". Yours, because only you know what was attempted.
     */
    title?: string;
    /**
     * The engine's message, verbatim. Rendered monospace and **never truncated** — an error clipped mid-sentence reads as complete, which is worse than showing none.
     */
    detail?: string;
    /**
     * Whether to render the dismiss control.
     */
    dismissible?: boolean;
    /**
     * Reports a dismiss. Removing the banner is yours.
     */
    onDismiss?: () => void;
    /**
     * Your next step for the outcome, such as Resume or Try again: your own kit `Button`s, under the message. Omit it and the banner has none.
     */
    actions?: import("svelte").Snippet;
}, {}, "">;
type Props = {
    /**
     * Default `'success'`. An outcome is done (`success`) or it failed (`error`); `info` is a calm notice that is neither, drawn in the neutral tone and announced politely. There is no `warning`. Drives the tint, the icon, and whether a screen reader is interrupted (`alert`, only for `error`) or waits (`status`).
     */
    tone?: "success" | "info" | "error";
    /**
     * The short human summary — "Project deleted", "Could not delete project". Yours, because only you know what was attempted.
     */
    title?: string;
    /**
     * The engine's message, verbatim. Rendered monospace and **never truncated** — an error clipped mid-sentence reads as complete, which is worse than showing none.
     */
    detail?: string;
    /**
     * Whether to render the dismiss control.
     */
    dismissible?: boolean;
    /**
     * Reports a dismiss. Removing the banner is yours.
     */
    onDismiss?: () => void;
    /**
     * Your next step for the outcome, such as Resume or Try again: your own kit `Button`s, under the message. Omit it and the banner has none.
     */
    actions?: import("svelte").Snippet;
};
