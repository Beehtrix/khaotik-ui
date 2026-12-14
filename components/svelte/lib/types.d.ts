/**
 * The kit's status vocabulary, seven-way. Not a subset of Bootstrap's five —
 * `accent` and `skipped` carry meaning the other five cannot express, and
 * `skipped` was added to `MetricCard` precisely because a skipped step had been
 * rendering as neutral grey. Maps to `--tone-*` in `tokens-extra.css`.
 */
export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info" | "accent" | "skipped";
/**
 * A story's extraction, as Khaos Engine's story list carries it: `GET /v0/stories`, an entry's
 * `extraction` (the catalog's `engine-v0/story-entry.json`, Engine 0.11.2). The list derives
 * nothing: each field is read from a stored view.
 */
export type ProjectExtraction = {
    /**
     * `notExtracted`, or the latest run's status: `admitted`, `running`, `completed`, `failed` or `abandoned`. `ProjectCard` names these six in its chip and hides any other. Typed `string`, not a union with `(string & {})`: through this package that intersection measures as `string` anyway, so the members would not reach a consumer (`scripts/check-consumer.mjs`, #63).
     */
    state: string;
    /**
     * The latest run's key; null when the story has not been extracted.
     */
    key: string | null;
    /**
     * The open review questions, from Engine's stored view; null when there is no stored view yet. `ProjectCard` shows "N to review" only above 0.
     */
    pending: number | null;
};
/**
 * One story, as Khaos Engine's story list returns it: an entry of `GET /v0/stories` (the
 * catalog's `engine-v0/story-entry.json`, Engine 0.11.2). Read verbatim by `ProjectCard`.
 */
export type Project = {
    /**
     * Seeds the card's tint and keys `WelcomeWindow`'s cards. Keyed on the id, never the title — a colour derived from a label moves whenever the label does, and two stories sharing a title share a colour.
     */
    storyId?: string;
    title?: string;
    /**
     * When the story was captured, RFC 3339. The card shows it as a relative time ("3h ago"), and nothing when it does not parse or lies in the future.
     */
    capturedAt?: string;
    /**
     * The script's size in bytes, shown through `formatBytes`.
     */
    sourceBytes?: number;
    /**
     * Null or absent hides the card's chip.
     */
    extraction?: ProjectExtraction | null;
};
/**
 * A story's summary, as Khaos Engine's story show returns it: `GET /v0/stories/{storyId}` (the
 * catalog's `engine-v0/story.json`, Engine 0.11.2). Only what `ProjectCard` reads is typed here.
 */
export type StorySummary = {
    /**
     * The story's counts. `characters` counts characters before merges are applied, and the card's chip says so.
     */
    counts?: {
        readonly characters?: number;
        readonly scenes?: number;
        readonly locations?: number;
    };
};
/**
 * One engine, as `GET /api/services` reports it.
 */
export type Service = {
    id: string;
    name: string;
    description?: string;
    /**
     * The product name where the caller has one. khaosd's
     * /api/services does not send it; a host that has resolved one passes it and the
     * plate renders it in place of the identifier (`EngineDetails`). Never
     * invented by the library — absent means the identifier shows.
     */
    label?: string;
    /**
     * The five states khaosd emits (manager.go:20-24), plus a documented tail. The five are named because naming them is the point — `stopping` folded to `running` claims an engine is up while it is shutting down, and folded to `stopped` claims it is already down (#51). The tail carries a state string newer than this client verbatim rather than guessing at it.
     */
    state: "running" | "starting" | "stopping" | "stopped" | "error" | (string & {});
    port?: number;
    provisioned?: boolean;
    ready_to_use?: boolean;
    /**
     * khaosd's per-engine "start with Khaos" opt-in (BA-R9), served on each `/api/services` row under Advanced. Absent when the daemon does not send it.
     */
    start_with_khaos?: boolean;
    /**
     * The engine's own failure sentence. Sent only when `state` is `error` (lifecycle.go:273). Rendered verbatim and never truncated.
     */
    reason?: string;
    /**
     * Where khaosd expects this service's log to be — `~/.khaos/logs/<id>.log`, CONSTRUCTED, not probed (lifecycle.go:280). The daemon does not check that the file exists, and on a pre-launch failure it does not. Render it as the conventional location, never as "the crash output".
     */
    log_path?: string;
};
/**
 * A snapshot from one window's sample playback owner. No URL is retained in it.
 */
