<script>
  import Icon from './Icon.svelte'
  /**
   * @typedef {Object} Props
   * @property {string} [voiceId] Voice identity in the shared owner.
   * @property {string} [name] Stored or catalog voice name.
   * @property {boolean} [playable] The host has a sample; no URL belongs in a glyph.
   * @property {import('./lib/types.js').PlaybackState | null} [playback] The same window owner's snapshot as every other glyph.
   * @property {() => void} [onplay] Explicit play gesture, never selection or casting.
   * @property {() => void} [onstop] Explicit stop gesture for the active voice.
   * @property {boolean} [inRow] Excludes the glyph from Tab; the row supplies its keyboard action.
   * @property {string} [disabledReason] An unavailable action's accessible explanation.
   * @property {string} [playLabel] The host's full accessible name for play ("Play Take 3, AI-generated"). Blank keeps "Play {name}'s sample".
   * @property {string} [stopLabel] The host's full accessible name for stop. Blank keeps "Stop {name}'s sample".
   * @property {import('svelte').Snippet} [children] Optional stored voice name inside a combined voice cell's whole target.
   * @property {boolean} [wrapLabel] Provisional (Cast legibility). The label wraps at word boundaries and is never ellipsized; the glyph and label align to the start and the button grows with its cell. For a no-truncation table's voice cell. Default false: one line, ellipsized.
   */
  /** @type {Props} */
  let { voiceId = '', name = '', playable = false, playback = null, onplay = undefined, onstop = undefined, inRow = false, disabledReason = '', playLabel = '', stopLabel = '', children = undefined, wrapLabel = false } = $props()
  const uid = $props.id()
  const same = $derived(playback?.id === voiceId)
  const playing = $derived(same && (playback?.state === 'playing' || playback?.state === 'busy'))
  const busy = $derived(playing && playback?.state === 'busy')
  const reason = $derived(disabledReason || (!playable ? `There's no sample of ${name} yet.` : same ? playback?.error ?? '' : ''))
  const unavailable = $derived(Boolean(disabledReason) || !playable)
  const label = $derived(playing ? stopLabel || `Stop ${name}'s sample` : playLabel || `Play ${name}'s sample`)
  const progress = $derived(playing && playback?.durationMs && playback.durationMs > 0 ? Math.min(100, Math.max(0, playback.elapsedMs / playback.durationMs * 100)) : null)
  /** @param {MouseEvent} event */
  function activate(event) {
    event.stopPropagation()
    if (unavailable) return
    if (playing) onstop?.()
    else onplay?.()
  }
</script>

<button type="button" class="play-toggle" class:play-toggle--wrap={wrapLabel} aria-label={label} aria-pressed={playing} aria-busy={busy || undefined} aria-disabled={unavailable || undefined} aria-describedby={reason ? uid : undefined} title={reason || undefined} tabindex={inRow ? -1 : 0} onclick={activate} ondblclick={(event) => event.stopPropagation()}>
  {#if progress !== null}<span class="play-toggle__fill" data-elapsed style:width="{progress}%" aria-hidden="true"></span>{/if}
  <span class="play-toggle__glyph" aria-hidden="true">
    {#if !playable}–{:else}<Icon name={busy ? 'circle-notch' : same && playback?.state === 'error' ? 'warning-circle' : playing ? 'stop' : 'play'} />{/if}
  </span>
  {#if children && wrapLabel}<span class="play-toggle__label--wrap">{@render children()}</span>{:else if children}<span class="play-toggle__label">{@render children()}</span>{/if}
</button>
{#if reason}<span class="visually-hidden" id={uid}>{reason}</span>{/if}

<style>
  .play-toggle { position: relative; display: inline-flex; align-items: center; justify-content: center; min-height: 24px; min-width: 24px; padding: 0; border: 0; border-radius: 0; background: transparent; color: var(--text-primary); font: inherit; cursor: default; box-sizing: border-box; }
  .play-toggle:hover:not([aria-disabled='true']) { background: var(--surface-raised); }
  .play-toggle:focus-visible { outline: var(--size-stroke-focus) solid var(--border-focus); outline-offset: calc(-1 * var(--size-stroke-focus)); }
  .play-toggle[aria-disabled='true'] { color: var(--text-secondary); }
  .play-toggle__glyph { position: relative; display: inline-flex; flex: none; font-size: 16px; line-height: 1; }
  .play-toggle__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-inline-start: var(--spacing-2xs); }
  /* wrapLabel: a whole voice name, wrapped at spaces, beside a glyph held to its first line. */
  .play-toggle--wrap { justify-content: flex-start; align-items: flex-start; text-align: start; padding-block: var(--spacing-2xs); }
  .play-toggle__label--wrap { min-width: 0; white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: normal; word-break: normal; margin-inline-start: var(--spacing-2xs); }
  .play-toggle__fill { position: absolute; inset: 0 auto 0 0; background: var(--surface-raised); pointer-events: none; }
  @media (pointer: coarse) { .play-toggle { min-height: 32px; min-width: 32px; } }
  @media (prefers-reduced-motion: reduce) { .play-toggle__fill { display: none; } }
</style>
