import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import CastingSummary from '@khaos-machine/khaotik-ui/components/svelte/CastingSummary.svelte'

describe('CastingSummary (#175)', () => {
  it('uses the stored name and host link, reports play without any chooser/write', async () => {
    const onplay = vi.fn()
    render(CastingSummary, { props: { state: 'named', voice: { voiceId: 'omitted', name: 'Stored name', playable: true }, onplay, castHref: '#host-selected-role' } })
    expect(screen.getByText('Stored name')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open in Cast' })).toHaveAttribute('href', '#host-selected-role')
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(screen.queryByText('Design a voice')).toBeNull()
    expect(onplay).not.toHaveBeenCalled()
    await fireEvent.click(screen.getByRole('button', { name: "Play Stored name's sample" }))
    expect(onplay).toHaveBeenCalledOnce()
  })
  it.each([['notCast', 'Not cast'], ['reading', 'Reading…'], ['unknown', 'Unknown']])('renders explicit %s instead of inventing notCast', (state, copy) => {
    render(CastingSummary, { props: { state } })
    expect(screen.getByText(copy)).toBeInTheDocument()
    expect(screen.queryByRole('link')).toBeNull()
    if (state !== 'notCast') expect(screen.queryByText('Not cast')).toBeNull()
  })
  it('offers only a supplied unknown retry and fixed empty-story explanation', async () => {
    const onretry = vi.fn()
    const { rerender } = render(CastingSummary, { props: { state: 'unknown', onretry } })
    await fireEvent.click(screen.getByRole('button', { name: 'Try again' })); expect(onretry).toHaveBeenCalledOnce()
    await rerender({ unavailable: true, castHref: '#must-not-open' })
    expect(screen.getByText('Import a screenplay before casting.')).toBeInTheDocument()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
