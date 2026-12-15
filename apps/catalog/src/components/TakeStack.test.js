import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/svelte'
import { flushSync } from 'svelte'
import { fixtures } from '../fixtures.js'
import voicesData from '../data/voices.json'
import engineCharacters from '../data/engine-v0/characters.json'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { computeAccessibleName } from 'dom-accessibility-api'
import { createPlayback } from '@khaos-machine/khaotik-ui/components/svelte/lib/playback.js'
import TakeStack from '@khaos-machine/khaotik-ui/components/svelte/TakeStack.svelte'

// Deterministic media for the one shared owner: no decoding, pending play promises.
function sharedOwner() {
  const media = []
  const createAudio = () => {
    const handlers = new Map()
    const audio = {
      src: '', currentTime: 0, duration: NaN,
      play: vi.fn(() => new Promise(() => {})), pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn(),
      addEventListener: (name, callback) => { handlers.set(name, callback) },
      removeEventListener: (name, callback) => { if (handlers.get(name) === callback) handlers.delete(name) },
    }
    media.push(audio)
    return audio
  }
  return { owner: createPlayback({ createAudio }), media }
}

// Host-shaped takes, newest first, with the host's names. "AI-generated" is Alpine's word.
const take = (n, extra = {}) => ({
  id: `t${n}`, name: `Take ${n}`, accessibleName: `Take ${n}, AI-generated`, durationMs: 4000 + n * 100,
  direction: n === 2 ? '' : `Direction ${n}`, voice: 'Stored voice', playable: true, ...extra,
})
const three = () => [take(3), take(2), take(1)]
const nameOf = (element) => computeAccessibleName(element)

afterEach(() => { cleanup(); document.body.innerHTML = '' })

