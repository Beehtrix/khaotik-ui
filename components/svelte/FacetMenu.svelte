<script>
  import { MenuRoot, MenuTrigger, MenuPositioner, MenuContent, MenuCheckboxItem, MenuItem, MenuItemIndicator, MenuItemText } from '@ark-ui/svelte/menu'
  import BodyPortal from './internal/BodyPortal.svelte'
  import FacetFilterList from './internal/FacetFilterList.svelte'
  import Icon from './Icon.svelte'
  /** @typedef {import('./lib/types.js').FacetGroup} FacetGroup */
  /**
   * @typedef {Object} Props
   * @property {string} [label] Served field's name, e.g. Tone.
   * @property {readonly string[]} [options] Distinct nonempty supplied values; the host decides whether to offer the facet.
   * @property {readonly string[]} [values] Controlled checked values. Selection never locally commits.
   * @property {(values: string[]) => void} [onselect] Reports a check, Any or Clear.
   * @property {string} [note] Provisional (Cast legibility). Host copy shown at the top of the open menu, as plain text outside `role="menu"`, and named as the menu's description (`aria-describedby`). The kit never infers it.
   * @property {'list' | 'count'} [summary] Provisional (Cast legibility). How the trigger names the chosen values: `list` (default) joins them all; `count` lists up to two and then says "3 chosen", keeping every value in the accessible name ("Tone: 3 chosen: Bright, Firm, Warm").
   * @property {readonly FacetGroup[]} [groups] Options under headings, in the order given; when set, it replaces `options`. A value is kept the first time it appears, and an emptied group is dropped. Headings show only above 12 options, in the filtered variant; a shorter menu lists the values flat, in group order (#228).
   * @property {string} [filterLabel] The filter field's accessible name and placeholder, above 12 options. Default `Filter ${label}`.
   * @property {string} [noMatch] The line, and the status, when the filter matches nothing. Default "No options match."
   * @property {(n: number) => string} [matchCount] The polite status for 1 or more matches, 500 ms after typing stops. Default "1 option" / "{n} options".
   */
  /** @type {Props} */
  let { label = '', options = [], values = [], onselect = undefined, summary = 'list', note = '', groups = undefined, filterLabel = undefined, noMatch = 'No options match.', matchCount = (n) => (n === 1 ? '1 option' : `${n} options`) } = $props()
  /** More distinct options than this open the filtered variant, Tone included (designer Q3, Q-A). */
  const LONG_MENU = 12
  /**
   * Groups flattened in order, each value kept the first time it appears, emptied groups
   * dropped; a flat list is one group labelled ''. So a keyed `{#each}` never sees a duplicate.
   * @param {readonly FacetGroup[]} source
   * @returns {FacetGroup[]}
   */
  function normalise(source) {
    const seen = new Set()
    return source
      .map((group) => ({ label: group.label, options: group.options.filter((value) => !seen.has(value) && Boolean(seen.add(value))) }))
      .filter((group) => group.options.length > 0)
  }
  const normal = $derived(normalise(groups ?? [{ label: '', options }]))
  const flat = $derived(normal.flatMap((group) => group.options))
  const uid = $props.id()
  const noteId = `${uid}-note`
  const listed = $derived(values.length ? values.join(', ') : 'Any')
  const counted = $derived(summary === 'count' && values.length > 2)
  const shown = $derived(counted ? `${values.length} chosen` : listed)
  const named = $derived(counted ? `${shown}: ${listed}` : shown)
  let open = $state(false)
  /** @type {HTMLButtonElement | null} */
  let trigger = $state(null)
  /** @param {{ value: string }} detail */
  function restoreAfterSelection({ value }) {
    if (value !== 'any' && value !== 'clear') return
    // Ark's pointer-focus frame can run after its microtask restores the trigger.
    requestAnimationFrame(() => {
      if (open || !trigger?.isConnected) return
      const active = trigger.ownerDocument.activeElement
      if (active !== trigger && active !== trigger.ownerDocument.body && active?.id !== trigger.getAttribute('aria-controls')) return
      trigger.focus({ preventScroll: true })
    })
  }
  /** @param {string} value @param {boolean} checked */
  function choose(value, checked) { onselect?.(checked ? [...values.filter((item) => item !== value), value] : values.filter((item) => item !== value)) }
