<script>
  import Button from './Button.svelte'
  import InspectorSection from './InspectorSection.svelte'
  import PropertyRow from './PropertyRow.svelte'
  import PlayToggle from './PlayToggle.svelte'
  /**
   * @typedef {Object} Props
   * @property {'named'|'notCast'|'reading'|'unknown'} [state] Explicit authoritative read state, never inferred from catalog membership.
   * @property {import('./lib/types.js').CastVoice | null} [voice] Stored name and host-resolved sample availability.
   * @property {() => void} [onplay] Toggle this voice through the shared window owner.
   * @property {import('./lib/types.js').PlaybackState | null} [playback] Shared window snapshot.
   * @property {string} [castHref] Host-owned navigation. No route is guessed when absent.
   * @property {boolean} [unavailable] The story lacks a screenplay; renders the fixed explanation instead.
   * @property {() => void} [onretry] Host-owned retry for unknown cast reads.
   */
  /** @type {Props} */
  let { state = 'notCast', voice = null, onplay = undefined, playback = null, castHref = undefined, unavailable = false, onretry = undefined } = $props()
</script>

<InspectorSection title="Casting">
  {#if unavailable}<p class="note">Import a screenplay before casting.</p>
  {:else}
    <PropertyRow label="Voice">
      {#if state === 'named' && voice}<PlayToggle voiceId={voice.voiceId} name={voice.name} playable={voice.playable} {playback} {onplay} onstop={onplay} /><span class="casting-summary__name">{voice.name}</span>
      {:else}<span>{state === 'reading' ? 'Reading…' : state === 'unknown' ? 'Unknown' : 'Not cast'}</span>{/if}
    </PropertyRow>
    {#if state === 'unknown' && onretry}<Button onclick={onretry}>Try again</Button>{/if}
    {#if castHref}<Button variant="text" href={castHref}>Open in Cast</Button>{/if}
  {/if}
</InspectorSection>

<style>
  .casting-summary__name { display: inline-flex; align-items: center; min-width: 0; overflow-wrap: anywhere; }
</style>