describe('TakeStack (#189)', () => {
  it('shared-owner take comparison reports intent without choosing', async () => {
    const user = userEvent.setup()
    const { owner, media } = sharedOwner()
    const onchoose = vi.fn(), onfocustake = vi.fn()
    const { rerender } = render(TakeStack, { props: {
      takes: three(), chosenId: 't1', focusedId: 't3', playback: owner.state,
      onplay: (id) => { owner.play(id, `local-test:${id}`, { label: id }) }, onstop: () => owner.stop(), onchoose, onfocustake,
    } })
    const items = screen.getAllByRole('listitem')
    expect(items.map(nameOf)).toEqual(['Take 3, AI-generated', 'Take 2, AI-generated', 'Take 1, AI-generated'])
    expect(items.map((item) => item.tabIndex)).toEqual([0, -1, -1])

    await user.tab()
    expect(document.activeElement).toBe(items[0])
    await user.keyboard(' ')
    expect(owner.state).toMatchObject({ id: 't3', state: 'busy' })
    await rerender({ playback: owner.state })
    expect(within(items[0]).getByRole('button', { name: 'Stop Take 3, AI-generated' })).toHaveAttribute('aria-pressed', 'true')

    await user.keyboard('{ArrowDown}')
    expect(onfocustake).toHaveBeenLastCalledWith('t2')
    expect(owner.state.id).toBe('t3')
    await rerender({ focusedId: 't2' })
    expect(document.activeElement).toBe(items[1])
    expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1])

    await user.keyboard(' ')
    expect(owner.state).toMatchObject({ id: 't2', state: 'busy' })
    // Interrupted through the same owner, whatever its element lifetime (KP3 keeps one).
    expect(media[0].pause).toHaveBeenCalled()
    expect(media.at(-1).src).toBe('local-test:t2')
    await user.keyboard('{Enter}')
    expect(onchoose).toHaveBeenCalledExactlyOnceWith('t2')

    // The host has not answered (deferred) or refused (rejected): Chosen stays where it was.
    expect(within(items[2]).getByText('Chosen')).toBeInTheDocument()
    expect(within(items[1]).queryByText('Chosen')).toBeNull()
    await rerender({ takes: three().map((t) => (t.id === 't2' ? { ...t, pending: true } : t)) })
    expect(items[1]).toHaveAttribute('aria-busy', 'true')
    expect(within(items[1]).getByRole('button', { name: 'Use this take: Take 2, AI-generated' })).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Enter}')
    expect(onchoose).toHaveBeenCalledOnce()
    expect(within(items[2]).getByText('Chosen')).toBeInTheDocument()
    owner.dispose()
  })

  it('Tab reaches Delete and every supplied failed or uncertain action without row double activation', async () => {
    const user = userEvent.setup()
    const before = document.body.appendChild(Object.assign(document.createElement('button'), { textContent: 'Before list' }))
    const spies = { onplay: vi.fn(), onstop: vi.fn(), onchoose: vi.fn(), ondelete: vi.fn(), onaction: vi.fn(), onfocustake: vi.fn() }
    const takes = [
      take(3),
      take(2, { problem: { kind: 'failed', text: "This take didn't finish.", actions: [{ id: 'retry', label: 'Try again', accessibleName: 'Try Take 2 again' }] } }),
      take(1, { problem: { kind: 'uncertain', text: "We can't confirm this take was saved.", actions: [{ id: 'check', label: 'Check again' }, { id: 'discard', label: 'Discard' }] } }),
    ]
    render(TakeStack, { props: { takes, chosenId: 't1', focusedId: 't3', ...spies } })
    const after = document.body.appendChild(Object.assign(document.createElement('button'), { textContent: 'After list' }))

    before.focus()
    const forward = []
    for (let i = 0; i < 30 && document.activeElement !== after; i++) { await user.tab(); forward.push(document.activeElement) }
    expect(document.activeElement).toBe(after)
    expect(forward.map(nameOf)).toEqual([
      'Take 3, AI-generated', 'Play Take 3, AI-generated', 'Use this take: Take 3, AI-generated', 'Delete Take 3, AI-generated',
      'Play Take 2, AI-generated', 'Use this take: Take 2, AI-generated', 'Delete Take 2, AI-generated', 'Try Take 2 again',
      'Play Take 1, AI-generated', 'Delete Take 1, AI-generated', 'Check again', 'Discard',
      'After list',
    ])
    const backward = []
    for (let i = 0; i < 30 && document.activeElement !== before; i++) { await user.tab({ shift: true }); backward.push(document.activeElement) }
    expect(backward.slice(0, -1)).toEqual(forward.slice(0, -1).reverse())

    // Each action fires exactly its own callback once per key; the row adds nothing.
    const intended = {
      'Play Take 3, AI-generated': ['onplay', 't3'], 'Use this take: Take 3, AI-generated': ['onchoose', 't3'], 'Delete Take 3, AI-generated': ['ondelete', 't3'],
      'Play Take 2, AI-generated': ['onplay', 't2'], 'Use this take: Take 2, AI-generated': ['onchoose', 't2'], 'Delete Take 2, AI-generated': ['ondelete', 't2'],
      'Try Take 2 again': ['onaction', 't2', 'retry'],
      'Play Take 1, AI-generated': ['onplay', 't1'], 'Delete Take 1, AI-generated': ['ondelete', 't1'],
      'Check again': ['onaction', 't1', 'check'], Discard: ['onaction', 't1', 'discard'],
    }
    for (const key of ['{Enter}', ' ']) {
      for (const button of forward.filter((element) => element.tagName === 'BUTTON' && intended[nameOf(element)])) {
        const [callback, ...args] = intended[nameOf(button)]
        for (const spy of Object.values(spies)) spy.mockClear()
        button.focus()
        await user.keyboard(key)
        expect(spies[callback], `${nameOf(button)} ${key}`).toHaveBeenCalledExactlyOnceWith(...args)
        for (const [other, spy] of Object.entries(spies)) if (other !== callback && other !== 'onfocustake') expect(spy, `${other} leaked from ${nameOf(button)}`).not.toHaveBeenCalled()
      }
    }
    expect(within(screen.getAllByRole('listitem')[2]).getByText('Chosen')).toBeInTheDocument()
  })

  it('reports the focused take when its button takes focus, without playing or choosing', async () => {
    const user = userEvent.setup()
    const onfocustake = vi.fn(), onplay = vi.fn(), onchoose = vi.fn()
    render(TakeStack, { props: { takes: three(), focusedId: 't3', onfocustake, onplay, onchoose } })
    await user.tab(); await user.tab()
    expect(onfocustake).not.toHaveBeenCalled()
    for (let i = 0; i < 2; i++) await user.tab()
    expect(document.activeElement).toHaveAccessibleName('Play Take 2, AI-generated')
    expect(onfocustake).toHaveBeenCalledExactlyOnceWith('t2')
    expect(onplay).not.toHaveBeenCalled(); expect(onchoose).not.toHaveBeenCalled()
  })

  it('ignores modified keys, ends of the list, and keys aimed at descendants', async () => {
    const user = userEvent.setup()
    const spies = { onplay: vi.fn(), onstop: vi.fn(), onchoose: vi.fn(), onfocustake: vi.fn() }
    render(TakeStack, { props: { takes: three(), focusedId: 't3', ...spies } })
    await user.tab()
    await user.keyboard('{ArrowUp}{Shift>} {/Shift}{Control>}{Enter}{/Control}{Meta>}{ArrowDown}{/Meta}{Alt>} {/Alt}')
    for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled()
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(spies.onfocustake).not.toHaveBeenCalled()
  })

  it('moves focus on its own when the host does not control it', async () => {
    const user = userEvent.setup()
    render(TakeStack, { props: { takes: three() } })
    const items = screen.getAllByRole('listitem')
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(document.activeElement).toBe(items[2])
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(items[1])
    expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
  })

  it('Space stops the playing take, and never plays an unavailable one', async () => {
    const user = userEvent.setup()
    const onplay = vi.fn(), onstop = vi.fn()
    const takes = [take(2), take(1, { playable: false, unavailableReason: 'This take has no audio.' })]
    const { rerender } = render(TakeStack, { props: { takes, focusedId: 't2', onplay, onstop, playback: { id: 't2', state: 'playing', elapsedMs: 0, durationMs: null, error: null } } })
    await user.tab(); await user.keyboard(' ')
    expect(onstop).toHaveBeenCalledExactlyOnceWith('t2'); expect(onplay).not.toHaveBeenCalled()
    await rerender({ focusedId: 't1', playback: null })
    const unavailable = screen.getByRole('button', { name: 'Play Take 1, AI-generated' })
    expect(unavailable).toHaveAttribute('aria-disabled', 'true')
    expect(unavailable).toHaveAccessibleDescription('This take has no audio.')
    await rerender({ takes: [take(2), take(1, { playable: false })] })
    expect(unavailable).toHaveAccessibleDescription("There's no audio for Take 1 yet.")
    screen.getAllByRole('listitem')[1].focus()
    await user.keyboard(' ')
    expect(onplay).not.toHaveBeenCalled()
  })

  it('shows duration (mono), Chosen, stale with and without a reason, direction or "no direction", and voice', () => {
    const takes = [take(3, { stale: true, staleReason: 'The line changed after this take.' }), take(2, { durationMs: null, stale: true }), take(1, { durationMs: 65_400 })]
    render(TakeStack, { props: { takes, chosenId: 't1', onchoose: () => {} } })
    const [t3, t2, t1] = screen.getAllByRole('listitem')
    expect(within(t3).getByText('0:04')).toHaveClass('take-stack__duration')
    expect(within(t1).getByText('1:05')).toBeInTheDocument()
    // G3 (#200, KR2 ruling D1): words, not a dash, for every host.
    expect(within(t2).getByText('length not known')).toBeInTheDocument()
    expect(within(t3).getByText('Stale')).toBeInTheDocument()
    expect(within(t3).getByText('The line changed after this take.')).toBeInTheDocument()
    expect(within(t2).getByText('Stale')).toBeInTheDocument()
    expect(within(t1).queryByText('Stale')).toBeNull()
    expect(within(t3).getByText('Direction 3')).toBeInTheDocument()
    expect(within(t2).getByText('no direction')).toBeInTheDocument()
    for (const item of [t3, t2, t1]) expect(within(item).getByText('Stored voice')).toBeInTheDocument()
    expect(within(t1).getByText('Chosen')).toBeInTheDocument()
    expect(within(t1).queryByRole('button', { name: /^Use this take/ })).toBeNull()
    expect(within(t3).getByRole('button', { name: 'Use this take: Take 3, AI-generated' })).toBeInTheDocument()
  })

  it('names each take by the host and describes it with Chosen, stale, the stale reason and the choose reason', async () => {
    const reason = 'Read the takes before choosing.'
    const takes = [take(3, { stale: true, staleReason: 'The line changed after this take.' }), take(2, { stale: true, chooseReason: reason }), take(1, { stale: true })]
    const { rerender } = render(TakeStack, { props: { takes, chosenId: 't1', onchoose: () => {} } })
    const [t3, t2, t1] = screen.getAllByRole('listitem')
    expect(t3).toHaveAccessibleName('Take 3, AI-generated')
    expect(t3).toHaveAccessibleDescription('Stale The line changed after this take.')
    expect(t2).toHaveAccessibleName('Take 2, AI-generated')
    expect(t2).toHaveAccessibleDescription(`Stale ${reason}`)
    expect(t1).toHaveAccessibleName('Take 1, AI-generated')
    expect(t1).toHaveAccessibleDescription('Chosen Stale')
    await rerender({ takes: three(), chosenId: '' })
    for (const item of screen.getAllByRole('listitem')) {
      expect(item).toHaveAccessibleDescription('')
      expect(item).not.toHaveAttribute('aria-describedby')
    }
  })

  // Row state is announced; plain metadata (length, direction, voice) stays visual.
  it('describes a failed or uncertain take by its problem text, and an unplayable take by why', () => {
    const takes = [
      take(5, { playable: false, unavailableReason: "This take didn't finish.", problem: { kind: 'failed', text: "This take didn't finish." } }),
      take(4, { stale: true, problem: { kind: 'uncertain', text: "We can't confirm this take was saved." } }),
      take(3, { playable: false, unavailableReason: 'The audio file is missing.', problem: { kind: 'failed', text: 'The voice service stopped.' } }),
      take(2, { playable: false }),
      take(1, { durationMs: null, direction: '' }),
    ]
    render(TakeStack, { props: { takes, chosenId: 't1', onchoose: () => {} } })
    const [t5, t4, t3, t2, t1] = screen.getAllByRole('listitem')
    expect(t5).toHaveAccessibleDescription("This take didn't finish.")
    expect(t4).toHaveAccessibleDescription("Stale We can't confirm this take was saved.")
    expect(t3).toHaveAccessibleDescription('The voice service stopped. The audio file is missing.')
    expect(t2).toHaveAccessibleDescription("There's no audio for Take 2 yet.")
    expect(t1).toHaveAccessibleDescription('Chosen')
  })

  it('a Stop click stops that take and plays nothing', async () => {
    const user = userEvent.setup()
    const onplay = vi.fn(), onstop = vi.fn()
    render(TakeStack, { props: { takes: three(), onplay, onstop, playback: { id: 't2', state: 'playing', elapsedMs: 0, durationMs: null, error: null } } })
    await user.click(screen.getByRole('button', { name: 'Stop Take 2, AI-generated' }))
    expect(onstop).toHaveBeenCalledExactlyOnceWith('t2')
    expect(onplay).not.toHaveBeenCalled()
  })

  it('focus follows only a fresh arrow press, never a host move after focus has left', async () => {
    const user = userEvent.setup()
    const onfocustake = vi.fn()
    const { rerender } = render(TakeStack, { props: { takes: three(), focusedId: 't3', onfocustake } })
    const outside = document.body.appendChild(Object.assign(document.createElement('button'), { textContent: 'Outside' }))
    const items = screen.getAllByRole('listitem')
    await user.tab()
    expect(document.activeElement).toBe(items[0])
    // The host ignores the move: focusedId stays t3.
    await user.keyboard('{ArrowDown}')
    expect(onfocustake).toHaveBeenLastCalledWith('t2')
    await user.click(outside)
    expect(document.activeElement).toBe(outside)
    await rerender({ focusedId: 't2' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.activeElement).toBe(outside)
    expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
  })

  it('a host that answers an arrow press with a different take ends the pending move', async () => {
    const user = userEvent.setup()
    const { rerender } = render(TakeStack, { props: { takes: three(), focusedId: 't3', onfocustake: () => {} } })
    const items = screen.getAllByRole('listitem')
    await user.tab()
    await user.keyboard('{ArrowDown}')
    // The host moves the Tab stop elsewhere instead, and later to the take once asked for.
    await rerender({ focusedId: 't1' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.activeElement).toBe(items[0])
    await rerender({ focusedId: 't2' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.activeElement).toBe(items[0])
  })

  it('offers no Use, Delete or host action without its callback, and a caption describes the list', async () => {
    const takes = [take(1, { problem: { kind: 'failed', text: 'Failed.', actions: [{ id: 'retry', label: 'Try again' }] } })]
    const { rerender } = render(TakeStack, { props: { takes, caption: 'Voices are AI-generated.', label: 'Takes for line 4' } })
    expect(screen.getByText('Failed.')).toBeInTheDocument()
    expect(screen.getAllByRole('button').map(nameOf)).toEqual(['Play Take 1, AI-generated'])
    const list = screen.getByRole('list', { name: 'Takes for line 4' })
    expect(list).toHaveAccessibleDescription('Voices are AI-generated.')
    await rerender({ caption: '' })
    expect(screen.queryByText('Voices are AI-generated.')).toBeNull()
  })

  it('shows and describes why a take cannot be chosen, and Return, Enter and Space choose nothing', async () => {
    const user = userEvent.setup()
    const onchoose = vi.fn()
    const reason = 'Read the takes before choosing.'
    const takes = [take(3, { chooseReason: reason }), take(2, { pending: true }), take(1, { chooseReason: reason })]
    render(TakeStack, { props: { takes, chosenId: 't1', focusedId: 't3', onchoose, onfocustake: () => {} } })
    const [t3, t2, t1] = screen.getAllByRole('listitem')

    // Visible in the row, and the description of both the item and its blocked button.
    expect(within(t3).getByText(reason)).toBeVisible()
    const use3 = within(t3).getByRole('button', { name: 'Use this take: Take 3, AI-generated' })
    expect(use3).toHaveAttribute('aria-disabled', 'true')
    expect(use3).toHaveAccessibleDescription(reason)
    expect(t3).toHaveAccessibleDescription(reason)
    // A pending take says it is being chosen, in the design's word.
    expect(within(t2).getByText('Choosing…')).toBeVisible()
    expect(within(t2).getByRole('button', { name: 'Use this take: Take 2, AI-generated' })).toHaveAccessibleDescription('Choosing…')
    expect(t2).toHaveAccessibleDescription('Choosing…')
    // The chosen take offers no choose, so it gives no reason either.
    expect(within(t1).queryByText(reason)).toBeNull()
    expect(t1).toHaveAccessibleDescription('Chosen')

    await user.tab()
    expect(document.activeElement).toBe(t3)
    await user.keyboard('{Enter}')
    use3.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onchoose).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(use3)
  })

  it('gives no reason without onchoose, and none once the host clears it', async () => {
    const reason = 'Read the takes before choosing.'
    const { rerender } = render(TakeStack, { props: { takes: [take(1, { chooseReason: reason })] } })
    expect(screen.queryByText(reason)).toBeNull()
    expect(screen.getByRole('listitem')).not.toHaveAttribute('aria-describedby')
    const onchoose = vi.fn()
    await rerender({ onchoose })
    expect(screen.getByText(reason)).toBeVisible()
    await rerender({ takes: [take(1)] })
    expect(screen.queryByText(reason)).toBeNull()
    const use = screen.getByRole('button', { name: 'Use this take: Take 1, AI-generated' })
    expect(use).not.toHaveAttribute('aria-disabled')
    expect(use).not.toHaveAttribute('aria-describedby')
  })

  it('keeps each take node and its focus when the host prepends a newer take', async () => {
    const user = userEvent.setup()
    const { rerender } = render(TakeStack, { props: { takes: three(), focusedId: 't2', onfocustake: () => {} } })
    const t2 = screen.getAllByRole('listitem')[1]
    t2.focus()
    expect(document.activeElement).toBe(t2)
    await rerender({ takes: [take(4), ...three()] })
    expect(screen.getAllByRole('listitem').map(nameOf)[0]).toBe('Take 4, AI-generated')
    expect(screen.getAllByRole('listitem')[2]).toBe(t2)
    expect(document.activeElement).toBe(t2)
  })

  it.each([
    ['ready', [], undefined, 'No takes yet.'],
    ['ready', [], 'Perform this line to hear a take.', 'Perform this line to hear a take.'],
    ['reading', [], undefined, 'Reading takes…'],
    ['error', [], "Couldn't read the takes.", "Couldn't read the takes."],
  ])('says %s with no list (%#)', (status, takes, message, copy) => {
    render(TakeStack, { props: { status, takes, message } })
    expect(screen.getByText(copy)).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })

  // As SourceList (#75): `bind:this` into a plain object warns once per row in every consumer's dev console.
  it('renders without a non-reactive binding warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      render(TakeStack, { props: { takes: three() } })
      flushSync()
      const warned = warn.mock.calls.map((args) => args.join(' ')).filter((m) => m.includes('binding_property_non_reactive'))
      expect(warned).toEqual([])
    } finally {
      warn.mockRestore()
    }
  })

  // D62: Engine serves no take direction to the kit, so the catalog invents none; and
  // every take name and voice is a host label or built from captured strings.
  it.each(['take-stack', 'perform-takes'])('no %s example carries an invented direction, name or voice', (id) => {
    const entry = fixtures.find((f) => f.id === id)
    const rows = entry.examples.flatMap((example) => example.props.takes ?? [])
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.map((t) => t.direction ?? '')).toEqual(rows.map(() => ''))
    const built = (strings) => strings.join(' ').repeat(3)
    const characterNames = built(engineCharacters.characters.map((c) => c.name))
    const voiceNames = built(voicesData.map((v) => v.name))
    for (const row of rows) {
      // An audition row is named by its voice (#200, §A4.4): a captured voice name.
      expect(/^Take \d+$/.test(row.name) || characterNames.includes(row.name) || voiceNames.includes(row.name), row.name).toBe(true)
      expect(voiceNames.includes(row.voice ?? ''), row.voice).toBe(true)
    }
  })

  it('composes PlayToggle and never a player of its own', () => {
    const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/TakeStack.svelte`, 'utf8')
    expect(source).toContain("import PlayToggle from './PlayToggle.svelte'")
    expect(source).not.toMatch(/AudioPlayback|new Audio|createPlayback|DataTable|role="listbox"/)
    expect(source).not.toMatch(/inRow/)
  })
})

// KR2 (#200): generalised for auditions and scene reads, additively. Binding spec:
// khaos-home docs/plans/evidence/2026-12-15-kit-200-takestack/decision.md.
describe('TakeStack KR2 (#200)', () => {
  // Valid audiowaveform v2 peaks: 4 bins at 100 bins/s, 0.04 s.
  const peaks = { version: 2, channels: 1, sample_rate: 100, samples_per_pixel: 1, bits: 8, length: 4, data: [-1, 1, -2, 2, -3, 3, -4, 4] }
  const playInTurn = { label: 'Play in turn', gapMs: 500 }
  const turnHandlers = () => ({ onplayinturn: vi.fn(), onstopinturn: vi.fn() })

  it('a row whose chosen is defined decides for itself; absent falls back to chosenId', () => {
    const takes = [take(4, { chosen: true }), take(3, { chosen: false }), take(2), take(1)]
    render(TakeStack, { props: { takes, chosenId: 't3', onchoose: () => {} } })
    const [t4, t3, t2, t1] = screen.getAllByRole('listitem')
    expect(within(t4).getByText('Chosen')).toBeInTheDocument()
    expect(t4).toHaveAccessibleDescription('Chosen')
    expect(within(t4).queryByRole('button', { name: /^Use this take/ })).toBeNull()
    // chosen: false overrides a matching chosenId.
    expect(within(t3).queryByText('Chosen')).toBeNull()
    expect(within(t3).getByRole('button', { name: 'Use this take: Take 3, AI-generated' })).toBeInTheDocument()
    for (const item of [t2, t1]) expect(within(item).queryByText('Chosen')).toBeNull()
  })

  it('with chosen absent, a KP5 chosenId still marks its row, and auditions passing neither show no mark', async () => {
    const { rerender } = render(TakeStack, { props: { takes: three(), chosenId: 't2' } })
    expect(within(screen.getAllByRole('listitem')[1]).getByText('Chosen')).toBeInTheDocument()
    await rerender({ chosenId: undefined })
    expect(screen.queryByText('Chosen')).toBeNull()
  })

  it('chooseLabel names the choose button visibly and accessibly, and Return still chooses', async () => {
    const user = userEvent.setup()
    const onchoose = vi.fn()
    render(TakeStack, { props: { takes: [take(2), take(1)], chosenId: 't1', focusedId: 't2', chooseLabel: 'Use this read', onchoose, onfocustake: () => {} } })
    const button = screen.getByRole('button', { name: 'Use this read: Take 2, AI-generated' })
    expect(within(button).getByText('Use this read')).toBeInTheDocument()
    expect(screen.queryByText('Use this take')).toBeNull()
    await user.tab()
    await user.keyboard('{Enter}')
    expect(onchoose).toHaveBeenCalledExactlyOnceWith('t2')
  })

  it('a non-blank meta replaces the direction and voice line; blank keeps it; meta never describes the row', () => {
    const takes = [take(3, { meta: 'pause 1.0 s · made 14:02' }), take(2, { meta: '   ' }), take(1)]
    render(TakeStack, { props: { takes } })
    const [t3, t2, t1] = screen.getAllByRole('listitem')
    expect(within(t3).getByText('pause 1.0 s · made 14:02')).toBeInTheDocument()
    expect(within(t3).queryByText('Direction 3')).toBeNull()
    expect(within(t3).queryByText('Stored voice')).toBeNull()
    expect(t3).toHaveAccessibleDescription('')
    expect(within(t2).getByText('no direction')).toBeInTheDocument()
    expect(within(t2).getByText('Stored voice')).toBeInTheDocument()
    expect(within(t1).getByText('Direction 1')).toBeInTheDocument()
  })

  it('draws a decorative waveform from readable peaks directly under the head line, and nothing for absent or malformed peaks', () => {
    const takes = [
      take(4, { peaks, meta: 'pause 1.0 s' }),
      take(3, { peaks: null }),
      take(2, { peaks: { ...peaks, data: [1] } }),
      take(1, { peaks: { version: 1 } }),
    ]
    render(TakeStack, { props: { takes } })
    const [t4, t3, t2, t1] = screen.getAllByRole('listitem')
    const canvas = t4.querySelector('canvas')
    expect(canvas).not.toBeNull()
    expect(canvas).toHaveAttribute('aria-hidden', 'true')
    expect(canvas.hasAttribute('tabindex')).toBe(false)
    const strip = canvas.closest('.take-stack__wave')
    expect(strip).not.toBeNull()
    expect(strip.previousElementSibling).toHaveClass('take-stack__head')
    expect(strip.nextElementSibling).toHaveClass('take-stack__meta')
    expect(t4).toHaveAccessibleDescription('')
    for (const item of [t3, t2, t1]) {
      expect(item.querySelector('canvas, .take-stack__wave')).toBeNull()
      expect(within(item).queryByText('Waveform unreadable')).toBeNull()
    }
    // No live region per row (decision 2, ruling D2).
    expect(within(screen.getByRole('list')).queryAllByRole('status')).toEqual([])
  })

  it('a busy row is aria-busy, shows its message once, and neither plays nor chooses', async () => {
    const user = userEvent.setup()
    const onplay = vi.fn(), onchoose = vi.fn()
    const takes = [take(2, { state: 'busy', message: 'Speaking the line…', playable: false }), take(1)]
    render(TakeStack, { props: { takes, focusedId: 't2', onplay, onchoose, onfocustake: () => {} } })
    const [t2] = screen.getAllByRole('listitem')
    expect(t2).toHaveAttribute('aria-busy', 'true')
    // Shown once; PlayToggle's own hidden reason span is not a second showing.
    const shown = within(t2).getAllByText('Speaking the line…').filter((el) => !el.closest('[hidden], .visually-hidden'))
    expect(shown).toHaveLength(1)
    expect(shown[0]).toBeVisible()
    expect(t2).toHaveAccessibleDescription('Speaking the line…')
    const play = within(t2).getByRole('button', { name: 'Play Take 2, AI-generated' })
    expect(play).toHaveAttribute('aria-disabled', 'true')
    expect(play).toHaveAccessibleDescription('Speaking the line…')
    const use = within(t2).getByRole('button', { name: 'Use this take: Take 2, AI-generated' })
    expect(use).toHaveAttribute('aria-disabled', 'true')
    expect(use).toHaveAccessibleDescription('Speaking the line…')
    await user.tab()
    await user.keyboard(' {Enter}')
    expect(onplay).not.toHaveBeenCalled(); expect(onchoose).not.toHaveBeenCalled()
  })

  it('a busy row is unplayable by its message even when the host says playable', () => {
    render(TakeStack, { props: { takes: [take(1, { state: 'busy', message: 'Speaking the line…' })] } })
    expect(screen.getByRole('button', { name: 'Play Take 1, AI-generated' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('an expired row shows and describes its message, cannot play, and keeps its row actions and choose', () => {
    const onaction = vi.fn()
    const takes = [take(1, { state: 'expired', message: 'Expired after a day.', actions: [{ id: 'again', label: 'Audition again · ≈$0.0006' }] })]
    render(TakeStack, { props: { takes, onaction, onchoose: () => {} } })
    const row = screen.getByRole('listitem')
    const shown = within(row).getAllByText('Expired after a day.').filter((el) => !el.closest('[hidden], .visually-hidden'))
    expect(shown).toHaveLength(1)
    expect(shown[0]).toBeVisible()
    expect(row).toHaveAccessibleDescription('Expired after a day.')
    expect(row).not.toHaveAttribute('aria-busy')
    const play = within(row).getByRole('button', { name: 'Play Take 1, AI-generated' })
    expect(play).toHaveAttribute('aria-disabled', 'true')
    expect(play).toHaveAccessibleDescription('Expired after a day.')
    expect(within(row).getByRole('button', { name: 'Use this take: Take 1, AI-generated' })).not.toHaveAttribute('aria-disabled')
    within(row).getByRole('button', { name: 'Audition again · ≈$0.0006' }).click()
    expect(onaction).toHaveBeenCalledExactlyOnceWith('t1', 'again')
  })

  it('a failed row draws its message as a failed problem, play still follows playable, and problem wins', () => {
    const takes = [
      take(3, { state: 'failed', message: 'Engine could not speak this line.', playable: false }),
      take(2, { state: 'failed', message: 'Ignored.', problem: { kind: 'uncertain', text: "We can't confirm this take was saved." } }),
      take(1, { state: 'failed', message: 'Speech failed.' }),
    ]
    render(TakeStack, { props: { takes } })
    const [t3, t2, t1] = screen.getAllByRole('listitem')
    expect(within(t3).getByText('Engine could not speak this line.').closest('.take-stack__problem')).toHaveAttribute('data-kind', 'failed')
    expect(t3).toHaveAccessibleDescription("Engine could not speak this line. There's no audio for Take 3 yet.")
    expect(within(t2).queryByText('Ignored.')).toBeNull()
    expect(within(t2).getByText("We can't confirm this take was saved.")).toBeInTheDocument()
    expect(within(t1).getByRole('button', { name: 'Play Take 1, AI-generated' })).not.toHaveAttribute('aria-disabled')
    expect(t1).not.toHaveAttribute('aria-busy')
  })

  it('a busy or expired row without a message falls back to the host reason, then the no-audio reason', () => {
    render(TakeStack, { props: { takes: [take(2, { state: 'expired', unavailableReason: 'Gone.' }), take(1, { state: 'busy', message: '  ' })] } })
    const [t2, t1] = screen.getAllByRole('listitem')
    expect(within(t2).getByRole('button', { name: 'Play Take 2, AI-generated' })).toHaveAccessibleDescription('Gone.')
    expect(within(t1).getByRole('button', { name: 'Play Take 1, AI-generated' })).toHaveAccessibleDescription("There's no audio for Take 1 yet.")
    expect(t1).toHaveAttribute('aria-busy', 'true')
    expect(t1.querySelector('.take-stack__reason')).toBeNull()
  })

  it('a ready or absent state ignores message', () => {
    render(TakeStack, { props: { takes: [take(2, { state: 'ready', message: 'Hidden' }), take(1, { message: 'Hidden too' })] } })
    expect(screen.queryByText('Hidden')).toBeNull()
    expect(screen.queryByText('Hidden too')).toBeNull()
    for (const item of screen.getAllByRole('listitem')) expect(item).toHaveAccessibleDescription('')
  })

  it('row actions follow Use and Delete and precede problem actions, all through onaction, none without it', async () => {
    const spies = { onchoose: vi.fn(), ondelete: vi.fn(), onaction: vi.fn() }
    const row = take(1, {
      actions: [{ id: 'candidate', label: 'Make candidate', accessibleName: 'Make Take 1 a candidate' }, { id: 'again', label: 'Audition again' }],
      problem: { kind: 'uncertain', text: 'Unconfirmed.', actions: [{ id: 'check', label: 'Check again' }] },
    })
    const { rerender } = render(TakeStack, { props: { takes: [row], ...spies } })
    expect(screen.getAllByRole('button').map(nameOf)).toEqual([
      'Play Take 1, AI-generated', 'Use this take: Take 1, AI-generated', 'Delete Take 1, AI-generated', 'Make Take 1 a candidate', 'Audition again', 'Check again',
    ])
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Make Take 1 a candidate' }))
    expect(spies.onaction).toHaveBeenCalledExactlyOnceWith('t1', 'candidate')
    expect(spies.onchoose).not.toHaveBeenCalled()
    await rerender({ onaction: undefined })
    expect(screen.queryByRole('button', { name: 'Audition again' })).toBeNull()
  })

  it('Play in turn renders only with playInTurn and both callbacks, as a Tab stop before the list', async () => {
    const user = userEvent.setup()
    const handlers = turnHandlers()
    const { rerender } = render(TakeStack, { props: { takes: three(), playInTurn, onplayinturn: handlers.onplayinturn } })
    expect(screen.queryByRole('button', { name: 'Play in turn' })).toBeNull()
    await rerender({ onstopinturn: handlers.onstopinturn })
    const button = screen.getByRole('button', { name: 'Play in turn' })
    await user.tab()
    expect(document.activeElement).toBe(button)
    await user.tab()
    expect(document.activeElement).toBe(screen.getAllByRole('listitem')[0])
    await rerender({ playInTurn: null })
    expect(screen.queryByRole('button', { name: 'Play in turn' })).toBeNull()
  })

  it('Play in turn reports the playable rows in the host order with the gap, and is described by the caption', async () => {
    const user = userEvent.setup()
    const handlers = turnHandlers()
    const takes = [
      take(5, { state: 'busy', message: 'Speaking the line…' }),
      take(4),
      take(3, { state: 'expired', message: 'Expired after a day.' }),
      take(2, { playable: false }),
      take(1, { state: 'failed', message: 'Held.', playable: true }),
    ]
    render(TakeStack, { props: { takes, playInTurn, caption: 'Auditions are AI-generated.', ...handlers } })
    const button = screen.getByRole('button', { name: 'Play in turn' })
    expect(button).not.toHaveAttribute('aria-pressed')
    expect(button).toHaveAccessibleDescription('Auditions are AI-generated.')
    await user.click(button)
    expect(handlers.onplayinturn).toHaveBeenCalledExactlyOnceWith(['t4', 't1'], 500)
    expect(handlers.onstopinturn).not.toHaveBeenCalled()
  })

  it('while the host plays in turn the button reads its stop label and stops', async () => {
    const user = userEvent.setup()
    const handlers = turnHandlers()
    const { rerender } = render(TakeStack, { props: { takes: three(), playInTurn: { ...playInTurn, playing: true }, ...handlers } })
    await user.click(screen.getByRole('button', { name: 'Stop playing in turn' }))
    expect(handlers.onstopinturn).toHaveBeenCalledOnce()
    expect(handlers.onplayinturn).not.toHaveBeenCalled()
    await rerender({ playInTurn: { ...playInTurn, playing: true, stopLabel: 'Stop the reads' } })
    expect(screen.getByRole('button', { name: 'Stop the reads' })).not.toHaveAttribute('aria-pressed')
  })

  it('with nothing playable the button is disabled, described by why, and sends nothing; with no rows it is not rendered', async () => {
    const user = userEvent.setup()
    const handlers = turnHandlers()
    const takes = [take(2, { state: 'expired', message: 'Expired after a day.' }), take(1, { playable: false })]
    const { rerender } = render(TakeStack, { props: { takes, playInTurn, caption: 'Auditions are AI-generated.', ...handlers } })
    const button = screen.getByRole('button', { name: 'Play in turn' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAccessibleDescription('Nothing here can be played. Auditions are AI-generated.')
    expect(screen.getByText('Nothing here can be played.')).not.toBeVisible()
    await user.click(button)
    expect(handlers.onplayinturn).not.toHaveBeenCalled()
    await rerender({ takes: [] })
    expect(screen.queryByRole('button', { name: 'Play in turn' })).toBeNull()
    await rerender({ status: 'reading' })
    expect(screen.queryByRole('button', { name: 'Play in turn' })).toBeNull()
  })

  it('shows "length not known" as words in body type, with no dash and no hidden duplicate', () => {
    render(TakeStack, { props: { takes: [take(2, { durationMs: null }), take(1, { durationMs: Number.NaN })] } })
    for (const item of screen.getAllByRole('listitem')) {
      const words = within(item).getByText('length not known')
      expect(words).toHaveClass('take-stack__duration')
      expect(words).toHaveAttribute('data-none')
      expect(words).not.toHaveAttribute('aria-hidden')
      expect(item.textContent).not.toContain('–:––')
      expect(within(item).queryByText('Duration unknown')).toBeNull()
      expect(item).toHaveAccessibleDescription('')
    }
    const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/TakeStack.svelte`, 'utf8')
    expect(source).toMatch(/\.take-stack__duration\[data-none\]\s*\{[^}]*font-family:\s*inherit[^}]*font-style:\s*italic/)
  })

  it('the catalog carries an audition example: voice-named rows, meta, row actions, an expired row and Play in turn', () => {
    const entry = fixtures.find((f) => f.id === 'take-stack')
    const audition = entry.examples.find((example) => example.props.playInTurn)
    expect(audition).toBeDefined()
    expect(audition.props.playInTurn).toMatchObject({ label: 'Play in turn', gapMs: 500 })
    expect(audition.props.chosenId).toBeUndefined()
    expect(audition.props.onchoose).toBeUndefined()
    const rows = audition.props.takes
    expect(rows.every((row) => row.meta && row.chosen === undefined)).toBe(true)
    expect(rows.some((row) => row.actions?.length)).toBe(true)
    expect(rows.some((row) => row.state === 'expired')).toBe(true)
    render(TakeStack, { props: audition.props })
    expect(screen.getByRole('button', { name: 'Play in turn' })).toBeInTheDocument()
    expect(screen.queryByText('Chosen')).toBeNull()
  })
})
