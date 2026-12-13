/**
 * Create once per window and share its snapshots/callbacks with every sample glyph.
 * The host stops it on workspace exit and disposes it on window destruction.
 * Audio is created only on play, so importing/creating this owner is server-safe.
 * @param {{ createAudio?: () => HTMLAudioElement }} [options] Optional media factory for deterministic lifecycle tests.
 */
export function createPlayback({ createAudio }?: {
    createAudio?: () => HTMLAudioElement;
}): {
    readonly state: import("./types.js").PlaybackState;
    play: (id: string, url: string | null | undefined, { label }?: {
        label?: string;
    }) => Promise<void>;
    stop: () => void;
    /** @param {(state: import('./types.js').PlaybackState) => void} observer */
    subscribe(observer: (state: import("./types.js").PlaybackState) => void): () => void;
    dispose(): void;
};
