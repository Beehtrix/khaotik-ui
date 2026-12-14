/**
 * Shared prop shapes — the types more than one component describes.
 *
 * When the API reference moved onto the components, eight shapes ended up
 * defined in twenty-five places: `StatusTone` seven times, `Scene` five,
 * `DialogueLine` three. That is not a tidiness complaint. Two of the
 * twenty-five had already drifted before the commit landed — the launcher component then typed
 * `analyzed_status` as `'complete'|'partial'|'unknown'|string`, which
 * TypeScript collapses to plain `string`, while `ProjectCard` typed the same
 * field correctly and receives those very objects; and `Voice.gender` was
 * `string` in one component and a five-value union in another. Both were caught
 * by a script comparing the copies, which is a bad way to find out.
 *
 * AGENTS.md records the precedent: there were two token parsers, they drifted,
 * and the drift shipped a crash. One definition, imported.
 *
 * And consolidating did not by itself make the surviving copy right. The
 * paragraph above names `ProjectCard` as the one that typed `analyzed_status`
 * correctly — then the canonical shape below was written with LAUNCHER's union,
 * `'complete'|'partial'|'unknown'`, and shipped that way through 0.11.0. A
 * `unknown` the producer cannot emit, and no `pending`, which is the state every
 * pre-LLM package is actually in. One definition is necessary and not
 * sufficient: it also has to be checked against the producer. (khaosd has since
 * removed the field.)
 *
 * TYPES ONLY. This module has no runtime export and must never gain one — it is
 * reachable as a deep import, so anything evaluated here is evaluated in every
 * consumer. The `export {}` is what makes it a module rather than a script.
 *
 * Referenced from a component as:
 *
 *   @property {import('./lib/types.js').Scene} [scene]
 *
 * `build-types` emits `types.d.ts` beside this file the same way it does for
 * every other `lib/*.js`, so a consumer following that path lands on real
 * declarations rather than `any`. `check-types` fails if this file and the
 * generated one disagree.
 *
 * A shape used by ONE component stays in that component. This file is for the
 * shared ones, and adding a single-use type here moves it away from the code
 * that gives it meaning.
 */

/**
 * The kit's status vocabulary, seven-way. Not a subset of Bootstrap's five —
 * `accent` and `skipped` carry meaning the other five cannot express, and
 * `skipped` was added to `MetricCard` precisely because a skipped step had been
 * rendering as neutral grey. Maps to `--tone-*` in `tokens-extra.css`.
 * @typedef {'neutral'|'success'|'warning'|'danger'|'info'|'accent'|'skipped'} StatusTone
 */

/**
 * A story's extraction, as Khaos Engine's story list carries it: `GET /v0/stories`, an entry's
 * `extraction` (the catalog's `engine-v0/story-entry.json`, Engine 0.11.2). The list derives
 * nothing: each field is read from a stored view.
 * @typedef {Object} ProjectExtraction
 * @property {string} state `notExtracted`, or the latest run's status: `admitted`, `running`, `completed`, `failed` or `abandoned`. `ProjectCard` names these six in its chip and hides any other. Typed `string`, not a union with `(string & {})`: through this package that intersection measures as `string` anyway, so the members would not reach a consumer (`scripts/check-consumer.mjs`, #63).
 * @property {string | null} key The latest run's key; null when the story has not been extracted.
 * @property {number | null} pending The open review questions, from Engine's stored view; null when there is no stored view yet. `ProjectCard` shows "N to review" only above 0.
 */

/**
 * One story, as Khaos Engine's story list returns it: an entry of `GET /v0/stories` (the
 * catalog's `engine-v0/story-entry.json`, Engine 0.11.2). Read verbatim by `ProjectCard`.
 * @typedef {Object} Project
 * @property {string} [storyId] Seeds the card's tint and keys `WelcomeWindow`'s cards. Keyed on the id, never the title — a colour derived from a label moves whenever the label does, and two stories sharing a title share a colour.
 * @property {string} [title]
 * @property {string} [capturedAt] When the story was captured, RFC 3339. The card shows it as a relative time ("3h ago"), and nothing when it does not parse or lies in the future.
 * @property {number} [sourceBytes] The script's size in bytes, shown through `formatBytes`.
 * @property {ProjectExtraction | null} [extraction] Null or absent hides the card's chip.
 */

