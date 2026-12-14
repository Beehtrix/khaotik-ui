<script>
  import { onDestroy } from 'svelte'
  import { TakeStack } from '@khaos-machine/khaotik-ui/components/svelte'
  import { createPlayback } from '@khaos-machine/khaotik-ui/components/svelte/lib/playback.js'

  // The Perform diagnostic host (#189): what Alpine's Takes pane does with TakeStack,
  // and nothing more. One playback owner for the window, the Tab stop and the chosen
  // take held here, and a choose that waits for the host's answer before Chosen moves.
  // Local media and a local answer, never an Engine adapter: the catalog renders it
  // with the bundled samples so the shared owner can be heard and checked in a browser.
  /** @typedef {NonNullable<import('svelte').ComponentProps<typeof TakeStack>['takes']>[number] & { url?: string }} HostTake */
  /** @typedef {Object} Props
   * @property {readonly HostTake[]} [takes] Newest first, each with the local media `url` this host plays.
   * @property {string} [chosenId] The take chosen before any answer.
   * @property {string} [caption]
   * @property {string} [chooseReason] Blocks every choose with this reason, as a failed read does.
   * @property {() => HTMLAudioElement} [createAudio] Injected media for tests; a real Audio otherwise.
   * @property {(id: string) => Promise<boolean>} [answer] The host's answer to a choose: true moves Chosen. Default: yes, after 600 ms.
   */
  /** @type {Props} */
  let { takes = [], chosenId = '', caption = '', chooseReason = '', createAudio = undefined, answer = (id) => new Promise((resolve) => setTimeout(() => resolve(true), 600)) } = $props()

  const owner = createPlayback({ createAudio: () => createAudio ? createAudio() : new Audio() })
  let playback = $state.raw(owner.state)
  const unsubscribe = owner.subscribe((value) => { playback = value })
  let disposed = false
  onDestroy(() => { disposed = true; unsubscribe(); owner.dispose() })

  // svelte-ignore state_referenced_locally
  let chosen = $state(chosenId)
  let focused = $state('')
  let pending = $state('')
  let outcome = $state('')
  const shown = $derived(takes.map((take) => ({ ...take, pending: take.id === pending, chooseReason: chooseReason || undefined })))

  /** @param {string} id */
  const take = (id) => takes.find((item) => item.id === id)
  /** @param {string} id */
  function play(id) { void owner.play(id, take(id)?.url, { label: take(id)?.name ?? id, noun: 'take' }) }
  /** @param {string} id */
  async function choose(id) {
    if (pending || chooseReason) return
    pending = id
    outcome = ''
    const name = take(id)?.name ?? id
    const yes = await answer(id).catch(() => false)
    if (disposed) return
    if (yes) chosen = id
    pending = ''
    outcome = yes ? `${name} is chosen.` : `${name} wasn't chosen.`
  }
</script>

<div class="perform-takes">
  <TakeStack
    takes={shown}
    chosenId={chosen}
    focusedId={focused || undefined}
    {playback}
    {caption}
    label="Takes"
    onplay={play}
    onstop={() => owner.stop()}
    onchoose={choose}
    onfocustake={(id) => { focused = id }}
  />
  <p class="perform-takes__outcome" role="status">{outcome}</p>
</div>

<style>
  .perform-takes { display: flex; flex-direction: column; gap: var(--spacing-xs); max-width: 420px; }
  .perform-takes__outcome { margin: 0; min-height: var(--caption-line); font-size: var(--caption-size); line-height: var(--caption-line); color: var(--text-secondary); }
</style>