export type PlaybackState = {
    /**
     * The active or failed voice, or null after stop.
     */
    id: string | null;
    state: "stopped" | "busy" | "playing" | "error" | "unavailable";
    /**
     * Measured elapsed time, bounded by a known duration. Until a requested offset is applied at metadata, that offset — also kept when the attempt ends first (`unavailable`, or `error` from a failed URL, play or load).
     */
    elapsedMs: number;
    /**
     * Measured finite positive duration; null until known.
     */
    durationMs: number | null;
    /**
     * Safe user-facing reason, never a native error message or URL.
     */
    error: string | null;
};
export type CastTarget = {
    id: string;
    kind: "narrator" | "character";
};
/**
 * A confirmed stored voice, independent of whether the current catalog still offers it.
 */
export type CastVoice = {
    voiceId: string;
    /**
     * The stored name, never replaced with an absent catalog lookup.
     */
    name: string;
    /**
     * Host-resolved sample availability.
     */
    playable: boolean;
};
/**
 * One supplied story role. Narrator and character identities are never interconverted.
 */
export type CastRole = {
    id: string;
    kind: "narrator" | "character";
    name: string;
    subtitle?: string;
    /**
     * Absent is not zero.
     */
    lines?: number;
    /**
     * Absent is not zero.
     */
    scenes?: number;
    /**
     * The previous confirmed voice, also while pending.
     */
    voice?: CastVoice;
    state: "named" | "notCast" | "reading" | "unknown";
    pending?: boolean;
};
export type CastReadStatus = {
    kind: "loaded";
} | {
    kind: "loading";
} | {
    kind: "failed";
    message: string;
};
export type CastNote = {
    tone: StatusTone;
    text: string;
    action?: {
        label: string;
        run: () => void;
    };
};
/**
 * A casting profile from the host's catalog slice.
 */
export type Voice = {
    id: string;
    name: string;
    description?: string;
    language?: string;
    /**
     * The values the gender filter offers; anything else never matches a filter other than "All".
     */
    gender?: "male" | "female" | "neutral" | "variable" | "";
    /**
     * Underscored values are prettified for display — `middle_aged` renders as "Middle aged".
     */
    ageRange?: string;
    tone?: string;
    accent?: string;
    /**
     * Rendered as chips in the detail pane, and searched.
     */
    personalityTags?: readonly string[];
    /**
     * Searched, not rendered.
     */
    tags?: readonly string[];
    /**
     * Display name; also what the provider filter groups by.
     */
    provider?: string;
    /**
     * Matched against `providerStatus` to resolve render-readiness.
     */
    providerId?: string;
    /**
     * `premium` (compared case-insensitively) marks the voice premium; anything else reads as standard.
     */
    qualityTier?: string;
    /**
     * Without it PlayToggle shows a no-sample dash; retained AudioPlayback-based prototypes disable play when their source is absent.
     */
    sampleURL?: string;
};
/**
 * Options under one heading, for a long FacetMenu (#228). The heading shows only in the
 * filtered variant, above 12 options; a shorter menu lists the options flat, in group order.
 */
export type FacetGroup = {
    /**
     * The heading, shown verbatim. '' renders the options with no heading.
     */
    label: string;
    /**
     * The values under it, in the order they show. A value already under an earlier group is dropped here.
     */
    options: readonly string[];
};
/**
 * A voice trait the host declares (provisional, Cast legibility): an accessor, never an
 * Engine field name. The host owns every word: the label, the formatted value, the source
 * suffix and the facet note. The kit never infers a value or its provenance.
 */
