<script>
  // The Overview's strip (khaos-app#617). The figures lead, each a way in: Coverage's verdict,
  // the budget's spend and, only while something needs it, what needs review. The next step, when
  // there is one, is the primary action at the row's end (operator, 2026-11-10: "Figures lead,
  // step beside"). Figures, no
  // sentences, no card chrome: one compact row split by hairlines. A figure with a handler is a
  // button named for what it opens (D52). A figure with none opens nothing, so it is no control:
  // a group with the same name, out of the tab order (#99).
  import Button from './Button.svelte'
  import MetricCard from './MetricCard.svelte'
  import { budgetSpent, budgetText } from './lib/budget.js'
  import { VERDICTS } from './lib/story-overview.js'

  /** @typedef {import('./StatusBar.svelte').StatusBudget} StatusBudget */

  /**
   * @typedef {Object} Props
   * @property {{ verdict: 'recommend' | 'consider' | 'pass' } | { kind: 'reading' } | { kind: 'failed' } | null} [coverage] Coverage's verdict once it is read. `{ kind: 'reading' }` while the host reads it and `{ kind: 'failed' }` when the read failed, each drawn as that state (#101); null when there is no coverage, drawn as "Not made".
   * @property {StatusBudget | null} [budget] The story budget, as the status bar takes it.
   * @property {number} [review] How many things need review; 0 draws no review figure.
   * @property {string} [reviewLabel] Default `'Needs review'`. The review figure's label; its name is `{reviewLabel}: {review}`.
   * @property {{ label: string, icon?: string } | null} [next] The next step, drawn first as the primary action; null draws none.
   * @property {() => void} [oncoverage] Opens coverage.
   * @property {() => void} [onbudget] Opens the story's budget, to set or change it.
   * @property {() => void} [onreview] Opens what needs review.
   * @property {() => void} [onnext] Takes the next step.
   */

  /** @type {Props} */
  let {
    coverage = null,
    budget = null,
    review = 0,
    reviewLabel = 'Needs review',
    next = null,
    oncoverage = undefined,
    onbudget = undefined,
    onreview = undefined,
    onnext = undefined,
  } = $props()

  // A figure the strip has not read shows a state word in place of its value, dimmed and neutral,
  // and is named `{label}: {state}`: the visible ellipsis stays out of the name (#100). These are the
  // strip's own words; `budgetText` keeps the status bar's, which has no label beside its value.
  const UNREAD = {
    reading: { shows: 'Reading…', named: 'Reading' },
    failed: { shows: "Couldn't read", named: "Couldn't read" },
  }

  const verdict = $derived(coverage && 'verdict' in coverage ? VERDICTS[coverage.verdict] : null)
  const coverageUnread = $derived(coverage && 'kind' in coverage ? UNREAD[coverage.kind] : null)
  const budgetUnread = $derived(budget?.kind === 'reading' || budget?.kind === 'failed' ? UNREAD[budget.kind] : null)
  const budgetValue = $derived(budgetUnread?.shows ?? budgetText(budget))
  const budgetLabel = $derived(budget?.kind === 'none' ? 'Set budget…' : 'Budget')
</script>

{#snippet figure(/** @type {string} */ name, /** @type {(() => void) | undefined} */ open, /** @type {boolean} */ none, /** @type {import('svelte').ComponentProps<typeof MetricCard>} */ metric)}
  <!-- A button only when it can act (#99), as SelectableRow (#193) and MeasureTable do. Without a
       handler it is a `role="group"`, because a generic div's `aria-label` is ignored (#156), and a
       group keeps the figure's name. Either way the MetricCard inside stays `aria-hidden` (D52). -->
  <svelte:element
    this={open ? 'button' : 'div'}
    type={open ? 'button' : undefined}
    role={open ? undefined : 'group'}
    class="ui-strip__figure"
    class:ui-strip__figure--none={none}
    aria-label={name}
    {...open ? { onclick: () => open() } : {}}
  >
    <span aria-hidden="true"><MetricCard stacked {...metric} /></span>
  </svelte:element>
{/snippet}

<div class="ui-strip__host"><div class="ui-strip" data-ui-id="overview.strip">
  <div class="ui-strip__figures">
    {@render figure(
      `Coverage: ${verdict?.text ?? coverageUnread?.named ?? 'Not made'}`,
      oncoverage,
      !verdict,
      { value: verdict?.text ?? coverageUnread?.shows ?? 'Not made', label: 'Coverage', icon: verdict ? 'circle' : 'circle-dashed', tone: /** @type {any} */ (verdict?.tone ?? 'neutral') },
    )}
    {#if budget}
      {@render figure(
        `Budget: ${budgetUnread?.named ?? budgetText(budget)}`,
        onbudget,
        budget.kind !== 'loaded',
        { value: budgetValue, label: budgetLabel, icon: 'coins', tone: budgetSpent(budget) ? 'warning' : 'neutral' },
      )}
    {/if}
    {#if review > 0}
      {@render figure(
        `${reviewLabel}: ${review}`,
        onreview,
        false,
        { value: review, label: reviewLabel, icon: 'list-checks', tone: 'warning' },
      )}
    {/if}
  </div>
  {#if next}
    <span class="ui-strip__next"><Button variant="primary" icon={next.icon ?? ''} onclick={() => onnext?.()}>{next.label}</Button></span>
  {/if}
</div></div>

<style>
  .ui-strip__host {
    container-type: inline-size;
  }
  .ui-strip {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-xs) var(--spacing-sm);
  }
  .ui-strip__next {
    margin-left: auto;
  }
  .ui-strip__next :global(.ui-button) {
    white-space: normal;
  }
  .ui-strip__figures {
    display: flex;
    min-width: 0;
  }
  /* Plain figures, split by a hairline. Hover, focus and the pointer mark a figure you can press;
     a figure with no handler is a group and takes none of them (#99). */
  /* border-box for both forms: a button is border-box by the browser's default and a div is
     content-box, so without it a group's padding adds to its min-height and grows the row (#99). */
  .ui-strip__figure {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    min-width: 0;
    padding: var(--spacing-2xs) var(--spacing-sm);
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  button.ui-strip__figure {
    cursor: pointer;
  }
  .ui-strip__figure + .ui-strip__figure {
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    box-shadow: inset var(--size-stroke-hairline) 0 0 var(--border-default);
  }
  button.ui-strip__figure:hover {
    background: color-mix(in oklab, var(--text-primary) 6%, transparent);
  }
  button.ui-strip__figure:focus-visible {
    outline: var(--size-stroke-focus) solid var(--border-focus);
  }
  .ui-strip__figure > span {
    display: flex;
    min-width: 0;
    pointer-events: none;
  }
  /* Nothing there yet ("Not made", no budget) reads as a state, not a figure. */
  .ui-strip__figure--none :global(.metric__value) {
    color: var(--text-secondary);
    font-weight: 400;
  }
  /* Phone width: the figures share one row, each a 44pt target, and the next step takes the full
     width under them. A group is no target, but keeps the same height so the row does not change
     shape with which handlers a host passes (#99). */
  @container (max-width: 599px) {
    .ui-strip {
      flex-direction: column;
      align-items: stretch;
      gap: var(--spacing-xs);
    }
    .ui-strip__next {
      margin-left: 0;
    }
    .ui-strip__next :global(.ui-button) {
      width: 100%;
      min-height: 44px;
      justify-content: center;
    }
    .ui-strip__figure {
      flex: 1 1 auto;
      min-height: 44px;
      padding-inline: var(--spacing-2xs);
    }
  }
</style>
