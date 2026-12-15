<script>
  // One line's takes to listen to and choose from (#189, Perform release 1),
  // generalised additively for a line's auditions and a scene's reads (#200, KR2).
  //
  // A CONTROLLED VIEW composed from PlayToggle. The host owns everything that is a
  // fact: the takes and their order (newest first, already numbered), which one is
  // chosen, which one is pending, failures and their actions, and the one shared
  // playback owner. Every gesture reports intent and changes no row; Chosen moves
  // only when the host passes a new `chosenId`. There is no player here: each row's
  // PlayToggle draws the shared snapshot, and the host's `onplay` drives the owner.
  //
  // KEYBOARD. A <ul> of focusable take items with one roving Tab stop (the host's
  // `focusedId`, or the first take). On that item, ↑↓ move to the next take without
  // playing or choosing, Space plays or stops it, Return asks to choose it. The
  // item's buttons stay ordinary Tab stops in every row, so every action is
  // reachable, and they are activated only by their own click: the item's handler
  // ignores keys aimed at a descendant, so Space or Return on a button never also
  // plays or chooses. Not the kit's data table: its cell-control Tab exclusion would hide
  // these actions (plan Outcome 4).
  //
  // WHAT DESCRIBES A TAKE. The item is named by the host's accessible name. Its
  // description carries every piece of row state, anything that tells the user what
  // state the take is in, in the row's order:
  // - Chosen, the stale mark and its reason: the take's standing against the line.
  // - The problem text of a failed or uncertain take: the host's words are the state.
  //   The icon and colour repeat the kind; the text says it.
  // - Why it can't be played (`unavailableReason`, or "There's no audio…"): Space on
  //   the item does nothing, and the item would otherwise not say why. Left out when
  //   it repeats the problem text word for word.
  // - A busy or expired row's `message`: shown in the row and the reason it can't be
  //   played (and, while busy, chosen). A busy row is `aria-busy`. No row is a live
  //   region: the host announces in its own.
  // - Why it can't be chosen, or "Choosing…" while a choose is pending: Return does
  //   nothing. A pending row is also `aria-busy`.
  // Plain metadata stays visual and is read when browsing the row: the length (or
  // "length not known"), the direction (or "no direction") and the voice, or the
  // host's `meta` line in their place. They say what the take is, not what state it
  // is in. A waveform from the row's `peaks` is decoration: no name, no description.
  //
  // PLAY IN TURN. A header button, an ordinary Tab stop before the list, reports the
  // playable rows in the host's order (`onplayinturn`); the host runs the sequence on
  // its one owner and says it is running with `playInTurn.playing`.
  // Playing and a playback error are the shared player's state, not the take's: the
  // row's PlayToggle announces them (pressed, and its own description).
  import { tick } from 'svelte'
  import Button from './Button.svelte'
  import Icon from './Icon.svelte'
  import PlayToggle from './PlayToggle.svelte'
  import RenderMark from './RenderMark.svelte'
  import StatusPill from './StatusPill.svelte'
  import Waveform from './Waveform.svelte'
  import { assertPeaks, peaksSeconds } from './lib/waveform.js'

  /**
   * @typedef {Object} TakeAction
   * @property {string} id Passed back to `onaction` unchanged.
   * @property {string} label The visible label, in the host's words ("Try again").
   * @property {string} [accessibleName] The host's full accessible name, when the label alone is ambiguous ("Try take 2 again").
   */

  /**
   * @typedef {Object} TakeProblem
   * @property {'failed'|'uncertain'} kind A take that failed, or one whose outcome the host cannot confirm.
   * @property {string} text The host's explanation, shown on the row.
   * @property {readonly TakeAction[]} [actions] The host's actions for this row, reported through `onaction`. None renders without `onaction`.
   */

  /**
   * @typedef {Object} StackTake
   * @property {string} id The host's stable take id. Passed back to every callback unchanged.
   * @property {string} name The host's visible name ("Take 3"). Numbering is the host's.
   * @property {string} [accessibleName] The host's full accessible name ("Take 3, AI-generated"). Names the item and, after the verb, its actions. Defaults to `name`.
   * @property {number | null} [durationMs] Measured length. Absent, null or not a finite non-negative number shows "length not known".
   * @property {string} [direction] The direction the take was performed with. Blank shows "no direction".
   * @property {string} [voice] The voice the take was recorded with.
   * @property {boolean} [playable] The host has audio for this take. Without it the play control is unavailable.
   * @property {string} [unavailableReason] Why this take can't be played, in the host's words.
   * @property {boolean} [stale] The take predates a change to its line.
   * @property {string} [staleReason] The host's explanation for the stale mark.
   * @property {boolean} [pending] A choose request for this take is in flight: the row is `aria-busy` and offers no second choose. Without a `chooseReason` it says "Choosing…".
   * @property {string} [chooseReason] Why this take can't be chosen now, in the host's words ("Read the takes before choosing."). Shown in the row and describes the take and its "Use this take", which stays focusable, `aria-disabled`, and sends nothing; Return sends nothing either.
   * @property {TakeProblem} [problem] A failed or uncertain take, with the host's words and actions.
   * @property {boolean} [chosen] This row's own Chosen fact. Defined (`true` or `false`), it decides for the row; absent, the row falls back to `chosenId`. Use one of the two per list.
   * @property {string} [meta] The host's second line ("pause 1.0 s · made 14:02"). Non-blank, it replaces the direction and voice line. Plain metadata: never describes the row.
   * @property {{version: number, channels: number, sample_rate: number, samples_per_pixel: number, bits: number, length: number, data: number[]} | null} [peaks] audiowaveform v2 peaks for a decorative waveform under the head line. Absent, null or malformed draws nothing.
   * @property {'ready'|'busy'|'failed'|'expired'} [state] The row's own state. `busy`: `aria-busy`, `message` shown, and neither play nor choose. `failed`: nothing to hear; `message` drawn as a failed problem (an explicit `problem` wins), play still follows `playable`. `expired`: `message` shown and play unavailable. Absent or `ready`: `message` is ignored.
   * @property {string} [message] The host's words for a busy, failed or expired row ("Speaking the line…", "Expired after a day.").
   * @property {readonly TakeAction[]} [actions] The host's actions for this row in any state ("Make candidate"), after "Use this take" and Delete and before any problem actions, reported through `onaction`. None renders without `onaction`. Ids are unique within a row across `actions` and `problem.actions`.
   */

  /**
   * @typedef {Object} PlayInTurn
   * @property {string} label The button's label ("Play in turn").
   * @property {number} gapMs The gap between rows, passed back to `onplayinturn` for the host's owner.
   * @property {string} [stopLabel] The label while the host's sequence runs. Defaults to "Stop playing in turn".
   * @property {boolean} [playing] The host's sequence is running: the button reads `stopLabel` and calls `onstopinturn`.
   */

  /**
   * @typedef {Object} Props
   * @property {readonly StackTake[]} [takes] The line's takes, newest first, in the host's order. Never sorted or renumbered here.
   * @property {string} [chosenId] The chosen take's id. Only that row shows Chosen and no "Use this take". A row's own `chosen`, when defined, decides for that row instead.
   * @property {string} [chooseLabel] The choose button's visible and accessible verb ("Use this read"). Defaults to "Use this take". Return chooses whenever `onchoose` is given.
   * @property {PlayInTurn | null} [playInTurn] A header button that plays every playable row in turn, through the host. Renders only with `onplayinturn` and `onstopinturn`, and only over rows.
   * @property {string} [focusedId] The take holding the list's Tab stop. Given, focus is controlled: ↑↓ and focus moves report through `onfocustake` and wait for the host. Absent, the list keeps its own.
   * @property {import('./lib/types.js').PlaybackState | null} [playback] The one shared owner's snapshot, as every PlayToggle draws it.
   * @property {string} [caption] A provenance line describing the list ("Voices are AI-generated"), shown whenever given.
   * @property {string} [label] The list's accessible name.
   * @property {'ready'|'reading'|'error'} [status] The host's read status. Reading and error replace the list.
   * @property {string} [message] The host's words for the reading, error or empty state.
   * @property {(id: string) => void} [onplay] Play this take through the shared owner.
   * @property {(id: string) => void} [onstop] Stop this take.
   * @property {(id: string) => void} [onchoose] Asks to choose this take. Without it no row offers "Use this take".
   * @property {(id: string) => void} [ondelete] Asks to delete this take. Confirms nothing. Without it no Delete renders.
   * @property {(id: string, action: string) => void} [onaction] Reports a host action on a take (its `actions`, or its problem's), with the action's id.
   * @property {(ids: string[], gapMs: number) => void} [onplayinturn] Asks the host to play these rows in turn, in the host's order, with `playInTurn.gapMs` between them.
   * @property {() => void} [onstopinturn] Asks the host to stop playing in turn.
   * @property {(id: string) => void} [onfocustake] Reports the take that should hold the Tab stop, after ↑↓ or when one of its controls takes focus.
   */

  /** @type {Props} */
  let {
    takes = [],
    chosenId = '',
    chooseLabel = 'Use this take',
    playInTurn = null,
    focusedId = undefined,
    playback = null,
    caption = '',
    label = 'Takes',
    status = 'ready',
    message = '',
    onplay = undefined,
    onstop = undefined,
    onchoose = undefined,
    ondelete = undefined,
    onaction = undefined,
    onplayinturn = undefined,
    onstopinturn = undefined,
    onfocustake = undefined,
  } = $props()

  const uid = $props.id()
  let own = $state('')
  const wanted = $derived(focusedId === undefined ? own : focusedId)
  const roving = $derived(takes.some((take) => take.id === wanted) ? wanted : takes[0]?.id ?? '')
  /** @type {Record<string, HTMLElement>} */
  const items = $state({})
  // The take a fresh ↑↓ asked to move to. Focused only if it is the next take to hold
  // the Tab stop while the pressed item still has focus; any other answer, or focus
  // leaving that item, drops it.
  let follow = ''

  $effect(() => {
    const id = roving
    const target = follow
    follow = ''
    if (target && id === target) tick().then(() => items[id]?.focus())
  })

  /** @param {StackTake} take */
  const nameOf = (take) => take.accessibleName || take.name
  /** @param {StackTake} take */
  const isChosen = (take) => (typeof take.chosen === 'boolean' ? take.chosen : Boolean(chosenId) && take.id === chosenId)
  /** @param {StackTake} take */
  const isPlaying = (take) => playback?.id === take.id && (playback.state === 'playing' || playback.state === 'busy')
  /** @param {StackTake} take */
  /** @param {StackTake} take */
  const noAudio = (take) => `There's no audio for ${take.name} yet.`
  // A busy or expired row's message: shown in the row and its reason not to play.
  /** @param {StackTake} take */
  const stateTextOf = (take) => ((take.state === 'busy' || take.state === 'expired') && take.message?.trim() ? take.message : '')
  /** @param {StackTake} take */
  const reasonOf = (take) =>
    take.state === 'busy' || take.state === 'expired'
      ? stateTextOf(take) || take.unavailableReason || noAudio(take)
      : take.unavailableReason || (take.playable ? '' : noAudio(take))
  // Why "Use this take" is offered but blocked. Nothing when it isn't offered at all.
  /** @param {StackTake} take */
  const blockOf = (take) =>
    isChosen(take) || !onchoose ? '' : take.chooseReason || (take.state === 'busy' ? reasonOf(take) : '') || (take.pending ? 'Choosing…' : '')
  // A failed state is drawn as a failed problem; the host's own problem wins.
  /** @param {StackTake} take @returns {TakeProblem | undefined} */
  const problemOf = (take) => take.problem ?? (take.state === 'failed' && take.message?.trim() ? { kind: 'failed', text: take.message } : undefined)
  // Peaks are drawn only when readable: malformed peaks draw nothing in a row (no unreadable state).
  /** @param {StackTake['peaks']} peaks */
  function readablePeaks(peaks) {
    try {
      assertPeaks(peaks)
      return true
    } catch {
      return false
    }
  }
  const turn = $derived(playInTurn && onplayinturn && onstopinturn ? playInTurn : null)
  const turnIds = $derived(takes.filter((take) => !reasonOf(take)).map((take) => take.id))
  /** @param {number | null | undefined} ms */
  function duration(ms) {
    if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) return null
    const seconds = Math.round(ms / 1000)
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  }

  /** @param {string} id */
  function hold(id) {
    if (focusedId === undefined) own = id
    onfocustake?.(id)
  }

  /** @param {KeyboardEvent} event @param {StackTake} take */
  function keydown(event, take) {
    if (event.target !== event.currentTarget || event.defaultPrevented) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const next = takes[takes.findIndex((t) => t.id === take.id) + (event.key === 'ArrowDown' ? 1 : -1)]
      if (!next) return
      event.preventDefault()
      follow = next.id
      hold(next.id)
    } else if (event.key === ' ') {
      if (reasonOf(take)) return
      event.preventDefault()
      if (isPlaying(take)) onstop?.(take.id)
      else onplay?.(take.id)
    } else if (event.key === 'Enter') {
      if (isChosen(take) || blockOf(take) || !onchoose) return
      event.preventDefault()
      onchoose(take.id)
    }
  }

  /** @param {StackTake} take */
  function focusin(take) {
    if (take.id !== roving) hold(take.id)
  }

  /** @param {FocusEvent} event */
  function focusout(event) {
    if (event.target === event.currentTarget) follow = ''
  }