export type VoiceField = {
    /**
     * Stable identity: the column key, and the key in `facets` and `onfilter`. Not `play`, `current`, `name` or `used`, which VoiceBrowser's own columns take.
     */
    key: string;
    /**
     * The column header, the facet's name and the profile's line label.
     */
    label: string;
    /**
     * The host-formatted value. Blank, null or absent means the voice has none: a blank cell, no facet value and no profile line.
     */
    value: (voice: Voice & Record<string, any>) => string | null | undefined;
    /**
     * A source suffix for the profile line ("from Google's description"). Never shown in the table.
     */
    source?: (voice: Voice & Record<string, any>) => string | null | undefined;
    /**
     * Drop order: the highest drops first. 0 or omitted never drops and is always drawn, even with one distinct value (Tone, K: "always stay"); a positive one is drawn only when the catalog holds 2 or more distinct values. Used in this story is 1.
     */
    priority?: number;
    /**
     * False draws no table column. Default true.
     */
    column?: boolean;
    /**
     * False offers no facet. Default true; a facet needs 2 or more distinct values.
     */
    facet?: boolean;
    /**
     * False keeps the field out of search. Default true.
     */
    search?: boolean;
    /**
     * Host copy shown at the top of this field's facet menu, outside the menu itself, as its description.
     */
    note?: string;
    /**
     * The heading this voice's value sits under in a long facet menu, such as Accent under its language's display name (#228). A value takes the group of the first voice in catalog order that carries it. Blank, null or absent puts it under `ungrouped`. Headings show above 12 options only.
     */
    group?: (voice: Voice & Record<string, any>) => string | null | undefined;
    /**
     * The heading for values with no group, placed after every named group. Default "Other".
     */
    ungrouped?: string;
    /**
     * Passed to this field's FacetMenu: the filter field's name and placeholder, above 12 options.
     */
    filterLabel?: string;
    /**
     * Passed to this field's FacetMenu: the line, and the status, when the filter matches nothing.
     */
    noMatch?: string;
    /**
     * Passed to this field's FacetMenu: the status for 1 or more matches.
     */
    matchCount?: (n: number) => string;
};
/**
 * A character, as the lists render them. The counts are the real pipeline
 * figures — without them a character view has no Lines/Words/Scenes counts
 * to show.
 */
export type Character = {
    id?: string;
    /**
     * Also the key into an `analyses` map.
     */
    name: string;
    dialogue_lines?: number;
    word_count?: number;
    scene_count?: number;
    /**
     * This character's share of the dialogue, as khaosd serves it. A number, not a formatted string — the caller decides precision and suffix.
     */
    percentage?: number;
    /**
     * WHERE THIS ENTITY CAME FROM, and khaosd serves it: `parsed` was lifted from the screenplay text, `authored` was written by a person, `observed` was inferred by the machine from context.
     *
     * **It is provenance, not confidence, and the difference is the whole point.** On any package minted before khaos-tools#764, `authored` is ALSO a machine's word and can no longer be corrected — so a surface that renders this as trustworthy-versus-not is making a claim the data does not support. Render where a name came from; let the reader draw the conclusion.
     *
     * A member this build does not recognise renders as itself, making no claim. Absent means the producer said nothing, which is not the same as `authored`.
     */
    origin?: "parsed" | "authored" | "observed";
    images?: readonly {
        src?: string;
        caption?: string;
        gender?: string;
        age?: string;
    }[];
};
/**
 * A dialogue line, as the engine serves it.
 */
export type DialogueLine = {
    /**
     * Stable line id — the row key.
     */
    element_id?: string;
    /**
     * The scene the line belongs to; rows group by it.
     */
    scene_id?: string;
    /**
     * The group heading.
     */
    scene_slugline?: string;
    /**
     * The spoken line.
     */
    text?: string;
    /**
     * The line's parenthetical direction, if any.
     */
    parenthetical?: string;
};
/**
 * A location, as the lists render them.
 */
