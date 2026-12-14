import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { computeAccessibleName } from 'dom-accessibility-api'
import PerformTakesFixture from './perform/PerformTakesFixture.svelte'

// The Perform diagnostic host (#189): TakeStack on one real playback owner, with
// injected media so jsdom never decodes. The native check drives the same host in
// a browser with the bundled samples.
function fakeMedia() {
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
  return { media, createAudio }
}

// A host answer the test settles by hand: the window's choose request, in flight.
function deferredAnswers() {
  const calls = []
  const answer = vi.fn((id) => new Promise((resolve) => { calls.push({ id, resolve }) }))
  return { answer, calls }
}

const takes = [3, 2, 1].map((n) => ({
  id: `t${n}`, name: `Take ${n}`, accessibleName: `Take ${n}, AI-generated`, durationMs: 4358,
  direction: n === 2 ? '' : `Direction ${n}`, voice: 'Stored voice', playable: true, url: `local-test:take-${n}`,
}))
const nameOf = (element) => computeAccessibleName(element)
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

afterEach(() => { cleanup(); document.body.innerHTML = '' })

describe('Perform takes diagnostic host (#189)', () => {
  it('keyboard witness: Tab in, Space plays, ↓ moves, Return chooses once, and Chosen moves only on the answer', async () => {
    const user = userEvent.setup()
    const { media, createAudio } = fakeMedia()
    const { answer, calls } = deferredAnswers()
    render(PerformTakesFixture, { props: { takes, chosenId: 't1', createAudio, answer } })
    const items = screen.getAllByRole('listitem')
    expect(items.map(nameOf)).toEqual(['Take 3, AI-generated', 'Take 2, AI-generated', 'Take 1, AI-generated'])

    await user.tab()
    expect(document.activeElement).toBe(items[0])
    await user.keyboard(' ')
    expect(media.at(-1).src).toBe('local-test:take-3')
    expect(within(items[0]).getByRole('button', { name: 'Stop Take 3, AI-generated' })).toHaveAttribute('aria-pressed', 'true')

    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(items[1])
    expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1])
    await user.keyboard(' ')
    expect(media[0].pause).toHaveBeenCalled()
    expect(media.at(-1).src).toBe('local-test:take-2')
    expect(within(items[0]).getByRole('button', { name: 'Play Take 3, AI-generated' })).toHaveAttribute('aria-pressed', 'false')
    expect(within(items[1]).getByRole('button', { name: 'Stop Take 2, AI-generated' })).toHaveAttribute('aria-pressed', 'true')

    await user.keyboard('{Enter}')
    expect(answer).toHaveBeenCalledExactlyOnceWith('t2')
    expect(items[1]).toHaveAttribute('aria-busy', 'true')
    expect(items[1]).toHaveAccessibleDescription('Choosing…')
    await user.keyboard('{Enter}')
    expect(answer).toHaveBeenCalledOnce()
    expect(within(items[2]).getByText('Chosen')).toBeInTheDocument()
    expect(within(items[1]).queryByText('Chosen')).toBeNull()

    calls[0].resolve(true)
    await settle()
    expect(within(items[1]).getByText('Chosen')).toBeInTheDocument()
    expect(within(items[2]).queryByText('Chosen')).toBeNull()
    expect(items[1]).not.toHaveAttribute('aria-busy')
    expect(screen.getByRole('status')).toHaveTextContent('Take 2 is chosen.')
    // Choosing neither took focus nor stopped the take that was playing.
    expect(document.activeElement).toBe(items[1])
    expect(within(items[1]).getByRole('button', { name: 'Stop Take 2, AI-generated' })).toHaveAttribute('aria-pressed', 'true')

    // A refusal leaves Chosen where it was and says so.
    await user.keyboard('{ArrowDown}{Enter}')
    expect(answer).toHaveBeenLastCalledWith('t1')
    calls[1].resolve(false)
    await settle()
    expect(within(items[1]).getByText('Chosen')).toBeInTheDocument()
    expect(within(items[2]).queryByText('Chosen')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent("Take 1 wasn't chosen.")
    expect(document.activeElement).toBe(items[2])

    // Space on the playing take stops it through the owner.
    await user.keyboard('{ArrowUp} ')
    expect(within(items[1]).getByRole('button', { name: 'Play Take 2, AI-generated' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('keyboard witness: a blocked host shows and describes its reason, and Return sends nothing', async () => {
    const user = userEvent.setup()
    const { createAudio } = fakeMedia()
    const { answer } = deferredAnswers()
    const reason = 'Read the takes before choosing.'
    render(PerformTakesFixture, { props: { takes, chosenId: 't1', createAudio, answer, chooseReason: reason } })
    const items = screen.getAllByRole('listitem')
    await user.tab()
    expect(items[0]).toHaveAccessibleDescription(reason)
    expect(within(items[0]).getByText(reason)).toBeVisible()
    await user.keyboard('{Enter}{ArrowDown}{Enter}')
    expect(document.activeElement).toBe(items[1])
    await user.tab()
    await user.tab()
    expect(document.activeElement).toHaveAccessibleName('Use this take: Take 2, AI-generated')
    expect(document.activeElement).toHaveAccessibleDescription(reason)
    await user.keyboard('{Enter} ')
    expect(answer).not.toHaveBeenCalled()
  })

  it('a take with no URL says so through the owner, and unmount disposes it', async () => {
    const user = userEvent.setup()
    const { media, createAudio } = fakeMedia()
    const { unmount } = render(PerformTakesFixture, { props: { takes: [{ ...takes[0], url: '' }, takes[1]], createAudio, answer: async () => true } })
    await user.tab()
    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Play Take 3, AI-generated' })).toHaveAccessibleDescription("There's no take of Take 3 yet.")
    await user.keyboard('{ArrowDown} ')
    expect(media.at(-1).src).toBe('local-test:take-2')
    unmount()
    expect(media.at(-1).pause).toHaveBeenCalled()
  })
})
