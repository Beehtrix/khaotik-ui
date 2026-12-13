import { describe, it, expect, vi } from 'vitest'
import { createRawSnippet } from 'svelte'
import { render, screen, fireEvent, within } from '@testing-library/svelte'
import CharacterAliases from '@khaos-machine/khaotik-ui/components/svelte/CharacterAliases.svelte'
import CharacterAnalysis from '@khaos-machine/khaotik-ui/components/svelte/CharacterAnalysis.svelte'
import CharacterMentions from '@khaos-machine/khaotik-ui/components/svelte/CharacterMentions.svelte'
import CharacterRecordings from '@khaos-machine/khaotik-ui/components/svelte/CharacterRecordings.svelte'
import CharacterDetail from '@khaos-machine/khaotik-ui/components/svelte/CharacterDetail.svelte'
import CharacterSide from '@khaos-machine/khaotik-ui/components/svelte/CharacterSide.svelte'
import CharacterTable from '@khaos-machine/khaotik-ui/components/svelte/CharacterTable.svelte'
import { aliasGroups } from '@khaos-machine/khaotik-ui/components/svelte/lib/character-aliases.js'
import { sceneGroup } from '@khaos-machine/khaotik-ui/components/svelte/lib/recordings.js'
import destination from '../data/characters-destination.json'
import { analysis as engineAnalysis, characterItems, characters as engineCharacters } from '../engine-capture.js'

// Khaos App's Characters panes, moved into the kit (catalog app-coverage plan, T2). Each is
// checked for the callbacks it reports and for its empty state; the host's models stay in the
// app. The alias and mention cases are the app's, re-hosted on props.

const STEEL = {
  id: 'character_steel',
  name: 'STEEL',
  aliases: ['STEEL', 'DICK STEEL', 'Dickie', 'MR. STEEL'],
  authoredAliases: ['Dickie'],
  introducedAliases: ['DICK STEEL'],
}
/** @param {string} id @param {number} lineNumber @param {string} lineText */
const mention = (id, lineNumber, lineText) => ({ id, name: 'Dickie', sceneId: 'scene_2', lineNumber, lineText })
const M1 = mention('appear_1', 12, 'Dickie lights a cigarette.')
const M2 = mention('ref_2', 30, 'Ask Dickie where he was.')
const M3 = mention('ref_3', 44, 'Dickie, BRICK’s kid brother, waves.')
const CAST = [
  { id: 'character_steel', name: 'STEEL' },
  { id: 'character_brick', name: 'BRICK' },
]
/** @param {typeof M1[]} mentions */
const strandedWith = (mentions) => ({ characterId: STEEL.id, characterName: 'STEEL', alias: 'Dickie', mentions })

describe('aliasGroups', () => {
  it("splits the names by who asserted them; the rest are the engine's, and the character's own name is not repeated", () => {
    expect(aliasGroups(STEEL)).toEqual({ authored: ['Dickie'], introduced: ['DICK STEEL'], other: ['MR. STEEL'] })
  })

  it('reads a row without the RFC 0097 fields as no authored or introduced aliases', () => {
    expect(aliasGroups({ id: 'c', name: 'ALMA' })).toEqual({ authored: [], introduced: [], other: [] })
  })
})

describe('CharacterAliases', () => {
  const section = () => within(screen.getByRole('region', { name: 'Aliases' }))

  it('offers Remove on an authored alias, "Not this character" on an introduced one, and nothing on the others', () => {
    render(CharacterAliases, { props: { character: STEEL, characters: CAST } })
    expect(section().getByRole('button', { name: 'Remove “Dickie”' })).toBeInTheDocument()
    expect(section().getByRole('button', { name: 'Not this character: “DICK STEEL”' })).toBeInTheDocument()
    expect(section().getByText('MR. STEEL')).toBeInTheDocument()
    expect(section().queryByRole('button', { name: /MR\. STEEL/ })).toBeNull()
  })

  it('confirms a removal naming the alias and the character, then reports it', async () => {
    const onRemove = vi.fn(() => true)
    render(CharacterAliases, { props: { character: STEEL, characters: CAST, onRemove } })
    await fireEvent.click(section().getByRole('button', { name: 'Remove “Dickie”' }))
    const dialog = await screen.findByRole('alertdialog').catch(() => screen.getByRole('dialog'))
    expect(within(dialog).getByText('Remove “Dickie” from STEEL?')).toBeInTheDocument()
    expect(within(dialog).getByText(/Mentions already matched stay matched/)).toBeInTheDocument()
    expect(onRemove).not.toHaveBeenCalled()
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Remove' }))
    await vi.waitFor(() => expect(onRemove).toHaveBeenCalledWith('Dickie', 'authored'))
  })

  it('reports an added alias', async () => {
    const onAdd = vi.fn()
    render(CharacterAliases, { props: { character: STEEL, characters: CAST, onAdd } })
    await fireEvent.click(screen.getByRole('button', { name: 'Edit Add an alias' }))
    await fireEvent.input(screen.getByRole('textbox'), { target: { value: 'Dick' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await vi.waitFor(() => expect(onAdd).toHaveBeenCalledWith('Dick'))
  })

  it('lists each mention a removed alias matched, with its line, and reports a move of the ones chosen', async () => {
    const onMove = vi.fn()
    render(CharacterAliases, { props: { character: STEEL, characters: CAST, stranded: strandedWith([M1, M2, M3]), onMove } })
    const list = within(screen.getByRole('group', { name: 'Mentions matched through “Dickie”' }))
    expect(list.getAllByRole('checkbox')).toEqual([M1, M2, M3].map((m) => list.getByRole('checkbox', { name: m.lineText })))
    expect(screen.getByRole('button', { name: 'Move 0 mentions' })).toHaveAttribute('aria-disabled', 'true')
    await fireEvent.click(list.getByRole('checkbox', { name: M3.lineText }))
    await fireEvent.click(screen.getByRole('button', { name: /^Move to/ }))
    expect(screen.queryByRole('menuitemradio', { name: 'STEEL', hidden: true })).toBeNull()
    expect(screen.getByRole('menuitemradio', { name: 'A new character', hidden: true })).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('menuitemradio', { name: 'BRICK', hidden: true }))
    await fireEvent.click(screen.getByRole('button', { name: 'Move 1 mention' }))
    const dialog = await screen.findByRole('alertdialog').catch(() => screen.getByRole('dialog'))
    expect(within(dialog).getByText('Move 1 mention of “Dickie” to BRICK?')).toBeInTheDocument()
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Move' }))
    await vi.waitFor(() => expect(onMove).toHaveBeenCalledWith(['ref_3'], { kind: 'existing', characterId: 'character_brick' }, 'BRICK'))
  })

  it('announces each mention as checked or not, by its line', async () => {
    render(CharacterAliases, { props: { character: STEEL, characters: CAST, stranded: strandedWith([M1, M2]) } })
    const row = screen.getByRole('checkbox', { name: M2.lineText })
    expect(row).not.toBeChecked()
    await fireEvent.click(row)
    await vi.waitFor(() => expect(screen.getByRole('checkbox', { name: M2.lineText })).toBeChecked())
    expect(screen.getByRole('checkbox', { name: M1.lineText })).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Move 1 mention' })).toBeInTheDocument()
  })

  it('selects every listed mention at once, and reports leaving them', async () => {
    const onLeave = vi.fn()
    render(CharacterAliases, { props: { character: STEEL, characters: CAST, stranded: strandedWith([M1, M2]), onLeave } })
    await fireEvent.click(screen.getByRole('button', { name: 'Select all' }))
    expect(screen.getByRole('button', { name: 'Move 2 mentions' })).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: 'Leave them' }))
    expect(onLeave).toHaveBeenCalledOnce()
  })

  it("shows no stranded mentions that are another character's", () => {
    render(CharacterAliases, { props: { character: STEEL, characters: CAST, stranded: { ...strandedWith([M1]), characterId: 'character_brick' } } })
    expect(screen.queryByRole('group', { name: /Mentions matched through/ })).toBeNull()
  })

  it('is empty for a character with no aliases: only the field to add one', () => {
    render(CharacterAliases, { props: { character: { id: 'c', name: 'ALMA' } } })
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.getByRole('button', { name: 'Edit Add an alias' })).toBeInTheDocument()
  })
})

