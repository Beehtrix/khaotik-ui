<script>
  import { onDestroy, untrack, tick } from 'svelte'
  import { VoiceBrowser, CastBar, CastTable, CastingSummary, CharacterSide, Shell, AccountMenu, Button } from '@khaos-machine/khaotik-ui/components/svelte'
  import { createPlayback } from '@khaos-machine/khaotik-ui/components/svelte/lib/playback.js'

  // Diagnostic local state/media, never an Engine adapter or captured V2 casting.
  /** @typedef {import('@khaos-machine/khaotik-ui/components/svelte/lib/types.js').CastTarget} Target */
  /** @typedef {import('svelte').ComponentProps<typeof VoiceBrowser>['onfilter']} FilterHandler */
  /** @typedef {Object} Props
   * @property {readonly import('@khaos-machine/khaotik-ui/components/svelte/lib/types.js').Voice[]} [voices]
   * @property {readonly import('@khaos-machine/khaotik-ui/components/svelte/lib/types.js').CastRole[]} [roles]
   * @property {() => HTMLAudioElement} [createAudio]
   * @property {(role: string, voice: string) => void} [oncast]
   * @property {() => void} [onuncast]
   * @property {() => void} [onundo]
   * @property {Parameters<NonNullable<FilterHandler>>[0]} [filter] Optional external authoritative filter for rejection/deferred probes.
   * @property {FilterHandler} [onfilter]
   * @property {string} [disabledReason]
   * @property {readonly import('@khaos-machine/khaotik-ui/components/svelte/lib/characters.js').CharacterItem[]} [characters] Captured inspector identities, separate from diagnostic casts.
   */
  /** @type {Props} */
  let { voices = [], roles = [], createAudio = undefined, oncast = undefined, onuncast = undefined, onundo = undefined, filter = undefined, onfilter = undefined, disabledReason = '', characters = [] } = $props()
  const owner = createPlayback({ createAudio: () => createAudio ? createAudio() : new Audio() })
  let playback = $state.raw(owner.state)
  const unsubscribe = owner.subscribe((value) => { playback = value })
  onDestroy(() => { unsubscribe(); owner.dispose() })
  /** @type {Target | null} */
  let selectedRole = $state(untrack(() => roles[0] ? { kind: roles[0].kind, id: roles[0].id } : null))
  let candidateId = $state('')
  let localFilter = $state({ query: '', facets: {} })
  const confirmedFilter = $derived(filter ?? localFilter)
  const role = $derived(roles.find((item) => item.id === selectedRole?.id && item.kind === selectedRole?.kind))
  const candidate = $derived(voices.find((voice) => voice.id === candidateId) ?? null)
  const character = $derived(role?.kind === 'character' ? characters.find(item => item.id === role.id) ?? null : null)
  let requests = $state(0)
  /** @type {HTMLDivElement | undefined} */
  let root = $state()
  /** @type {CastTable | undefined} */
  let roleTable = $state()
  /** @type {VoiceBrowser | undefined} */
  let browser = $state()
  let width = $state(0)
  let workspace = $state('cast')
  // Dock sizes include the 8px --spacing-xs clearance, outside the 320/260px content.
  const roleWidth = $derived(width === 0 || width > 900 ? 328 : 268)
  /** @type {import('@khaos-machine/khaotik-ui/components/svelte/lib/dock.js').DockNode} */
  const layout = $derived({ kind: 'split', id: 'source', direction: 'row', fixed: 'start', size: 180, collapsed: true, children: [
    { kind: 'group', id: 'source-group', panels: ['source'], active: 'source' },
    { kind: 'split', id: 'cast-panes', direction: 'row', fixed: 'start', size: roleWidth, children: [
      { kind: 'group', id: 'roles-group', panels: ['roles'], active: 'roles' },
      { kind: 'group', id: 'voices-group', panels: ['voices'], active: 'voices' },
    ] },
  ] })
  const panels = { source: { label: 'Story', min: 180 }, roles: { label: 'Roles', min: 268, size: 328 }, voices: { label: 'Voices', min: 408 } }

  /** @param {string | undefined} id */
  function listen(id) {
    if (!id) return
    const voice = voices.find((item) => item.id === id)
    void owner.play(id, voice?.sampleURL, { label: voice?.name ?? id })
  }
  /** @param {Target} target */
  function selectRole(target) { selectedRole = target; candidateId = '' }
  /** @param {Target} target */
  function listenRole(target) { listen(roles.find((item) => item.id === target.id && item.kind === target.kind)?.voice?.voiceId) }
  async function enterVoices() {
    candidateId = voices.some((voice) => voice.id === role?.voice?.voiceId) ? role?.voice?.voiceId ?? '' : ''
    await tick()
    await browser?.focus()
  }
  /** @param {Parameters<NonNullable<FilterHandler>>[0]} next */
  function requestFilter(next) { if (onfilter) onfilter(next); else if (!filter) localFilter = next }
  /** @param {string} [id] */
  function requestCast(id = candidateId) {
    if (!role || !id || disabledReason || role.pending || role.voice?.voiceId === id) return
    requests += 1
    oncast?.(role.id, id)
  }
  /** @param {KeyboardEvent} event */
  function key(event) {
    if (event.defaultPrevented || !(event.target instanceof Element)) return
    const editable = event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    if (editable) {
      if (event.key === 'Escape' && event.target instanceof HTMLInputElement && event.target.type === 'search' && !confirmedFilter.query) {
        event.preventDefault(); void roleTable?.focus()
      }
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      if (playback.state === 'playing' || playback.state === 'busy') owner.stop()
      else void roleTable?.focus()
      return
    }
    if (event.metaKey && !event.altKey && !event.ctrlKey) {
      if (event.key.toLowerCase() === 'f') {
        event.preventDefault()
        const search = root?.querySelector('input[type="search"]')
        if (search instanceof HTMLInputElement) search.focus()
      }
      else if (event.key.toLowerCase() === 'z' && onundo) { event.preventDefault(); onundo() }
      else if (event.key === 'Backspace' && onuncast && role?.voice && !disabledReason && !role.pending) { event.preventDefault(); onuncast() }
      return
    }
    if (event.altKey && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const at = roles.findIndex((item) => item.id === role?.id && item.kind === role?.kind)
      const next = roles[Math.max(0, Math.min(roles.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1)))]
      if (next) selectRole({ kind: next.kind, id: next.id })
    }
  }
