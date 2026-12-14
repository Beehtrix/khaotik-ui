<script>
  // TextAreaField — a labelled multiline input with a hint and an error.
  //
  // Adopted, not authored — Ark UI's Field textarea, through FieldFrame, with
  // Ark's `autoresize` growing it to fit its text. Enter opens a new line;
  // Cmd+Enter (Ctrl+Enter off Apple) calls `onsubmit`, the same chord
  // ScreenplayEditor uses. Without `onsubmit` the field claims no chord.
  //
  // `limit` adds a soft count ("31 / 300", #190): it counts characters, turns
  // to danger text past the limit, and never blocks input. What over the limit
  // means is the host's, and so is its wording, which goes in `hint`.
  import { FieldTextarea } from '@ark-ui/svelte/field'
  import FieldFrame from './internal/FieldFrame.svelte'

  /**
   * @typedef {Object} Props
   * @property {string} [label] The visible label, which is also the textarea's accessible name.
   * @property {string} [name] The form field name.
   * @property {string} [value] The current text. Controlled — the consumer owns it.
   * @property {number} [rows] The height in lines before the text grows it.
   * @property {boolean} [required] Marks the field required for the browser and screen readers.
   * @property {string} [hint] Help text under the textarea, linked by `aria-describedby`.
   * @property {string} [error] The error message. Non-empty makes the field invalid.
   * @property {(value: string) => void} [oninput] Called with the new text on every input.
   * @property {(value: string) => void} [onsubmit] Called with the text on Cmd+Enter (Ctrl+Enter off Apple). Without it, Cmd+Enter is left to the page.
   * @property {number} [limit] Shows a live character count against this limit, in danger text past it. Soft: input is never blocked.
   */

  /** @type {Props} */
  let {
    label = '',
    name = undefined,
    value = '',
    rows = 3,
    required = false,
    hint = '',
    error = '',
    oninput = undefined,
    onsubmit = undefined,
    limit = undefined,
  } = $props()

  const id = $props.id()
  const countId = `${id}-count`
  // The text as typed, so the count is live before the host echoes `value`
  // back; a new `value` from the host replaces it.
  let text = $derived(value)
  // Characters, not UTF-16 units: an emoji counts once.
  const count = $derived(Array.from(text).length)
  const over = $derived(limit !== undefined && count > limit)
</script>

<FieldFrame {label} {hint} {error} {required}>
  {#snippet children(describedby)}
    <div class="kfield__box">
      <FieldTextarea
        class="kfield__text"
        autoresize
        {name}
        {value}
        {rows}
        aria-describedby={[describedby, limit !== undefined && countId].filter(Boolean).join(' ') || undefined}
        oninput={(e) => {
          text = e.currentTarget.value
          oninput?.(text)
        }}
        onkeydown={(e) => {
          if (!onsubmit || e.key !== 'Enter' || !(e.metaKey || e.ctrlKey) || e.altKey) return
          e.preventDefault()
          onsubmit(e.currentTarget.value)
        }}
      />
    </div>
    {#if limit !== undefined}
      <span id={countId} class="kfield__count" data-over={over || undefined}>{count} / {limit}</span>
    {/if}
  {/snippet}
</FieldFrame>

<style>
  :global(textarea.kfield__text) {
    resize: none;
    line-height: var(--body-md-line);
  }

  :global(.kfield__count) {
    align-self: flex-end;
    color: var(--text-secondary);
    font-size: var(--caption-size);
    line-height: var(--caption-line);
    font-variant-numeric: tabular-nums;
  }

  :global(.kfield__count[data-over]) {
    color: var(--tone-danger);
  }
</style>
