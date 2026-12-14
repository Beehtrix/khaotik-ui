import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import VoiceBrowser from '@khaos-machine/khaotik-ui/components/svelte/VoiceBrowser.svelte'
import * as table from '@khaos-machine/khaotik-ui/components/svelte/lib/table.js'
import * as voiceFields from '@khaos-machine/khaotik-ui/components/svelte/lib/voice-fields.js'
import captured from '../data/voices.json'

// Cast legibility K6 (§3.4, M2): recomputes are counted above the measure cache.
vi.mock('@khaos-machine/khaotik-ui/components/svelte/lib/table.js', async (importOriginal) => {
  const mod = await importOriginal()
  return { ...mod, textTracks: vi.fn(mod.textTracks) }
})

const voices = [
  { id: 'z', name: 'Zed', tone: 'Warm', description: 'hidden description', accent: 'Local', tags: ['rare-tag'], sampleURL: 'test-media:z' },
  { id: 'a', name: 'Alpha', tone: 'Firm', language: 'English', sampleURL: 'test-media:a' },
  { id: 'n', name: 'No sample', tone: 'Firm', language: 'English' },
]
describe('VoiceBrowser (#175)', () => {
  // The voices table measures its rows (Cast legibility K6), so its window needs a viewport height.
  beforeEach(() => { vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400) })
  afterEach(() => { vi.restoreAllMocks() })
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

// #250: a host other than Cast (the Alpine Library) drops Cast's two columns and sets its own copy.
// Every default is Cast's, so Cast passes none of these props and draws what it drew before.
describe('VoiceBrowser host props (#250)', () => {
  beforeEach(() => { vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400) })
  afterEach(() => { vi.restoreAllMocks() })
  const headers = () => screen.getAllByRole('columnheader').map((h) => h.textContent?.trim().replace(/\s*[▴▾]$/, ''))
  const marks = { current: 'a', usedBy: { a: ['Role'] } }

  it('castColumns defaults to true: Current voice and Used in this story are drawn, and marks draw', () => {
    render(VoiceBrowser, { props: { voices, marks } })
    expect(headers()).toEqual(['Play', 'Current voice', 'Name', 'Tone', 'Used in this story'])
    expect(screen.getByRole('img', { name: 'Current voice' })).toBeInTheDocument()
    expect(screen.getByText('Role')).toBeInTheDocument()
  })

  it('castColumns false draws neither Cast column, and marks draw nothing', () => {
    render(VoiceBrowser, { props: { voices, marks, castColumns: false } })
    expect(headers()).toEqual(['Play', 'Name', 'Tone'])
    expect(screen.queryByRole('img', { name: 'Current voice' })).toBeNull()
    expect(screen.queryByText('Role')).toBeNull()
  })

  it('loadingLabel defaults to Cast copy and passes a host label to the table', async () => {
    const { rerender } = render(VoiceBrowser, { props: { status: { kind: 'loading' } } })
    expect(screen.getByRole('status')).toHaveTextContent('Reading the voices…')
    await rerender({ loadingLabel: 'Reading your voices…' })
    expect(screen.getByRole('status')).toHaveTextContent('Reading your voices…')
    expect(screen.queryByText('Reading the voices…')).toBeNull()
  })

  it('empty defaults to Cast copy; a host empty replaces it, but a filtered empty table still says No voices match.', async () => {
    const { rerender } = render(VoiceBrowser, { props: { voices: [] } })
    expect(screen.getByText('Engine offers no voices to cast.')).toBeInTheDocument()
    await rerender({ empty: 'Engine offers no voices.' })
    expect(screen.getByText('Engine offers no voices.')).toBeInTheDocument()
    expect(screen.queryByText('Engine offers no voices to cast.')).toBeNull()
    await rerender({ voices, query: 'absent' })
    expect(screen.getByText('No voices match.')).toBeInTheDocument()
    expect(screen.queryByText('Engine offers no voices.')).toBeNull()
  })

  // #250 decision §4: a count is drawn only once there is something to count, for every host.
  const count = (container) => container.querySelector('.voice-browser__count')
  it('draws no count while the first read has no rows', () => {
    const { container } = render(VoiceBrowser, { props: { voices: [], status: { kind: 'loading' } } })
    expect(count(container)).toBeNull()
    expect(screen.queryByText('0 of 0')).toBeNull()
  })
  it('keeps the count while a re-read holds rows', () => {
    const { container } = render(VoiceBrowser, { props: { voices, status: { kind: 'loading' } } })
    expect(count(container)).toHaveTextContent('3 of 3')
  })
  it('draws no count when a read failed with no rows, and keeps it when rows were kept', async () => {
    const { container, rerender } = render(VoiceBrowser, { props: { voices: [], status: { kind: 'failed', message: "Couldn't read the voices." } } })
    expect(count(container)).toBeNull()
    await rerender({ voices })
    expect(count(container)).toHaveTextContent('3 of 3')
  })
  it('says 0 of 0 once loaded and empty', () => {
    const { container } = render(VoiceBrowser, { props: { voices: [] } })
    expect(count(container)).toHaveTextContent('0 of 0')
  })
})

