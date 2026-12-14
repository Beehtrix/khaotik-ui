import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte'
import CastTable from '@khaos-machine/khaotik-ui/components/svelte/CastTable.svelte'
import * as table from '@khaos-machine/khaotik-ui/components/svelte/lib/table.js'
import { spacing } from '@khaos-machine/khaotik-ui/tokens/parse.js'
import playToggleSource from '@khaos-machine/khaotik-ui/components/svelte/PlayToggle.svelte?raw'

// Cast legibility K4: the columns CastTable hands DataTable are read where they are measured.
vi.mock('@khaos-machine/khaotik-ui/components/svelte/lib/table.js', async (importOriginal) => {
  const mod = await importOriginal()
  return { ...mod, textTracks: vi.fn(mod.textTracks) }
})

const roles = [
  { id: 'same', kind: 'character', name: 'No dialogue', state: 'notCast', lines: 0 },
  { id: 'same', kind: 'narrator', name: 'Narrator', state: 'named', voice: { voiceId: 'old', name: 'Stored name', playable: true } },
  { id: 'speaks', kind: 'character', name: 'Speaks', state: 'unknown', lines: 20, scenes: 2 },
]
describe('CastTable (#175)', () => {
  beforeEach(() => { vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400) })
  afterEach(() => { vi.restoreAllMocks() })
  it('pins a kind-tagged Narrator, keeps all characters, sorts Lines descending and never invents counts', async () => {
    const { container } = render(CastTable, { props: { roles } })
    const pinned = container.querySelector('[data-pinned]')
    expect(pinned).toHaveTextContent('Narrator')
    expect(pinned).toHaveTextContent('Action and description')
    expect(pinned).toHaveTextContent('Stored name')
    await waitFor(() => expect(container.querySelectorAll('[data-item]')).toHaveLength(2))
    const body = [...container.querySelectorAll('[data-item]')]
    expect(body.map((row) => row.textContent)).toEqual([expect.stringContaining('Speaks'), expect.stringContaining('No dialogue')])
    expect(body[1]).toHaveTextContent('Not cast')
    expect(body[0]).toHaveTextContent('Unknown')
    expect(pinned.querySelectorAll('[role="gridcell"]')[1]).not.toHaveTextContent('0')
  })
  it('reports explicit kind/id identity without legacy narrator conversion or optimistic selection', async () => {
    const onselect = vi.fn(), onopen = vi.fn(), onplay = vi.fn()
    const { container } = render(CastTable, { props: { roles, onselect, onopen, onplay, selected: { kind: 'character', id: 'same' } } })
    const pinned = container.querySelector('[data-pinned]')
    await fireEvent.click(pinned)
    expect(onselect).toHaveBeenLastCalledWith({ kind: 'narrator', id: 'same' })
    expect(pinned).toHaveAttribute('aria-selected', 'false')
    await fireEvent.click(screen.getByRole('button', { name: "Play Stored name's sample" }))
    expect(onplay).toHaveBeenLastCalledWith({ kind: 'narrator', id: 'same' })
    expect(onselect).toHaveBeenCalledTimes(1)
    expect(onopen).not.toHaveBeenCalled()
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'Enter' })
    expect(onopen).toHaveBeenLastCalledWith({ kind: 'character', id: 'same' })
  })
  it('pending retains the previous voice and marks only that row; read states stay explicit', async () => {
    const { container, rerender } = render(CastTable, { props: { roles: [{ ...roles[1], pending: true }, { ...roles[0], state: 'reading' }] } })
    expect(container.querySelector('[data-pinned]')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Stored name')).toBeInTheDocument()
    expect(await screen.findByText('Reading…')).toBeInTheDocument()
    await rerender({ roles: [], status: { kind: 'loading' } })
    expect(screen.getByRole('status')).toHaveTextContent('Reading the cast…')
    await rerender({ status: { kind: 'loaded' } })
    expect(screen.getByText("No characters yet. Extraction lists them from the screenplay's cues.")).toBeInTheDocument()
  })
})

