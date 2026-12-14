/**
 * Create once per window and share its snapshots/callbacks with every sample glyph.
 * The host stops it on workspace exit and disposes it on window destruction.
 * The owner holds one audio element, created on the first play gesture (a single play
 * with a URL, or a non-empty sequence) and reused for every later play by swapping its
 * `src`. Importing/creating this owner is server-safe. Creating the element inside the
 * gesture does not by itself guarantee a browser keeps the gesture's unlock across an
 * awaited host URL.
 * @param {{ createAudio?: () => HTMLAudioElement }} [options] Optional media factory for deterministic lifecycle tests.
 */
export function createPlayback({ createAudio }?: {
    createAudio?: () => HTMLAudioElement;
}): {
    readonly state: import("./types.js").PlaybackState;
    play: (id: string, url: string | null | undefined, { label, noun, startMs }?: {
        label?: string;
        noun?: string;
        startMs?: number;
    }) => Promise<void>;
    playSequence: <T extends PlaybackItem>(items: readonly T[], options: PlaybackSequenceOptions<T>) => Promise<void>;
    seek: (ms: number) => boolean;
    stop: () => void;
    /** @param {(state: import('./types.js').PlaybackState) => void} observer */
    subscribe(observer: (state: import("./types.js").PlaybackState) => void): () => void;
    dispose(): void;
};
/**
 * One entry of a host's ordered sequence. It carries host identity and words only —
 * never a URL, an Engine record, a chosen-take policy or a cast order.
 */
export type PlaybackItem = {
    /**
     * Host identity; the snapshot's `id` while this item is current.
     */
    id: string;
    /**
     * Host name used in safe failure copy; defaults to `id`.
     */
    label?: string;
    /**
     * Host noun used in safe failure copy ("line", "take"); defaults to "sample".
     */
    noun?: string;
};
/**
 * The item a sequence callback reports, with its zero-based position in the list.
 */
export type PlaybackStep<T extends PlaybackItem = PlaybackItem> = {
    item: T;
    index: number;
};
/**
 * A sequence failure: the item it failed on and the same safe copy the snapshot shows.
 */
export type PlaybackFailure<T extends PlaybackItem = PlaybackItem> = {
    item: T;
    index: number;
    error: string;
};
/**
 * How a sequence runs and what it reports. Callbacks run synchronously from the owner, and
 * any of them — or a subscriber — may stop or replace playback; the cancelled sequence
 * then does nothing further.
 */
export type PlaybackSequenceOptions<T extends PlaybackItem = PlaybackItem> = {
    /**
     * Asked for each item's URL just before it plays — never prefetched, never stored. A null or blank URL skips the item; a throw or rejection ends the sequence through `onerror`.
     */
    resolveUrl: (item: T) => Promise<string | null | undefined> | string | null | undefined;
    /**
     * Milliseconds into `items[0]` to start from, applied once its metadata has loaded; default 0. Finite and non-negative. Discarded if `items[0]` is skipped; later items start at 0. At or past the item's duration it ends naturally and the sequence moves on, so clamp to `durationMs` to mean "the end of this item".
     */
    startMs?: number;
    /**
     * Milliseconds of silence after an item ends naturally and before the next one resolves. Finite and non-negative; default 0. Skipped items add no gap; there is no trailing gap.
     */
    gapMs?: number;
    /**
     * Overrides `gapMs` after item `index` ends; null/undefined falls back to `gapMs`. An invalid value or a throw ends the sequence through `onerror`.
     */
    gapAfter?: (index: number) => number | null | undefined;
    /**
     * An item started playing.
     */
    onadvance?: (step: PlaybackStep<T>) => void;
    /**
     * An item had no media and was skipped.
     */
    onskip?: (step: PlaybackStep<T>) => void;
    /**
     * Called once when the list is exhausted naturally — also for an empty or all-skipped list.
     */
    onend?: () => void;
    /**
     * Called once when resolution, the media factory, play or the media fails; progression stops.
     */
    onerror?: (failure: PlaybackFailure<T>) => void;
};
