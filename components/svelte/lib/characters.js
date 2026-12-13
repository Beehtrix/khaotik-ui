// The Characters destination, as data: khaosd's lists in, what the table, the inspector and the
// Voice pop-up show out. Pure. Moved from Khaos App's `src/app/characters.ts`,
// `src/app/format.ts`, `src/app/scene-analysis.ts` (analysisMark) and the appearance labels of
// `src/app/visual-assets.svelte.ts` (catalog app-coverage plan, T2).

/** The narrator's row id in the table: not a character, and never an id the engine sends. */
export const NARRATOR = '@narrator'

/**
 * A character Row of Khaos Engine's `GET /v0/stories/{id}/characters` (`.characters[]`), Engine
 * 0.11.2. A count Engine did not send is blank, never 0 (D96).
 * @typedef {Object} CharacterRecord
 * @property {string} id
 * @property {string} name
 * @property {number} [lines] The dialogue lines the character speaks, merged characters' included.
 * @property {number} [scenes] The scenes the character is in or named in.
 * @property {string} [origin] Who asserted the character: `parsed` or `person`.
 */

/**
 * A scene as Khaos Engine's character item lists it.
 * @typedef {Object} SceneRef
 * @property {string} id
 * @property {number} [index] 0-based place in the story.
 * @property {string} [heading]
 */

/**
 * A character item of Khaos Engine's `GET /v0/stories/{id}/characters/{characterId}`, Engine
 * 0.11.2: the fields the inspector and the detail read.
 * @typedef {Object} CharacterItem
 * @property {string} id
 * @property {string} name
 * @property {number} [lines] The dialogue lines the character speaks, merged characters' included.
 * @property {readonly SceneRef[]} [scenes] The scenes the character is in or named in.
 * @property {string} [origin] Who asserted the character: `parsed` or `person`.
 * @property {readonly string[]} [aliases]
 * @property {readonly { id: string, name: string }[]} [absorbed] The characters merged into this one, in Engine's order.
 * @property {Record<string, unknown> | null} [graph_context] Who and where the character shares scenes with, as Engine measured it.
 */

/**
 * A character's cast voice, as khaosd's castings list it.
 * @typedef {Object} CharacterCasting
 * @property {string} characterId
 * @property {string} voiceProfileId
 * @property {string} [voiceProfileName]
 */

/**
 * One Characters table row.
 * @typedef {Object} CharacterRow
 * @property {string} id
 * @property {string} name
 * @property {number | null} lines Blank (null) when Engine sent no count.
 * @property {number | null} scenes The scenes it is in or named in; blank (null) when Engine sent no count.
 * @property {string} [origin] Who asserted the character, as the Row sends it; '' when it sends none.
 * @property {string} cast The cast voice's name, "Not cast", or '' while the castings are unread.
 */

/** A share of the dialogue, as every Story surface shows it in prose: one decimal, then "%". @param {number} percent */
export const formatShare = (percent) => `${percent.toFixed(1)}%`

/**
 * The table rows. `castings` null means the cast is not read (yet, or at all), so the column
 * says nothing rather than claiming "Not cast".
 * @param {readonly CharacterRecord[]} characters
 * @param {readonly CharacterCasting[] | null} castings
 * @returns {CharacterRow[]}
 */
export function characterRows(characters, castings) {
  return characters.map((c) => {
    const cast = castings?.find((k) => k.characterId === c.id)
    return {
      id: c.id,
      name: c.name,
      lines: typeof c.lines === 'number' ? c.lines : null,
      scenes: typeof c.scenes === 'number' ? c.scenes : null,
      origin: c.origin ?? '',
      cast: castings === null ? '' : cast ? cast.voiceProfileName || cast.voiceProfileId : 'Not cast',
    }
  })
}

/** A count of scenes in words: "1 scene", "31 scenes". @param {number} n */
const sceneCount = (n) => (n === 1 ? '1 scene' : `${n} scenes`)

/**
 * A character's Identity stats, as the inspector lists them; the detail repeats none. Scenes are
 * Engine's own list's length, labelled "In or named in" because Engine counts the scenes that
 * only name the character too. "Merged in" names the characters merged into this one, as sent
 * and in Engine's order. A row Engine sent nothing for, or an empty `absorbed`, is left out.
 * @param {CharacterItem} c
 * @returns {[string, string][]}
 */