// Cast legibility K5 (#185): search covers what describes a voice, never its ids or URLs;
// the facets summarise by count.
describe('VoiceBrowser search scope and facet summary (Cast legibility K5)', () => {
  beforeEach(() => { vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400) })
  afterEach(() => { vi.restoreAllMocks() })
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

// Cast legibility K6: host-declared trait fields. The 30 captured Gemini TTS voices, with
// DIAGNOSTIC traits (D62/D74) laid over them: two Genders, three Age bands, a uniform Accent
// and Pitch, and three kinds of perceived-ethnicity label: labelled prebuilt voices (two
// free-text labels), unlabelled prebuilt voices, and designed voices labelled by Khaos.
// The labels are placeholders, not perceptions of these voices.
const ETHNICITY_NOTE = 'Labels describe how a voice sounds to a listener, or how Khaos designed it. Each voice\'s details give the source.'
const AGE_NOTE = 'Some ages are estimates. Each voice\'s details give the source.'
const gemini = captured.filter((voice) => voice.provider === 'Gemini TTS')
const traitVoices = gemini.map((voice, i) => ({
  ...voice,
  gender: i % 2 ? 'Male' : 'Female',
  ageBand: ['20s', '30s', '40s'][i % 3],
  pitch: 'Medium',
  ...(i >= 27 ? { ethnicity: 'Label gamma', ethnicitySource: 'designed by Khaos' } : i % 3 === 0 ? { ethnicity: 'Label alpha', ethnicitySource: 'labelled by listening, Dec 2026' } : i % 3 === 1 ? { ethnicity: 'Label beta', ethnicitySource: 'labelled by a model from the sample, Dec 2026' } : {}),
}))
const hostFields = [
  { key: 'tone', label: 'Tone', priority: 0, value: (v) => v.tone },
  { key: 'gender', label: 'Gender', priority: 2, value: (v) => v.gender },
  { key: 'age', label: 'Age', priority: 3, value: (v) => v.ageBand, note: AGE_NOTE },
  { key: 'accent', label: 'Accent', priority: 4, value: (v) => v.accent },
  { key: 'pitch', label: 'Pitch', priority: 6, value: (v) => v.pitch },
  { key: 'ethnicity', label: 'Perceived ethnicity', column: false, value: (v) => v.ethnicity, source: (v) => v.ethnicitySource, note: ETHNICITY_NOTE },
]

describe('VoiceBrowser host-declared fields (Cast legibility K6)', () => {
  /** @type {() => void} */
  let restore
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(2000)
    const ctx = { font: '', measureText: (/** @type {string} */ text) => ({ width: [...text].length * 7 }) }
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => /** @type {any} */ (ctx))
    restore = () => spy.mockRestore()
  })
  afterEach(() => { restore(); vi.restoreAllMocks() })
  const rows = (container) => [...container.querySelectorAll('[data-item]')]

  it('host fields set columns, facets and search; one distinct value draws no column or facet except Tone', async () => {
    expect(gemini).toHaveLength(30)
    const onfilter = vi.fn()
    const { container, rerender } = render(VoiceBrowser, { props: { voices: traitVoices, fields: hostFields, onfilter } })
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent?.trim().replace(/\s*[▴▾]$/, ''))).toEqual(['Play', 'Current voice', 'Name', 'Tone', 'Gender', 'Age', 'Used in this story'])
    for (const name of ['Play', 'Current voice']) expect(screen.getByRole('columnheader', { name }).querySelector('.visually-hidden')).toHaveTextContent(name)
    for (const name of ['Tone', 'Gender', 'Age', 'Perceived ethnicity']) expect(screen.getByRole('button', { name: new RegExp(`^${name}: Any$`) })).toBeInTheDocument()
    for (const name of ['Accent', 'Pitch']) {
      expect(screen.queryByRole('button', { name: new RegExp(`^${name}:`) })).toBeNull()
      expect(screen.queryByRole('columnheader', { name })).toBeNull()
    }
    expect(screen.queryByRole('columnheader', { name: 'Perceived ethnicity' })).toBeNull()
    // Facets follow field order.
    expect(screen.getAllByRole('button', { name: /^(Tone|Gender|Age|Perceived ethnicity): / }).map((b) => b.getAttribute('aria-label')?.split(':')[0])).toEqual(['Tone', 'Gender', 'Age', 'Perceived ethnicity'])

    await fireEvent.click(screen.getByRole('button', { name: 'Perceived ethnicity: Any' }))
    const menu = await screen.findByRole('menu')
    expect(screen.getAllByRole('menuitemcheckbox').map((item) => item.textContent?.trim())).toEqual(['Label alpha', 'Label beta', 'Label gamma'])
    const described = document.getElementById(menu.getAttribute('aria-describedby') ?? '')
    expect(described?.textContent).toBe(ETHNICITY_NOTE)
    expect(menu.contains(described)).toBe(false)

    expect(rows(container)).toHaveLength(30)
    await rerender({ facets: { ethnicity: ['Label alpha'] } })
    const alpha = traitVoices.filter((v) => v.ethnicity === 'Label alpha').map((v) => v.name).sort((a, b) => a.localeCompare(b))
    expect(rows(container).map((r) => r.querySelectorAll('[role="gridcell"]')[2].textContent?.trim())).toEqual(alpha)
    await rerender({ facets: {}, query: 'Label beta' })
    expect(rows(container)).toHaveLength(traitVoices.filter((v) => v.ethnicity === 'Label beta').length)
    await rerender({ query: 'Label gamma' })
    expect(rows(container)).toHaveLength(3)
  })

  it('a facet note is the menu description, outside the menu; the generic note keeps its text, and no note draws none (C11)', async () => {
    render(VoiceBrowser, { props: { voices: traitVoices, fields: hostFields } })
    const describedBy = async (name) => {
      await fireEvent.click(screen.getByRole('button', { name }))
      const menu = await screen.findByRole('menu')
      const id = menu.getAttribute('aria-describedby')
      const text = id ? document.getElementById(id)?.textContent : null
      await fireEvent.keyDown(menu, { key: 'Escape' })
      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
      return text
    }
    expect(await describedBy('Age: Any')).toBe(AGE_NOTE)
    expect(await describedBy('Gender: Any')).toBeNull()
  })

  it('draws a Tone column even when every voice has the same tone, but offers no one-value facet', () => {
    render(VoiceBrowser, { props: { voices: traitVoices.map((v) => ({ ...v, tone: 'Firm' })), fields: hostFields } })
    expect(screen.getByRole('columnheader', { name: 'Tone' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Tone:/ })).toBeNull()
  })

  it('a missing value is a blank cell; labels differing only in case stay distinct', async () => {
    const mixed = [{ id: 'a', name: 'A', tone: 'Firm', ethnicity: 'Label alpha' }, { id: 'b', name: 'B', ethnicity: 'label alpha' }, { id: 'c', name: 'C', tone: 'Warm' }]
    const { container } = render(VoiceBrowser, { props: { voices: mixed, fields: hostFields } })
    const toneOf = (id) => container.querySelector(`[data-ui-id="voice-browser.row.${id}"]`).querySelectorAll('[role="gridcell"]')[3].textContent?.trim()
    expect(toneOf('b')).toBe('')
    expect(screen.getByText('3 of 3')).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: 'Perceived ethnicity: Any' }))
    await screen.findByRole('menu')
    expect(screen.getAllByRole('menuitemcheckbox').map((item) => item.textContent?.trim())).toEqual(['label alpha', 'Label alpha'])
  })

  it('search with fields covers the name, the description and each searchable field only', () => {
    const quiet = hostFields.map((f) => (f.key === 'gender' ? { ...f, search: false } : f))
    for (const [query, count] of [['Achernar', 1], ['Gemini 2.5 Flash', 30], ['Male', 0], ['Label alpha', traitVoices.filter((v) => v.ethnicity === 'Label alpha').length], ['Gemini TTS', 0]]) {
      const { container, unmount } = render(VoiceBrowser, { props: { voices: traitVoices, fields: quiet, query } })
      expect([query, rows(container).length]).toEqual([query, count])
      unmount()
    }
  })

  it('measures floors over every voice: a query and a facet change re-measure nothing', async () => {
    vi.mocked(table.textTracks).mockClear()
    const { rerender } = render(VoiceBrowser, { props: { voices: traitVoices, fields: hostFields } })
    const grid = screen.getByRole('grid')
    await waitFor(() => expect(table.textTracks).toHaveBeenCalled())
    await new Promise((resolve) => requestAnimationFrame(resolve))
    const calls = vi.mocked(table.textTracks).mock.calls.length
    const tracks = grid.style.getPropertyValue('--table-cols')
    expect(tracks).toMatch(/minmax\(/)
    await rerender({ query: 'Label' })
    await rerender({ query: '', facets: { gender: ['Male'] } })
    await rerender({ facets: { gender: ['Male'], age: ['20s'] } })
    expect(vi.mocked(table.textTracks).mock.calls.length).toBe(calls)
    expect(grid.style.getPropertyValue('--table-cols')).toBe(tracks)
    expect(vi.mocked(table.textTracks).mock.calls.at(-1)[1]).toBe(traitVoices)
  })
})

