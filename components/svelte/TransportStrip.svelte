<script>
  // KP4 (#188): the thin, controlled transport strip. The host owns playback and
  // passes every state and word in; the strip draws them and reports the Play or
  // Stop gesture. It creates no player, runs no clock, infers no order and never
  // shows a state the host has not passed (no optimistic Stop after a click).
  //
  // One Button carries both actions, its label following `state`, so focus stays
  // on the same element when the host flips between playing and stopped. Button
  // takes its accessible name from its children, so the host's full name is
  // hidden supplementary text beside the visible label (aria-hidden).
  import Button from './Button.svelte'
  import StatusPill from './StatusPill.svelte'

  /**
   * @typedef {Object} Props
   * @property {'stopped'|'busy'|'playing'} [state] Default `'stopped'`. The host's playback state. `busy` and `playing` offer Stop; `busy` also marks the strip `aria-busy`.
   * @property {string} [playLabel] Default `'Play from here'`. The visible Play label.
   * @property {string} [playName] Default: `playLabel`. The Play button's full accessible name; include the visible playLabel, e.g. "Play from here: chosen takes from line 34, AI-generated".
   * @property {string} [stopLabel] Default `'Stop'`. The visible Stop label.
   * @property {string} [stopName] Default: `stopLabel`. The Stop button's full accessible name; include the visible stopLabel.
   * @property {string} [position] Default `''`. Host position text, e.g. "Scene 12 of 61 · line 34 of 66". Absent draws nothing.
   * @property {string} [elapsed] Default `''`. The host's formatted elapsed time of the play session, drawn in mono. The strip keeps no clock.
   * @property {number} [skipped] Default `0`. Lines passed without media; "{n} skipped" appears once it is above zero.
   * @property {string} [status] Default `''`. A host status word, e.g. "stale". Absent draws nothing.
   * @property {string} [disabledReason] Default `''`. When set, the action is unavailable: the button stays focusable with `aria-disabled`, sends no callback, and this line explains why.
   * @property {boolean} [reasonVisible] Default `true`. When `false`, `disabledReason` stays the button's accessible description only, with no visible line, for a host that explains the unavailable state elsewhere.
   * @property {string} [caption] Default `''`. A provenance caption under the strip, e.g. "Voices are AI-generated." Absent draws nothing.
   * @property {() => void} [onplay] Default none. The Play gesture; the host starts playback and passes the new `state`.
   * @property {() => void} [onstop] Default none. The Stop gesture; the host stops playback and passes the new `state`.
   */

  /** @type {Props} */
  let {
    state = 'stopped',
    playLabel = 'Play from here',
    playName = '',
    stopLabel = 'Stop',
    stopName = '',
    position = '',
    elapsed = '',
    skipped = 0,
    status = '',
    disabledReason = '',
    reasonVisible = true,
    caption = '',
    onplay = undefined,
    onstop = undefined,
  } = $props()

  const uid = $props.id()
  const active = $derived(state === 'playing' || state === 'busy')
  const label = $derived(active ? stopLabel : playLabel)
  const name = $derived((active ? stopName : playName) || label)
  const disabled = $derived(Boolean(disabledReason))

  function activate() {
    if (active) onstop?.()
    else onplay?.()
  }
</script>

<div class="transport-strip" aria-busy={state === 'busy' || undefined}>
  <div class="transport-strip__row">
    <Button wrap icon={state === 'busy' ? 'circle-notch' : active ? 'stop' : 'play'} {disabled} describedby={disabled ? `${uid}-reason` : undefined} onclick={activate}>
      {#if name === label}{label}{:else}<span aria-hidden="true">{label}</span><span class="visually-hidden">{name}</span>{/if}
    </Button>
    {#if position}<span class="transport-strip__position">{position}</span>{/if}
    {#if elapsed}<span class="transport-strip__elapsed" data-elapsed>{elapsed}</span>{/if}
    {#if skipped > 0}<span class="transport-strip__skipped">{skipped} skipped</span>{/if}
    {#if status}<StatusPill text={status} />{/if}
  </div>
  {#if disabledReason}<p class={reasonVisible ? 'transport-strip__reason' : 'visually-hidden'} id="{uid}-reason">{disabledReason}</p>{/if}
  {#if caption}<p class="transport-strip__caption">{caption}</p>{/if}
</div>

<style>
  .transport-strip { display: flex; flex-direction: column; gap: var(--spacing-2xs); min-width: 0; }
  .transport-strip__row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--spacing-2xs) var(--spacing-sm); min-width: 0; }
  .transport-strip__position { min-width: 0; color: var(--text-primary); overflow-wrap: anywhere; }
  .transport-strip__elapsed { font-family: var(--font-mono); font-variant-numeric: tabular-nums; color: var(--text-primary); }
  .transport-strip__skipped { color: var(--text-secondary); }
  .transport-strip__reason { margin: 0; color: var(--text-secondary); overflow-wrap: anywhere; }
  .transport-strip__caption { margin: 0; color: var(--text-secondary); font-size: var(--caption-size); line-height: var(--caption-line); overflow-wrap: anywhere; }
  @media (pointer: coarse) { .transport-strip :global(.ui-button) { min-height: 32px; } }
</style>
