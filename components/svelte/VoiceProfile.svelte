<script>
  // VoiceProfile (Cast legibility K7, provisional): the selected candidate described in full,
  // under the cast bar. Every declared trait gets a line in field order, including traits the
  // table drops or does not draw, each with the host's source suffix; then the host's note,
  // the description verbatim and the host's footer. Nothing is clamped or cut. The host owns
  // every word; the kit owns layout and keyboard reach.
  //
  // Keyboard (designer Q1, truthful): while the text overflows its `--voice-profile-max`
  // height, the region takes a tab stop so the native scroll keys reach it; focus is kept if
  // the overflow ends while focused. A pointer click on an overflowing profile may focus it
  // (native); text selection is not blocked, and the ring shows only on :focus-visible. A
  // visible scrollbar follows the platform setting: macOS overlay scrollbars hide it.
  import { tick, untrack } from 'svelte'
  import { fieldText } from './lib/voice-fields.js'
  /**
   * @typedef {Object} Props
   * @property {import('./lib/types.js').Voice & Record<string, any> | null} [voice] The candidate described. Absent, nothing is drawn.
   * @property {readonly import('./lib/types.js').VoiceField[]} [fields] Every trait, in order. Each value the voice has gets a line, whether or not the table draws its column; a missing value gets none (never "Unknown"). `source` adds " · {source}".
   * @property {string} [label] The region's accessible name, host copy ("Achernar details"). The kit has no default.
   * @property {string} [note] Host copy after the trait lines, such as "Engine describes this voice by its tone only."
   * @property {string} [footer] Host copy last: the source footer.
   * @property {string} [uiId] The `data-ui-id` prefix.
   */
  /** @type {Props} */
  let { voice = null, fields = [], label = '', note = '', footer = '', uiId = 'voice-profile' } = $props()
  const lines = $derived(voice ? fields.map((field) => ({ key: field.key, label: field.label, value: fieldText(field, voice), source: String(field.source?.(voice) ?? '').trim() })).filter((line) => line.value) : [])
  /** @type {HTMLElement | undefined} */
  let region = $state()
  let overflowing = $state(false)
  let focused = $state(false)
  /** A tab stop while the text overflows, kept while focused so focus is never dropped. */
  const tabbable = $derived(overflowing || focused)

  function measure() {
    if (region) overflowing = region.scrollHeight > region.clientHeight
  }
  $effect(() => {
    const node = region
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    for (const child of node.children) observer.observe(child)
    return () => observer.disconnect()
  })
  // A new voice starts at the top, and its text is measured afresh.
  $effect(() => {
    voice?.id
    untrack(() => {
      if (region) region.scrollTop = 0
      void tick().then(measure)
    })
  })
</script>

{#if voice}
  <!-- A scrollable region takes a tab stop only while it overflows, so its scroll keys are reachable. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <section
    class="voice-profile"
    aria-label={label || undefined}
    data-ui-id={uiId}
    tabindex={tabbable ? 0 : undefined}
    bind:this={region}
    onfocus={() => (focused = true)}
    onblur={() => (focused = false)}>
    {#if lines.length}
      <dl class="voice-profile__traits">
        {#each lines as line (line.key)}
          <div class="voice-profile__line"><dt>{line.label}</dt><dd>{line.value}{line.source ? ` · ${line.source}` : ''}</dd></div>
        {/each}
      </dl>
    {/if}
    {#if note}<p class="voice-profile__note">{note}</p>{/if}
    {#if voice.description}<p class="voice-profile__description">{voice.description}</p>{/if}
    {#if footer}<p class="voice-profile__footer">{footer}</p>{/if}
  </section>
{/if}

<style>
  .voice-profile {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
    max-height: var(--voice-profile-max, none);
    overflow: auto;
    padding: var(--spacing-xs);
    box-sizing: border-box;
    font-size: var(--data-md-size);
    color: var(--text-primary);
    outline: none;
  }
  .voice-profile:focus-visible {
    box-shadow: inset 0 0 0 var(--size-stroke-focus) var(--border-focus);
  }
  .voice-profile__traits {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: var(--spacing-2xs) var(--spacing-sm);
    margin: 0;
  }
  .voice-profile__line {
    display: contents;
  }
  .voice-profile__line dt {
    color: var(--text-secondary);
  }
  .voice-profile__line dd {
    margin: 0;
    overflow-wrap: normal;
  }
  .voice-profile__note,
  .voice-profile__description,
  .voice-profile__footer {
    margin: 0;
  }
  .voice-profile__description {
    max-width: 70ch;
    color: var(--text-secondary);
  }
  .voice-profile__note,
  .voice-profile__footer {
    font-size: var(--caption-size);
    color: var(--text-secondary);
  }
</style>