// #228: grouped accents. The captured Gemini voices with DIAGNOSTIC accents and language
// codes laid over them (D62/D74): 16 labelled accents, each served under one language code.
// Spanish voices come first in catalog order, so a sort by name is visible; fr-FR has no
// group, so its accents sit under the ungrouped heading, after "Spanish".
const LANGUAGE_NAMES = { 'en-US': 'English', 'es-419': 'Spanish' }
const accentLabel = (k) => `Label accent ${String(k + 1).padStart(2, '0')}`
const accentLanguage = (k) => (k < 6 ? 'es-419' : k < 12 ? 'en-US' : 'fr-FR')
const accentVoices = gemini.slice(0, 16).map((voice, k) => ({ ...voice, accent: accentLabel(k), language: accentLanguage(k) }))
const accentField = { key: 'accent', label: 'Accent', priority: 4, value: (v) => v.accent, group: (v) => LANGUAGE_NAMES[v.language] }
const languageField = { key: 'language', label: 'Language', priority: 5, value: (v) => v.language }
const accentLabels = (from, to) => Array.from({ length: to - from }, (_, i) => accentLabel(from + i))

describe('VoiceBrowser grouped facets (#228)', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(2000)
    const ctx = { font: '', measureText: (/** @type {string} */ text) => ({ width: [...text].length * 7 }) }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => /** @type {any} */ (ctx))
  })
  afterEach(() => { vi.restoreAllMocks() })
  const frames2 = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const openFacet = async (name) => {
    await fireEvent.click(screen.getByRole('button', { name }))
    await frames2()
  }
  const groupNames = () => within(screen.getByRole('listbox')).queryAllByRole('group').map((group) => document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent?.trim())
  const valueNames = () => within(screen.getByRole('listbox')).getAllByRole('option').map((o) => o.textContent?.trim()).filter((name) => !['Any', 'Clear'].includes(name ?? ''))

  it('1. groups come from the accessor, sorted by name, the ungrouped last; a field with no group is flat', async () => {
    render(VoiceBrowser, { props: { voices: accentVoices, fields: [accentField, languageField] } })
    await openFacet('Accent: Any')
    expect(groupNames()).toEqual(['English', 'Spanish', 'Other'])
    const groups = within(screen.getByRole('listbox')).getAllByRole('group')
    expect(groups.map((group) => within(group).getAllByRole('option').map((o) => o.textContent?.trim()))).toEqual([accentLabels(6, 12), accentLabels(0, 6), accentLabels(12, 16)])
    await fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' })
    await frames2()

    await fireEvent.click(screen.getByRole('button', { name: 'Language: Any' }))
    const menu = await screen.findByRole('menu')
    expect(within(menu).queryAllByRole('group')).toEqual([])
    const facets = voiceFields.voiceFacets([accentField, languageField], accentVoices)
    expect(facets.find(({ field }) => field.key === 'language')).not.toHaveProperty('groups')
  })

  it('2. a value takes the group of its first voice in catalog order, even a blank one (Minor 5)', () => {
    const voices = [
      { id: '1', name: 'One', accent: 'Shared', language: 'es-419' },
      { id: '2', name: 'Two', accent: 'Shared', language: 'en-US' },
      { id: '3', name: 'Three', accent: 'Blank first', language: '' },
      { id: '4', name: 'Four', accent: 'Blank first', language: 'es-419' },
      { id: '5', name: 'Five', accent: 'Plain', language: 'en-US' },
    ]
    const [facet] = voiceFields.voiceFacets([accentField], voices)
    expect(facet.values).toEqual(['Blank first', 'Plain', 'Shared'])
    expect(facet.groups).toEqual([
      { label: 'English', options: ['Plain'] },
      { label: 'Spanish', options: ['Shared'] },
      { label: 'Other', options: ['Blank first'] },
    ])
    const [named] = voiceFields.voiceFacets([{ ...accentField, ungrouped: 'Unlisted' }], voices)
    expect(named.groups?.at(-1)).toEqual({ label: 'Unlisted', options: ['Blank first'] })
  })

  it('3. a facet\'s options stay the whole catalog while another facet narrows it', async () => {
    render(VoiceBrowser, { props: { voices: accentVoices, fields: [accentField, languageField], facets: { language: ['es-419'] } } })
    expect(screen.getByText('6 of 16')).toBeInTheDocument()
    await openFacet('Accent: Any')
    expect(valueNames()).toEqual([...accentLabels(6, 12), ...accentLabels(0, 6), ...accentLabels(12, 16)])
  })

  it('4. a field\'s filterLabel, noMatch and matchCount reach its FacetMenu', async () => {
    const user = userEvent.setup()
    const copy = { ...accentField, filterLabel: 'Filter accents', noMatch: 'No accents match.', matchCount: (n) => `${n} accents` }
    render(VoiceBrowser, { props: { voices: accentVoices, fields: [copy] } })
    await openFacet('Accent: Any')
    const field = screen.getByRole('combobox', { name: 'Filter accents' })
    expect(field).toHaveFocus()
    await user.keyboard('zzz')
    expect(screen.getByRole('option', { name: 'No accents match.' })).toHaveAttribute('aria-disabled', 'true')
    await new Promise((resolve) => setTimeout(resolve, 550))
    expect(document.querySelector('[role="status"]')?.textContent).toBe('No accents match.')
    await user.clear(field)
    await user.keyboard('label')
    await new Promise((resolve) => setTimeout(resolve, 550))
    expect(document.querySelector('[role="status"]')?.textContent).toBe('16 accents')
  })

  it('5. a field with a group accessor but no nonblank group gets no groups, and its facet is flat', async () => {
    const blank = { ...accentField, group: () => '  ' }
    const [facet] = voiceFields.voiceFacets([blank], accentVoices)
    expect(facet).not.toHaveProperty('groups')
    render(VoiceBrowser, { props: { voices: accentVoices, fields: [blank] } })
    await openFacet('Accent: Any')
    expect(within(screen.getByRole('listbox')).queryAllByRole('group')).toEqual([])
    expect(valueNames()).toEqual(accentLabels(0, 16))
  })
})

