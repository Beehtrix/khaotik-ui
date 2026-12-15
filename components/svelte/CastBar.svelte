<script>
  import Button from './Button.svelte'
  import CommandMenu from './CommandMenu.svelte'
  import PlayToggle from './PlayToggle.svelte'
  /**
   * @typedef {Object} Props
   * @property {string} [role] The host-selected role's visible name.
   * @property {import('./lib/types.js').CastVoice | 'notCast' | 'reading' | 'unknown'} [current] Confirmed current voice, independent of catalog membership.
   * @property {import('./lib/types.js').Voice | null} [candidate] Controlled candidate; changing a role/resetting it belongs to the host.
   * @property {boolean} [pending] This role's pending write, retaining its confirmed current name.
   * @property {string} [disabledReason] Host-owned write refusal/admission reason; listening is unaffected.
   * @property {import('./lib/types.js').CastNote | null} [note] Host's exact status/refusal/outcome and optional action. No Engine error decoding.
   * @property {import('./lib/types.js').PlaybackState | null} [playback] Shared window snapshot.
   * @property {(which: 'current'|'candidate') => void} [onplay] Explicit listen/toggle gesture.
   * @property {() => void} [oncast] Explicit cast request. Never called on selection/play/prop updates.
   * @property {() => void} [onuncast] Optional explicit remove; absent hides the menu entirely.
   */
  /** @type {Props} */
  let { role = '', current = 'notCast', candidate = null, pending = false, disabledReason = '', note = null, playback = null, onplay = undefined, oncast = undefined, onuncast = undefined } = $props()
  const uid = $props.id()
  const voice = $derived(typeof current === 'object' ? current : null)
  const stateLabel = $derived(current === 'reading' ? 'Reading…' : current === 'unknown' ? 'Unknown' : 'Not cast')
  const reason = $derived(disabledReason || (pending ? `Casting ${role} as ${candidate?.name ?? ''}…` : !candidate ? `Pick a voice for ${role}.` : candidate.id === voice?.voiceId ? `${candidate.name} is ${role}'s voice.` : ''))
  const castLabel = $derived(`Cast ${role}${candidate ? ` as ${candidate.name}` : ''}`)
  // The note line is always drawn, one line at one height (#282): a host or pending message when there is one,
  // otherwise the selection. A reason that is not on the line is the Cast button's tooltip and description.
  const message = $derived(note?.text || disabledReason || (pending ? reason : ''))
  const line = $derived(message || candidate?.name || 'Selected: none')
</script>

<div class="cast-bar">
  <div class="cast-bar__row">
    <strong class="cast-bar__role" title={role}>{role}</strong>
    <span class="cast-bar__voice" data-ui-id="cast-bar.current"><span>Voice</span>{#if voice}<PlayToggle voiceId={voice.voiceId} name={voice.name} playable={voice.playable} {playback} onplay={() => onplay?.('current')} onstop={() => onplay?.('current')} /><span title={voice.name}>{voice.name}</span>{:else}<span>{stateLabel}</span>{/if}</span>
    <span class="cast-bar__voice" data-ui-id="cast-bar.candidate"><span>Selected</span>{#if candidate}<PlayToggle voiceId={candidate.id} name={candidate.name} playable={Boolean(candidate.sampleURL?.trim())} {playback} onplay={() => onplay?.('candidate')} onstop={() => onplay?.('candidate')} /><span title={candidate.name}>{candidate.name}</span>{/if}</span>
    <span class="cast-bar__cast"><Button variant="primary" title={reason || castLabel} disabled={Boolean(reason) || !oncast} describedby={message ? uid : reason ? `${uid}-why` : undefined} onclick={() => oncast?.()}>{castLabel}</Button></span>
    {#if onuncast}<CommandMenu label="More casting actions" commands={[{ id: 'remove', label: 'Remove voice', disabledReason: disabledReason || (pending ? reason : '') || (!voice ? 'No voice to remove.' : undefined) }]} onrun={() => onuncast?.()} />{/if}
  </div>
  <div class="cast-bar__note" id={uid} role={note?.tone === 'danger' || note?.tone === 'warning' ? 'alert' : 'status'}><span title={line}>{line}</span>{#if note?.action}<Button onclick={() => note?.action?.run()}>{note.action.label}</Button>{/if}</div>
  {#if reason && !message}<span id="{uid}-why" hidden>{reason}</span>{/if}
</div>

<style>
  /* One height in every state (#282): the row never wraps and the note line is always one line, so nothing below
     the bar moves on a selection, a play or a cast. Long names and the Cast label truncate, each with a tooltip. */
  .cast-bar { flex: none; min-width: 0; border-bottom: var(--size-stroke-hairline) solid var(--border-default); padding: var(--spacing-xs); color: var(--text-primary); font-size: var(--data-md-size); }
  .cast-bar__row { display: flex; flex-wrap: nowrap; gap: var(--spacing-xs); align-items: center; min-width: 0; min-height: calc(var(--body-md-line) + 2 * var(--spacing-2xs) + 2 * var(--size-stroke-hairline)); }
  .cast-bar__role { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cast-bar__voice { display: inline-flex; flex: 0 1 auto; align-items: center; gap: var(--spacing-2xs); min-width: 0; white-space: nowrap; }
  .cast-bar__voice > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .cast-bar__voice > span:first-child { flex: none; color: var(--text-secondary); }
  .cast-bar__cast { display: flex; flex: 0 1 auto; min-width: 0; }
  .cast-bar__cast :global(.ui-button) { display: block; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .cast-bar__note { display: flex; flex-wrap: nowrap; align-items: center; gap: var(--spacing-xs); margin-top: var(--spacing-xs); min-width: 0; height: calc(var(--body-md-line) + 2 * var(--spacing-2xs) + 2 * var(--size-stroke-hairline)); }
  .cast-bar__note > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cast-bar__note > :global(.ui-button) { flex: none; }
  @media (pointer: coarse) { .cast-bar__row { min-height: 32px; } }
</style>
