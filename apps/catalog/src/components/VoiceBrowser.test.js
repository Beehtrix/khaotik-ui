import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import VoiceBrowser from '@khaos-machine/khaotik-ui/components/svelte/VoiceBrowser.svelte'

const voices = [
  { id: 'z', name: 'Zed', tone: 'Warm', description: 'hidden description', accent: 'Local', tags: ['rare-tag'], sampleURL: 'test-media:z' },
  { id: 'a', name: 'Alpha', tone: 'Firm', language: 'English', sampleURL: 'test-media:a' },
  { id: 'n', name: 'No sample', tone: 'Firm', language: 'English' },
]
describe('VoiceBrowser (#175)', () => {
  it('sorts by name; selection/listening never opens, writes or optimistically selects', async () => {
    const onselect = vi.fn(), onopen = vi.fn(), onplay = vi.fn()
    const { container } = render(VoiceBrowser, { props: { voices, onselect, onopen, onplay, selected: 'z', marks: { current: 'a', usedBy: { a: ['Role'] } } } })
    expect([...container.querySelectorAll('[data-item]')].map((row) => row.getAttribute('data-ui-id'))).toEqual(['voice-browser.row.a', 'voice-browser.row.n', 'voice-browser.row.z'])
    await fireEvent.click(container.querySelector('[data-ui-id="voice-browser.row.a"]'))
    expect(onselect).toHaveBeenLastCalledWith('a')
    expect(container.querySelector('[data-ui-id="voice-browser.row.a"]')).toHaveAttribute('aria-selected', 'false')
    await fireEvent.click(screen.getByRole('button', { name: "Play Alpha's sample" }))
    expect(onplay).toHaveBeenCalledWith('a', { alt: false })
    expect(onselect).toHaveBeenCalledTimes(1)
    expect(onopen).not.toHaveBeenCalled()
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'Enter' })
    expect(onopen).toHaveBeenLastCalledWith('z')
    expect(screen.getByRole('img', { name: 'Current voice' })).toBeInTheDocument()
    expect(screen.getByText('Role')).toBeInTheDocument()
  })
  it('typeahead matches voice names even with Play as the first column; modified arrows escape', async () => {
    const onselect = vi.fn(), onplay = vi.fn()
    render(VoiceBrowser, { props: { voices, selected: 'a', onselect, onplay } })
    const grid = screen.getByRole('grid')
    await fireEvent.keyDown(grid, { key: 'z' })
    expect(onselect).toHaveBeenLastCalledWith('z')
    expect(await fireEvent.keyDown(grid, { key: 'ArrowDown', altKey: true })).toBe(true)
    await fireEvent.keyDown(grid, { key: ' ', altKey: true })
    expect(onplay).toHaveBeenLastCalledWith('a', { alt: true })
    await fireEvent.keyDown(grid, { key: ' ' })
    expect(onplay).toHaveBeenLastCalledWith('a', { alt: false })
  })
  it.each(['hidden description', 'rare-tag', 'Local'])('searches every descriptive field, including hidden/dropped fields: %s', (query) => {
    const { container } = render(VoiceBrowser, { props: { voices, query } })
    expect(container.querySelectorAll('[data-item]')).toHaveLength(1)
    expect(container.querySelector('[data-item]')).toHaveTextContent('Zed')
  })
  it('offers only supplied nonempty facets with at least two distinct values; filters stay controlled', async () => {
    const onfilter = vi.fn()
    render(VoiceBrowser, { props: { voices, onfilter } })
    expect(screen.getByRole('button', { name: 'Tone: Any' })).toBeInTheDocument()
    for (const name of ['Language', 'Accent', 'Age', 'Gender']) expect(screen.queryByRole('button', { name: new RegExp(`^${name}:`) })).toBeNull()
    const search = screen.getByRole('searchbox', { name: 'Search voices' })
    await fireEvent.input(search, { target: { value: 'Zed' } })
    expect(onfilter).toHaveBeenLastCalledWith({ query: 'Zed', facets: {} })
    expect(search).toHaveValue('')
  })
  it('distinguishes loading, failed, empty, filtered empty and missing samples', async () => {
    const onfilter = vi.fn(), onretry = vi.fn()
    const { rerender } = render(VoiceBrowser, { props: { status: { kind: 'loading' }, onfilter, onretry } })
    expect(screen.getByRole('status')).toHaveTextContent('Reading the voices…')
    await rerender({ status: { kind: 'failed', message: "Couldn't read the voices. Host answer" } })
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't read the voices. Host answer")
    await fireEvent.click(screen.getByRole('button', { name: 'Try again' })); expect(onretry).toHaveBeenCalledOnce()
    await rerender({ status: { kind: 'loaded' } })
    expect(screen.getByText('Engine offers no voices to cast.')).toBeInTheDocument()
    await rerender({ voices, query: 'absent' })
    expect(screen.getByText('No voices match.')).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onfilter).toHaveBeenLastCalledWith({ query: '', facets: {} })
    await rerender({ voices: [{ id: 'n', name: 'No sample', tone: 'Firm' }], query: '' })
    expect(screen.getByText("Engine has no voice samples yet, so voices can't be heard here.")).toBeInTheDocument()
  })
})

// Cast legibility K5 (#185): search covers what describes a voice, never its ids or URLs;
// the facets summarise by count.
describe('VoiceBrowser search scope and facet summary (Cast legibility K5)', () => {
  const sampled = [
    { id: 'voice-zed', providerId: 'prov-42', name: 'Zed', tone: 'Warm', provider: 'Gemini', qualityTier: 'standard', sampleURL: 'https://test-media.example/zed.wav' },
    { id: 'voice-alpha', name: 'Alpha', tone: 'Firm', sampleURL: 'https://test-media.example/alpha.wav' },
  ]
  it('search covers every descriptive field but never ids or URLs', () => {
    for (const query of ['test-media', 'https', 'voice-zed', 'prov-42']) {
      const { container, unmount } = render(VoiceBrowser, { props: { voices: sampled, query } })
      expect(container.querySelectorAll('[data-item]')).toHaveLength(0)
      unmount()
    }
    for (const query of ['Gemini', 'standard']) {
      const { container, unmount } = render(VoiceBrowser, { props: { voices: sampled, query } })
      expect(container.querySelectorAll('[data-item]')).toHaveLength(1)
      unmount()
    }
  })

  it('summarises a facet by count once three values are chosen', () => {
    const toned = [...voices, { id: 'b', name: 'Beta', tone: 'Bright' }]
    render(VoiceBrowser, { props: { voices: toned, facets: { tone: ['Bright', 'Firm', 'Warm'] } } })
    expect(screen.getByRole('button', { name: 'Tone: 3 chosen: Bright, Firm, Warm' })).toHaveTextContent('Tone: 3 chosen')
  })
})