/**
 * A story's summary, as Khaos Engine's story show returns it: `GET /v0/stories/{storyId}` (the
 * catalog's `engine-v0/story.json`, Engine 0.11.2). Only what `ProjectCard` reads is typed here.
 * @typedef {Object} StorySummary
 * @property {{ readonly characters?: number, readonly scenes?: number, readonly locations?: number }} [counts] The story's counts. `characters` counts characters before merges are applied, and the card's chip says so.
 */

/**
 * One engine, as `GET /api/services` reports it.
 * @typedef {Object} Service
 * @property {string} id
 * @property {string} name
 * @property {string} [description]
 * @property {string} [label] The product name where the caller has one. khaosd's
 *   /api/services does not send it; a host that has resolved one passes it and the
 *   plate renders it in place of the identifier (`EngineDetails`). Never
 *   invented by the library — absent means the identifier shows.
 * @property {'running'|'starting'|'stopping'|'stopped'|'error'|(string & {})} state The five states khaosd emits (manager.go:20-24), plus a documented tail. The five are named because naming them is the point — `stopping` folded to `running` claims an engine is up while it is shutting down, and folded to `stopped` claims it is already down (#51). The tail carries a state string newer than this client verbatim rather than guessing at it.
 * @property {number} [port]
 * @property {boolean} [provisioned]
 * @property {boolean} [ready_to_use]
 * @property {boolean} [start_with_khaos] khaosd's per-engine "start with Khaos" opt-in (BA-R9), served on each `/api/services` row under Advanced. Absent when the daemon does not send it.
 * @property {string} [reason] The engine's own failure sentence. Sent only when `state` is `error` (lifecycle.go:273). Rendered verbatim and never truncated.
 * @property {string} [log_path] Where khaosd expects this service's log to be — `~/.khaos/logs/<id>.log`, CONSTRUCTED, not probed (lifecycle.go:280). The daemon does not check that the file exists, and on a pre-launch failure it does not. Render it as the conventional location, never as "the crash output".
 */

/**
 * A snapshot from one window's sample playback owner. No URL is retained in it.
 * @typedef {Object} PlaybackState
 * @property {string | null} id The active or failed voice, or null after stop.
 * @property {'stopped'|'busy'|'playing'|'error'|'unavailable'} state
 * @property {number} elapsedMs Measured elapsed time, bounded by a known duration. Until a requested offset is applied at metadata, that offset — also kept when the attempt ends first (`unavailable`, or `error` from a failed URL, play or load).
 * @property {number | null} durationMs Measured finite positive duration; null until known.
 * @property {string | null} error Safe user-facing reason, never a native error message or URL.
 */

/** @typedef {{id: string, kind: 'narrator'|'character'}} CastTarget */
/**
 * A confirmed stored voice, independent of whether the current catalog still offers it.
 * @typedef {Object} CastVoice
 * @property {string} voiceId
 * @property {string} name The stored name, never replaced with an absent catalog lookup.
 * @property {boolean} playable Host-resolved sample availability.
 */
/**
 * One supplied story role. Narrator and character identities are never interconverted.
 * @typedef {Object} CastRole
 * @property {string} id
 * @property {'narrator'|'character'} kind
 * @property {string} name
 * @property {string} [subtitle]
 * @property {number} [lines] Absent is not zero.
 * @property {number} [scenes] Absent is not zero.
 * @property {CastVoice} [voice] The previous confirmed voice, also while pending.
 * @property {'named'|'notCast'|'reading'|'unknown'} state
 * @property {boolean} [pending]
 */
/** @typedef {{kind: 'loaded'} | {kind: 'loading'} | {kind: 'failed', message: string}} CastReadStatus */
/** @typedef {{tone: StatusTone, text: string, action?: {label: string, run: () => void}}} CastNote */

/**
 * A casting profile from the host's catalog slice.
 * @typedef {Object} Voice
 * @property {string} id
 * @property {string} name
 * @property {string} [description]
 * @property {string} [language]
 * @property {'male'|'female'|'neutral'|'variable'|''} [gender] The values the gender filter offers; anything else never matches a filter other than "All".
 * @property {string} [ageRange] Underscored values are prettified for display — `middle_aged` renders as "Middle aged".
 * @property {string} [tone]
 * @property {string} [accent]
 * @property {readonly string[]} [personalityTags] Rendered as chips in the detail pane, and searched.
 * @property {readonly string[]} [tags] Searched, not rendered.
 * @property {string} [provider] Display name; also what the provider filter groups by.
 * @property {string} [providerId] Matched against `providerStatus` to resolve render-readiness.
 * @property {string} [qualityTier] `premium` (compared case-insensitively) marks the voice premium; anything else reads as standard.
 * @property {string} [sampleURL] Without it PlayToggle shows a no-sample dash; retained AudioPlayback-based prototypes disable play when their source is absent.
 */

