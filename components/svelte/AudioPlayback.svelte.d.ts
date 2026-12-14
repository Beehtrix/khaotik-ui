export default AudioPlayback;
type AudioPlayback = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
} & {
    seek: (seconds: number) => boolean;
};
declare const AudioPlayback: import("svelte").Component<{
    /**
     * Audio source URL — an http(s) URL or a blob/object URL from `URL.createObjectURL`. A swap is a change of value: passing the same string again does nothing, so a refreshed URL must differ (a presigned refresh does). `''` releases the clip.
     */
    src?: string;
    /**
     * The clip's name, used for the accessible transport names. Defaults to "Audio playback".
     */
    label?: string;
    /**
     * The clip's waveform peaks, audiowaveform JSON v2 as khaosd serves them. Given, a Waveform draws behind the scrubber; the scrubber stays the control. Absent, nothing changes.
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
     * khaosd's message for a failed peaks read, **verbatim**. The clip still plays: the transport is untouched, and the message stands where the waveform would be, as a status. No control is added. Blank or whitespace-only means none.
     */
    peaksError?: string;
    /**
     * Seconds to resume the next `src` at: read once, when `src` changes, and applied once the clip's metadata has loaded. A clip that was playing (or was stopped by a media error while playing) plays on from there; a paused one is placed there. At or past the clip's end is a natural end. Changing it alone does nothing. Throws `RangeError` unless finite and non-negative.
     */
    resumeAt?: number;
    /**
     * The clip's position in seconds, from its `timeupdate` and `seeked` events only; while a resume is pending, that resume's offset. Never called by `seek()`.
     */
    ontime?: (seconds: number) => void;
    /**
     * The current clip failed: `network`, `decode` and `source` from the element's `MediaError` code (`source` is an unsupported or unreachable source, a 403 on load included; the element cannot tell them apart), `blocked` when the browser refused a resume's playback, `unknown` otherwise. Called after the transport shows the failure.
     */
    onmediaerror?: (kind: "network" | "source" | "decode" | "blocked" | "unknown") => void;
}, {
    seek: (seconds: number) => boolean;
}, "">;
type Props = {
    /**
     * Audio source URL — an http(s) URL or a blob/object URL from `URL.createObjectURL`. A swap is a change of value: passing the same string again does nothing, so a refreshed URL must differ (a presigned refresh does). `''` releases the clip.
     */
    src?: string;
    /**
     * The clip's name, used for the accessible transport names. Defaults to "Audio playback".
     */
    label?: string;
    /**
     * The clip's waveform peaks, audiowaveform JSON v2 as khaosd serves them. Given, a Waveform draws behind the scrubber; the scrubber stays the control. Absent, nothing changes.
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
     * khaosd's message for a failed peaks read, **verbatim**. The clip still plays: the transport is untouched, and the message stands where the waveform would be, as a status. No control is added. Blank or whitespace-only means none.
     */
    peaksError?: string;
    /**
     * Seconds to resume the next `src` at: read once, when `src` changes, and applied once the clip's metadata has loaded. A clip that was playing (or was stopped by a media error while playing) plays on from there; a paused one is placed there. At or past the clip's end is a natural end. Changing it alone does nothing. Throws `RangeError` unless finite and non-negative.
     */
    resumeAt?: number;
    /**
     * The clip's position in seconds, from its `timeupdate` and `seeked` events only; while a resume is pending, that resume's offset. Never called by `seek()`.
     */
    ontime?: (seconds: number) => void;
    /**
     * The current clip failed: `network`, `decode` and `source` from the element's `MediaError` code (`source` is an unsupported or unreachable source, a 403 on load included; the element cannot tell them apart), `blocked` when the browser refused a resume's playback, `unknown` otherwise. Called after the transport shows the failure.
     */
    onmediaerror?: (kind: "network" | "source" | "decode" | "blocked" | "unknown") => void;
};
