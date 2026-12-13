import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import { tick } from 'svelte'
import CastWorkspaceFixture from './cast/CastWorkspaceFixture.svelte'

// Diagnostic local media/state only; these are not captured Engine DTOs.
function mediaFactory() {
  const media = []
  const createAudio = () => {
    const handlers = new Map(), saved = new Map()
    let resolve, reject
    const promise = new Promise((yes, no) => { resolve = yes; reject = no })
    const audio = {
      src: '', currentTime: 0, duration: NaN,
      pause: vi.fn(), load: vi.fn(), play: vi.fn(() => promise),
      removeAttribute: vi.fn(),
      addEventListener: (name, handler) => { handlers.set(name, handler); saved.set(name, handler) },
      removeEventListener: (name, handler) => { if (handlers.get(name) === handler) handlers.delete(name) },
      resolve, reject, handlers, saved,
    }
    media.push(audio)
    return audio
  }
  return { media, createAudio }
}

describe('controlled Cast workspace (#175)', () => {
  beforeEach(() => { vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400) })
  afterEach(() => { vi.restoreAllMocks() })
  it('uses actual shell/account/dock chrome and accepts sequential search without caret or focus changes', async () => {
    const voices = [{ id: 'a', name: 'Alpha', tone: 'Firm' }, { id: 'b', name: 'Beta', tone: 'Warm' }]
    const { container } = render(CastWorkspaceFixture, { props: { voices } })
    expect(container.querySelector('.ui-shell')).toBeInTheDocument()
    expect(container.querySelector('.dock')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Diagnostic account' })).toBeInTheDocument()
    const input = screen.getByRole('searchbox', { name: 'Search voices' })
    input.focus()
    await fireEvent.input(input, { target: { value: 'Al' } })
    await fireEvent.input(input, { target: { value: 'Alpha' } })
    expect(input).toHaveValue('Alpha')
    expect(input).toHaveFocus()
    expect(container.querySelectorAll('[data-ui-id^="voices.row."]')).toHaveLength(1)
    await fireEvent.keyDown(input, { key: 'Escape' })
    expect(input).toHaveValue('')
    expect(container.querySelectorAll('[data-ui-id^="voices.row."]')).toHaveLength(2)
  })

  it('retains host-confirmed search and results on rejected typing, Clear and Escape', async () => {
    const onfilter = vi.fn()
    const voices = [{ id: 'a', name: 'Alpha', tone: 'Firm' }, { id: 'b', name: 'Beta', tone: 'Warm' }]
    const { container, rerender } = render(CastWorkspaceFixture, { props: { voices, filter: { query: 'Alpha', facets: {} }, onfilter } })
    const input = screen.getByRole('searchbox', { name: 'Search voices' })
    await fireEvent.input(input, { target: { value: 'Beta' } })
    expect(input).toHaveValue('Alpha')
    expect(container.querySelectorAll('[data-ui-id^="voices.row."]')).toHaveLength(1)
    expect(container.querySelector('[data-ui-id="voices.row.a"]')).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: 'Clear search voices' }))
    await fireEvent.keyDown(input, { key: 'Escape' })
    expect(input).toHaveValue('Alpha')
    expect(onfilter.mock.calls.map(([filter]) => filter.query)).toEqual(['Beta', '', ''])
    await rerender({ filter: { query: 'Beta', facets: {} } })
    expect(input).toHaveValue('Beta')
    expect(container.querySelector('[data-ui-id="voices.row.b"]')).toBeInTheDocument()
  })

  it('Cmd F focuses voice search rather than a hidden chrome input, without hijacking editing', async () => {
    const onundo = vi.fn(), onuncast = vi.fn()
    render(CastWorkspaceFixture, { props: { voices: [{ id: 'a', name: 'Alpha' }], roles: [{ id: 'r', kind: 'character', name: 'Role', state: 'named', voice: { voiceId: 'a', name: 'Alpha', playable: false } }], onundo, onuncast } })
    const roles = screen.getByRole('grid', { name: 'Roles' })
    await fireEvent.keyDown(roles, { key: 'f', metaKey: true })
    const input = screen.getByRole('searchbox', { name: 'Search voices' })
    expect(input).toHaveFocus()
    await fireEvent.keyDown(input, { key: 'Backspace', metaKey: true })
    await fireEvent.keyDown(input, { key: 'z', metaKey: true })
    expect(onuncast).not.toHaveBeenCalled()
    expect(onundo).not.toHaveBeenCalled()
    await fireEvent.keyDown(roles, { key: 'Backspace', metaKey: true })
    await fireEvent.keyDown(roles, { key: 'z', metaKey: true })
    expect(onuncast).toHaveBeenCalledOnce()
    expect(onundo).toHaveBeenCalledOnce()
  })

  it('shares one owner across browser bar roles and summary without casting on listen', async () => {
    const { media, createAudio } = mediaFactory(), oncast = vi.fn()
    const voices = [
      { id: 'a', name: 'Voice A', tone: 'Firm', sampleURL: 'local-test:a' },
      { id: 'b', name: 'Voice B', tone: 'Warm', sampleURL: 'local-test:b' },
    ]
    const roles = [{ id: 'role', kind: 'character', name: 'Role', voice: { voiceId: 'b', name: 'Voice B', playable: true }, state: 'named', lines: 0 }]
    const { container, unmount } = render(CastWorkspaceFixture, { props: { voices, roles, createAudio, oncast } })
    const browser = screen.getByRole('grid', { name: 'Voices' })
    await fireEvent.click(browser.querySelector('[data-ui-id="voices.row.a"]'))
    expect(media).toHaveLength(0)
    await fireEvent.click(browser.querySelector('button[aria-label="Play Voice A\'s sample"]'))
    expect(media).toHaveLength(1)
    expect(oncast).not.toHaveBeenCalled()
    const old = media[0]
    await fireEvent.click(container.querySelector('[data-ui-id="cast-bar.current"] button'))
    expect(media).toHaveLength(2)
    expect(old.pause).toHaveBeenCalled()
    media[1].resolve()
    await tick()
    expect([...container.querySelectorAll('button[aria-label="Stop Voice B\'s sample"]')]).toHaveLength(4)
    old.resolve()
    await tick()
    for (const name of ['ended', 'error', 'timeupdate', 'loadedmetadata', 'waiting']) old.saved.get(name)?.()
    await tick()
    expect([...container.querySelectorAll('button[aria-label="Stop Voice B\'s sample"]')]).toHaveLength(4)
    expect(oncast).not.toHaveBeenCalled()
    expect(old.handlers.size).toBe(0)
    unmount()
    expect(media[1].pause).toHaveBeenCalled()
    expect(media[1].handlers.size).toBe(0)
  })
})