</script>

<!-- Diagnostic host owns outer shortcuts, not the reusable kit components. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="cast-workspace-fixture" bind:this={root} bind:clientWidth={width} onkeydown={key}>
  <Shell title="Cast diagnostic" workspace={workspace} workspaces={[{ value: 'story', label: 'Story' }, { value: 'cast', label: 'Cast' }, { value: 'review', label: 'Review' }]} onWorkspace={(next) => { owner.stop(); workspace = next }} {layout} {panels} sections={[{ id: 'story', label: 'Story', items: [{ id: 'cast', label: 'Cast', icon: 'users-three' }] }]} destination="cast">
    {#snippet toolbarTrailing()}<AccountMenu label="Diagnostic account" name="Diagnostic" size={24} />{/snippet}
    {#snippet pane(id)}
      {#if id === 'roles'}
        <div class="cast-workspace-fixture__roles">
          <CastTable bind:this={roleTable} {roles} selected={selectedRole} onselect={selectRole} onopen={enterVoices} onplay={listenRole} {playback} />
        </div>
      {:else if id === 'voices'}
        <div class="cast-workspace-fixture__voices">
          <CastBar role={role?.name ?? ''} current={role?.voice ?? (role?.state === 'reading' ? 'reading' : role?.state === 'unknown' ? 'unknown' : 'notCast')} {candidate} pending={role?.pending} {disabledReason} {playback} onplay={(which) => listen(which === 'current' ? role?.voice?.voiceId : candidateId)} oncast={() => requestCast()} {onuncast} />
          <VoiceBrowser bind:this={browser} {voices} selected={candidateId} onselect={(id) => { candidateId = id }} onopen={requestCast} marks={{ current: role?.voice?.voiceId }} {playback} onplay={(id, options) => listen(options.alt ? role?.voice?.voiceId : id)} onstop={() => owner.stop()} query={confirmedFilter.query} facets={confirmedFilter.facets} onfilter={requestFilter} uiId="voices" />
          {#if characters.length}
            <div class="cast-workspace-fixture__inspector" aria-label="Character inspector">
              <CharacterSide {character} graphContext={character?.graph_context} narrator={role?.kind === 'narrator'}
                casting={{ state: role?.state ?? 'notCast', voice: role?.voice, playback, onplay: () => listen(role?.voice?.voiceId), castHref: '#diagnostic-cast' }} />
            </div>
          {:else}
            <CastingSummary state={role?.state ?? 'notCast'} voice={role?.voice} {playback} onplay={() => listen(role?.voice?.voiceId)} castHref="#diagnostic-cast" />
          {/if}
          {#if playback.error}<div role="alert">{playback.error}<Button onclick={() => listen(playback.id ?? undefined)}>Try again</Button></div>{/if}
        </div>
      {/if}
    {/snippet}
  </Shell>
  <p class="cast-workspace-fixture__notice">Diagnostic local state and test media — not Engine or provider acceptance. Explicit cast requests: {requests}.</p>
</div>

<style>
  .cast-workspace-fixture { position: relative; height: 100%; display: flex; flex-direction: column; min-width: 0; color: var(--text-primary); background: var(--surface-base); }
  .cast-workspace-fixture > :global(.ui-shell) { flex: 1; min-height: 0; }
  .cast-workspace-fixture__roles { display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 260px; padding-inline-end: var(--spacing-xs); }
  .cast-workspace-fixture__voices { display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 400px; padding-inline-start: var(--spacing-xs); }
  .cast-workspace-fixture__inspector { flex: 1; min-height: 0; overflow: auto; }
  .cast-workspace-fixture__notice { flex: none; margin: 0; padding: var(--spacing-xs); font-size: var(--caption-size); line-height: var(--caption-line); }
</style>
