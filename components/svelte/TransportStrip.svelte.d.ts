export default TransportStrip;
type TransportStrip = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const TransportStrip: import("svelte").Component<{
    /**
     * Default `'stopped'`. The host's playback state. `busy` and `playing` offer Stop; `busy` also marks the strip `aria-busy`.
     */
    state?: "stopped" | "busy" | "playing";
    /**
     * Default `'Play from here'`. The visible Play label.
     */
    playLabel?: string;
    /**
     * Default: `playLabel`. The Play button's full accessible name; include the visible playLabel, e.g. "Play from here: chosen takes from line 34, AI-generated".
     */
    playName?: string;
    /**
     * Default `'Stop'`. The visible Stop label.
     */
    stopLabel?: string;
    /**
     * Default: `stopLabel`. The Stop button's full accessible name; include the visible stopLabel.
     */
    stopName?: string;
    /**
     * Default `''`. Host position text, e.g. "Scene 12 of 61 · line 34 of 66". Absent draws nothing.
     */
    position?: string;
    /**
     * Default `''`. The host's formatted elapsed time of the play session, drawn in mono. The strip keeps no clock.
     */
    elapsed?: string;
    /**
     * Default `0`. Lines passed without media; "{n} skipped" appears once it is above zero.
     */
    skipped?: number;
    /**
     * Default `''`. A host status word, e.g. "stale". Absent draws nothing.
     */
    status?: string;
    /**
     * Default `''`. When set, the action is unavailable: the button stays focusable with `aria-disabled`, sends no callback, and this line explains why.
     */
    disabledReason?: string;
    /**
     * Default `true`. When `false`, `disabledReason` stays the button's accessible description only, with no visible line, for a host that explains the unavailable state elsewhere.
     */
    reasonVisible?: boolean;
    /**
     * Default `''`. A provenance caption under the strip, e.g. "Voices are AI-generated." Absent draws nothing.
     */
    caption?: string;
    /**
     * Default none. The Play gesture; the host starts playback and passes the new `state`.
     */
    onplay?: () => void;
    /**
     * Default none. The Stop gesture; the host stops playback and passes the new `state`.
     */
    onstop?: () => void;
}, {}, "">;
type Props = {
    /**
     * Default `'stopped'`. The host's playback state. `busy` and `playing` offer Stop; `busy` also marks the strip `aria-busy`.
     */
    state?: "stopped" | "busy" | "playing";
    /**
     * Default `'Play from here'`. The visible Play label.
     */
    playLabel?: string;
    /**
     * Default: `playLabel`. The Play button's full accessible name; include the visible playLabel, e.g. "Play from here: chosen takes from line 34, AI-generated".
     */
    playName?: string;
    /**
     * Default `'Stop'`. The visible Stop label.
     */
    stopLabel?: string;
    /**
     * Default: `stopLabel`. The Stop button's full accessible name; include the visible stopLabel.
     */
    stopName?: string;
    /**
     * Default `''`. Host position text, e.g. "Scene 12 of 61 · line 34 of 66". Absent draws nothing.
     */
    position?: string;
    /**
     * Default `''`. The host's formatted elapsed time of the play session, drawn in mono. The strip keeps no clock.
     */
    elapsed?: string;
    /**
     * Default `0`. Lines passed without media; "{n} skipped" appears once it is above zero.
     */
    skipped?: number;
    /**
     * Default `''`. A host status word, e.g. "stale". Absent draws nothing.
     */
    status?: string;
    /**
     * Default `''`. When set, the action is unavailable: the button stays focusable with `aria-disabled`, sends no callback, and this line explains why.
     */
    disabledReason?: string;
    /**
     * Default `true`. When `false`, `disabledReason` stays the button's accessible description only, with no visible line, for a host that explains the unavailable state elsewhere.
     */
    reasonVisible?: boolean;
    /**
     * Default `''`. A provenance caption under the strip, e.g. "Voices are AI-generated." Absent draws nothing.
     */
    caption?: string;
    /**
     * Default none. The Play gesture; the host starts playback and passes the new `state`.
     */
    onplay?: () => void;
    /**
     * Default none. The Stop gesture; the host stops playback and passes the new `state`.
     */
    onstop?: () => void;
};