export function characterIdentity(c) {
  /** @type {[string, string][]} */
  const rows = []
  if (typeof c.lines === 'number') rows.push(['Lines', String(c.lines)])
  if (Array.isArray(c.scenes)) rows.push(['In or named in', sceneCount(c.scenes.length)])
  if (Array.isArray(c.absorbed) && c.absorbed.length) rows.push(['Merged in', c.absorbed.map((a) => a.name).join(', ')])
  return rows
}

/** @type {Record<string, string>} */
const ORIGIN_LABELS = { parsed: 'From the script', person: 'Added' }

/**
 * Who asserted a name, in words: `parsed` is "From the script"; `person` is "Added", a character
 * a person added, in review or by hand.
 * Any other value is returned as sent, `toString` included, since the lookup reads own keys only;
 * absent is ''.
 * @param {string | undefined} origin
 */
export const originLabel = (origin) => (origin ? (Object.hasOwn(ORIGIN_LABELS, origin) ? ORIGIN_LABELS[origin] : origin) : '')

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
export function voiceChoices(characterName, castable) {
  const name = characterName.trim().toLowerCase()
  const match = castable.find((v) => v.name.trim().toLowerCase() === name)
  const items = castable.map((v) => ({ id: v.profileId, label: v.name, ...(v.engine ? { detail: v.engine } : {}) }))
  if (!match) return { items, suggested: '' }
  const first = items.find((i) => i.id === match.profileId)
  return { items: [...(first ? [first] : []), ...items.filter((i) => i.id !== match.profileId)], suggested: match.profileId }
}

/**
 * Where a line sits among its speaker's lines in the same scene, counted from 1, as the Line
 * inspector's Position row says it; null when the line is not in the list.
 * @param {readonly { element_id: string, scene_id: string }[]} lines
 * @param {string} elementId
 * @returns {{ n: number, of: number } | null}
 */
export function linePosition(lines, elementId) {
  const line = lines.find((l) => l.element_id === elementId)
  if (!line) return null
  const here = lines.filter((l) => l.scene_id === line.scene_id)
  return { n: here.indexOf(line) + 1, of: here.length }
}

/** An analysis's mark in a table: ready when current, stale when stale, nothing otherwise. @param {{ state: string } | undefined | null} standing @returns {'ready' | 'stale' | null} */
export function analysisMark(standing) {
  if (standing?.state === 'current') return 'ready'
  if (standing?.state === 'stale') return 'stale'
  return null
}

/** @type {Record<string, string>} */
const APPEARANCE_LABELS = {
  none: 'No appearance yet',
  record: 'Appearance record available',
  direction: 'Appearance direction saved',
  artwork: 'Artwork available · no selected headshot',
  portrait: 'Selected character headshot',
  unread: 'Reading appearance',
  unknown: 'Appearance status unavailable',
}

/** A character's appearance state in words: `none`, `record`, `direction`, `artwork`, `portrait`, or `unread` while the images are read. @param {string | undefined} state */
export const appearanceLabel = (state) => APPEARANCE_LABELS[state ?? 'unknown'] ?? APPEARANCE_LABELS.unknown

/**
 * One of an entity detail's `graph_context` lists (`/api/dashboard/detail`) as bars: one per
 * entry, its value the engine's own `frequency`, ranked most-first. An entry with no name is
 * left out; a missing frequency reads as 0 and keeps its row.
 * @param {unknown} entries
 * @returns {{ label: string, value: number }[]}
 */
export function frequencyBars(entries) {
  return (Array.isArray(entries) ? entries : [])
    .map((entry) => {
      const e = entry && typeof entry === 'object' ? /** @type {Record<string, unknown>} */ (entry) : {}
      return { label: typeof e.name === 'string' ? e.name : '', value: typeof e.frequency === 'number' ? e.frequency : 0 }
    })
    .filter((bar) => bar.label !== '')
    .sort((a, b) => b.value - a.value)
}

/**
 * Who the character shares scenes with, as the engine measured it on the character's detail
 * (`.graph_context.co_characters`).
 * @param {Record<string, unknown> | null | undefined} graphContext
 */
export const coAppearanceBars = (graphContext) => frequencyBars(graphContext?.co_characters)
