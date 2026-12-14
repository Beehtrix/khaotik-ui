<script>
  // FacetMenu's filtered variant (#228; designer Q3, as amended by Q-A and Q-B): above 12
  // options, a filter field pinned over a multi-select listbox. An Ark Popover, because a
  // text field is not valid `menu` content, and Ark Combobox anchors its field outside the
  // popup. FacetMenu owns the trigger's words, the choice and the summary; this part owns
  // the field, the active row and the status.
  import { PopoverRoot, PopoverTrigger, PopoverPositioner, PopoverContent } from '@ark-ui/svelte/popover'
  import BodyPortal from './BodyPortal.svelte'
  import Icon from '../Icon.svelte'
  import { filterFacetGroups } from '../lib/facet-filter.js'
  /** @typedef {import('../lib/types.js').FacetGroup} FacetGroup */
  /**
   * @typedef {Object} Props
   * @property {string} label The facet's name: the popover's and the listbox's accessible name.
   * @property {readonly FacetGroup[]} groups FacetMenu's normalised groups: every value once.
   * @property {readonly string[]} values The checked values.
   * @property {string} text The trigger's visible text.
   * @property {string} name The trigger's accessible name.
   * @property {string} [note] Host copy at the top of the popover, named as its description.
   * @property {string} filterLabel The field's accessible name and placeholder.
   * @property {string} noMatch The no-match row, and the status at zero matches.
   * @property {(n: number) => string} matchCount The status for 1 or more matches.
   * @property {(value: string, checked: boolean) => void} onchoose Checks or unchecks a value.
   * @property {() => void} onclear Any and Clear: reports no values.
   */
  /** @type {Props} */
  let { label, groups, values, text, name, note = '', filterLabel, noMatch, matchCount, onchoose, onclear } = $props()
  const uid = $props.id()
  const noteId = `${uid}-note`
  const listId = `${uid}-list`
  /** Status delay after the last keystroke (designer Q3, "Semantics"). */
  const SETTLE_MS = 500

  let open = $state(false)
  let query = $state('')
  let active = $state(-1)
  let announced = $state('')
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer
  /** How the trigger was last used: a touch open focuses the content, so the on-screen keyboard stays down. */
  let pointerType = 'keyboard'
  /** @type {HTMLElement | null} */
  let trigger = $state(null)
  /** @type {HTMLElement | null} */
  let content = $state(null)
  /** @type {HTMLInputElement | null} */
  let field = $state(null)

  const shown = $derived(filterFacetGroups(groups, query))
  const matches = $derived(shown.reduce((n, group) => n + group.options.length, 0))
  /** @typedef {{ kind: 'any' | 'none' | 'clear' } | { kind: 'value', value: string }} Row */
  /** Every row ↓ and ↑ reach, in order: Any, the shown values, the no-match row, Clear. */
  const rows = $derived(/** @type {Row[]} */ ([
    { kind: 'any' },
    ...shown.flatMap((group) => group.options.map((value) => ({ kind: /** @type {const} */ ('value'), value }))),
    ...(matches ? [] : [{ kind: /** @type {const} */ ('none') }]),
    { kind: 'clear' },
  ]))
  const valueIndex = $derived(new Map(shown.flatMap((group) => group.options).map((value, i) => [value, i + 1])))
  /** @param {number} i */
  const rowId = (i) => `${uid}-opt-${i}`

  function settle() {
    clearTimeout(timer)
    timer = undefined
    announced = ''
  }

  /** The one open path (PR-A): zag does not call onOpenChange when a controlled `open` turns true. */
  function openMenu() {
    query = ''
    active = -1
    settle()
    open = true
  }

  /** @param {{ open: boolean }} detail */
  function onOpenChange(detail) {
    if (detail.open) openMenu()
    else open = false
  }

  /** Esc with text clears the text and the active row; Esc in an empty field closes (N2). @param {KeyboardEvent} event */
  function onEscapeKeyDown(event) {
    if (!query) return
    event.preventDefault()
    query = ''
    active = -1
    settle()
  }

  /** @param {Event & { currentTarget: HTMLInputElement }} event */
  function oninput(event) {
    query = event.currentTarget.value
    active = -1
    settle()
    timer = setTimeout(() => {
      timer = undefined
      announced = matches ? matchCount(matches) : noMatch
    }, SETTLE_MS)
  }

  /** @param {number} i */
  function run(i) {
    const row = rows[i]
    if (row?.kind === 'value') onchoose(row.value, !values.includes(row.value))
    else if (row?.kind === 'any' || row?.kind === 'clear') {
      onclear()
      open = false
    }
  }

  /** ↓ and ↑ from no active row land on Any; they stop at the ends. @param {1 | -1} step */
  function move(step) {
    active = active < 0 ? 0 : Math.min(rows.length - 1, Math.max(0, active + step))
    field?.ownerDocument.getElementById(rowId(active))?.scrollIntoView?.({ block: 'nearest' })
  }

  /** @param {KeyboardEvent} event */
  function onfieldkey(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(event.key === 'ArrowDown' ? 1 : -1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (active >= 0) run(active)
    } else if (event.key === 'Tab' && event.shiftKey) {
      // Ark would move focus to the trigger and leave the popover open (Minor 1).
      event.preventDefault()
      open = false
      trigger?.focus({ preventScroll: true })
    }
  }

  /** Ark's trigger has no keydown handler, so ↓ is ours (M1). @param {KeyboardEvent} event */
  function ontriggerkey(event) {
    pointerType = 'keyboard'
    if (event.key !== 'ArrowDown' || open) return
    event.preventDefault()
    openMenu()
  }
