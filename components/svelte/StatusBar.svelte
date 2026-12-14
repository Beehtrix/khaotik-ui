<script>
  // StatusBar — the window's bottom line (data-layer plan K12; audit §1.15, §3.15, §3.16).
  //
  // The engine's state, the running jobs and the last action's result, in a `status` live
  // region. The result's Undo exists only when the host passes one: a host offers Undo
  // only where the engine can reverse the write (audit §3.17; khaos-manager #688), so the
  // bar never draws an Undo it cannot honour. Clearing a transient result after a few
  // seconds is the host's timing, not the bar's; so is withdrawing it, which the
  // host offers by passing `dismiss` (launcher, 2026-10-14: a notice with no way off).
  //
  // `ondetails` adds an icon button, where the launcher hangs its engine popover (A11) and
  // Khaos Cloud toggles its Activity drawer. `detailsLabel` names it and `detailsIcon` draws it.
  // A host that opens a drawer with it can make it a toggle (#162): `detailsExpanded` and
  // `detailsControls` state what it opens, and it looks pressed while open; `detailsText` shows
  // the label beside the icon from 600px up; `detailsPlacement: 'leading'` makes it the bar's
  // first item, so neither a result's controls nor a job moves it, and a job appearing keeps it
  // the same node, focus and all.
  //
  // A running job is a progress bar pinned to the right edge (operator, 2026-10-11): its
  // label, done/total, elapsed and time left. The first job is the one shown; the others
  // are a "+N" whose tooltip and accessible name list them. Determinate only with a real
  // count, indeterminate otherwise. The bar sits outside the live region, so a clock that
  // ticks every second is never announced; the live region names the running jobs once.
  // Its Cancel exists only when the host passes one: the host offers it only where the
  // engine can stop that job, and names it with `cancelLabel` when the stop is not immediate
  // (KP10, #193). Time left is the host's projection — the bar formats it
  // (`lib/duration.js`, the card's formatter) and never computes one.
  import Icon from './Icon.svelte'
  import { budgetSpent, budgetText, dollars } from './lib/budget.js'
  import { formatElapsed, formatRemaining } from './lib/duration.js'
  /**
   * @typedef {Object} StatusEngine
   * @property {'ready' | 'starting' | 'offline' | string} state Drives the dot's tone.
   * @property {string} label What the bar says about the engine, in the host's words.
   */

  /**
   * @typedef {Object} StatusJob
   * @property {string} id
   * @property {string} label
   * @property {{ readonly completed: number, readonly total: number }} [progress] Real counts only. Omit when the engine has not stated them, and the bar is indeterminate.
   * @property {number} [elapsedMs] How long the job has run.
   * @property {number} [remainingMs] The host's projection. Omit until there is one.
   * @property {() => void} [cancel] Present only when the host can stop the job; adds a Cancel button.
   * @property {string} [cancelLabel] The Cancel button's text, in the host's words, when "Cancel" would say more than the engine does: "Stop after these lines" for a job that finishes what is in flight. Unset or empty, it reads "Cancel".
   */

  /**
   * @typedef {Object} StatusResult
   * @property {string} text What the last action did.
   * @property {'info' | 'error'} [tone]
   * @property {() => void} [undo] Present only when the engine can reverse the write.
   * @property {() => void} [dismiss] Present when the host can withdraw the result; adds a Dismiss button.
   */

  /**
   * @typedef {{ kind: 'reading' } | { kind: 'none' } | { kind: 'failed', message: string } | { kind: 'loaded', usd: string, spentUsd: string, remainingUsd: string }} StatusBudget The story budget as khaosd sends it (`GET /api/v1/projects/budget`): one dollar limit, what is spent and what is left.
   */

  /**
   * @typedef {Object} Props
   * @property {StatusEngine | null} [engine] The engine's state and what the bar says about it. None renders no engine item.
   * @property {readonly StatusJob[]} [jobs] Running jobs, the one to show first. None renders no bar.
   * @property {StatusResult | null} [result] The last action's result.
   * @property {() => void} [ondetails] Adds the details icon button, and a click anywhere on the bar outside its controls asks for the same.
   * @property {string} [detailsLabel] The details button's accessible name and tooltip.
   * @property {string} [detailsIcon] The details button's Phosphor glyph.
   * @property {boolean} [detailsExpanded] Whether what the details button opens is open: its `aria-expanded`, and a pressed look when true. Unset, the button states nothing.
   * @property {string} [detailsControls] The id of what the details button opens: its `aria-controls`.
   * @property {boolean} [detailsText] Shows `detailsLabel` beside the icon, from 600px up.
   * @property {'leading'} [detailsPlacement] `'leading'` makes the details button the bar's first item, so its place never depends on a result or a job. Unset, it follows the result's controls.
   * @property {StatusBudget | null} [budget] The story budget. None draws no budget item.
   * @property {() => void} [onchangebudget] Opens the story's budget to set or change it.
   * @property {string} [budgetName] The budget item's accessible-name prefix: "Story budget" unless the host names its own budget.
   * @property {'spent' | 'left'} [budgetReads] `'spent'` reads "$spent of $limit"; `'left'` reads `remainingUsd`: "$46.83 left", "under $0.01 left", "$0.00 left", "under $0.01 over" or "$1.20 over".
   * @property {string} [uiId] The `data-ui-id` prefix (audit §3.14).
   */

  /** @type {Props} */
  let { engine = null, jobs = [], result = null, ondetails = undefined, detailsLabel = 'Details', detailsIcon = 'info', detailsExpanded = undefined, detailsControls = undefined, detailsText = undefined, detailsPlacement = undefined, budget = null, onchangebudget = undefined, budgetName = 'Story budget', budgetReads = 'spent', uiId = 'status' } = $props()

  /** @param {StatusJob['progress']} p */
  const validCount = (p) =>
    p && Number.isInteger(p.completed) && Number.isInteger(p.total) && p.total > 0 && p.completed >= 0 && p.completed <= p.total
      ? p
      : null

  /** @param {StatusJob} job */
  const described = (job) => {
    const count = validCount(job.progress)
    return count ? `${job.label}, ${count.completed} of ${count.total}` : job.label
  }

  const active = $derived(jobs[0] ?? null)
  const others = $derived(jobs.slice(1))
  const count = $derived(active ? validCount(active.progress) : null)
  const cancelText = $derived(active?.cancelLabel || 'Cancel')
  const elapsed = $derived(active ? formatElapsed(active.elapsedMs ?? NaN) : '')
  const remaining = $derived.by(() => {
    const text = active ? formatRemaining(active.remainingMs ?? NaN) : ''
    return text ? `${text} left` : count ? 'estimating time left' : ''
  })
  const valueText = $derived(
    count ? `${count.completed} of ${count.total}` + (remaining ? `, ${remaining}` : '') : remaining || undefined,
  )

  // The story budget: one dollar limit (K, 2026-10-24: "one fucking number ($USD) as MAX spend").
  // The item reads "$1.23 of $5.00" and opens the story's budget. It takes the warning tone when
  // the engine says nothing is left; the bar doesn't compare the two amounts itself.
  // The host names the item and chooses the reading (#167). Read as what is left, it follows
  // product's table (khaotik-ui#167, comment 7570811580): the band is chosen from Engine's number
  // before `dollars` formats it, so rounding never crosses a band, and it warns at or below 0.
  // A number that is not finite reads as the failed text. Reading, none and failed read the same
  // in both modes.
  const left = $derived(budget?.kind === 'loaded' ? Number(budget.remainingUsd) : NaN)
  const budgetLine = $derived(
    budgetReads !== 'left' || budget?.kind !== 'loaded' ? budgetText(budget)
      : !Number.isFinite(left) ? budgetText({ kind: 'failed' })
        : left >= 0.01 ? `${dollars(String(left))} left`
          : left > 0 ? 'under $0.01 left'
            : left === 0 ? '$0.00 left'
              : left > -0.01 ? 'under $0.01 over'
                : `${dollars(String(-left))} over`,
  )
  const exhausted = $derived(budgetReads === 'left' ? Number.isFinite(left) && left <= 0 : budgetSpent(budget))
