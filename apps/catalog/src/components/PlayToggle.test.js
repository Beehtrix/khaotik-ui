import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import PlayToggle from '@khaos-machine/khaotik-ui/components/svelte/PlayToggle.svelte'
import { createRawSnippet } from 'svelte'

const props = { voiceId: 'a', name: 'A', playable: true }
describe('PlayToggle (#175)', () => {
  it('only reports a gesture; row glyphs never take Tab or bubble selection/open', async () => {
    const onplay = vi.fn(), onstop = vi.fn()
    render(PlayToggle, { props: { ...props, inRow: true, onplay, onstop } })
    const button = screen.getByRole('button', { name: "Play A's sample" })
    expect(button).toHaveAttribute('tabindex', '-1')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    const parentClick = vi.fn(), parentDoubleClick = vi.fn()
    window.addEventListener('click', parentClick); window.addEventListener('dblclick', parentDoubleClick)
    expect(onplay).not.toHaveBeenCalled()
    await fireEvent.click(button); await fireEvent.dblClick(button)
    expect(onplay).toHaveBeenCalledOnce()
    expect(onstop).not.toHaveBeenCalled()
    expect(parentClick).not.toHaveBeenCalled(); expect(parentDoubleClick).not.toHaveBeenCalled()
    window.removeEventListener('click', parentClick); window.removeEventListener('dblclick', parentDoubleClick)
  })

  it('draws busy/playing/error from the shared owner, and stops the same id', async () => {
    const onplay = vi.fn(), onstop = vi.fn()
    const { container, rerender } = render(PlayToggle, { props: { ...props, onplay, onstop, playback: { id: 'a', state: 'busy', elapsedMs: 0, durationMs: null, error: null } } })
    const button = screen.getByRole('button', { name: "Stop A's sample" })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveAttribute('aria-busy', 'true')
    await fireEvent.click(button); expect(onstop).toHaveBeenCalledOnce()
    await rerender({ playback: { id: 'a', state: 'playing', elapsedMs: 500, durationMs: 2000, error: null } })
    expect(container.querySelector('[data-elapsed]')).toHaveAttribute('style', expect.stringContaining('25%'))
    await rerender({ playback: { id: 'b', state: 'playing', elapsedMs: 500, durationMs: 2000, error: null } })
    expect(screen.getByRole('button', { name: "Play A's sample" })).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('[data-elapsed]')).toBeNull()
    await rerender({ playback: { id: 'a', state: 'error', elapsedMs: 0, durationMs: null, error: 'Safe failure' } })
    expect(screen.getByRole('button')).toHaveAccessibleDescription('Safe failure')
    await fireEvent.click(screen.getByRole('button')); expect(onplay).toHaveBeenCalledOnce()
  })

  it.each([{ playable: false, reason: "There's no sample of A yet." }, { playable: true, disabledReason: 'Unavailable here.', reason: 'Unavailable here.' }])('keeps unavailable actions named/focusable without playing (%j)', async ({ reason, ...overrides }) => {
    const onplay = vi.fn()
    render(PlayToggle, { props: { ...props, ...overrides, onplay } })
    const button = screen.getByRole('button', { name: "Play A's sample" })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).not.toHaveAttribute('disabled')
    expect(button.tabIndex).toBe(0)
    expect(button).toHaveAccessibleDescription(reason)
    await fireEvent.click(button); expect(onplay).not.toHaveBeenCalled()
  })

  it('takes full host play/stop names (#189) and keeps the sample defaults without them', async () => {
    const { rerender } = render(PlayToggle, { props: { ...props, name: 'Take 3', playLabel: 'Play Take 3, AI-generated', stopLabel: 'Stop Take 3, AI-generated' } })
    expect(screen.getByRole('button')).toHaveAccessibleName('Play Take 3, AI-generated')
    await rerender({ playback: { id: 'a', state: 'playing', elapsedMs: 0, durationMs: null, error: null } })
    expect(screen.getByRole('button')).toHaveAccessibleName('Stop Take 3, AI-generated')
    await rerender({ playLabel: '', stopLabel: '', name: 'A' })
    expect(screen.getByRole('button')).toHaveAccessibleName("Stop A's sample")
    await rerender({ playback: null })
    expect(screen.getByRole('button')).toHaveAccessibleName("Play A's sample")
  })

  it('keeps the full rectangular fine/coarse target, 16px glyph and reduced-motion elapsed rule in source', () => {
    const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/PlayToggle.svelte`, 'utf8')
    expect(source).toMatch(/font-size:\s*16px/)
    expect(source).toMatch(/\.play-toggle__glyph\s*\{[^}]*flex:\s*none/)
    expect(source).toMatch(/\.play-toggle__label\s*\{[^}]*min-width:\s*0[^}]*overflow:\s*hidden/)
    expect(source).toContain('class="play-toggle__label"')
    expect(source).toMatch(/min-height:\s*24px/)
    expect(source).toMatch(/pointer:\s*coarse/)
    expect(source).toMatch(/min-height:\s*32px/)
    expect(source).toMatch(/prefers-reduced-motion:\s*reduce/)
    expect(source).toMatch(/border-radius:\s*0/)
    expect(source).not.toMatch(/new Audio|window\.addEventListener/)
  })
})

// Cast legibility K4 (C2): CastTable's voice cell is a PlayToggle with the name as its label.
describe('PlayToggle wrapLabel (Cast legibility K4)', () => {
  const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/PlayToggle.svelte`, 'utf8')
  const style = source.split('<style>')[1].split('</style>')[0]
  const rule = (/** @type {string} */ selector) => new RegExp(`${selector.replace(/[.]/g, '\\.')}\\s*\\{([^}]*)\\}`).exec(style)?.[1] ?? ''
  const name = createRawSnippet(() => ({ render: () => '<span>Zubenelgenubi (General American)</span>' }))

  it('the voice-cell label wraps and is never ellipsized', () => {
    const { container } = render(PlayToggle, { props: { ...props, inRow: true, wrapLabel: true, children: name } })
    const label = container.querySelector('.play-toggle__label--wrap')
    expect(label).toHaveTextContent('Zubenelgenubi (General American)')
    expect(label).not.toHaveClass('play-toggle__label')
    expect(container.querySelector('button')).toHaveClass('play-toggle--wrap')
    const wrapped = rule('.play-toggle__label--wrap')
    expect(wrapped).toMatch(/white-space:\s*normal/)
    expect(wrapped).toMatch(/overflow:\s*visible/)
    expect(wrapped).toMatch(/text-overflow:\s*clip/)
    expect(wrapped).toMatch(/overflow-wrap:\s*normal/)
    expect(wrapped).not.toMatch(/ellipsis|nowrap|overflow:\s*hidden/)
  })

  it('keeps the default label markup and CSS unchanged', () => {
    const { container } = render(PlayToggle, { props: { ...props, inRow: true, children: name } })
    const label = container.querySelector('.play-toggle__label')
    expect(label).toHaveTextContent('Zubenelgenubi (General American)')
    expect(container.querySelector('.play-toggle__label--wrap')).toBeNull()
    expect(container.querySelector('button')).not.toHaveClass('play-toggle--wrap')
    expect(rule('.play-toggle__label').trim()).toBe('min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-inline-start: var(--spacing-2xs);')
  })
})
