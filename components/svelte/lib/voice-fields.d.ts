/**
 * A field's value for one voice, trimmed; '' when it has none.
 * @param {VoiceField} field
 * @param {Voice} voice
 * @returns {string}
 */
export function fieldText(field: VoiceField, voice: Voice): string;
/**
 * A field's distinct nonblank values over the catalog, sorted. Values differing only in case
 * stay distinct.
 * @param {VoiceField} field
 * @param {readonly Voice[]} voices
 * @returns {string[]}
 */
export function fieldValues(field: VoiceField, voices: readonly Voice[]): string[];
/**
 * The facets a catalog offers, in field order: each field not opted out, with 2 or more
 * distinct values. A field declaring `group` also gets `groups` when any value has a
 * nonblank group (#228).
 * @param {readonly VoiceField[]} fields
 * @param {readonly Voice[]} voices
 * @returns {{ field: VoiceField, values: string[], groups?: FacetGroup[] }[]}
 */
export function voiceFacets(fields: readonly VoiceField[], voices: readonly Voice[]): {
    field: VoiceField;
    values: string[];
    groups?: FacetGroup[];
}[];
/**
 * VoiceBrowser's columns, in order: Play and Current voice (glyphs, header text hidden),
 * Name, each trait column, then Used in this story. A trait column is drawn unless opted out,
 * and only with 2 or more distinct values unless it never drops. Traits fit their content;
 * Name and Used fill, floored at 120px; drops follow each field's priority, Used at 1.
 * With `castColumns: false` (#250), Current voice and Used in this story are left out and
 * `marks` draws nothing; their keys stay reserved. Cells are the host component's to add.
 * @param {readonly VoiceField[]} fields
 * @param {readonly Voice[]} voices
 * @param {{ current?: string, usedBy?: Record<string, readonly string[]> }} marks
 * @param {{ castColumns?: boolean }} [options] `castColumns` defaults to true: Cast's columns.
 * @returns {import('./table.js').Column<Voice>[]}
 */
export function voiceColumns(fields: readonly VoiceField[], voices: readonly Voice[], marks: {
    current?: string;
    usedBy?: Record<string, readonly string[]>;
}, { castColumns }?: {
    castColumns?: boolean;
}): import("./table.js").Column<Voice>[];
/** @typedef {import('./types.js').Voice} Voice */
/** @typedef {import('./types.js').VoiceField} VoiceField */
/** @typedef {import('./types.js').FacetGroup} FacetGroup */
/**
 * Today's five fields, which apply when the host declares none.
 * @type {readonly VoiceField[]}
 */
export const DEFAULT_VOICE_FIELDS: readonly VoiceField[];
export type Voice = import("./types.js").Voice;
export type VoiceField = import("./types.js").VoiceField;
export type FacetGroup = import("./types.js").FacetGroup;
