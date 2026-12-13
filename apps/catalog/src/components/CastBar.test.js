import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import CastBar from '@khaos-machine/khaotik-ui/components/svelte/CastBar.svelte'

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
    { candidate: undefined, reason: 'Pick a voice for Role.' },
    { candidate: { ...candidate, id: 'old', name: 'Stored name' }, reason: "Stored name is Role's voice." },
    { disabledReason: 'Read the cast before casting.', reason: 'Read the cast before casting.' },
  ])('keeps the disabled Cast focusable with visible reason (%j)', async ({ reason, ...overrides }) => {
    const oncast = vi.fn()
    render(CastBar, { props: { role: 'Role', current, candidate, oncast, ...overrides } })
    const cast = screen.getByRole('button', { name: /^Cast Role/ })
    expect(cast).toHaveAttribute('aria-disabled', 'true')
    expect(cast).not.toHaveAttribute('disabled')
    expect(cast.tabIndex).toBe(0)
    expect(cast).toHaveAccessibleDescription(reason)
    expect(screen.getByText(reason)).toBeVisible()
    await fireEvent.click(cast); expect(oncast).not.toHaveBeenCalled()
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