describe('voiceColumns (Cast legibility K6, pure)', () => {
  const varied = [
    { id: 'a', name: 'A', tone: 'Firm', gender: 'Female', age: '20s', accent: 'Dublin English', language: 'English', pitch: 'Low' },
    { id: 'b', name: 'B', tone: 'Warm', gender: 'Male', age: '30s', accent: 'General American', language: 'Korean', pitch: 'High' },
  ]
  const fields = [
    { key: 'tone', label: 'Tone', priority: 0, value: (v) => v.tone },
    { key: 'gender', label: 'Gender', priority: 2, value: (v) => v.gender },
    { key: 'age', label: 'Age', priority: 3, value: (v) => v.age },
    { key: 'accent', label: 'Accent', priority: 4, value: (v) => v.accent },
    { key: 'language', label: 'Language', priority: 5, value: (v) => v.language },
    { key: 'pitch', label: 'Pitch', priority: 6, value: (v) => v.pitch },
  ]

  it('drops Pitch, Language, Accent, Age, Gender, then Used; Play, Current, Name and Tone stay (C3)', () => {
    const columns = voiceFields.voiceColumns(fields, varied, {})
    expect(columns.map((c) => c.key)).toEqual(['play', 'current', 'name', 'tone', 'gender', 'age', 'accent', 'language', 'pitch', 'used'])
    expect(columns.filter((c) => c.labelHidden).map((c) => c.label)).toEqual(['Play', 'Current voice'])
    expect(columns.find((c) => c.key === 'name')).toMatchObject({ fit: 'fill', width: 'minmax(120px, 1fr)' })
    expect(columns.find((c) => c.key === 'used')).toMatchObject({ fit: 'fill', width: 'minmax(120px, 1fr)', priority: 1 })
    for (const key of ['tone', 'gender', 'pitch']) expect(columns.find((c) => c.key === key)?.fit).toBe('content')
    // Stubbed textTracks floors: 60px for every trait.
    const stubbed = columns.map((c) => (c.fit === 'content' ? { ...c, width: 'minmax(60px, 80px)' } : c))
    const keys = (width) => table.fitColumns(stubbed, width).map((c) => c.key)
    // 32 + 24 + 120 + 6 × 60 + 120 = 656.
    expect(keys(656)).toHaveLength(10)
    const drops = []
    let shown = keys(656)
    for (let width = 656; width > 150; width -= 1) {
      const now = keys(width)
      for (const key of shown) if (!now.includes(key)) drops.push(key)
      shown = now
    }
    expect(drops).toEqual(['pitch', 'language', 'accent', 'age', 'gender', 'used'])
    expect(shown).toEqual(['play', 'current', 'name', 'tone'])
  })

  it('applies the 2-or-more rule to every positive-priority field, never to Tone; column false draws no column', () => {
    const uniform = varied.map((v) => ({ ...v, accent: 'General American', tone: 'Firm' }))
    const keys = voiceFields.voiceColumns([...fields, { key: 'ethnicity', label: 'Perceived ethnicity', column: false, value: (v) => v.id }], uniform, {}).map((c) => c.key)
    expect(keys).toContain('tone')
    expect(keys).not.toContain('accent')
    expect(keys).not.toContain('ethnicity')
  })

  it('castColumns defaults to true; false leaves out current and used, whatever marks say (#250)', () => {
    const marks = { current: 'a', usedBy: { a: ['Role'] } }
    expect(voiceFields.voiceColumns(fields, varied, marks).map((c) => c.key)).toEqual(['play', 'current', 'name', 'tone', 'gender', 'age', 'accent', 'language', 'pitch', 'used'])
    expect(voiceFields.voiceColumns(fields, varied, marks, { castColumns: true }).map((c) => c.key)).toEqual(['play', 'current', 'name', 'tone', 'gender', 'age', 'accent', 'language', 'pitch', 'used'])
    expect(voiceFields.voiceColumns(fields, varied, marks, { castColumns: false }).map((c) => c.key)).toEqual(['play', 'name', 'tone', 'gender', 'age', 'accent', 'language', 'pitch'])
  })

  it('with no fields, today’s five apply', () => {
    expect(voiceFields.DEFAULT_VOICE_FIELDS.map((f) => [f.key, f.label, f.priority])).toEqual([['tone', 'Tone', 0], ['gender', 'Gender', 2], ['ageRange', 'Age', 3], ['accent', 'Accent', 4], ['language', 'Language', 5]])
  })
})