</script>

{#snippet valueRow(/** @type {string} */ value)}
  {@const i = valueIndex.get(value) ?? -1}
  {@const checked = values.includes(value)}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -- the combobox owns focus and the keys for every option -->
  <div role="option" id={rowId(i)} class="facet-menu__item facet-filter__row" aria-selected={checked ? 'true' : 'false'} data-active={active === i ? '' : undefined} onpointerdown={(e) => e.preventDefault()} onclick={() => run(i)}>
    <span class="facet-filter__check">{#if checked}<Icon name="check" />{/if}</span><span>{value}</span>
  </div>
{/snippet}

<PopoverRoot {open} {onOpenChange} {onEscapeKeyDown} initialFocusEl={() => (pointerType === 'touch' ? content : field)} positioning={{ placement: 'bottom-start', gutter: 4 }}>
  <PopoverTrigger bind:ref={trigger} class="facet-menu__trigger" aria-label={name} onpointerdown={(/** @type {PointerEvent} */ e) => { pointerType = e.pointerType }} onkeydown={ontriggerkey}><span>{text}</span><Icon name="caret-down" /></PopoverTrigger>
  <BodyPortal>
    <PopoverPositioner>
      <PopoverContent bind:ref={content} class="facet-menu__content facet-menu__content--filtered" aria-label={label} aria-describedby={note ? noteId : undefined}>
        {#if note}<p class="facet-filter__note" id={noteId}>{note}</p>{/if}
        <input bind:this={field} class="facet-filter__field" type="text" role="combobox" aria-label={filterLabel} placeholder={filterLabel} aria-expanded="true" aria-autocomplete="list" aria-controls={listId} aria-activedescendant={active >= 0 ? rowId(active) : undefined} autocomplete="off" spellcheck="false" value={query} {oninput} onkeydown={onfieldkey} />
        <div class="facet-filter__list" role="listbox" id={listId} aria-label={label} aria-multiselectable="true">
          <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -- the combobox owns focus and the keys for every option -->
          <div role="option" id={rowId(0)} class="facet-menu__item facet-filter__row" data-active={active === 0 ? '' : undefined} onpointerdown={(e) => e.preventDefault()} onclick={() => run(0)}><span class="facet-filter__check"></span><span>Any</span></div>
          {#each shown as group, g (g)}
            {#if group.label}
              <!-- A labelled group under a sticky heading; the heading is not an option, so ↓ and ↑ skip it. -->
              <div role="group" aria-labelledby="{uid}-group-{g}">
                <div class="eyebrow facet-filter__heading" id="{uid}-group-{g}">{group.label}</div>
                {#each group.options as value (value)}{@render valueRow(value)}{/each}
              </div>
            {:else}
              {#each group.options as value (value)}{@render valueRow(value)}{/each}
            {/if}
          {/each}
          {#if !matches}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -- a disabled option: keys reach it, nothing selects it -->
            <div role="option" id={rowId(1)} class="facet-menu__item facet-filter__row facet-filter__none" aria-disabled="true" data-active={active === 1 ? '' : undefined} onpointerdown={(e) => e.preventDefault()}><span class="facet-filter__check"></span><span>{noMatch}</span></div>
          {/if}
          <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -- the combobox owns focus and the keys for every option -->
          <div role="option" id={rowId(rows.length - 1)} class="facet-menu__item facet-filter__row" data-active={active === rows.length - 1 ? '' : undefined} onpointerdown={(e) => e.preventDefault()} onclick={() => run(rows.length - 1)}><span class="facet-filter__check"></span><span>Clear</span></div>
        </div>
        <div class="visually-hidden" role="status">{announced}</div>
      </PopoverContent>
    </PopoverPositioner>
  </BodyPortal>
</PopoverRoot>

<style>
  /* The content is FacetMenu's `facet-menu__content`, so its z-index and cap come from
     there; this part declares no z-index (layering.test.js, #228). It becomes a column:
     the field stays put and only the listbox scrolls. The rule yields to [hidden], which
     Ark sets on a closed popover: a `display` here would beat the UA's display: none. */
  :global(.facet-menu__content.facet-menu__content--filtered:not([hidden])) { display: flex; flex-direction: column; overflow: hidden; }
  .facet-filter__note { flex: none; margin: 0 0 var(--spacing-2xs); padding: var(--spacing-2xs) var(--spacing-xs); font-size: var(--caption-size); color: var(--text-secondary); }
  .facet-filter__field { flex: none; min-width: 0; box-sizing: border-box; margin: 0 0 var(--spacing-2xs); padding: var(--spacing-2xs) var(--spacing-xs); border: var(--size-stroke-hairline) solid var(--border-default); border-radius: var(--radius-sm); font: inherit; font-size: var(--caption-size); color: var(--text-primary); background: var(--surface-base); }
  .facet-filter__field::placeholder { color: var(--text-secondary); opacity: 1; }
  .facet-filter__field:focus-visible { outline: var(--size-stroke-focus) solid var(--border-focus); outline-offset: calc(-1 * var(--size-stroke-focus)); }
  .facet-filter__list { flex: 1 1 auto; min-height: 0; overflow-x: hidden; overflow-y: auto; }
  /* Headings stick on an opaque surface. A row scrolled into view stops below one: its
     margin is the heading's height, from the same tokens as the eyebrow's line and the
     heading's padding. */
  .facet-filter__heading { position: sticky; top: 0; margin: 0; padding: var(--spacing-2xs) var(--spacing-xs); background: var(--surface-raised); }
  .facet-filter__row { cursor: default; scroll-margin-top: calc(var(--caption-line) + 2 * var(--spacing-2xs)); }
  .facet-filter__row[data-active] { background: var(--surface-base); }
  .facet-filter__none { color: var(--text-secondary); }
  .facet-filter__check { display: inline-flex; width: var(--spacing-md); flex: none; }
  /* The rows take FacetMenu's coarse-pointer minimum through `facet-menu__item`. */
  @media (pointer: coarse) { .facet-filter__field { min-block-size: var(--spacing-xl); } }
</style>
