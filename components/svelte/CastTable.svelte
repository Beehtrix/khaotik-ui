<script>
  import DataTable from './DataTable.svelte'
  import PlayToggle from './PlayToggle.svelte'
  /**
   * @typedef {Object} Props
   * @property {readonly import('./lib/types.js').CastRole[]} [roles] Every supplied character, including no dialogue, plus an explicitly kind-tagged Narrator.
   * @property {import('./lib/types.js').CastTarget | null} [selected] Selection by both kind and id; neither the legacy narrator sentinel nor a character id is implicitly converted.
   * @property {(target: import('./lib/types.js').CastTarget) => void} [onselect] Selection request only.
   * @property {(target: import('./lib/types.js').CastTarget) => void} [onopen] Explicit Return or fine-pointer double-click.
   * @property {(target: import('./lib/types.js').CastTarget) => void} [onplay] Toggle the role's confirmed voice through the host's one owner.
   * @property {import('./lib/types.js').PlaybackState | null} [playback] Shared window snapshot.
   * @property {import('./lib/types.js').CastReadStatus} [status] Read status; a failed message is the host's exact character/cast failure copy.
   * @property {() => void} [onretry] Host read retry.
   * @property {string} [uiId] Automation prefix.
   */
  /** @type {Props} */
  let { roles = [], selected = null, onselect = undefined, onopen = undefined, onplay = undefined, playback = null, status = { kind: 'loaded' }, onretry = undefined, uiId = 'cast-table' } = $props()
  /** @param {import('./lib/types.js').CastTarget} target */
  const key = (target) => JSON.stringify([target.kind, target.id])
  /** @param {import('./lib/types.js').CastTarget} target */
  const identity = (target) => ({ kind: target.kind, id: target.id })
  const byKey = $derived(new Map(roles.map((role) => [key(role), role])))
  const characters = $derived(roles.filter((role) => role.kind === 'character'))
  const narrator = $derived(roles.filter((role) => role.kind === 'narrator'))
  // The voice cell draws PlayToggle's 16px glyph and its --spacing-2xs (4px) gap before the name.
  // A literal, because the columns exist before any PlayToggle mounts and DataTable's measuring
  // probe renders none, so there is no element to read it from without a second layout pass.
  // CastTable.test.js derives it from PlayToggle's CSS and tokens.css and fails if either moves.
  const VOICE_GLYPH_INSET = 20
  /** @type {DataTable | undefined} */
  let table = $state()
  /** @returns {Promise<boolean>} Actual DOM focus; no selection/open callback. */
  export async function focus() { return await table?.focus() ?? false }
</script>

{#snippet voiceCell(/** @type {import('./lib/types.js').CastRole} */ role)}
  {#if role.voice && (role.state === 'named' || role.pending)}
    <PlayToggle voiceId={role.voice.voiceId} name={role.voice.name} playable={role.voice.playable} {playback} inRow wrapLabel onplay={() => onplay?.(identity(role))} onstop={() => onplay?.(identity(role))}>{role.voice.name}</PlayToggle>
  {:else}{role.state === 'reading' ? 'Reading…' : role.state === 'unknown' ? 'Unknown' : 'Not cast'}{/if}
{/snippet}

<!-- Never truncated (K, #94): names wrap, columns floor at their widest word, and the Narrator
     is the first row under the header (K, #81). Scenes then Lines drop when the pane is narrow. -->
<DataTable bind:this={table} rows={characters} pinned={narrator} pinnedPlacement="body" truncate={false} rowKey={key} label="Roles" selected={selected ? key(selected) : ''} onselect={(id) => { const role = byKey.get(id); if (role) onselect?.(identity(role)) }} onopen={(id) => { const role = byKey.get(id); if (role) onopen?.(identity(role)) }} onspace={(id) => { const role = byKey.get(id); if (role) onplay?.(identity(role)) }} busy={(role) => Boolean(role.pending)} {status} {onretry} {uiId} loadingLabel="Reading the cast…" empty="No characters yet. Extraction lists them from the screenplay's cues." sort={{ key: 'lines', dir: -1 }} columns={[
  { key: 'role', label: 'Role', width: 'minmax(100px, 1fr)', fit: 'fill', value: (role) => role.name, subtitle: (role) => role.kind === 'narrator' ? 'Action and description' : role.subtitle },
  { key: 'lines', label: 'Lines', width: '48px', fit: 'content', value: (role) => role.lines, align: 'end', priority: 1 },
  { key: 'scenes', label: 'Scenes', width: '48px', fit: 'content', value: (role) => role.scenes, align: 'end', priority: 2 },
  { key: 'voice', label: 'Voice', width: 'minmax(120px, 1fr)', fit: 'fill', fitInset: VOICE_GLYPH_INSET, value: (role) => role.voice?.name ?? '', cell: voiceCell },
]} />
