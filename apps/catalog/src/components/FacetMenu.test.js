import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte'
import FacetMenu from '@khaos-machine/khaotik-ui/components/svelte/FacetMenu.svelte'

describe('controlled FacetMenu (#175)', () => {
  it('reports multiple values without locally committing, and Clear reports empty', async () => {
    const onselect = vi.fn()
    const { rerender } = render(FacetMenu, { props: { label: 'Tone', values: ['Firm'], options: ['Firm', 'Warm'], onselect } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Firm' }))
    const menu = await screen.findByRole('menu')
    expect(menu.parentElement.closest('body')).toBe(document.body)
    const warm = screen.getByRole('menuitemcheckbox', { name: 'Warm' })
    expect(warm).toHaveAttribute('aria-checked', 'false')
    await fireEvent.click(warm)
    expect(onselect).toHaveBeenLastCalledWith(['Firm', 'Warm'])
    expect(warm).toHaveAttribute('aria-checked', 'false')
    await rerender({ values: ['Firm', 'Warm'] })
    expect(screen.getByRole('button', { name: 'Tone: Firm, Warm' })).toBeInTheDocument()
    expect(warm).toHaveAttribute('aria-checked', 'true')
    await fireEvent.click(screen.getByRole('menuitem', { name: 'Clear' }))
    expect(onselect).toHaveBeenLastCalledWith([])
    await rerender({ values: [] })
    expect(screen.getByRole('button', { name: 'Tone: Any' })).toBeInTheDocument()
  })

  it('closes Clear without letting queued pointer focus reclaim the hidden menu', async () => {
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', values: ['Firm'], options: ['Firm', 'Warm'], onselect } })
    const trigger = screen.getByRole('button', { name: 'Tone: Firm' })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    const menu = await screen.findByRole('menu')
    await waitFor(() => expect(menu).toHaveFocus())
    const clear = screen.getByRole('menuitem', { name: 'Clear' })
    // Pointer movement schedules Ark's menu focus for the next animation frame.
    await fireEvent.pointerMove(clear, { pointerType: 'mouse', clientX: 10, clientY: 10 })
    await fireEvent.click(clear)
    expect(onselect).toHaveBeenLastCalledWith([])
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(trigger).toHaveFocus()
  })

  it('does not keep restoring focus after Clear has settled', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: ['Firm', 'Warm'] } })
    const outside = document.createElement('button')
    outside.textContent = 'Outside'
    document.body.append(outside)
    try {
      const trigger = screen.getByRole('button', { name: 'Tone: Any' })
      await fireEvent.click(trigger)
      await screen.findByRole('menu')
      await fireEvent.click(screen.getByRole('menuitem', { name: 'Clear' }))
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      expect(trigger).toHaveFocus()
      outside.focus()
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      expect(outside).toHaveFocus()
    } finally { outside.remove() }
  })

  it('uses keyboard checks without closing, then Any reports empty and restores the trigger', async () => {
    const onselect = vi.fn()
    const { rerender } = render(FacetMenu, { props: { label: 'Tone', options: ['Firm', 'Warm'], onselect } })
    const trigger = screen.getByRole('button', { name: 'Tone: Any' })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    const menu = await screen.findByRole('menu')
    await waitFor(() => expect(menu).toHaveFocus())
    await fireEvent.keyDown(menu, { key: 'ArrowDown' })
    await fireEvent.keyDown(menu, { key: ' ' })
    await waitFor(() => expect(onselect).toHaveBeenLastCalledWith(['Firm']))
    expect(menu).toBeVisible()
    await rerender({ values: ['Firm'] })
    await fireEvent.keyDown(menu, { key: 'ArrowDown' })
    await fireEvent.keyDown(menu, { key: 'Enter' })
    await waitFor(() => expect(onselect).toHaveBeenLastCalledWith(['Firm', 'Warm']))
    await fireEvent.keyDown(menu, { key: 'Home' })
    await fireEvent.keyDown(menu, { key: 'Enter' })
    await waitFor(() => expect(onselect).toHaveBeenLastCalledWith([]))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(trigger).toHaveFocus()
  })

  it('uses Ark keyboard navigation and restores focus on Escape in the body portal', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: ['Firm', 'Warm'] } })
    const trigger = screen.getByRole('button', { name: 'Tone: Any' })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    const menu = await screen.findByRole('menu')
    await waitFor(() => expect(menu).toHaveFocus())
    await fireEvent.keyDown(menu, { key: 'w' })
    await waitFor(() => expect(menu).toHaveAttribute('aria-activedescendant', screen.getByRole('menuitemcheckbox', { name: 'Warm' }).id))
    await fireEvent.keyDown(menu, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})

// Cast legibility K5: an opt-in count summary keeps a facet's trigger short (label in name).
describe('FacetMenu summary (Cast legibility K5)', () => {
  const options = ['Bright', 'Firm', 'Warm']
  it.each([
    [[], 'Tone: Any', 'Tone: Any'],
    [['Firm'], 'Tone: Firm', 'Tone: Firm'],
    [['Firm', 'Warm'], 'Tone: Firm, Warm', 'Tone: Firm, Warm'],
    [['Bright', 'Firm', 'Warm'], 'Tone: 3 chosen', 'Tone: 3 chosen: Bright, Firm, Warm'],
  ])('summary="count" with %j shows %s, named %s', (values, text, name) => {
    render(FacetMenu, { props: { label: 'Tone', options, values, summary: 'count' } })
    const trigger = screen.getByRole('button', { name })
    expect(trigger.textContent?.trim()).toBe(text)
  })

  it('without the prop, every chosen value is listed, as before', () => {
    render(FacetMenu, { props: { label: 'Tone', options, values: ['Bright', 'Firm', 'Warm'] } })
    const trigger = screen.getByRole('button', { name: 'Tone: Bright, Firm, Warm' })
    expect(trigger.textContent?.trim()).toBe('Tone: Bright, Firm, Warm')
  })
})

// Cast legibility K6 (M8): a host note is plain text outside role="menu", described-by.
describe('FacetMenu note (Cast legibility K6)', () => {
  it('renders the host note outside the menu and names it as the menu description', async () => {
    render(FacetMenu, { props: { label: 'Perceived ethnicity', options: ['Label alpha', 'Label beta'], note: 'Host note text.' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Perceived ethnicity: Any' }))
    const menu = await screen.findByRole('menu')
    const note = document.getElementById(menu.getAttribute('aria-describedby') ?? '')
    expect(note).toHaveTextContent(/^Host note text\.$/)
    expect(menu.contains(note)).toBe(false)
    expect(note?.closest('[role="menu"]')).toBeNull()
  })

  it('without a note the menu has no description', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: ['Firm', 'Warm'] } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Any' }))
    expect(await screen.findByRole('menu')).not.toHaveAttribute('aria-describedby')
  })
})