</script>

{#if flat.length > LONG_MENU}
<FacetFilterList {label} groups={normal} {values} {note} text="{label}: {shown}" name="{label}: {named}" filterLabel={filterLabel ?? `Filter ${label}`} {noMatch} {matchCount} onchoose={choose} onclear={() => onselect?.([])} />
{:else}
<MenuRoot onOpenChange={(detail) => { open = detail.open }} onSelect={restoreAfterSelection} positioning={{ placement: 'bottom-start', gutter: 4 }}>
  <MenuTrigger bind:ref={trigger} class="facet-menu__trigger" aria-label="{label}: {named}"><span>{label}: {shown}</span><Icon name="caret-down" /></MenuTrigger>
  <BodyPortal>
    <MenuPositioner>
      <!-- Outside role="menu", where assistive technology can reach it as the menu's description. -->
      {#if note && open}<p class="facet-menu__note" id={noteId}>{note}</p>{/if}
      <MenuContent class="facet-menu__content" aria-label={label} aria-describedby={note ? noteId : undefined}>
        <MenuItem value="any" onclick={() => onselect?.([])} class="facet-menu__item">Any</MenuItem>
        {#each flat as value (value)}
          <MenuCheckboxItem value="v_{encodeURIComponent(value)}" valueText={value} bind:checked={() => values.includes(value), (checked) => choose(value, checked)} closeOnSelect={false} class="facet-menu__item">
            <span class="facet-menu__check"><MenuItemIndicator><Icon name="check" /></MenuItemIndicator></span><MenuItemText>{value}</MenuItemText>
          </MenuCheckboxItem>
        {/each}
        <MenuItem value="clear" onclick={() => onselect?.([])} class="facet-menu__item">Clear</MenuItem>
      </MenuContent>
    </MenuPositioner>
  </BodyPortal>
</MenuRoot>
{/if}

<style>
  :global(.facet-menu__trigger) { display: inline-flex; align-items: center; gap: var(--spacing-xs); min-height: 28px; padding: 0 var(--spacing-xs); box-sizing: border-box; border: var(--size-stroke-hairline) solid var(--border-default); border-radius: var(--radius-sm); font: inherit; font-size: var(--caption-size); color: var(--text-primary); background: var(--surface-raised); max-width: 100%; text-align: start; }
  /* The trigger wraps at word boundaries rather than overflowing a narrow filter row. */
  :global(.facet-menu__trigger > span) { min-width: 0; white-space: normal; overflow-wrap: normal; }
  :global(.facet-menu__trigger:focus-visible) { outline: var(--size-stroke-focus) solid var(--border-focus); outline-offset: calc(-1 * var(--size-stroke-focus)); }
  :global(.facet-menu__content) { max-height: var(--available-height, 50vh); max-width: var(--available-width, 90vw); min-width: 160px; overflow-y: auto; box-sizing: border-box; padding: var(--spacing-2xs); background: var(--surface-raised); color: var(--text-primary); border: var(--size-stroke-hairline) solid var(--border-default); border-radius: var(--radius-sm); box-shadow: 0 12px 32px rgb(0 0 0 / 0.35); z-index: 40; }
  :global(.facet-menu__item) { display: flex; gap: var(--spacing-xs); align-items: center; padding: var(--spacing-2xs) var(--spacing-xs); min-height: 24px; font-size: var(--caption-size); box-sizing: border-box; overflow-wrap: anywhere; }
  :global(.facet-menu__item[data-highlighted]) { background: var(--surface-base); }
  .facet-menu__note { margin: 0 0 var(--spacing-2xs); padding: var(--spacing-2xs) var(--spacing-xs); max-width: var(--available-width, 90vw); box-sizing: border-box; font-size: var(--caption-size); color: var(--text-secondary); background: var(--surface-raised); border: var(--size-stroke-hairline) solid var(--border-default); border-radius: var(--radius-sm); }
  .facet-menu__check { display: inline-flex; width: 16px; flex: none; }
  @media (pointer: coarse) { :global(.facet-menu__item) { min-height: 32px; } }
</style>
