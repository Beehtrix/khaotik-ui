import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import TransportStrip from '@khaos-machine/khaotik-ui/components/svelte/TransportStrip.svelte'

// KP4 (#188): a controlled, presentational transport. The host owns playback,
// position, elapsed time, skips and every word; the strip only draws them and
// reports the Play/Stop gesture.
const host = {
  playLabel: 'Play from here',
  playName: 'Play from here: chosen takes from line 34, AI-generated',
  stopLabel: 'Stop',
  stopName: 'Stop the chosen takes, AI-generated',
}

/** @type {Array<'busy'|'playing'>} */
const activeStates = ['busy', 'playing']

describe('TransportStrip (#188)', () => {
  it('disabled transport stays focusable, explains why, and sends no action', async () => {
    const user = userEvent.setup()
    const onplay = vi.fn(), onstop = vi.fn()
    const reason = 'No line has a chosen take yet. Choose a take to play the story.'
    render(TransportStrip, { props: { ...host, disabledReason: reason, onplay, onstop } })

    // The reason is visible text, not a tooltip or hover-only hint.
    const note = screen.getByText(reason)
    expect(note).toBeVisible()
    expect(note.closest('[aria-hidden="true"]')).toBeNull()

    const button = screen.getByRole('button', { name: host.playName })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).not.toHaveAttribute('disabled')
    expect(button).toHaveAccessibleDescription(reason)
    expect(button.getAttribute('aria-describedby')).toBe(note.id)

    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    await user.click(button)
    await fireEvent.click(button)
    expect(onplay).not.toHaveBeenCalled()
    expect(onstop).not.toHaveBeenCalled()
  })

  it('uses host labels and full accessible names, and keeps one focused control across play and stop', async () => {
    const user = userEvent.setup()
    const onplay = vi.fn(), onstop = vi.fn()
    const { rerender } = render(TransportStrip, { props: { ...host, onplay, onstop } })

    const play = screen.getByRole('button', { name: host.playName })
    expect(play).toHaveTextContent(host.playLabel)
    await user.tab()
    expect(play).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onplay).toHaveBeenCalledOnce()
    expect(onstop).not.toHaveBeenCalled()
    // No optimistic state: nothing changes until the host says it is playing.
    expect(screen.getByRole('button', { name: host.playName })).toBe(play)

    await rerender({ state: 'busy' })
    expect(screen.getByRole('button', { name: host.stopName })).toBe(play)
    expect(play).toHaveFocus()
    await user.keyboard(' ')
    expect(onstop).toHaveBeenCalledOnce()

    await rerender({ state: 'playing' })
    const stop = screen.getByRole('button', { name: host.stopName })
    expect(stop).toBe(play)
    expect(stop).toHaveFocus()
    expect(stop).toHaveTextContent(host.stopLabel)
    await user.keyboard(' ')
    expect(onstop).toHaveBeenCalledTimes(2)
    expect(onplay).toHaveBeenCalledOnce()

    await rerender({ state: 'stopped' })
    expect(screen.getByRole('button', { name: host.playName })).toBe(play)
    expect(play).toHaveFocus()
    expect(play.closest('[aria-busy]')).toBeNull()
  })

  it('offers Stop while the host is busy, and marks the strip busy', async () => {
    const onstop = vi.fn()
    const { container } = render(TransportStrip, { props: { ...host, state: 'busy', onstop } })
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: host.stopName }))
    expect(onstop).toHaveBeenCalledOnce()
  })

  it('draws the host position, mono elapsed, skipped count, status word and caption, and follows a controlled rerender', async () => {
    const { container, rerender } = render(TransportStrip, { props: {
      ...host, state: 'playing', position: 'Scene 12 of 61 · line 34 of 66', elapsed: '0:42', skipped: 0,
      status: 'stale', caption: 'Voices are AI-generated.',
    } })
    expect(screen.getByText('Scene 12 of 61 · line 34 of 66')).toBeVisible()
    const elapsed = screen.getByText('0:42')
    expect(elapsed).toHaveAttribute('data-elapsed')
    expect(screen.getByText('stale')).toBeVisible()
    expect(screen.getByText('stale')).toHaveAttribute('data-tone', 'neutral')
    expect(screen.getByText('Voices are AI-generated.')).toBeVisible()
    // Zero skips say nothing: the count appears once a line is passed.
    expect(container.textContent).not.toMatch(/skipped/)

    await rerender({ position: 'Scene 13 of 61 · line 1 of 40', elapsed: '1:05', skipped: 2, status: '' })
    expect(screen.getByText('Scene 13 of 61 · line 1 of 40')).toBeVisible()
    expect(screen.getByText('1:05')).toBeVisible()
    expect(screen.getByText('2 skipped')).toBeVisible()
    expect(screen.queryByText('stale')).toBeNull()
    expect(screen.queryByText('0:42')).toBeNull()
  })

  it('renders with no props: a Play from here button, no invented position, time, count, status or caption', async () => {
    const { container } = render(TransportStrip)
    const button = screen.getByRole('button', { name: 'Play from here' })
    expect(button).not.toHaveAttribute('aria-disabled')
    expect(container.querySelector('[data-elapsed]')).toBeNull()
    expect(container.textContent?.trim()).toBe('Play from here')
    await fireEvent.click(button) // no callback supplied: nothing throws
  })

  it.each(activeStates)('blocks Stop in %s only when the host provides a reason', async (state) => {
    const user = userEvent.setup()
    const onplay = vi.fn(), onstop = vi.fn()
    const { rerender } = render(TransportStrip, { props: {
      ...host, state, disabledReason: 'Stopping is unavailable while the host reconnects.', onplay, onstop,
    } })
    const button = screen.getByRole('button', { name: host.stopName })
    expect(button).toHaveAccessibleDescription('Stopping is unavailable while the host reconnects.')
    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter} ')
    await user.click(button)
    expect(onplay).not.toHaveBeenCalled()
    expect(onstop).not.toHaveBeenCalled()
    await rerender({ disabledReason: '' })
    expect(button).not.toHaveAttribute('aria-disabled')
    expect(button).not.toHaveAttribute('aria-describedby')
    await user.keyboard('{Enter}')
    expect(onstop).toHaveBeenCalledOnce()
  })

  it.each(activeStates)('accepts absent Stop callbacks in %s without changing host state', async (state) => {
    const user = userEvent.setup()
    render(TransportStrip, { props: { state } })
    const button = screen.getByRole('button', { name: 'Stop' })
    await user.tab()
    await user.keyboard('{Enter} ')
    await user.click(button)
    expect(screen.getByRole('button', { name: 'Stop' })).toBe(button)
  })

  it('keeps the elapsed time mono, wraps long text, and has no hover-only affordance (source read; jsdom resolves no CSS)', () => {
    const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/TransportStrip.svelte`, 'utf8')
    const style = source.slice(source.indexOf('<style>'))
    expect(style).toMatch(/\.transport-strip__elapsed\s*\{[^}]*font-family:\s*var\(--font-mono\)/)
    expect(style).toMatch(/\.transport-strip__elapsed\s*\{[^}]*font-variant-numeric:\s*tabular-nums/)
    expect(style).toMatch(/\.transport-strip__reason\s*\{[^}]*overflow-wrap:\s*anywhere/)
    expect(style).toMatch(/\.transport-strip__caption\s*\{[^}]*overflow-wrap:\s*anywhere/)
    expect(source).toMatch(/<Button\s+wrap\b/)
    expect(style).toMatch(/@media\s*\(pointer:\s*coarse\)\s*\{\s*\.transport-strip\s+:global\(\.ui-button\)\s*\{[^}]*min-height:\s*32px/)
    // Nothing is revealed only on hover.
    expect(style).not.toMatch(/:hover/)
    expect(source).not.toMatch(/title=/)
    // Play is neutral; gold is the screen's one primary (Record), never the transport.
    expect(source).not.toMatch(/variant=["']primary/)
  })
})

// A host that already explains the unavailable state elsewhere keeps the reason as the Play
// button's description only, with no second visible line (khaos-alpine).
describe('TransportStrip reasonVisible', () => {
  const reason = 'No line has a chosen take yet. Choose a take to play the story.'

  it('keeps the reason as the button description, with no visible line, when false', () => {
    const { container } = render(TransportStrip, { props: { ...host, disabledReason: reason, reasonVisible: false } })
    const button = screen.getByRole('button', { name: host.playName })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAccessibleDescription(reason)
    expect(container.querySelector('.transport-strip__reason')).toBeNull()
    const note = container.querySelector(`#${CSS.escape(button.getAttribute('aria-describedby') ?? '')}`)
    expect(note?.textContent).toBe(reason)
    expect(note?.classList.contains('visually-hidden')).toBe(true)
  })

  it('draws the visible line by default, as before', () => {
    const { container } = render(TransportStrip, { props: { ...host, disabledReason: reason } })
    expect(container.querySelector('.transport-strip__reason')?.textContent).toBe(reason)
  })
})