</script>

<div class="take-stack">
  {#if caption}<p class="take-stack__caption" id="{uid}-caption">{caption}</p>{/if}
  {#if status === 'reading'}
    <p class="take-stack__note" role="status">{message || 'Reading takes…'}</p>
  {:else if status === 'error'}
    <p class="take-stack__note" role="alert">{message || "Couldn't read the takes."}</p>
  {:else if !takes.length}
    <p class="take-stack__note">{message || 'No takes yet.'}</p>
  {:else}
    {#if turn}
      {@const stopping = Boolean(turn.playing)}
      {@const none = !stopping && !turnIds.length}
      {@const turnDescribed = [none && `${uid}-turn-none`, caption && `${uid}-caption`].filter(Boolean).join(' ')}
      <div class="take-stack__turn">
        <Button
          disabled={none}
          describedby={turnDescribed || undefined}
          onclick={() => (stopping ? onstopinturn() : onplayinturn(turnIds, turn.gapMs))}
        >{stopping ? turn.stopLabel || 'Stop playing in turn' : turn.label}</Button>
        <!-- Described, not shown: every row already says why it can't be played. -->
        {#if none}<span id="{uid}-turn-none" hidden>Nothing here can be played.</span>{/if}
      </div>
    {/if}
    <ul class="take-stack__list" aria-label={label} aria-describedby={caption ? `${uid}-caption` : undefined}>
      {#each takes as take, i (take.id)}
        {@const chosen = isChosen(take)}
        {@const block = blockOf(take)}
        {@const blockId = `${uid}-block-${i}`}
        {@const chosenMark = `${uid}-chosen-${i}`}
        {@const staleMark = `${uid}-stale-${i}`}
        {@const staleWhy = take.stale && take.staleReason ? `${uid}-stale-reason-${i}` : ''}
        {@const problem = problemOf(take)}
        {@const problemId = problem ? `${uid}-problem-${i}` : ''}
        {@const stateText = stateTextOf(take)}
        {@const stateId = stateText ? `${uid}-state-${i}` : ''}
        {@const unplayable = reasonOf(take)}
        {@const unplayableId = unplayable && unplayable !== problem?.text && unplayable !== stateText ? `${uid}-unplayable-${i}` : ''}
        {@const blockShown = block && block !== stateText ? blockId : ''}
        {@const blockRef = block ? blockShown || stateId : ''}
        {@const described = [chosen && chosenMark, take.stale && staleMark, staleWhy, problemId, stateId, unplayableId, blockShown].filter(Boolean).join(' ')}
        {@const name = nameOf(take)}
        {@const length = duration(take.durationMs)}
        <!-- A roving list item: the keyboard contract above, not an interactive role
             (a listbox option cannot hold the row's buttons). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
        <li
          bind:this={items[take.id]}
          class="take-stack__take"
          tabindex={take.id === roving ? 0 : -1}
          aria-label={name}
          aria-busy={take.pending || take.state === 'busy' || undefined}
          aria-describedby={described || undefined}
          data-chosen={chosen || undefined}
          onkeydown={(event) => keydown(event, take)}
          onfocusin={() => focusin(take)}
          onfocusout={focusout}
        >
          <PlayToggle
            voiceId={take.id}
            name={take.name}
            playable={Boolean(take.playable)}
            {playback}
            disabledReason={unplayable}
            playLabel="Play {name}"
            stopLabel="Stop {name}"
            onplay={() => onplay?.(take.id)}
            onstop={() => onstop?.(take.id)}
          />
          <div class="take-stack__body">
            <div class="take-stack__head">
              <span class="take-stack__name">{take.name}</span>
              {#if length}<span class="take-stack__duration">{length}</span>
              {:else}<span class="take-stack__duration" data-none>length not known</span>{/if}
              {#if chosen}<span id={chosenMark}><StatusPill text="Chosen" tone="success" icon="check-circle" /></span>{/if}
              {#if take.stale}<span id={staleMark}><RenderMark state="stale" /></span>{/if}
            </div>
            {#if take.peaks && readablePeaks(take.peaks)}
              <div class="take-stack__wave"><Waveform peaks={take.peaks} from={0} to={peaksSeconds(take.peaks)} /></div>
            {/if}
            {#if staleWhy}<p class="take-stack__reason" id={staleWhy}>{take.staleReason}</p>{/if}
            <p class="take-stack__meta">
              {#if take.meta?.trim()}<span class="take-stack__direction">{take.meta}</span>
              {:else}
              {#if take.direction?.trim()}<span class="take-stack__direction">{take.direction}</span>
              {:else}<span class="take-stack__direction" data-none>no direction</span>{/if}
              {#if take.voice}<span aria-hidden="true">·</span> <span class="take-stack__voice">{take.voice}</span>{/if}
              {/if}
            </p>
            {#if problem}
              <p class="take-stack__problem" data-kind={problem.kind}>
                <Icon name={problem.kind === 'failed' ? 'warning-circle' : 'question'} weight="fill" />
                <span id={problemId}>{problem.text}</span>
              </p>
            {/if}
            {#if stateId}<p class="take-stack__reason" id={stateId}>{stateText}</p>{/if}
            <!-- Described only: PlayToggle already reads the reason on the play control. -->
            {#if unplayableId}<span id={unplayableId} hidden>{unplayable}</span>{/if}
            <div class="take-stack__actions">
              {#if !chosen && onchoose}
                <Button disabled={Boolean(block)} describedby={blockRef || undefined} onclick={() => onchoose(take.id)}><span aria-hidden="true">{chooseLabel}</span><span class="visually-hidden">{chooseLabel}: {name}</span></Button>
              {/if}
              {#if ondelete}
                <Button icon="trash" onclick={() => ondelete(take.id)}><span aria-hidden="true">Delete</span><span class="visually-hidden">Delete {name}</span></Button>
              {/if}
              {#if onaction}
                {#each [...(take.actions ?? []), ...(problem?.actions ?? [])] as action (action.id)}
                  <Button onclick={() => onaction(take.id, action.id)}>
                    {#if action.accessibleName}<span aria-hidden="true">{action.label}</span><span class="visually-hidden">{action.accessibleName}</span>
                    {:else}{action.label}{/if}
                  </Button>
                {/each}
              {/if}
            </div>
            {#if blockShown}<p class="take-stack__reason" id={blockId}>{block}</p>{/if}
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .take-stack { display: flex; flex-direction: column; gap: var(--spacing-xs); min-width: 0; }
  .take-stack__caption, .take-stack__note, .take-stack__reason { margin: 0; font-size: var(--caption-size); line-height: var(--caption-line); color: var(--text-secondary); overflow-wrap: anywhere; }
  .take-stack__list { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
  .take-stack__take { display: flex; align-items: flex-start; gap: var(--spacing-sm); padding: var(--spacing-xs) var(--spacing-sm); border-bottom: 1px solid var(--border-default); min-width: 0; }
  .take-stack__take:focus-visible { outline: var(--size-stroke-focus) solid var(--border-focus); outline-offset: calc(-1 * var(--size-stroke-focus)); }
  .take-stack__take[aria-busy='true'] { opacity: 0.72; }
  .take-stack__body { display: flex; flex: 1 1 auto; flex-direction: column; gap: var(--spacing-2xs); min-width: 0; }
  .take-stack__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--spacing-xs); min-width: 0; }
  .take-stack__name { font-weight: 600; overflow-wrap: anywhere; }
  .take-stack__duration { font-family: var(--font-mono); font-variant-numeric: tabular-nums; color: var(--text-secondary); }
  .take-stack__duration[data-none] { font-family: inherit; font-variant-numeric: normal; font-style: italic; }
  .take-stack__turn { display: flex; }
  .take-stack__wave { height: var(--spacing-lg); min-width: 0; }
  .take-stack__meta { display: flex; flex-wrap: wrap; gap: var(--spacing-2xs); margin: 0; font-size: var(--caption-size); line-height: var(--caption-line); color: var(--text-secondary); min-width: 0; }
  .take-stack__direction, .take-stack__voice { overflow-wrap: anywhere; min-width: 0; }
  .take-stack__direction[data-none] { font-style: italic; }
  .take-stack__problem { display: flex; align-items: flex-start; gap: var(--spacing-2xs); margin: 0; color: var(--tone-danger); overflow-wrap: anywhere; }
  .take-stack__problem[data-kind='uncertain'] { color: var(--tone-warning); }
  .take-stack__actions { display: flex; flex-wrap: wrap; gap: var(--spacing-xs); }
  .take-stack__actions:empty { display: none; }
</style>