/**
 * Options under one heading, for a long FacetMenu (#228). The heading shows only in the
 * filtered variant, above 12 options; a shorter menu lists the options flat, in group order.
 * @typedef {Object} FacetGroup
 * @property {string} label The heading, shown verbatim. '' renders the options with no heading.
 * @property {readonly string[]} options The values under it, in the order they show. A value already under an earlier group is dropped here.
 */

/**
 * A voice trait the host declares (provisional, Cast legibility): an accessor, never an
 * Engine field name. The host owns every word: the label, the formatted value, the source
 * suffix and the facet note. The kit never infers a value or its provenance.
 * @typedef {Object} VoiceField
 * @property {string} key Stable identity: the column key, and the key in `facets` and `onfilter`. Not `play`, `current`, `name` or `used`, which VoiceBrowser's own columns take.
 * @property {string} label The column header, the facet's name and the profile's line label.
 * @property {(voice: Voice & Record<string, any>) => string | null | undefined} value The host-formatted value. Blank, null or absent means the voice has none: a blank cell, no facet value and no profile line.
 * @property {(voice: Voice & Record<string, any>) => string | null | undefined} [source] A source suffix for the profile line ("from Google's description"). Never shown in the table.
 * @property {number} [priority] Drop order: the highest drops first. 0 or omitted never drops and is always drawn, even with one distinct value (Tone, K: "always stay"); a positive one is drawn only when the catalog holds 2 or more distinct values. Used in this story is 1.
 * @property {boolean} [column] False draws no table column. Default true.
 * @property {boolean} [facet] False offers no facet. Default true; a facet needs 2 or more distinct values.
 * @property {boolean} [search] False keeps the field out of search. Default true.
 * @property {string} [note] Host copy shown at the top of this field's facet menu, outside the menu itself, as its description.
 * @property {(voice: Voice & Record<string, any>) => string | null | undefined} [group] The heading this voice's value sits under in a long facet menu, such as Accent under its language's display name (#228). A value takes the group of the first voice in catalog order that carries it. Blank, null or absent puts it under `ungrouped`. Headings show above 12 options only.
 * @property {string} [ungrouped] The heading for values with no group, placed after every named group. Default "Other".
 * @property {string} [filterLabel] Passed to this field's FacetMenu: the filter field's name and placeholder, above 12 options.
 * @property {string} [noMatch] Passed to this field's FacetMenu: the line, and the status, when the filter matches nothing.
 * @property {(n: number) => string} [matchCount] Passed to this field's FacetMenu: the status for 1 or more matches.
 */

/**
 * A character, as the lists render them. The counts are the real pipeline
 * figures — without them a character view has no Lines/Words/Scenes counts
 * to show.
 * @typedef {Object} Character
 * @property {string} [id]
 * @property {string} name Also the key into an `analyses` map.
 * @property {number} [dialogue_lines]
 * @property {number} [word_count]
 * @property {number} [scene_count]
 * @property {number} [percentage] This character's share of the dialogue, as khaosd serves it. A number, not a formatted string — the caller decides precision and suffix.
 * @property {'parsed'|'authored'|'observed'} [origin] WHERE THIS ENTITY CAME FROM, and khaosd serves it: `parsed` was lifted from the screenplay text, `authored` was written by a person, `observed` was inferred by the machine from context.
 *
 *   **It is provenance, not confidence, and the difference is the whole point.** On any package minted before khaos-tools#764, `authored` is ALSO a machine's word and can no longer be corrected — so a surface that renders this as trustworthy-versus-not is making a claim the data does not support. Render where a name came from; let the reader draw the conclusion.
 *
 *   A member this build does not recognise renders as itself, making no claim. Absent means the producer said nothing, which is not the same as `authored`.

 * @property {readonly {src?: string, caption?: string, gender?: string, age?: string}[]} [images]
 */

/**
 * A dialogue line, as the engine serves it.
 * @typedef {Object} DialogueLine
 * @property {string} [element_id] Stable line id — the row key.
 * @property {string} [scene_id] The scene the line belongs to; rows group by it.
 * @property {string} [scene_slugline] The group heading.
 * @property {string} [text] The spoken line.
 * @property {string} [parenthetical] The line's parenthetical direction, if any.
 */