describe('CharacterMentions', () => {
  const ROWS = [
    { wording: 'Des', count: 2, sceneIds: ['scene_1', 'scene_2'] },
    { wording: 'my husband', count: 1, sceneIds: ['scene_1'] },
  ]
  const loaded = { kind: 'loaded', mentions: ROWS }

  it('lists one row per wording with its count and scene count', () => {
    render(CharacterMentions, { props: { read: loaded, characterName: 'DESMOND' } })
    expect(screen.getByRole('button', { name: 'Des' })).toBeInTheDocument()
    expect(screen.getByText('2 mentions · 2 scenes')).toBeInTheDocument()
    expect(screen.getByText('1 mention · 1 scene')).toBeInTheDocument()
  })

  it('reports a chosen wording, and null when the chosen one is chosen again', async () => {
    const onselect = vi.fn()
    const { rerender } = render(CharacterMentions, { props: { read: loaded, characterName: 'DESMOND', onselect } })
    await fireEvent.click(screen.getByRole('button', { name: 'Des' }))
    expect(onselect).toHaveBeenLastCalledWith('Des')
    await rerender({ read: loaded, characterName: 'DESMOND', onselect, selected: 'Des' })
    expect(screen.getByRole('button', { name: 'Des' })).toHaveAttribute('aria-current', 'true')
    await fireEvent.click(screen.getByRole('button', { name: 'Des' }))
    expect(onselect).toHaveBeenLastCalledWith(null)
  })

  it('offers nothing to bind: binding stays in Review', () => {
    render(CharacterMentions, { props: { read: { kind: 'loaded', mentions: [] }, characterName: 'DESMOND' } })
    expect(screen.getByText(/No line names DESMOND through a bound mention yet/)).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it("says the engine's words when the mentions cannot be read", () => {
    render(CharacterMentions, { props: { read: { kind: 'failed', message: 'NOT_FOUND: no such package' } } })
    expect(screen.getByText(/NOT_FOUND: no such package/)).toBeInTheDocument()
  })
})

describe('CharacterRecordings', () => {
  const recordings = destination.focus.recordings

  it("groups the captured recordings by scene and reports the one activated", async () => {
    const onRevealRecording = vi.fn()
    render(CharacterRecordings, { props: { read: { kind: 'loaded', recordings }, characterName: 'Madison', onRevealRecording } })
    const grid = screen.getByRole('grid', { name: 'Recordings of Madison' })
    expect(within(grid).getAllByText(sceneGroup(recordings[0])).length).toBeGreaterThan(0)
    await fireEvent.click(within(grid).getAllByText(recordings[0].line.text)[0])
    expect(onRevealRecording).toHaveBeenCalled()
  })

  it('says why the recordings could not be read', () => {
    render(CharacterRecordings, { props: { read: { kind: 'failed', message: 'NOT_FOUND' } } })
    expect(screen.getByText('Recordings could not be read')).toBeInTheDocument()
  })

  it('is empty for a character with no recordings', () => {
    render(CharacterRecordings, { props: { read: { kind: 'loaded', recordings: [] }, characterName: 'Madison' } })
    expect(screen.getByText('Madison has no recordings.')).toBeInTheDocument()
  })
})

// Engine's captured character analysis (`GET /v0/stories/{id}/analysis`, `characters[]`), as sent.
const engineMadison = /** @type {(typeof engineAnalysis.characters)[number]} */ (engineAnalysis.characters.find((c) => c.name === 'MADISON'))

describe('CharacterAnalysis', () => {
  it("draws the captured analysis's readings, ties included", () => {
    render(CharacterAnalysis, { props: { analysis: engineMadison.analysis, madeBy: engineMadison.madeBy } })
    for (const title of ['Story', 'Arc', 'Relationships', 'Appearance', 'Voice', 'Ties']) expect(screen.getByText(title)).toBeInTheDocument()
  })

  it("says who made it from Engine's madeBy: the model and provider, and no row Engine does not serve", () => {
    render(CharacterAnalysis, { props: { analysis: engineMadison.analysis, madeBy: engineMadison.madeBy } })
    const made = within(/** @type {HTMLElement} */ (document.querySelector('[data-ui-id="story.character.analysis.provenance"]')))
    expect(made.getByText('deepseek/deepseek-v4.1-flash · Parasail')).toBeInTheDocument()
    for (const label of ['Process', 'Fingerprint']) expect(made.queryByText(label)).toBeNull()
    expect(made.queryByText(engineMadison.madeBy.run)).toBeNull()
  })

  it('draws no Made by section without madeBy', () => {
    render(CharacterAnalysis, { props: { analysis: engineMadison.analysis } })
    expect(screen.getByText('Story')).toBeInTheDocument()
    expect(screen.queryByText('Made by')).toBeNull()
  })

  it("draws every captured character's analysis", () => {
    for (const entry of engineAnalysis.characters) {
      const { unmount } = render(CharacterAnalysis, { props: { analysis: entry.analysis, madeBy: entry.madeBy } })
      expect(screen.getByText('Made by'), entry.name).toBeInTheDocument()
      unmount()
    }
  })

  it('draws nothing for no analysis, or one in a shape the engine no longer writes', () => {
    const { container } = render(CharacterAnalysis, { props: { analysis: { profile: {} } } })
    expect(container.querySelector('.ui-character-analysis')).toBeNull()
  })

  it('is empty for an analysis that says nothing: only its standing sections', () => {
    render(CharacterAnalysis, { props: { analysis: { story: {}, casting: {} } } })
    expect(screen.getByText('Story')).toBeInTheDocument()
    expect(screen.queryByText('Ties')).toBeNull()
  })
})

const desmond = { id: 'chr_des', name: 'DESMOND', dialogue_lines: 299, scene_count: 31, percentage: 28.4, mentionedSceneIds: ['s1', 's2'], scenes: ['s1'], origin: 'parsed' }

describe('CharacterTable', () => {
  /** The header cells' text, in order. */
  const headerCells = () => screen.getAllByRole('columnheader').map((h) => h.textContent?.trim() ?? '')

  // #139, D-7: An is drawn only when the host passes `standings`, as Voice is drawn only with
  // `readiness`. Engine sends no standing for a character.
  it('keeps labels wrapping in a narrow pane, and draws no An column without standings', () => {
    const { container } = render(CharacterTable, { props: { characters: [desmond], castings: [] } })
    expect(screen.getByRole('grid', { name: 'Characters' })).toHaveClass('table--wrap')
    expect(headerCells()).toEqual(['Name', 'Lines', 'In or named in', 'Found'])
    expect(container.querySelector('.mark')).toBeNull()
  })

  it('draws the An column when the host passes standings, even an empty map', () => {
    render(CharacterTable, { props: { characters: [desmond], castings: [], standings: {} } })
    expect(headerCells()).toEqual(['Name', 'Lines', 'In or named in', 'Found', 'An'])
  })

  it("marks each character's standing the host passes under An", () => {
    // jsdom lays nothing out; give the body room for the row, so it is not windowed away.
    const height = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400)
    const { container } = render(CharacterTable, { props: { characters: [desmond], castings: [], standings: { [desmond.id]: { state: 'stale' } } } })
    height.mockRestore()
    const row = /** @type {HTMLElement} */ (container.querySelector(`[data-ui-id="story.characters.row.${desmond.id}"]`))
    const at = headerCells().indexOf('An')
    const mark = within(row).getAllByRole('gridcell')[at]?.querySelector('.mark')
    expect(mark?.getAttribute('data-state')).toBe('stale')
    expect(mark?.textContent?.trim()).toBe('Analysis stale')
  })

  it('sorts by An, a character with no standing reading as blank', async () => {
    const alma = { id: 'chr_alma', name: 'ALMA', lines: 2, scenes: 1, origin: 'parsed' }
    const height = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400)
    const { container } = render(CharacterTable, { props: { characters: [desmond, alma], castings: [], standings: { [desmond.id]: { state: 'stale' } } } })
    height.mockRestore()
    const order = () => [...container.querySelectorAll('.table__body [data-ui-id^="story.characters.row."]')].map((r) => r.getAttribute('data-ui-id')?.split('.').pop())
    await fireEvent.click(/** @type {HTMLElement} */ (screen.getByRole('columnheader', { name: 'An' }).querySelector('button')))
    expect(order()).toEqual([alma.id, desmond.id])
    await fireEvent.click(/** @type {HTMLElement} */ (screen.getByRole('columnheader', { name: 'An' }).querySelector('button')))
    expect(order()).toEqual([desmond.id, alma.id])
  })

  // #111, D-8: the Narrator row is pinned only for a host that casts, which passes
  // `narratorCast`. Without it the row would lead to an inspector with nothing to do.
  it('pins no Narrator row without narratorCast, so a story with no characters shows the empty state alone', () => {
    const { container } = render(CharacterTable, { props: { characters: [], castings: [] } })
    expect(container.querySelector('.table__body')?.textContent).toBe('This story has no characters.')
    expect(container.querySelector('[data-ui-id="story.characters.row.@narrator"]')).toBeNull()
    expect(container.querySelector('.table__pinned [role="row"]')).toBeNull()
  })

  it('never reports the Narrator without narratorCast, by key or by filter', async () => {
    const onselect = vi.fn()
    const props = { characters: [desmond], castings: [], selected: desmond.id, onselect }
    const { container, rerender } = render(CharacterTable, { props })
    const grid = screen.getByRole('grid', { name: 'Characters' })
    await fireEvent.keyDown(grid, { key: 'ArrowUp' })
    await fireEvent.keyDown(grid, { key: 'Home' })
    expect(onselect).not.toHaveBeenCalledWith('@narrator')
    await rerender({ ...props, filter: 'narr' })
    expect(container.querySelector('[data-ui-id="story.characters.row.@narrator"]')).toBeNull()
  })

  // khaos-studio/khaos-app#617: a story with no characters (Parallel Lives) says so in the body,
  // under the header, with the Narrator pinned above it rather than filling the body.
  it('shows the empty state in the body, under the pinned Narrator, for a story with no characters', () => {
    const { container } = render(CharacterTable, { props: { characters: [], castings: [], narratorCast: '' } })
    expect(container.querySelector('.table__body')?.textContent).toBe('This story has no characters.')
    expect(container.querySelector('.table__pinned [data-ui-id="story.characters.row.@narrator"]')).not.toBeNull()
  })

  it('pins the Narrator above the header, outside the rows the table counts', () => {
    const { container } = render(CharacterTable, { props: { characters: [desmond], castings: [], narratorCast: '' } })
    const narrator = /** @type {HTMLElement} */ (container.querySelector('[data-ui-id="story.characters.row.@narrator"]'))
    expect(narrator.closest('.table__pinned')).not.toBeNull()
    expect(narrator.compareDocumentPosition(screen.getByRole('columnheader', { name: 'Name' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(container.querySelector('.table__body [data-ui-id="story.characters.row.@narrator"]')).toBeNull()
  })

  it('keeps the pinned Narrator only while the filter matches "narrator"', async () => {
    const props = { characters: [desmond], castings: [], narratorCast: 'Not set' }
    const { container, rerender } = render(CharacterTable, { props: { ...props, filter: 'NARR ' } })
    expect(container.querySelector('[data-ui-id="story.characters.row.@narrator"]')).not.toBeNull()
    await rerender({ ...props, filter: 'des' })
    expect(container.querySelector('[data-ui-id="story.characters.row.@narrator"]')).toBeNull()
  })

  it('selects the Narrator by click, and walks up into it from the first row', async () => {
    const onselect = vi.fn()
    const { container } = render(CharacterTable, { props: { characters: [desmond], castings: [], narratorCast: '', selected: desmond.id, onselect } })
    await fireEvent.keyDown(screen.getByRole('grid', { name: 'Characters' }), { key: 'ArrowUp' })
    expect(onselect).toHaveBeenLastCalledWith('@narrator')
    await fireEvent.click(/** @type {HTMLElement} */ (container.querySelector('[data-ui-id="story.characters.row.@narrator"]')))
    expect(onselect).toHaveBeenCalledTimes(2)
  })

  // #129, D-4: Found, after "In or named in", is `originLabel` of the Row's `origin`.
  describe('the Found column', () => {
    const [madisonRow, secondRow, thirdRow] = engineCharacters.characters
    /** CharacterTable with room for its rows: jsdom lays nothing out, so none is windowed away. @param {Record<string, unknown>} props */
    const renderTable = (props) => {
      const height = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400)
      try {
        return render(CharacterTable, { props })
      } finally {
        height.mockRestore()
      }
    }
    /** The Found cell of the row with this id. @param {HTMLElement} container @param {string} id */
    const found = (container, id) => {
      const at = screen.getAllByRole('columnheader').findIndex((h) => h.textContent?.trim() === 'Found')
      const row = /** @type {HTMLElement} */ (container.querySelector(`[data-ui-id="story.characters.row.${id}"]`))
      return within(row).getAllByRole('gridcell')[at]?.textContent?.trim()
    }

    it('is a header after "In or named in", and reads "From the script" for captured Rows', () => {
      const { container } = renderTable({ characters: [madisonRow, secondRow] })
      const headers = screen.getAllByRole('columnheader').map((h) => h.textContent?.trim())
      expect(headers.indexOf('Found')).toBe(headers.indexOf('In or named in') + 1)
      expect(madisonRow?.origin).toBe('parsed')
      expect(found(container, madisonRow?.id ?? '')).toBe('From the script')
      expect(found(container, secondRow?.id ?? '')).toBe('From the script')
    })

    it('reads "Added" for a person Row, and is blank for a Row with no origin', () => {
      // ILLUSTRATIVE (D62, as D74 widened it): captured Rows, one with `origin: 'person'` and one
      // with its `origin` removed. Every captured Row is `parsed`.
      const { origin: _origin, ...unsent } = /** @type {NonNullable<typeof thirdRow>} */ (thirdRow)
      const { container } = renderTable({ characters: [{ ...madisonRow, origin: 'person' }, unsent] })
      expect(found(container, madisonRow?.id ?? '')).toBe('Added')
      expect(found(container, unsent.id)).toBe('')
    })

    it("leaves the pinned Narrator row's Found cell blank", () => {
      const { container } = renderTable({ characters: [madisonRow], narratorCast: '' })
      expect(found(container, '@narrator')).toBe('')
    })
  })
})

describe('CharacterDetail', () => {
  const lines = { kind: 'loaded', lines: [{ element_id: 'd1', scene_slugline: 'INT. CAR - DAY', text: 'Get in the car.' }] }

  it('shows the view switch and none of the inspector’s stats; lines wrap', () => {
    render(CharacterDetail, { props: { character: desmond, dialogues: lines } })
    expect(screen.getByRole('radiogroup', { name: 'Character view' })).toBeInTheDocument()
    expect(screen.queryByText(/299 lines/)).toBeNull()
    expect(screen.getByRole('grid', { name: 'Lines of DESMOND' })).toHaveClass('table--wrap')
  })

  it('reports the view chosen, and shows the recordings it is given', async () => {
    const onview = vi.fn()
    render(CharacterDetail, { props: { character: desmond, dialogues: lines, recordings: { kind: 'loaded', recordings: [] }, onview } })
    await fireEvent.click(screen.getByRole('radio', { name: 'Recordings' }))
    expect(onview).toHaveBeenCalledWith('recordings')
    expect(screen.getByText('DESMOND has no recordings.')).toBeInTheDocument()
  })

  it("shows a chosen mention's lines in place of the view, and a view chosen clears it", async () => {
    const onClearMention = vi.fn()
    const mention = { wording: 'Des', occurrences: [{ referenceId: 'ref_1', sceneId: 's1', lineNumber: 4, lineText: 'Tell Des I said so.' }] }
    render(CharacterDetail, { props: { character: desmond, dialogues: lines, mention, onClearMention } })
    expect(screen.getByRole('grid', { name: 'Lines that say “Des”' })).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('radio', { name: 'Lines' }))
    expect(onClearMention).toHaveBeenCalledOnce()
  })

  it('draws the analysis it is given, and says when there is none or it is in an older shape', async () => {
    const { unmount } = render(CharacterDetail, { props: { character: desmond, detail: { kind: 'loaded', analysis: engineMadison.analysis, madeBy: engineMadison.madeBy } } })
    await fireEvent.click(screen.getByRole('radio', { name: 'Analysis' }))
    expect(screen.getByText('Ties')).toBeInTheDocument()
    // The read's madeBy reaches the analysis.
    const made = within(/** @type {HTMLElement} */ (document.querySelector('[data-ui-id="story.character.analysis.provenance"]')))
    expect(made.getByText('deepseek/deepseek-v4.1-flash · Parasail')).toBeInTheDocument()
    unmount()
    render(CharacterDetail, { props: { character: desmond, detail: { kind: 'loaded', analysis: { profile: {} } } } })
    await fireEvent.click(screen.getByRole('radio', { name: 'Analysis' }))
    expect(screen.getByText('Analysed by an older process')).toBeInTheDocument()
  })

  it('draws the analysis with no Made by section when the read carries no madeBy', async () => {
    render(CharacterDetail, { props: { character: desmond, detail: { kind: 'loaded', analysis: engineMadison.analysis } } })
    await fireEvent.click(screen.getByRole('radio', { name: 'Analysis' }))
    expect(screen.getByText('Ties')).toBeInTheDocument()
    expect(screen.queryByText('Made by')).toBeNull()
  })

  it('is empty with no character selected', () => {
    render(CharacterDetail, { props: { character: null } })
    expect(screen.getByText('No character selected')).toBeInTheDocument()
  })
})

describe('CharacterSide', () => {
  it('opens controlled Cast summary while preserving identity aliases sections and legacy consumers', async () => {
    const character = characterItems.find((item) => item.name === 'MADISON')
    const other = characterItems.find((item) => item.name === 'JASON')
    expect(character?.aliases.length).toBeGreaterThan(0)
    const onCast = vi.fn(), onDesignVoice = vi.fn(), onLockVoice = vi.fn(), onPreviewNarrator = vi.fn()
    const onplay = vi.fn(), onretry = vi.fn(), onSelectMention = vi.fn()
    const sections = createRawSnippet(() => ({
      render: () => '<div><button type="button">Host count</button><output aria-label="Section state">0</output></div>',
      setup(el) {
        let count = 0
        el.querySelector('button').addEventListener('click', () => { el.querySelector('output').textContent = String(++count) })
      },
    }))
    /** @typedef {import('svelte').ComponentProps<typeof CharacterSide>} SideProps */
    /** @type {SideProps} */
    const legacy = { castable: [{ profileId: 'legacy', name: 'Legacy candidate' }], castLabel: 'Legacy candidate', cast: true,
      castUnlocked: { profileId: 'legacy', name: 'Legacy candidate' }, narratorLabel: 'Legacy narrator',
      narratorPreview: { kind: 'none' }, onCast, onDesignVoice, onLockVoice, onPreviewNarrator }
    // Diagnostic stored name, not a fabricated field on the captured character.
    /** @type {NonNullable<SideProps['casting']>} */
    const casting = { state: 'named', voice: { voiceId: 'stored', name: 'Stored voice', playable: true }, castHref: '#host-cast-madison', onplay, onretry }
    /** @type {SideProps} */
    const props = { character, sections, ...legacy, casting, mentions: { kind: 'loaded', mentions: [{ wording: 'Diagnostic mention', count: 1, sceneIds: [] }] }, onSelectMention }
    const { rerender } = render(CharacterSide, { props })
    expect(screen.getByRole('link', { name: 'Open in Cast' })).toHaveAttribute('href', '#host-cast-madison')
    expect(within(screen.getByRole('region', { name: 'Casting' })).getByText('Stored voice')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Identity' })).getByText(character.name)).toBeInTheDocument()
    expect([...screen.getByRole('group', { name: 'Also matched' }).querySelectorAll('.tokens__token')].map(el => el.textContent)).toEqual(character.aliases)
    expect(screen.queryByText('Legacy candidate')).toBeNull()
    expect(screen.queryByRole('button', { name: /Design a voice|Lock |Preview voice/ })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: "Play Stored voice's sample" }))
    expect(onplay).toHaveBeenCalledOnce()
    await fireEvent.click(screen.getByRole('button', { name: 'Diagnostic mention' }))
    expect(onSelectMention).toHaveBeenCalledWith('Diagnostic mention')
    await fireEvent.click(screen.getByRole('button', { name: 'Host count' }))
    /** @type {ReadonlyArray<readonly [NonNullable<SideProps['casting']>['state'], string]>} */
    const stateCases = [['reading', 'Reading…'], ['unknown', 'Unknown'], ['notCast', 'Not cast']]
    for (const [state, copy] of stateCases) {
      await rerender({ ...props, character: { ...character }, casting: { ...casting, state } })
      expect(within(screen.getByRole('region', { name: 'Casting' })).getByText(copy)).toBeInTheDocument()
      expect(screen.getByLabelText('Section state')).toHaveTextContent('1')
      expect(screen.queryByText('Stored voice')).toBeNull()
      if (state === 'unknown') await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    }
    expect(onretry).toHaveBeenCalledOnce()
    await rerender({ ...props, character: other })
    expect(screen.getByLabelText('Section state')).toHaveTextContent('0')
    // Narrator wins over a simultaneous character, but summary wins over every legacy voice input.
    await rerender({ ...props, narrator: true })
    expect(screen.getByRole('group', { name: 'Name' })).toHaveTextContent('Narrator')
    expect(screen.getByRole('link', { name: 'Open in Cast' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Section state')).toBeNull()
    expect(screen.queryByRole('button', { name: /Design a voice|Preview voice/ })).toBeNull()
    const dialogue = createRawSnippet(() => ({ render: () => '<p>Actual dialogue replacement</p>' }))
    await rerender({ ...props, narrator: true, dialogue })
    expect(screen.getByText('Actual dialogue replacement')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Identity' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Open in Cast' })).toBeNull()
    for (const callback of [onCast, onDesignVoice, onLockVoice, onPreviewNarrator]) expect(callback).not.toHaveBeenCalled()
    // Dropping only the new prop restores the authored app chooser, lock and design paths.
    await rerender({ ...props, casting: undefined, dialogue: undefined, narrator: false })
    await fireEvent.click(screen.getByRole('button', { name: 'Voice: Legacy candidate' }))
    await fireEvent.click(screen.getByRole('option', { name: 'Legacy candidate' }))
    expect(onCast).toHaveBeenCalledWith('legacy')
    await fireEvent.click(screen.getByRole('button', { name: 'Lock Legacy candidate…' }))
    expect(onLockVoice).toHaveBeenCalledWith('legacy')
    await fireEvent.click(screen.getByRole('button', { name: `Design a voice for ${character.name}…` }))
    expect(onDesignVoice).toHaveBeenCalledWith(character.id, character.name)
    await rerender({ ...props, casting: undefined, narrator: true })
    await fireEvent.click(screen.getByRole('button', { name: 'Preview voice' }))
    expect(onPreviewNarrator).toHaveBeenCalledOnce()
  })

  it('keeps the no-casting inspector empty of Casting and does not guess a summary route', async () => {
    const character = characterItems.find((item) => item.name === 'MADISON')
    const { rerender } = render(CharacterSide, { props: { character } })
    expect(screen.queryByRole('region', { name: 'Casting' })).toBeNull()
    await rerender({ character, casting: { state: 'notCast' } })
    expect(screen.getByRole('region', { name: 'Casting' })).toHaveTextContent('Not cast')
    expect(screen.queryByRole('link')).toBeNull()
    await rerender({ character: null, casting: { state: 'notCast', castHref: '#host' } })
    expect(screen.queryByRole('region', { name: 'Casting' })).toBeNull()
  })

  it("lists the Identity stats and reports Design a voice for the character", async () => {
    const onDesignVoice = vi.fn()
    // Engine's captured item (engine-v0/character-items.json).
    const engineDesmond = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'DESMOND'))
    render(CharacterSide, { props: { character: engineDesmond, onDesignVoice } })
    expect(screen.getByRole('group', { name: 'In or named in' })).toHaveTextContent(`${engineDesmond.scenes.length} scenes`)
    expect(screen.queryByText('Named in')).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Design a voice for DESMOND…' }))
    expect(onDesignVoice).toHaveBeenCalledWith(engineDesmond.id, 'DESMOND')
  })

  // #126, D-3: "Merged in" is the Identity section's last row, so it sits above any host slot
  // (#127 frame review, note 3). ILLUSTRATIVE (D62, as D74 widened it): Madison's captured item,
  // its `absorbed` holding two captured characters' `{id, name}`; every captured `absorbed` is empty.
  describe('Merged in', () => {
    const engineMadison = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'MADISON'))
    // Not in alphabetical order, so the row is shown to keep Engine's order.
    const absorbed = ['JASON', 'DESMOND'].map((name) => {
      const c = /** @type {(typeof characterItems)[number]} */ (characterItems.find((i) => i.name === name))
      return { id: c.id, name: c.name }
    })
    const identity = () => within(screen.getByRole('region', { name: /Identity/ }))

    it('is drawn inside Identity, after its other rows, with the absorbed names', () => {
      render(CharacterSide, { props: { character: { ...engineMadison, absorbed } } })
      expect(identity().getAllByRole('group').map((g) => g.querySelector('.prop__label')?.textContent)).toEqual(['Name', 'Lines', 'In or named in', 'Merged in'])
      expect(identity().getByRole('group', { name: 'Merged in' })).toHaveTextContent('JASON, DESMOND')
    })

    it('is not drawn for a captured item, whose absorbed is empty', () => {
      expect(engineMadison.absorbed).toEqual([])
      render(CharacterSide, { props: { character: engineMadison } })
      expect(screen.queryByRole('group', { name: 'Merged in' })).toBeNull()
    })

    it('is not drawn for an item that sends no absorbed', () => {
      const { absorbed: _absorbed, ...unsent } = engineMadison
      render(CharacterSide, { props: { character: unsent } })
      expect(screen.queryByRole('group', { name: 'Merged in' })).toBeNull()
    })
  })

  // #125, #143: the Name row's source says who found the character, in Alpine's words.
  it('says a captured item\'s origin as "From the script", and a person\'s as "Added"', () => {
    const engineMadison = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'MADISON'))
    const name = () => within(screen.getByRole('group', { name: 'Name' }))
    const { unmount } = render(CharacterSide, { props: { character: engineMadison } })
    expect(name().getByText('From the script')).toBeInTheDocument()
    unmount()
    // ILLUSTRATIVE (D62, as D74 widened it): Madison's captured item with `origin: 'person'`.
    render(CharacterSide, { props: { character: { ...engineMadison, origin: 'person' } } })
    expect(name().getByText('Added')).toBeInTheDocument()
  })

  it('offers Lock… on its own unlocked cast voice, and reports it', async () => {
    const onLockVoice = vi.fn()
    render(CharacterSide, { props: { character: desmond, castUnlocked: { name: 'Eric', profileId: 'v1' }, onLockVoice } })
    await fireEvent.click(screen.getByRole('button', { name: 'Lock Eric…' }))
    expect(onLockVoice).toHaveBeenCalledWith('v1')
  })

  it("draws who the character appears with from the engine's graph context", () => {
    render(CharacterSide, { props: { character: desmond, graphContext: destination.focus.graphContext } })
    expect(screen.getByText(destination.focus.graphContext.co_characters[1].name)).toBeInTheDocument()
  })

  it('confirms a deletion before reporting it', async () => {
    const onDelete = vi.fn()
    render(CharacterSide, { props: { character: desmond, deletable: true, onDelete } })
    await fireEvent.click(screen.getByRole('button', { name: 'Delete DESMOND…' }))
    expect(onDelete).not.toHaveBeenCalled()
    await fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledOnce()
  })

  // khaos-app#620 (K: "the narrator inspect should match the other character inspectors
  // visually"): the same sections and the same Design a voice control, not a link.
  it("shows the narrator in the character inspector's sections, with its Design a voice button", async () => {
    const onDesignVoice = vi.fn()
    const { container } = render(CharacterSide, { props: { narrator: true, narratorLabel: 'Not set', onDesignVoice } })
    const sections = [...container.querySelectorAll('[data-ui-id^="story.inspector."]')].map((s) => s.getAttribute('data-ui-id')).filter((id) => /^story\.inspector\.[a-z-]+$/.test(id ?? ''))
    expect(sections.slice(0, 2)).toEqual(['story.inspector.identity', 'story.inspector.casting'])
    expect(screen.getByText('Every action line')).toBeInTheDocument()
    const design = screen.getByRole('button', { name: 'Design a voice for Narrator…' })
    expect(design).toHaveAttribute('data-variant', 'secondary')
    await fireEvent.click(design)
    expect(onDesignVoice).toHaveBeenCalledWith('@narrator', 'Narrator')
  })

  // K: "no way of previewing without launching voice manager".
  it("previews the narrator's voice in place: asks for the clip, says it is making it, then plays it", async () => {
    const onPreviewNarrator = vi.fn()
    const props = { narrator: true, narratorLabel: 'Ava', onPreviewNarrator }
    const { rerender } = render(CharacterSide, { props: { ...props, narratorPreview: { kind: 'none' } } })
    await fireEvent.click(screen.getByRole('button', { name: 'Preview voice' }))
    expect(onPreviewNarrator).toHaveBeenCalledOnce()
    await rerender({ ...props, narratorPreview: { kind: 'making' } })
    expect(screen.getByRole('status')).toHaveTextContent('Making a preview…')
    await rerender({ ...props, narratorPreview: { kind: 'ready', src: 'blob:narrator' } })
    expect(screen.getByRole('button', { name: 'Play Narrator voice preview' })).toBeInTheDocument()
    await rerender({ ...props, narratorPreview: { kind: 'failed', message: 'The voice engine is not running.' } })
    expect(screen.getByRole('alert')).toHaveTextContent('The voice engine is not running.')
    expect(screen.getByRole('button', { name: 'Preview voice' })).toBeInTheDocument()
  })

  it('draws no preview with no narrator voice set', () => {
    render(CharacterSide, { props: { narrator: true, narratorLabel: 'Not set', narratorPreview: null } })
    expect(screen.queryByRole('button', { name: 'Preview voice' })).toBeNull()
  })

  it('is empty with nothing selected', () => {
    const { container } = render(CharacterSide, { props: { character: null } })
    expect(container.textContent?.trim()).toBe('')
  })

  // #127: the host's own inspector sections, for what only the host can do to a character, built
  // to the frame (khaos-home 2026-12-08-khaotik-ui-127-characterside-slot-frame.md, 93d55a0) and
  // its architect review's findings: placement (3), the key (4), dialogue and narrator (5), and
  // "Merged in" above the slot (7).
  describe("the host's sections", () => {
    const engineMadison = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'MADISON'))
    const engineJason = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'JASON'))
    // ILLUSTRATIVE (D62, as D74 widened it): Madison's captured item, its `absorbed` holding two
    // captured characters' `{id, name}`; every captured `absorbed` is empty.
    const absorbed = ['JASON', 'DESMOND'].map((name) => {
      const c = /** @type {(typeof characterItems)[number]} */ (characterItems.find((i) => i.name === name))
      return { id: c.id, name: c.name }
    })
    // Every kit section drawn: Casting for a host that designs voices, Mentions for one that reads them.
    const full = {
      character: { ...engineMadison, absorbed },
      graphContext: engineMadison.graph_context,
      onDesignVoice: () => {},
      mentions: /** @type {const} */ ({ kind: 'loaded', mentions: [] }),
      deletable: true,
    }
    const KIT = ['story.inspector.identity', 'story.inspector.casting', 'story.inspector.aliases', 'story.inspector.mentions', 'story.inspector.appears']
    const hostMerge = createRawSnippet(() => ({ render: () => '<section aria-label="Host merge">Merge into another character</section>' }))
    /** @param {Element} container */
    const kitSections = (container) => [...container.querySelectorAll('section[data-ui-id^="story.inspector."]')].map((s) => s.getAttribute('data-ui-id'))
    /** @param {Node} a @param {Node} b */
    const precedes = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

    it('are drawn bare after Appears with and before Delete, under every kit section and "Merged in"', () => {
      const { container } = render(CharacterSide, { props: { ...full, sections: hostMerge } })
      expect(kitSections(container)).toEqual(KIT)
      const host = screen.getByRole('region', { name: 'Host merge' })
      // No chrome: the host's section is a direct child of the inspector, in no kit section.
      expect(host.parentElement).toBe(container)
      expect(precedes(/** @type {Element} */ (container.querySelector('[data-ui-id="story.inspector.appears"]')), host)).toBe(true)
      expect(precedes(host, screen.getByRole('button', { name: 'Delete MADISON…' }))).toBe(true)
      const mergedIn = screen.getByRole('group', { name: 'Merged in' })
      expect(mergedIn.closest('[data-ui-id="story.inspector.identity"]')).not.toBeNull()
      expect(precedes(mergedIn, host)).toBe(true)
    })

    it('leave the inspector as it was when the host passes none', () => {
      const { container } = render(CharacterSide, { props: full })
      // The inspector's top-level elements, in order: the kit's five sections, then Delete.
      const top = [...container.children].map((el) => el.getAttribute('data-ui-id') ?? el.className)
      expect(top.slice(0, -1)).toEqual(KIT)
      expect(top).toHaveLength(KIT.length + 1)
      expect(top.at(-1)).toContain('ui-character-side__actions')
      expect(within(/** @type {HTMLElement} */ (container.lastElementChild)).getByRole('button', { name: 'Delete MADISON…' })).toBeInTheDocument()
    })

    it('are not drawn while a line is selected: only the dialogue inspector is', () => {
      const dialogue = createRawSnippet(() => ({ render: () => '<p>the dialogue inspector</p>' }))
      const { container } = render(CharacterSide, { props: { ...full, dialogue, sections: hostMerge } })
      expect(screen.getByText('the dialogue inspector')).toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Host merge' })).toBeNull()
      expect(container.children).toHaveLength(1)
    })

    it('are not drawn with no character selected', () => {
      const { container } = render(CharacterSide, { props: { character: null, sections: hostMerge } })
      expect(screen.queryByRole('region', { name: 'Host merge' })).toBeNull()
      expect(container.textContent?.trim()).toBe('')
    })

    it('are not drawn for the narrator', () => {
      render(CharacterSide, { props: { ...full, narrator: true, sections: hostMerge } })
      expect(screen.getByText('Every action line')).toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Host merge' })).toBeNull()
    })

    // The key remounts state held inside the snippet; it does not reset state the host closes over.
    it("are remounted for another character, so state inside them starts again", async () => {
      const counter = createRawSnippet(() => ({
        render: () => '<div><button type="button">Count</button><output aria-label="Host count">0</output></div>',
        setup(el) {
          let n = 0
          const out = /** @type {HTMLOutputElement} */ (el.querySelector('output'))
          el.querySelector('button')?.addEventListener('click', () => { n += 1; out.textContent = String(n) })
        },
      }))
      const { rerender } = render(CharacterSide, { props: { character: engineMadison, sections: counter } })
      await fireEvent.click(screen.getByRole('button', { name: 'Count' }))
      expect(screen.getByLabelText('Host count')).toHaveTextContent('1')
      // The same character, as a new record: keyed on the id, so the state is kept.
      await rerender({ character: { ...engineMadison }, sections: counter })
      expect(screen.getByLabelText('Host count')).toHaveTextContent('1')
      await rerender({ character: engineJason, sections: counter })
      expect(screen.getByLabelText('Host count')).toHaveTextContent('0')
    })
  })

  // #112, D-12 as amended: Engine serves no alias write, so the add field is drawn only for a host that
  // passes `onAddAlias`. Remove stays as it was: every Engine alias is a read-only matched name (D107),
  // and `onRemoveAlias` alone changes nothing visible. The tokens are Engine's `aliases` exactly as
  // sent, in its order, so they always agree with the count.
  describe('the aliases', () => {
    const engineMadison = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'MADISON'))
    const engineJason = /** @type {(typeof characterItems)[number]} */ (characterItems.find((c) => c.name === 'JASON'))
    const section = () => /** @type {HTMLElement} */ (document.querySelector('[data-ui-id="story.inspector.aliases"]'))
    /** Every alias token drawn in the Aliases section, in order. */
    const tokens = () => [...section().querySelectorAll('.tokens__token')].map((t) => t.textContent?.replace('×', ''))
    const count = () => section().querySelector('.section__count')?.textContent

    /** The token fields drawn in the Aliases section, by label. */
    const fields = () => [...section().querySelectorAll('.tokens')].map((g) => g.getAttribute('aria-label'))

    // D-12 as amended: an Engine-only host sees no empty, labelled field. The add field's own
    // tokens are always empty here (the item is read as `{id, name, aliases}`, D107), so without
    // `onAddAlias` the section holds "Also matched" alone.
    it("draws no add field without onAddAlias: the section holds Engine's aliases under Also matched alone", () => {
      expect(engineMadison.aliases.length).toBeGreaterThan(0)
      render(CharacterSide, { props: { character: engineMadison } })
      expect(screen.queryByRole('textbox', { name: 'Add to aliases' })).toBeNull()
      expect(screen.queryByPlaceholderText('Add an alias')).toBeNull()
      expect(fields()).toEqual(['Also matched'])
      expect(tokens()).toEqual(engineMadison.aliases)
    })

    it('draws the add field for a host that passes onAddAlias, and reports an added alias', async () => {
      const onAddAlias = vi.fn()
      render(CharacterSide, { props: { character: engineMadison, onAddAlias } })
      expect(fields()).toEqual(['Aliases', 'Also matched'])
      const input = screen.getByRole('textbox', { name: 'Add to aliases' })
      expect(input).toHaveAttribute('placeholder', 'Add an alias')
      await fireEvent.input(input, { target: { value: 'Mads' } })
      await fireEvent.keyDown(input, { key: 'Enter' })
      expect(onAddAlias).toHaveBeenCalledWith('Mads')
      expect(tokens()).toEqual(engineMadison.aliases)
    })

    // D-12 as amended, AC3: `onRemoveAlias` alone changes nothing visible, and with `onAddAlias` the
    // add field is unchanged by it. Remove stays as it was: every Engine alias is a matched name.
    it('draws the same with onRemoveAlias as without it, with or without onAddAlias', () => {
      const html = (/** @type {Record<string, unknown>} */ props) => {
        const { container, unmount } = render(CharacterSide, { props: { character: engineMadison, ...props } })
        // Each InspectorSection mints its own `c<n>` id per render; the ids are not what is compared.
        const out = container.innerHTML.replace(/\bc\d+-/g, 'c-')
        unmount()
        return out
      }
      const onAddAlias = () => {}
      expect(html({ onRemoveAlias: () => true })).toBe(html({}))
      expect(html({ onAddAlias, onRemoveAlias: () => true })).toBe(html({ onAddAlias }))
    })

    // ILLUSTRATIVE (D62, as D74 widened it): none of the 27 captured items lists its own name, so
    // Madison's captured item with its name put first among its aliases. It is a token like any other.
    it("shows the aliases as sent, the character's own name included, as many tokens as the count", () => {
      const aliases = [engineMadison.name, ...engineMadison.aliases]
      render(CharacterSide, { props: { character: { ...engineMadison, aliases } } })
      expect(tokens()).toEqual(aliases)
      expect(count()).toBe(String(aliases.length))
      expect(tokens()).toHaveLength(Number(count()))
    })

    // D-12 as amended, no empty field: with no `onAddAlias` and no aliases, neither field is drawn.
    it('draws no field and no tokens for a character Engine lists no aliases for, without onAddAlias', () => {
      expect(engineJason.aliases).toEqual([])
      render(CharacterSide, { props: { character: engineJason } })
      expect(fields()).toEqual([])
      expect(screen.queryByRole('group', { name: 'Also matched' })).toBeNull()
      expect(screen.queryByRole('group', { name: 'Aliases' })).toBeNull()
      expect(tokens()).toEqual([])
      expect(count()).toBe('0')
    })
  })
})