</script>

<!-- The pointer's shortcut to Details; the keyboard has the Details button itself. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<footer
  class="status"
  class:status--opens={!!ondetails}
  data-ui-id={uiId}
  onclick={(e) => {
    if (ondetails && !(/** @type {Element} */ (e.target)).closest('button, a, input, [role="button"]')) ondetails()
  }}>
  <!-- One button, drawn at one of two places; a job appearing changes neither, so it is never remounted. -->
  {#snippet detailsButton()}
    <button type="button" class="status__button status__button--icon" data-ui-id="{uiId}.details" aria-label={detailsLabel} title={detailsLabel} aria-expanded={detailsExpanded} aria-controls={detailsControls} onclick={() => ondetails?.()}><Icon name={detailsIcon} />{#if detailsText}<span class="status__details-text">{detailsLabel}</span>{/if}</button>
  {/snippet}
  {#if ondetails && detailsPlacement === 'leading'}
    {@render detailsButton()}
  {/if}
  <div class="status__live" role="status">
    {#if engine}
      <span class="status__engine" data-state={engine.state}>
        <span class="status__dot" aria-hidden="true"></span>{engine.label}
      </span>
    {/if}
    {#if jobs.length}
      <span class="visually-hidden">Running: {jobs.map((job) => job.label).join(', ')}</span>
    {/if}
    {#if result}
      <span class="status__result" class:status__result--error={result.tone === 'error'}>{result.text}</span>
    {/if}
  </div>
  {#if result?.undo}
    <button type="button" class="status__button" data-ui-id="{uiId}.undo" onclick={() => result?.undo?.()}>Undo</button>
  {/if}
  {#if result?.dismiss}
    <button type="button" class="status__button" data-ui-id="{uiId}.dismiss" onclick={() => result?.dismiss?.()}>Dismiss</button>
  {/if}
  {#if ondetails && detailsPlacement !== 'leading'}
    {@render detailsButton()}
  {/if}
  {#if budget}
    <button
      type="button"
      class="status__budget"
      data-ui-id="{uiId}.budget"
      aria-label="{budgetName}: {budgetLine}"
      data-tone={exhausted ? 'warning' : undefined}
      onclick={() => onchangebudget?.()}>{budgetLine}</button>
  {/if}
  {#if active}
    <div class="status__job" data-ui-id="{uiId}.job">
      <span class="status__job-label">{active.label}</span>
      {#if others.length}
        <span
          class="status__more"
          title={others.map(described).join('\n')}
          aria-label="{others.length} more running: {others.map(described).join('; ')}">+{others.length}</span>
      {/if}
      <div
        class="status__bar"
        role="progressbar"
        aria-label={active.label}
        aria-valuemin={count ? 0 : undefined}
        aria-valuemax={count?.total}
        aria-valuenow={count?.completed}
        aria-valuetext={valueText}
        data-indeterminate={count ? undefined : 'true'}>
        <div class="status__fill" style:width={count ? `${(count.completed / count.total) * 100}%` : undefined}></div>
      </div>
      {#if count}<span class="status__count">{count.completed}/{count.total}</span>{/if}
      {#if elapsed}<span class="status__count status__time">{elapsed}</span>{/if}
      {#if remaining}<span class="status__time">{remaining}</span>{/if}
      {#if active.cancel}
        <button type="button" class="status__button" data-ui-id="{uiId}.cancel" aria-label="{cancelText} {active.label}" onclick={() => active.cancel?.()}>{cancelText}</button>
      {/if}
    </div>
  {/if}
</footer>

<style>
  .status--opens {
    cursor: pointer;
  }

  .status {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    /* 24px: harvest gap 9 (`size.row`), a literal until Andrew decides it. */
    height: 24px;
    padding: 0 var(--spacing-sm);
    border-top: var(--size-stroke-hairline) solid var(--border-default);
    background: var(--surface-base);
    color: var(--text-secondary);
    font-size: var(--caption-size);
    flex: none;
    min-width: 0;
  }
  .status__budget {
    flex: none;
    padding: 0 var(--spacing-xs);
    border: none;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--text-secondary);
    font: inherit;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    cursor: default;
  }
  .status__budget:hover {
    color: var(--text-primary);
  }
  .status__budget:focus-visible {
    outline: var(--size-stroke-focus) solid var(--border-focus);
  }
  .status__budget[data-tone='warning'] {
    color: var(--tone-warning);
  }
  .status__live {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
  }
  .status__engine {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2xs);
  }
  .status__dot {
    width: 6px;
    height: 6px;
    border-radius: var(--radius-full);
    background: var(--text-secondary);
  }
  .status__engine[data-state='ready'] .status__dot {
    background: var(--tone-success);
  }
  .status__engine[data-state='starting'] .status__dot {
    background: var(--tone-warning);
  }
  .status__engine[data-state='offline'] .status__dot {
    background: var(--tone-danger);
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .status__job {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    white-space: nowrap;
  }
  /* The label and the bar give way, so the count and Cancel stay in reach on a phone. */
  .status__job-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--text-primary);
  }
  /* The time is in the bar's accessible value, and a phone needs the room for the label. The
     details text goes with it: the button's accessible name is the label either way. */
  @media (max-width: 599px) {
    .status__time,
    .status__details-text {
      display: none;
    }
  }
  @container viewport (max-width: 599px) {
    .status__time,
    .status__details-text {
      display: none;
    }
  }
  .status__more {
    color: var(--text-secondary);
  }
  .status__count {
    font-variant-numeric: tabular-nums;
  }
  .status__bar {
    position: relative;
    width: 120px;
    min-width: 0;
    height: 4px;
    overflow: hidden;
    border-radius: var(--radius-full);
    background: var(--border-default);
  }
  .status__fill {
    height: 100%;
    border-radius: inherit;
    background: var(--tone-warning);
    transition: width 200ms ease-out;
  }
  .status__bar[data-indeterminate] .status__fill {
    width: 30%;
    animation: status-indeterminate 1.4s ease-in-out infinite;
  }
  @keyframes status-indeterminate {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(340%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .status__fill {
      transition: none;
    }
    .status__bar[data-indeterminate] .status__fill {
      width: 100%;
      opacity: 0.4;
      animation: none;
    }
  }
  .status__result {
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .status__result--error {
    color: var(--tone-danger);
  }
  /* Button's `secondary` look, sized to the bar: a button, not underlined text. */
  .status__button {
    padding: 0 var(--spacing-xs);
    border: var(--size-stroke-hairline) solid var(--border-default);
    border-radius: var(--radius-sm);
    background: none;
    color: var(--text-primary);
    font: inherit;
    cursor: pointer;
  }
  .status__button:hover {
    background: color-mix(in oklab, var(--text-primary) 6%, transparent);
  }
  /* The details text, where shown, sits a --spacing-2xs from its icon (product, khaotik-ui#162). */
  .status__button--icon {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2xs);
    padding: 0 var(--spacing-2xs);
  }
  .status__button:active {
    background: color-mix(in oklab, var(--text-primary) 14%, transparent);
  }
  /* A toggle that is open looks pressed: the :active background, held. */
  .status__button[aria-expanded='true'] {
    background: color-mix(in oklab, var(--text-primary) 14%, transparent);
  }
  .status__button:focus-visible {
    outline: var(--size-stroke-focus) solid var(--border-focus);
  }
</style>
