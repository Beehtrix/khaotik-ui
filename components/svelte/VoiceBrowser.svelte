<script>
  import { MediaQuery } from 'svelte/reactivity'
  import Button from './Button.svelte'
  import DataTable from './DataTable.svelte'
  import FacetMenu from './FacetMenu.svelte'
  import FilterField from './FilterField.svelte'
  import Icon from './Icon.svelte'
  import PlayToggle from './PlayToggle.svelte'
  /** @typedef {import('./lib/types.js').Voice} Voice */
  /** @typedef {'tone'|'gender'|'ageRange'|'accent'|'language'} FacetField */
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
   * @property {string} [query] Controlled search across every supplied descriptive text field, even dropped columns; never ids or URLs (`id`, `providerId`, `sampleURL`).
   * @property {Partial<Record<FacetField, readonly string[]>>} [facets] Controlled multi-value filters. No demographic values are inferred.
   * @property {(filter: {query: string, facets: Partial<Record<FacetField, readonly string[]>>}) => void} [onfilter] Requested filter; nothing locally commits.
   * @property {{key: string, dir: 1|-1}} [sort] Sort passed through to DataTable; Name A–Z by default.
   * @property {import('svelte').Snippet} [header] Host-owned Cast bar or other header.
   * @property {string} [uiId] Automation prefix.
   */
  /** @type {Props} */
  let { voices = [], status = { kind: 'loaded' }, onretry = undefined, selected = '', onselect = undefined, onopen = undefined, marks = {}, playback = null, onplay = undefined, onstop = undefined, query = '', facets = {}, onfilter = undefined, sort = { key: 'name', dir: 1 }, header = undefined, uiId = 'voice-browser' } = $props()
  /** @type {DataTable | undefined} */
  let table = $state()
  const coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? new MediaQuery('(pointer: coarse)', false) : { current: false }
  /** @type {readonly {key: FacetField, label: string, priority: number}[]} */
  const fields = [
    { key: 'tone', label: 'Tone', priority: 0 },
    { key: 'gender', label: 'Gender', priority: 2 },
    { key: 'ageRange', label: 'Age', priority: 3 },
    { key: 'accent', label: 'Accent', priority: 4 },
    { key: 'language', label: 'Language', priority: 5 },
  ]
  const options = $derived(fields.map((field) => ({ ...field, values: [...new Set(voices.map((voice) => voice[field.key]).filter((value) => typeof value === 'string' && value.trim() !== ''))].sort((a, b) => a.localeCompare(b)) })))
  const availableFacets = $derived(options.filter((field) => field.values.length >= 2))
  /** Identifiers and locations, never what a voice is like (#185). */
  const unsearched = new Set(['id', 'providerId', 'sampleURL'])
  const narrowed = $derived(voices.filter((voice) => {
    const matchesQuery = !query.trim() || Object.entries(voice).filter(([key]) => !unsearched.has(key)).flatMap(([, value]) => value).some((value) => typeof value === 'string' && value.toLowerCase().includes(query.trim().toLowerCase()))
    return matchesQuery && availableFacets.every((field) => !facets[field.key]?.length || facets[field.key]?.includes(voice[field.key] ?? ''))
  }))
  const filtered = $derived(Boolean(query.trim()) || availableFacets.some((field) => facets[field.key]?.length))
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
    {#each availableFacets as field (field.key)}<FacetMenu label={field.label} summary="count" options={field.values} values={facets[field.key] ?? []} onselect={(values) => onfilter?.({ query, facets: { ...facets, [field.key]: values } })} />{/each}
    <span class="voice-browser__count">{narrowed.length} of {voices.length}</span>
  </div>
  {#if noSamples}<p class="voice-browser__note">Engine has no voice samples yet, so voices can't be heard here.</p>{/if}
  <DataTable bind:this={table} rows={narrowed} rowKey={(voice) => voice.id} label="Voices" {selected} {onselect} {onopen} onspace={(id) => onplay?.(id, { alt: false })} {sort} {status} {onretry} {uiId} loadingLabel="Reading the voices…" empty={filtered ? 'No voices match.' : 'Engine offers no voices to cast.'} columns={[
    { key: 'play', label: 'Play', width: '32px', sortable: false, value: (voice) => voice.name, cell: playCell },
    { key: 'current', label: 'Current', width: '24px', sortable: false, value: (voice) => marks.current === voice.id ? 'Current voice' : '', cell: currentCell },
    { key: 'name', label: 'Name', width: 'minmax(120px, 1fr)', value: (voice) => voice.name },
    ...options.filter((field) => field.key === 'tone' || field.values.length).map((field) => ({ key: field.key, label: field.label, width: '80px', value: (voice) => voice[field.key], priority: field.priority })),
    { key: 'used', label: 'Used in this story', width: '120px', priority: 1, value: (voice) => marks.usedBy?.[voice.id]?.join(', ') ?? '' },
  ]} />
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
