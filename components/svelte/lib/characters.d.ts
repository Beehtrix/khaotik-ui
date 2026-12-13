/**
 * The table rows. `castings` null means the cast is not read (yet, or at all), so the column
 * says nothing rather than claiming "Not cast".
 * @param {readonly CharacterRecord[]} characters
 * @param {readonly CharacterCasting[] | null} castings
 * @returns {CharacterRow[]}
 */
export function characterRows(characters: readonly CharacterRecord[], castings: readonly CharacterCasting[] | null): CharacterRow[];
/**
 * A character's Identity stats, as the inspector lists them; the detail repeats none. Scenes are
 * Engine's own list's length, labelled "In or named in" because Engine counts the scenes that
 * only name the character too. "Merged in" names the characters merged into this one, as sent
 * and in Engine's order. A row Engine sent nothing for, or an empty `absorbed`, is left out.
 * @param {CharacterItem} c
 * @returns {[string, string][]}
 */
export function characterIdentity(c: CharacterItem): [string, string][];
/**
 * A voice the retained prototype inspector can cast to. Kit UI Lead owns this compatibility
 * shape and voiceChoices; khaos-app Lead owns the separate authorized migration and behavioral
 * evidence required before retirement (#176). New summaries use CastingSummary's props instead.
 * @typedef {Object} CastableVoice
 * @property {string} profileId
 * @property {string} name
 * @property {string} [engine]
 */
/**
 * The Voice pop-up's items, with the voice that shares the character's name first and
 * suggested. The match is the whole name, case-insensitive: "Desmond" for DESMOND, never
 * "Des" for DESMOND.
 * @param {string} characterName
 * @param {readonly CastableVoice[]} castable
 * @returns {{ items: { id: string, label: string, detail?: string }[], suggested: string }}
 */
export function voiceChoices(characterName: string, castable: readonly CastableVoice[]): {
    items: {
        id: string;
        label: string;
        detail?: string;
    }[];
    suggested: string;
};
/**
 * Where a line sits among its speaker's lines in the same scene, counted from 1, as the Line
 * inspector's Position row says it; null when the line is not in the list.
 * @param {readonly { element_id: string, scene_id: string }[]} lines
 * @param {string} elementId
 * @returns {{ n: number, of: number } | null}
 */
export function linePosition(lines: readonly {
    element_id: string;
    scene_id: string;
}[], elementId: string): {
    n: number;
    of: number;
} | null;
/** An analysis's mark in a table: ready when current, stale when stale, nothing otherwise. @param {{ state: string } | undefined | null} standing @returns {'ready' | 'stale' | null} */
export function analysisMark(standing: {
    state: string;
} | undefined | null): "ready" | "stale" | null;
/**
 * One of an entity detail's `graph_context` lists (`/api/dashboard/detail`) as bars: one per
 * entry, its value the engine's own `frequency`, ranked most-first. An entry with no name is
 * left out; a missing frequency reads as 0 and keeps its row.
 * @param {unknown} entries
 * @returns {{ label: string, value: number }[]}
 */
export function frequencyBars(entries: unknown): {
    label: string;
    value: number;
}[];
/** The narrator's row id in the table: not a character, and never an id the engine sends. */
export const NARRATOR: "@narrator";
export function formatShare(percent: number): string;
export function originLabel(origin: string | undefined): string;
export function appearanceLabel(state: string | undefined): string;
export function coAppearanceBars(graphContext: Record<string, unknown> | null | undefined): {
    label: string;
    value: number;
}[];
/**
 * A voice the retained prototype inspector can cast to. Kit UI Lead owns this compatibility
 * shape and voiceChoices; khaos-app Lead owns the separate authorized migration and behavioral
 * evidence required before retirement (#176). New summaries use CastingSummary's props instead.
 */
export type CastableVoice = {
    profileId: string;
    name: string;
    engine?: string;
};
/**
 * A character Row of Khaos Engine's `GET /v0/stories/{id}/characters` (`.characters[]`), Engine
 * 0.11.2. A count Engine did not send is blank, never 0 (D96).
 */
export type CharacterRecord = {
    id: string;
    name: string;
    /**
     * The dialogue lines the character speaks, merged characters' included.
     */
    lines?: number;
    /**
     * The scenes the character is in or named in.
     */
    scenes?: number;
    /**
     * Who asserted the character: `parsed` or `person`.
     */
    origin?: string;
};
/**
 * A scene as Khaos Engine's character item lists it.
 */
export type SceneRef = {
    id: string;
    /**
     * 0-based place in the story.
     */
    index?: number;
    heading?: string;
};
/**
 * A character item of Khaos Engine's `GET /v0/stories/{id}/characters/{characterId}`, Engine
 * 0.11.2: the fields the inspector and the detail read.
 */
export type CharacterItem = {
    id: string;
    name: string;
    /**
     * The dialogue lines the character speaks, merged characters' included.
     */
    lines?: number;
    /**
     * The scenes the character is in or named in.
     */
    scenes?: readonly SceneRef[];
    /**
     * Who asserted the character: `parsed` or `person`.
     */
    origin?: string;
    aliases?: readonly string[];
    /**
     * The characters merged into this one, in Engine's order.
     */
    absorbed?: readonly {
        id: string;
        name: string;
    }[];
    /**
     * Who and where the character shares scenes with, as Engine measured it.
     */
    graph_context?: Record<string, unknown> | null;
};
/**
 * A character's cast voice, as khaosd's castings list it.
 */
export type CharacterCasting = {
    characterId: string;
    voiceProfileId: string;
    voiceProfileName?: string;
};
/**
 * One Characters table row.
 */
export type CharacterRow = {
    id: string;
    name: string;
    /**
     * Blank (null) when Engine sent no count.
     */
    lines: number | null;
    /**
     * The scenes it is in or named in; blank (null) when Engine sent no count.
     */
    scenes: number | null;
    /**
     * Who asserted the character, as the Row sends it; '' when it sends none.
     */
    origin?: string;
    /**
     * The cast voice's name, "Not cast", or '' while the castings are unread.
     */
    cast: string;
};
