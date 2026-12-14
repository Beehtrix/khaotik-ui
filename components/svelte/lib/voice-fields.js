// VoiceBrowser's host-declared trait fields (Cast legibility K6): the columns and facets a
// catalog's traits draw. Pure, so the drop order and the one-value rule are tested without
// layout. The host declares each field as an accessor; nothing here names an Engine field.

/** @typedef {import('./types.js').Voice} Voice */
/** @typedef {import('./types.js').VoiceField} VoiceField */
/** @typedef {import('./types.js').FacetGroup} FacetGroup */

/**
 * Today's five fields, which apply when the host declares none.
 * @type {readonly VoiceField[]}
 */
export const DEFAULT_VOICE_FIELDS = Object.freeze([
  { key: 'tone', label: 'Tone', priority: 0, value: (voice) => voice.tone },
  { key: 'gender', label: 'Gender', priority: 2, value: (voice) => voice.gender },
  { key: 'ageRange', label: 'Age', priority: 3, value: (voice) => voice.ageRange },
  { key: 'accent', label: 'Accent', priority: 4, value: (voice) => voice.accent },
  { key: 'language', label: 'Language', priority: 5, value: (voice) => voice.language },
])

/**
 * A field's value for one voice, trimmed; '' when it has none.
 * @param {VoiceField} field
 * @param {Voice} voice
 * @returns {string}
 */
export function fieldText(field, voice) {
  const value = field.value(voice)
  return value === null || value === undefined ? '' : String(value).trim()
}

/**
 * A field's distinct nonblank values over the catalog, sorted. Values differing only in case
 * stay distinct.
 * @param {VoiceField} field
 * @param {readonly Voice[]} voices
 * @returns {string[]}
 */
export function fieldValues(field, voices) {
  return [...new Set(voices.map((voice) => fieldText(field, voice)).filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

/** A zero or omitted priority never drops and is always drawn (Tone). @param {VoiceField} field */
const alwaysDrawn = (field) => (field.priority ?? 0) <= 0

/**
 * A field's values under headings (#228), or undefined when the field declares no `group`
 * or no value has a nonblank one. A value takes the group of the first voice in catalog
 * order that carries it, even when that group is blank. Groups sort by name; the
 * ungrouped heading ("Other" unless the field names one) goes last. Values keep
 * `values`' order inside their group, and each value sits in one group only.
 * @param {VoiceField} field
 * @param {readonly Voice[]} voices
 * @param {readonly string[]} values The field's distinct values, as `fieldValues` gives them.
 * @returns {FacetGroup[] | undefined}
 */
function facetGroups(field, voices, values) {
  const group = field.group
  if (!group) return undefined
  /** @type {Map<string, string>} */
  const first = new Map()
  for (const voice of voices) {
    const value = fieldText(field, voice)
    if (value && !first.has(value)) first.set(value, String(group(voice) ?? '').trim())
  }
  if (![...first.values()].some(Boolean)) return undefined
  /** @type {Map<string, string[]>} */
  const byGroup = new Map()
  for (const value of values) {
    const label = first.get(value) ?? ''
    byGroup.set(label, [...(byGroup.get(label) ?? []), value])
  }
  const named = [...byGroup.keys()].filter(Boolean).sort((a, b) => a.localeCompare(b))
  const groups = named.map((label) => ({ label, options: byGroup.get(label) ?? [] }))
  const ungrouped = byGroup.get('')
  return ungrouped ? [...groups, { label: field.ungrouped ?? 'Other', options: ungrouped }] : groups
}

/**
 * The facets a catalog offers, in field order: each field not opted out, with 2 or more
 * distinct values. A field declaring `group` also gets `groups` when any value has a
 * nonblank group (#228).
 * @param {readonly VoiceField[]} fields
 * @param {readonly Voice[]} voices
 * @returns {{ field: VoiceField, values: string[], groups?: FacetGroup[] }[]}
 */
export function voiceFacets(fields, voices) {
  return fields
    .filter((field) => field.facet !== false)
    .map((field) => {
      const values = fieldValues(field, voices)
      const groups = facetGroups(field, voices, values)
      return groups ? { field, values, groups } : { field, values }
    })
    .filter(({ values }) => values.length >= 2)
}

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
export function voiceColumns(fields, voices, marks, { castColumns = true } = {}) {
  /** @type {import('./table.js').Column<Voice>} */
  const current = { key: 'current', label: 'Current voice', width: '24px', sortable: false, labelHidden: true, value: (voice) => (marks.current === voice.id ? 'Current voice' : '') }
  /** @type {import('./table.js').Column<Voice>} */
  const used = { key: 'used', label: 'Used in this story', width: 'minmax(120px, 1fr)', fit: 'fill', priority: 1, value: (voice) => marks.usedBy?.[voice.id]?.join(', ') ?? '' }
  return [
    { key: 'play', label: 'Play', width: '32px', sortable: false, labelHidden: true, value: (voice) => voice.name },
    ...(castColumns ? [current] : []),
    { key: 'name', label: 'Name', width: 'minmax(120px, 1fr)', fit: 'fill', value: (voice) => voice.name },
    ...fields
      .filter((field) => field.column !== false && (alwaysDrawn(field) || fieldValues(field, voices).length >= 2))
      .map((field) => ({ key: field.key, label: field.label, width: '80px', fit: /** @type {const} */ ('content'), priority: Math.max(0, field.priority ?? 0), value: (/** @type {Voice} */ voice) => fieldText(field, voice) })),
    ...(castColumns ? [used] : []),
  ]
}
