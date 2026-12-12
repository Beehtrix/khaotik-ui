export default Button;
type Button = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const Button: import("svelte").Component<{
    /**
     * `primary` is the one amber action on a screen; `secondary` is every other action; `text` is the inline link look, only for navigation: opening or revealing another thing. An action that changes something is a button, never `text`, even inside a sentence.
     */
    variant?: "primary" | "secondary" | "text" | "tool";
    /**
     * Default false. Wraps primary/secondary labels within the available width, breaking long words and keeping a leading icon on the first line. No effect on tool or text.
     */
    wrap?: boolean;
    /**
     * Tooltip for compact tools and unavailable-action explanations.
     */
    title?: string;
    /**
     * Renders `aria-disabled="true"`, stays focusable, and never calls `onclick`.
     */
    disabled?: boolean;
    /**
     * Leading Phosphor glyph name (kebab-case), `aria-hidden`.
     */
    icon?: string;
    /**
     * The native button type.
     */
    type?: "button" | "submit";
    /**
     * Makes it a link that looks like this button: an `<a>` with the link role, for an action that leaves the page. `type` does not apply. Disabled, it keeps its href and focus, and the click goes nowhere.
     */
    href?: string;
    /**
     * The link's `target`, with `href`.
     */
    target?: string;
    /**
     * The link's `rel`, with `href`.
     */
    rel?: string;
    /**
     * Passed through as `aria-describedby` — the id of the line that explains this action, or why it is unavailable.
     */
    describedby?: string;
    /**
     * Called on activation, unless disabled.
     */
    onclick?: (event: MouseEvent) => void;
    /**
     * The label, and the accessible name. Always pass one: optional only in type, like every prop in the kit (props-optionality.test.js).
     */
    children?: import("svelte").Snippet;
}, {}, "">;
type Props = {
    /**
     * `primary` is the one amber action on a screen; `secondary` is every other action; `text` is the inline link look, only for navigation: opening or revealing another thing. An action that changes something is a button, never `text`, even inside a sentence.
     */
    variant?: "primary" | "secondary" | "text" | "tool";
    /**
     * Default false. Wraps primary/secondary labels within the available width, breaking long words and keeping a leading icon on the first line. No effect on tool or text.
     */
    wrap?: boolean;
    /**
     * Tooltip for compact tools and unavailable-action explanations.
     */
    title?: string;
    /**
     * Renders `aria-disabled="true"`, stays focusable, and never calls `onclick`.
     */
    disabled?: boolean;
    /**
     * Leading Phosphor glyph name (kebab-case), `aria-hidden`.
     */
    icon?: string;
    /**
     * The native button type.
     */
    type?: "button" | "submit";
    /**
     * Makes it a link that looks like this button: an `<a>` with the link role, for an action that leaves the page. `type` does not apply. Disabled, it keeps its href and focus, and the click goes nowhere.
     */
    href?: string;
    /**
     * The link's `target`, with `href`.
     */
    target?: string;
    /**
     * The link's `rel`, with `href`.
     */
    rel?: string;
    /**
     * Passed through as `aria-describedby` — the id of the line that explains this action, or why it is unavailable.
     */
    describedby?: string;
    /**
     * Called on activation, unless disabled.
     */
    onclick?: (event: MouseEvent) => void;
    /**
     * The label, and the accessible name. Always pass one: optional only in type, like every prop in the kit (props-optionality.test.js).
     */
    children?: import("svelte").Snippet;
};
