<script>
  import { MediaQuery } from 'svelte/reactivity'
  import Button from './Button.svelte'
  import DataTable from './DataTable.svelte'
  import FacetMenu from './FacetMenu.svelte'
  import FilterField from './FilterField.svelte'
  import Icon from './Icon.svelte'
  import PlayToggle from './PlayToggle.svelte'
  import { DEFAULT_VOICE_FIELDS, fieldText, voiceColumns, voiceFacets } from './lib/voice-fields.js'
  /** @typedef {import('./lib/types.js').Voice} Voice */
  /** @typedef {import('./lib/types.js').VoiceField} VoiceField */
  /**
   * @typedef {Object} Props
   * @property {readonly Voice[]} [voices] Supplied catalog only; never fetched or repaired here.
   * @property {import('./lib/types.js').CastReadStatus} [status] Read state; failed message is the host's exact voices failure copy.
   * @property {() => void} [onretry] Host catalog retry.
   * @property {string} [selected] Controlled candidate id.
   * @property {(id: string) => void} [onselect] Selection only, never a cast.
   * @property {(id: string) => void} [onopen] Explicit Return or fine-pointer double-click. Touch double taps never open/cast.
   * @property {{current?: string, usedBy?: Record<string, readonly string[]>}} [marks] Authoritative current/role associations supplied by the host.
   * @property {import('./lib/types.js').PlaybackState | null} [playback] The window owner's shared snapshot.
   * @property {(id: string, options: {alt: boolean}) => void} [onplay] Explicit candidate/current-listen gesture; host chooses the current voice for alt.
   * @property {() => void} [onstop] Explicit shared-owner stop.
   * @property {readonly VoiceField[]} [fields] Provisional (Cast legibility). The host's trait fields, in order: each draws a column, a facet and a search term unless opted out, and the profile's lines. Without them, today's five (Tone, Gender, Age, Accent, Language) apply. A field that never drops (Tone) is always drawn; any other draws a column or facet only with 2 or more distinct values over `voices`. Columns are measured over every voice, so filtering never moves them, and nothing is ever truncated.
   * @property {string} [query] Controlled search, even over dropped columns; never ids or URLs (`id`, `providerId`, `sampleURL`). Without `fields` it covers every other supplied text field; with `fields`, the name, the description and each field whose `search` is not false.
   * @property {Partial<Record<string, readonly string[]>>} [facets] Controlled multi-value filters, keyed by field key. No demographic values are inferred. A voice with no value for a faceted field shows only while that facet has no selection.
   * @property {(filter: {query: string, facets: Partial<Record<string, readonly string[]>>}) => void} [onfilter] Requested filter; nothing locally commits.
   * @property {{key: string, dir: 1|-1}} [sort] Sort passed through to DataTable; Name A–Z by default.
   * @property {import('svelte').Snippet} [header] Host-owned Cast bar or other header.
   * @property {string} [uiId] Automation prefix.
   * @property {boolean} [castColumns] Draws Cast's two columns, Current voice and Used in this story (#250). When false, neither is drawn and `marks` draws nothing; their keys stay reserved. Defaults to true.
   * @property {string} [loadingLabel] What the table says while the voices are read. Defaults to Cast's 'Reading the voices…'.
   * @property {string} [empty] What a loaded, unfiltered, empty catalog says. Defaults to Cast's 'Engine offers no voices to cast.'. A filtered empty table always says 'No voices match.'.
   */
  /** @type {Props} */
  let { voices = [], fields = undefined, status = { kind: 'loaded' }, onretry = undefined, selected = '', onselect = undefined, onopen = undefined, marks = {}, playback = null, onplay = undefined, onstop = undefined, query = '', facets = {}, onfilter = undefined, sort = { key: 'name', dir: 1 }, header = undefined, uiId = 'voice-browser', castColumns = true, loadingLabel = 'Reading the voices…', empty = 'Engine offers no voices to cast.' } = $props()
  /** @type {DataTable | undefined} */
  let table = $state()
  const coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? new MediaQuery('(pointer: coarse)', false) : { current: false }
  const declared = $derived(fields ?? DEFAULT_VOICE_FIELDS)
  const availableFacets = $derived(voiceFacets(declared, voices))
  /** Identifiers and locations, never what a voice is like (#185). */
  const unsearched = new Set(['id', 'providerId', 'sampleURL'])
  /** The text a query is matched against. @param {Voice} voice */
  const searchable = (voice) => fields
    ? [voice.name, voice.description, ...fields.filter((field) => field.search !== false).map((field) => fieldText(field, voice))]
    : Object.entries(voice).filter(([key]) => !unsearched.has(key)).flatMap(([, value]) => value)
  const narrowed = $derived(voices.filter((voice) => {
    const matchesQuery = !query.trim() || searchable(voice).some((value) => typeof value === 'string' && value.toLowerCase().includes(query.trim().toLowerCase()))
    return matchesQuery && availableFacets.every(({ field }) => !facets[field.key]?.length || facets[field.key]?.includes(fieldText(field, voice)))
  }))
  const filtered = $derived(Boolean(query.trim()) || availableFacets.some(({ field }) => facets[field.key]?.length))
  /** The last columns' inputs and result: a prop re-sent unchanged rebuilds nothing, so it never re-measures. */
  let lastColumns = { declared: /** @type {unknown} */ (null), voices: /** @type {unknown} */ (null), marks: /** @type {unknown} */ (null), castColumns: /** @type {unknown} */ (null), out: /** @type {any[]} */ ([]) }
  const columns = $derived.by(() => {
    const using = { declared, voices, marks, castColumns }
    if (lastColumns.declared === using.declared && lastColumns.voices === using.voices && lastColumns.marks === using.marks && lastColumns.castColumns === using.castColumns) return lastColumns.out
    const out = voiceColumns(using.declared, using.voices, using.marks, { castColumns: using.castColumns }).map((col) => (col.key === 'play' ? { ...col, cell: playCell } : col.key === 'current' ? { ...col, cell: currentCell } : col))
    lastColumns = { ...using, out }
    return out
  })
  const noSamples = $derived(status.kind === 'loaded' && voices.length > 0 && voices.every((voice) => !voice.sampleURL?.trim()))
  /** @returns {Promise<boolean>} Actual table focus/reveal with no selection or open request. */
  export async function focus() { return await table?.focus() ?? false }
  /** @param {KeyboardEvent} event */
  function key(event) {
    if (event.defaultPrevented) return
    if (event.target instanceof Element && event.target.closest('input, textarea, select, button, a, [contenteditable]:not([contenteditable="false"])')) {
      if (event.target instanceof HTMLInputElement && event.target.type === 'search' && event.key === 'ArrowDown' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) { event.preventDefault(); void focus() }
      return
    }
    if (event.key === ' ' && event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && selected) {
      event.preventDefault()
      onplay?.(selected, { alt: true })
    }
  }