export type Location = {
    /**
     * Stable entity key — the row key and the thumbnail's identity seed.
     */
    id?: string;
    /**
     * The location's name; also the key into `analyses`.
     */
    name?: string;
    /**
     * Optional row subtitle.
     */
    type?: string;
    /**
     * Renders as the row's trailing count.
     */
    scene_count?: number;
    /**
     * WHERE THIS ENTITY CAME FROM, and khaosd serves it: `parsed` was lifted from the screenplay text, `authored` was written by a person, `observed` was inferred by the machine from context.
     *
     * **It is provenance, not confidence, and the difference is the whole point.** On any package minted before khaos-tools#764, `authored` is ALSO a machine's word and can no longer be corrected — so a surface that renders this as trustworthy-versus-not is making a claim the data does not support. Render where a name came from; let the reader draw the conclusion.
     *
     * A member this build does not recognise renders as itself, making no claim. Absent means the producer said nothing, which is not the same as `authored`.
     */
    origin?: "parsed" | "authored" | "observed";
    /**
     * Feeds the inspector's gallery for the selected location.
     */
    images?: readonly any[];
};
/**
 * A fix a refused action offers.
 */
export type RefusalFix = {
    /**
     * A stable key for the fix; reported back unchanged.
     */
    kind: string;
    /**
     * What the button says.
     */
    label: string;
};
/**
 * A refused action and the fixes it offers, as RefusalOffer draws it.
 */
export type Refusal = {
    /**
     * What was refused, in a line.
     */
    headline: string;
    /**
     * khaosd's reason, verbatim.
     */
    detail?: string;
    /**
     * The fixes on offer, in order. May be empty.
     */
    fixes: readonly RefusalFix[];
};
/**
 * One committed image of a subject.
 */
export type SubjectImage = {
    /**
     * The image's reference id; reported on activation.
     */
    referenceId: string;
    /**
     * Its caption.
     */
    label: string;
};
/**
 * Where a subject's images read is.
 */
export type SubjectImagesRead = {
    kind: "loading";
} | {
    kind: "failed";
    message: string;
} | {
    kind: "loaded";
    rows: readonly SubjectImage[];
};
/**
 * Where a character's recordings read is (`/api/v1/audio/assets?characterId`).
 */
export type RecordingsRead = {
    kind: "loading";
} | {
    kind: "failed";
    message: string;
} | {
    kind: "loaded";
    recordings: readonly import("./recordings.js").Recording[];
};
/**
 * One wording a character is named by through its bound references, as khaosd groups them
 * (`/api/v1/dashboard/character-mentions`).
 */
export type CharacterMention = {
    wording: string;
    count: number;
    sceneIds: readonly string[];
};
/**
 * Where a character's mentions read is.
 */
export type MentionsRead = {
    kind: "loading";
} | {
    kind: "failed";
    message: string;
} | {
    kind: "loaded";
    mentions: readonly CharacterMention[];
};
/**
 * A mention still bound through an alias that was removed or rejected.
 */
export type BoundMention = {
    id: string;
    name: string;
    sceneId: string;
    /**
     * 1-based.
     */
    lineNumber: number;
    lineText: string;
};
/**
 * Mentions still bound through an alias that was removed or rejected: what a correction moves.
 */
export type Stranded = {
    characterId: string;
    characterName: string;
    alias: string;
    mentions: readonly BoundMention[];
};
/**
 * Where a corrected bind goes: a character the story holds, or a new one khaosd mints.
 */
export type BindTarget = {
    kind: "existing";
    characterId: string;
} | {
    kind: "new";
};
/**
 * The engine's standing for an analysis that may also be refused: a scene's.
 */
export type SceneStanding = {
    /**
     * khaosd's analysis state.
     */
    state: string;
    /**
     * What changed, for a stale one.
     */
    reasons?: readonly string[];
    /**
     * A note under each reason.
     */
    details?: readonly string[];
    /**
     * Why the engine will not analyse the scene, in its words.
     */
    refusal?: string;
};
/**
 * Where a place's or object's design stands. `chosen` carries the chosen design's first image:
 * its resolved URL, or why it could not be read; null when the design has no image.
 */
export type DesignState = {
    kind: "reading";
} | {
    kind: "none";
} | {
    kind: "awaiting";
} | {
    kind: "chosen";
    image: {
        url: string;
        error?: string;
    } | null;
};