/**
 * A location, as the lists render them.
 * @typedef {Object} Location
 * @property {string} [id] Stable entity key — the row key and the thumbnail's identity seed.
 * @property {string} [name] The location's name; also the key into `analyses`.
 * @property {string} [type] Optional row subtitle.
 * @property {number} [scene_count] Renders as the row's trailing count.
 * @property {'parsed'|'authored'|'observed'} [origin] WHERE THIS ENTITY CAME FROM, and khaosd serves it: `parsed` was lifted from the screenplay text, `authored` was written by a person, `observed` was inferred by the machine from context.
 *
 *   **It is provenance, not confidence, and the difference is the whole point.** On any package minted before khaos-tools#764, `authored` is ALSO a machine's word and can no longer be corrected — so a surface that renders this as trustworthy-versus-not is making a claim the data does not support. Render where a name came from; let the reader draw the conclusion.
 *
 *   A member this build does not recognise renders as itself, making no claim. Absent means the producer said nothing, which is not the same as `authored`.
 * @property {readonly any[]} [images] Feeds the inspector's gallery for the selected location.
 */

export {}

/**
 * A fix a refused action offers.
 * @typedef {Object} RefusalFix
 * @property {string} kind A stable key for the fix; reported back unchanged.
 * @property {string} label What the button says.
 */

/**
 * A refused action and the fixes it offers, as RefusalOffer draws it.
 * @typedef {Object} Refusal
 * @property {string} headline What was refused, in a line.
 * @property {string} [detail] khaosd's reason, verbatim.
 * @property {readonly RefusalFix[]} fixes The fixes on offer, in order. May be empty.
 */

/**
 * One committed image of a subject.
 * @typedef {Object} SubjectImage
 * @property {string} referenceId The image's reference id; reported on activation.
 * @property {string} label Its caption.
 */

/**
 * Where a subject's images read is.
 * @typedef {{ kind: 'loading' } | { kind: 'failed', message: string } | { kind: 'loaded', rows: readonly SubjectImage[] }} SubjectImagesRead
 */

/**
 * Where a character's recordings read is (`/api/v1/audio/assets?characterId`).
 * @typedef {{ kind: 'loading' } | { kind: 'failed', message: string } | { kind: 'loaded', recordings: readonly import('./recordings.js').Recording[] }} RecordingsRead
 */

/**
 * One wording a character is named by through its bound references, as khaosd groups them
 * (`/api/v1/dashboard/character-mentions`).
 * @typedef {Object} CharacterMention
 * @property {string} wording
 * @property {number} count
 * @property {readonly string[]} sceneIds
 */

/**
 * Where a character's mentions read is.
 * @typedef {{ kind: 'loading' } | { kind: 'failed', message: string } | { kind: 'loaded', mentions: readonly CharacterMention[] }} MentionsRead
 */

/**
 * A mention still bound through an alias that was removed or rejected.
 * @typedef {Object} BoundMention
 * @property {string} id
 * @property {string} name
 * @property {string} sceneId
 * @property {number} lineNumber 1-based.
 * @property {string} lineText
 */

/**
 * Mentions still bound through an alias that was removed or rejected: what a correction moves.
 * @typedef {Object} Stranded
 * @property {string} characterId
 * @property {string} characterName
 * @property {string} alias
 * @property {readonly BoundMention[]} mentions
 */

/**
 * Where a corrected bind goes: a character the story holds, or a new one khaosd mints.
 * @typedef {{ kind: 'existing', characterId: string } | { kind: 'new' }} BindTarget
 */

/**
 * The engine's standing for an analysis that may also be refused: a scene's.
 * @typedef {Object} SceneStanding
 * @property {string} state khaosd's analysis state.
 * @property {readonly string[]} [reasons] What changed, for a stale one.
 * @property {readonly string[]} [details] A note under each reason.
 * @property {string} [refusal] Why the engine will not analyse the scene, in its words.
 */

/**
 * Where a place's or object's design stands. `chosen` carries the chosen design's first image:
 * its resolved URL, or why it could not be read; null when the design has no image.
 * @typedef {{ kind: 'reading' } | { kind: 'none' } | { kind: 'awaiting' } | { kind: 'chosen', image: { url: string, error?: string } | null }} DesignState
 */