// Cast legibility K4 (§0 rulings: the Narrator after the header, names never truncated).
describe('CastTable legibility (Cast legibility K4)', () => {
  /** @type {{ restore: () => void }} */
  let canvas
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400)
    const ctx = { font: '', measureText: (/** @type {string} */ text) => ({ width: [...text].length * 7 }) }
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => /** @type {any} */ (ctx))
    canvas = { restore: () => spy.mockRestore() }
  })
  afterEach(() => { canvas.restore(); vi.restoreAllMocks() })
  const narratorOnly = { id: 'n', kind: 'narrator', name: 'Narrator', state: 'notCast' }

  it('the Narrator is the first row under the header, its subtitle whole', async () => {
    const { container, rerender } = render(CastTable, { props: { roles } })
    const body = container.querySelector('[data-body]')
    const narrator = container.querySelector('[data-pinned]')
    expect(body.contains(narrator)).toBe(true)
    expect(body.querySelector('[role="row"]')).toBe(narrator)
    expect(narrator).toHaveAttribute('aria-rowindex', '2')
    expect(narrator.querySelector('[data-subtitle]')?.textContent).toBe('Action and description')
    expect(screen.getByRole('grid')).toHaveClass('table--no-truncate')
    const counts = () => [...container.querySelector('[data-pinned]').querySelectorAll('[role="gridcell"]')].slice(1, 3).map((cell) => cell.textContent?.trim())
    expect(counts()).toEqual(['', ''])
    await rerender({ roles: [{ ...roles[1], lines: 12, scenes: 3 }, roles[0], roles[2]] })
    expect(counts()).toEqual(['12', '3'])
  })

  it('with only the Narrator, its row still renders above the empty text (C3)', () => {
    const { container } = render(CastTable, { props: { roles: [narratorOnly] } })
    const narrator = container.querySelector('[data-pinned]')
    const empty = screen.getByText("No characters yet. Extraction lists them from the screenplay's cues.")
    expect(container.querySelector('[data-body]').contains(narrator)).toBe(true)
    expect(Boolean(narrator.compareDocumentPosition(empty) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
  })

  it('declares fit columns: Role and Voice fill, Lines and Scenes fit their counts and drop Scenes first', async () => {
    vi.mocked(table.textTracks).mockClear()
    const named = { id: 'v', kind: 'character', name: 'YOUNG WOMAN', state: 'named', lines: 20, scenes: 2, voice: { voiceId: 'z', name: 'Supercalifragilistic', playable: true } }
    render(CastTable, { props: { roles: [roles[1], named] } })
    await waitFor(() => expect(table.textTracks).toHaveBeenCalled())
    const [columns, measured] = vi.mocked(table.textTracks).mock.calls.at(-1)
    expect(columns.map((c) => [c.key, c.fit, c.priority ?? 0, c.align ?? ''])).toEqual([['role', 'fill', 0, ''], ['lines', 'content', 1, 'end'], ['scenes', 'content', 2, 'end'], ['voice', 'fill', 0, '']])
    expect(columns.find((c) => c.key === 'voice').fitInset).toBe(20)
    expect(measured.length).toBe(2)
    const tracks = screen.getByRole('grid').style.getPropertyValue('--table-cols')
    // Voice: "Supercalifragilistic" is 140, plus the 20px glyph inset, plus 1.
    expect(tracks).toBe('minmax(100px, 1fr) minmax(36px, 50px) minmax(43px, 57px) minmax(161px, 1fr)')
    const sized = table.textTracks(columns, measured, { width: (t) => [...t].length * 7, padding: 0 }).map((width, i) => ({ ...columns[i], width }))
    expect(table.fitColumns(sized, 400).map((c) => c.key)).toEqual(['role', 'lines', 'scenes', 'voice'])
    expect(table.fitColumns(sized, 320).map((c) => c.key)).toEqual(['role', 'lines', 'voice'])
    expect(table.fitColumns(sized, 260).map((c) => c.key)).toEqual(['role', 'voice'])
  })

  // jsdom resolves no stylesheet (RULES.md, "Testing and delivery", class 1), so the Voice
  // fitInset is read against the CSS it restates: PlayToggle's glyph size plus the wrapped
  // label's margin token, resolved through tokens.css. A change to either reds this.
  it('the Voice fitInset is PlayToggle’s glyph plus its wrapped label’s gap, as the CSS declares them', async () => {
    const rule = (selector) => playToggleSource.match(new RegExp(`${selector.replace(/[.-]/g, '\\$&')}\\s*\\{([^}]*)\\}`))?.[1] ?? ''
    const glyph = Number(rule('.play-toggle__glyph').match(/font-size:\s*(\d+(?:\.\d+)?)px/)?.[1])
    const gapToken = rule('.play-toggle__label--wrap').match(/margin-inline-start:\s*var\(--([a-z0-9-]+)\)/)?.[1]
    const gap = parseFloat(spacing.find((token) => token.name === gapToken)?.resolved ?? '')
    expect(Number.isFinite(glyph) && Number.isFinite(gap)).toBe(true)
    vi.mocked(table.textTracks).mockClear()
    render(CastTable, { props: { roles } })
    await waitFor(() => expect(table.textTracks).toHaveBeenCalled())
    const [columns] = vi.mocked(table.textTracks).mock.calls.at(-1)
    expect(columns.find((c) => c.key === 'voice').fitInset).toBe(glyph + gap)
  })

  it('passes wrapLabel to every voice cell, so a voice name wraps and is never ellipsized', async () => {
    const { container } = render(CastTable, { props: { roles } })
    const labels = container.querySelectorAll('.play-toggle__label--wrap')
    expect(labels).toHaveLength(1)
    expect(labels[0]).toHaveTextContent('Stored name')
    expect(container.querySelector('.play-toggle__label')).toBeNull()
  })
})
