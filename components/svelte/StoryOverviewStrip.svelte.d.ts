export default StoryOverviewStrip;
type StoryOverviewStrip = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const StoryOverviewStrip: import("svelte").Component<{
    /**
     * Coverage's verdict once it is read. `{ kind: 'reading' }` while the host reads it and `{ kind: 'failed' }` when the read failed, each drawn as that state (#101); null when there is no coverage, drawn as "Not made".
     */
    coverage?: {
        verdict: "recommend" | "consider" | "pass";
    } | {
        kind: "reading";
    } | {
        kind: "failed";
    } | null;
    /**
     * The story budget, as the status bar takes it.
     */
    budget?: any | null;
    /**
     * How many things need review; 0 draws no review figure.
     */
    review?: number;
    /**
     * Default `'Needs review'`. The review figure's label; its name is `{reviewLabel}: {review}`.
     */
    reviewLabel?: string;
    /**
     * The next step, drawn first as the primary action; null draws none.
     */
    next?: {
        label: string;
        icon?: string;
    } | null;
    /**
     * Opens coverage.
     */
    oncoverage?: () => void;
    /**
     * Opens the story's budget, to set or change it.
     */
    onbudget?: () => void;
    /**
     * Opens what needs review.
     */
    onreview?: () => void;
    /**
     * Takes the next step.
     */
    onnext?: () => void;
}, {}, "">;
type Props = {
    /**
     * Coverage's verdict once it is read. `{ kind: 'reading' }` while the host reads it and `{ kind: 'failed' }` when the read failed, each drawn as that state (#101); null when there is no coverage, drawn as "Not made".
     */
    coverage?: {
        verdict: "recommend" | "consider" | "pass";
    } | {
        kind: "reading";
    } | {
        kind: "failed";
    } | null;
    /**
     * The story budget, as the status bar takes it.
     */
    budget?: any | null;
    /**
     * How many things need review; 0 draws no review figure.
     */
    review?: number;
    /**
     * Default `'Needs review'`. The review figure's label; its name is `{reviewLabel}: {review}`.
     */
    reviewLabel?: string;
    /**
     * The next step, drawn first as the primary action; null draws none.
     */
    next?: {
        label: string;
        icon?: string;
    } | null;
    /**
     * Opens coverage.
     */
    oncoverage?: () => void;
    /**
     * Opens the story's budget, to set or change it.
     */
    onbudget?: () => void;
    /**
     * Opens what needs review.
     */
    onreview?: () => void;
    /**
     * Takes the next step.
     */
    onnext?: () => void;
};