</script>

<!-- The grid and search own their keys; this wrapper only handles their composition. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="voice-browser" onkeydown={key} ondblclickcapture={(event) => { if (coarse.current) event.stopPropagation() }}>
  {@render header?.()}
  <div class="voice-browser__filters">
    <FilterField value={query} label="Search voices" placeholder="Search voices" oninput={(value) => onfilter?.({ query: value, facets })} />
    {#each availableFacets as { field, values: options, groups } (field.key)}<FacetMenu label={field.label} summary="count" note={field.note} {options} {groups} filterLabel={field.filterLabel} noMatch={field.noMatch} matchCount={field.matchCount} values={facets[field.key] ?? []} onselect={(values) => onfilter?.({ query, facets: { ...facets, [field.key]: values } })} />{/each}
    <!-- Nothing to count until a read lands or rows are kept (#250 decision §4): no "0 of 0" while loading or failed. -->
    {#if status.kind === 'loaded' || voices.length > 0}<span class="voice-browser__count">{narrowed.length} of {voices.length}</span>{/if}
  </div>
  {#if noSamples}<p class="voice-browser__note">Engine has no voice samples yet, so voices can't be heard here.</p>{/if}
  <!-- Never truncated: floors are measured over every voice, so a query or a facet never moves a column. -->
  <DataTable bind:this={table} rows={narrowed} measureRows={voices} truncate={false} rowKey={(voice) => voice.id} label="Voices" {selected} {onselect} {onopen} onspace={(id) => onplay?.(id, { alt: false })} {sort} {status} {onretry} {uiId} {loadingLabel} empty={filtered ? 'No voices match.' : empty} {columns} />
  {#if filtered && narrowed.length === 0 && status.kind === 'loaded'}<div class="voice-browser__clear"><Button onclick={() => onfilter?.({ query: '', facets: {} })}>Clear filters</Button></div>{/if}
</div>

{#snippet playCell(/** @type {Voice} */ voice)}<PlayToggle voiceId={voice.id} name={voice.name} playable={Boolean(voice.sampleURL?.trim())} {playback} inRow onplay={() => onplay?.(voice.id, { alt: false })} onstop={() => onstop ? onstop() : onplay?.(voice.id, { alt: false })} />{/snippet}
{#snippet currentCell(/** @type {Voice} */ voice)}{#if marks.current === voice.id}<span role="img" aria-label="Current voice"><Icon name="check" /></span>{/if}{/snippet}

<style>
  .voice-browser { display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 0; color: var(--text-primary); }
  .voice-browser__filters { display: flex; flex-wrap: wrap; gap: var(--spacing-xs); align-items: center; padding: var(--spacing-xs); font-size: var(--caption-size); }
  .voice-browser__filters :global(.filter) { flex: 1; min-width: 120px; }
  .voice-browser__count { white-space: nowrap; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
  .voice-browser__note { margin: 0; padding: var(--spacing-xs); font-size: var(--caption-size); color: var(--text-secondary); }
  .voice-browser__clear { padding: var(--spacing-xs); }
</style>
