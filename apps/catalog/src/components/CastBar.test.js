import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import CastBar from '@khaos-machine/khaotik-ui/components/svelte/CastBar.svelte'

const style = readFileSync(join(import.meta.dirname, '../../../../components/svelte/CastBar.svelte'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('<style>')[1]
const rule = (selector) => style.match(new RegExp(`${selector.replace(/[.]/g, '\\.')}\\s*\\{([^}]*)\\}`))?.[1] ?? ''

const current = { voiceId: 'old', name: 'Stored name', playable: true }
const candidate = { id: 'new', name: 'Candidate', sampleURL: 'local-test:new' }
describe('controlled CastBar (#175)', () => {
  it('preserves the stored current name; only the explicit Cast control writes', async () => {
    const oncast = vi.fn(), onplay = vi.fn()
    const { rerender } = render(CastBar, { props: { role: 'Role', current, candidate, oncast, onplay } })
    expect(screen.getByText('Stored name')).toBeInTheDocument()
    expect(oncast).not.toHaveBeenCalled()
    await fireEvent.click(screen.getByRole('button', { name: "Play Stored name's sample" }))
    expect(onplay).toHaveBeenLastCalledWith('current')
    await fireEvent.click(screen.getByRole('button', { name: "Play Candidate's sample" }))
    expect(onplay).toHaveBeenLastCalledWith('candidate')
    expect(oncast).not.toHaveBeenCalled()
    await fireEvent.click(screen.getByRole('button', { name: 'Cast Role as Candidate' }))
    expect(oncast).toHaveBeenCalledOnce()
    await rerender({ pending: true })
    expect(screen.getByText('Stored name')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Casting Role as Candidate…')
    await fireEvent.click(screen.getByRole('button', { name: 'Cast Role as Candidate' }))
    expect(oncast).toHaveBeenCalledOnce()
  })
  it.each([
    { candidate: undefined, reason: 'Pick a voice for Role.', line: 'Selected: none' },
    { candidate: { ...candidate, id: 'old', name: 'Stored name' }, reason: "Stored name is Role's voice.", line: 'Stored name' },
    { disabledReason: 'Read the cast before casting.', reason: 'Read the cast before casting.', line: 'Read the cast before casting.' },
  ])('keeps the disabled Cast focusable, its reason on hover and as its description (%j)', async ({ reason, line, ...overrides }) => {
    const oncast = vi.fn()
    const { container } = render(CastBar, { props: { role: 'Role', current, candidate, oncast, ...overrides } })
    const cast = screen.getByRole('button', { name: /^Cast Role/ })
    expect(cast).toHaveAttribute('aria-disabled', 'true')
    expect(cast).not.toHaveAttribute('disabled')
    expect(cast.tabIndex).toBe(0)
    expect(cast).toHaveAccessibleDescription(reason)
    expect(cast).toHaveAttribute('title', reason)
    expect(container.querySelector('.cast-bar__note')).toHaveTextContent(line)
    await fireEvent.click(cast); expect(oncast).not.toHaveBeenCalled()
  })
  it('always draws the one note line (#282): "Selected: none", the name, then the pending and host messages', async () => {
    const { container, rerender } = render(CastBar, { props: { role: 'Role', current, oncast: vi.fn() } })
    const line = container.querySelector('.cast-bar__note')
    expect(line).toHaveTextContent(/^Selected: none$/)
    await rerender({ candidate })
    expect(container.querySelector('.cast-bar__note')).toBe(line)
    expect(line).toHaveTextContent(/^Candidate$/)
    const cast = screen.getByRole('button', { name: 'Cast Role as Candidate' })
    expect(cast).not.toHaveAttribute('aria-disabled')
    expect(cast).toHaveAttribute('title', 'Cast Role as Candidate')
    await rerender({ pending: true })
    expect(container.querySelector('.cast-bar__note')).toBe(line)
    expect(line).toHaveTextContent('Casting Role as Candidate…')
    await rerender({ pending: false, current: { voiceId: 'new', name: 'Candidate', playable: true }, note: { tone: 'success', text: 'Role is cast as Candidate.' } })
    expect(container.querySelector('.cast-bar__note')).toBe(line)
    expect(line).toHaveTextContent('Role is cast as Candidate.')
  })
  it('holds one height: a single-line note at a fixed height, a row that never wraps, and nothing that moves (#282)', () => {
    expect(rule('.cast-bar__note')).toMatch(/(^|;)\s*height:/)
    expect(rule('.cast-bar__note')).toMatch(/flex-wrap:\s*nowrap/)
    expect(rule('.cast-bar__note')).not.toMatch(/overflow-wrap/)
    expect(rule('.cast-bar__row')).toMatch(/flex-wrap:\s*nowrap/)
    expect(style).toMatch(/text-overflow:\s*ellipsis/)
    expect(style).not.toMatch(/transition|animation/)
  })
  it('labels the "···" overflow', () => {
    render(CastBar, { props: { role: 'Role', current, candidate, onuncast: vi.fn() } })
    const more = screen.getByRole('button', { name: 'More casting actions' })
    expect(more).toHaveAttribute('title', 'More casting actions')
  })
  it('hides remove unless supplied, and never optimistically removes a confirmed voice', async () => {
    const onuncast = vi.fn()
    const { rerender } = render(CastBar, { props: { role: 'Role', current, candidate } })
    expect(screen.queryByRole('button', { name: 'More casting actions' })).toBeNull()
    await rerender({ onuncast })
    await fireEvent.click(screen.getByRole('button', { name: 'Remove voice', hidden: true }))
    expect(onuncast).toHaveBeenCalledOnce()
    expect(screen.getByText('Stored name')).toBeInTheDocument()
  })
  it.each([
    "Engine doesn't offer Candidate any more, so Role wasn't cast. The voices were read again.",
    "Role is no longer in this story, so it wasn't cast.",
    "Role was merged into Survivor, so it wasn't cast.",
    "Role's voice changed before this cast landed. Cast again if you still want Candidate.",
    "Your account isn't approved for casting yet.",
    'Casting is switched off on this Engine.',
    "Role's stored voice can't be read, so Engine can't cast it. Host answer",
    "Couldn't cast Role. Host answer",
    'Checking whether Role was cast…',
  ])('renders host refusal/uncertainty unchanged, keeping confirmed value: %s', async (text) => {
    const run = vi.fn(), oncast = vi.fn(), onplay = vi.fn()
    render(CastBar, { props: { role: 'Role', current, candidate, oncast, onplay, disabledReason: text, note: { tone: 'danger', text, action: { label: 'Try again', run } } } })
    expect(screen.getByRole('alert')).toHaveTextContent(text)
    expect(screen.getByText('Stored name')).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: 'Try again' })); expect(run).toHaveBeenCalledOnce()
    await fireEvent.click(screen.getByRole('button', { name: "Play Candidate's sample" })); expect(onplay).toHaveBeenCalledWith('candidate')
    expect(oncast).not.toHaveBeenCalled()
  })
})
