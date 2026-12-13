import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte'
import CastTable from '@khaos-machine/khaotik-ui/components/svelte/CastTable.svelte'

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
