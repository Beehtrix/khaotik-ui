<script>
  // TextField — a labelled text or email input with a hint and an error.
  //
  // Adopted, not authored — Ark UI's Field, through FieldFrame. The error is
  // the consumer's: pass the message and the field turns invalid, announces it
  // through `aria-describedby`, and sets `aria-invalid`. Pass "" to clear it.
  //
  // `disabled` is aria-disabled, never the native attribute, so the field stays
  // in the Tab order and a hint or error can still say why it is unavailable —
  // the same rule Button follows (#237). `readonly` is the native attribute:
  // the text stays readable and selectable and the value still submits. Both
  // refuse edits and never call `oninput`.
  import { FieldInput } from '@ark-ui/svelte/field'
  import FieldFrame from './internal/FieldFrame.svelte'

  /**
   * @typedef {Object} Props
   * @property {string} [label] The visible label, which is also the input's accessible name.
   * @property {'text'|'email'} [type] The input type.
   * @property {string} [name] The form field name.
   * @property {string} [value] The current text. Controlled — the consumer owns it.
   * @property {string} [autocomplete] The `autocomplete` token, such as `email` or `username`.
   * @property {boolean} [required] Marks the field required for the browser and screen readers.
   * @property {boolean} [disabled] Renders `aria-disabled="true"`, stays focusable, accepts no edits, and never calls `oninput`.
   * @property {boolean} [readonly] Sets the native `readonly` attribute: focusable, text selectable, no edits, and never calls `oninput`.
   * @property {string} [hint] Help text under the input, linked by `aria-describedby`.
   * @property {string} [error] The error message. Non-empty makes the field invalid.
   * @property {(value: string) => void} [oninput] Called with the new text on every input, unless disabled or readonly.
   */

  /** @type {Props} */
  let {
    label = '',
    type = 'text',
    name = undefined,
    value = '',
    autocomplete = undefined,
    required = false,
    disabled = false,
    readonly = false,
    hint = '',
    error = '',
    oninput = undefined,
  } = $props()

  const blocked = $derived(disabled || readonly)

  /** @param {KeyboardEvent & { currentTarget: HTMLInputElement }} event */
  function blockKeys(event) {
    if (!disabled) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key.length === 1 || event.key === 'Backspace' || event.key === 'Delete' || event.key === 'Enter') {
      event.preventDefault()
    }
  }

  /** @param {Event} event */
  function refuseEdit(event) {
    if (disabled) event.preventDefault()
  }

  /** @param {Event & { currentTarget: HTMLInputElement }} event */
  function handleInput(event) {
    if (blocked) {
      event.currentTarget.value = value
      return
    }
    oninput?.(event.currentTarget.value)
  }
</script>

<FieldFrame {label} {hint} {error} {required}>
  {#snippet children(describedby)}
    <div class="kfield__box" data-disabled={disabled || undefined} data-readonly={readonly || undefined}>
      <FieldInput
        class="kfield__text"
        {type}
        {name}
        {value}
        aria-describedby={describedby}
        {autocomplete}
        aria-disabled={disabled ? 'true' : undefined}
        readonly={readonly || undefined}
        onkeydown={blockKeys}
        onbeforeinput={refuseEdit}
        oncut={refuseEdit}
        onpaste={refuseEdit}
        ondrop={refuseEdit}
        oninput={handleInput}
      />
    </div>
  {/snippet}
</FieldFrame>
