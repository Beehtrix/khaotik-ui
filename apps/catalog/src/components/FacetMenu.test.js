import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { tick } from 'svelte'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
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

const frames2 = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

// #228 (M4): the short menu's DOM, recorded on the commit before the long-menu variant,
// so the variant cannot change the short menu without this file changing too. Ids are
// replaced, in order of first appearance, by stable placeholders. `data-uid` and
// `data-controls` carry the instance id, which moves with test order. Svelte's scoped
// class hashes the component's absolute path, so it differs per checkout: it becomes
// `svelte-scoped`.
const ID_ATTRIBUTES = ['id', 'for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'aria-activedescendant', 'data-ownedby', 'data-uid', 'data-controls']
const normaliseIds = (html, seen = new Map()) => html.replace(new RegExp(`\\s(${ID_ATTRIBUTES.join('|')})="([^"]*)"`, 'g'), (_, name, value) => {
  const ids = value.split(/\s+/).filter(Boolean).map((id) => {
    if (!seen.has(id)) seen.set(id, `id-${seen.size + 1}`)
    return seen.get(id)
  })
  return ` ${name}="${ids.join(' ')}"`
}).replace(/\bsvelte-[a-z0-9]+\b/g, 'svelte-scoped')

describe('FacetMenu short menu (#228)', () => {
  it('menu variant DOM is unchanged (#228)', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: ['Firm', 'Warm'], values: ['Firm'] } })
    const trigger = screen.getByRole('button', { name: 'Tone: Firm' })
    const seen = new Map()
    const closed = normaliseIds(trigger.outerHTML, seen)
    await fireEvent.click(trigger)
    const menu = await screen.findByRole('menu')
    await frames2()
    const positioner = menu.closest('[data-part="positioner"]')
    expect(positioner).not.toBeNull()
    await expect(`${closed}\n${normaliseIds(positioner.outerHTML, seen)}\n`).toMatchFileSnapshot('__snapshots__/facet-menu-short.html')
  })
})

// #228: a facet with more than 12 options opens a filter field over a multi-select
// listbox (designer Q3, as amended by Q-A and Q-B). Focus is asserted after frames2(),
// with real timers; a test that needs the status timer opens first, then fakes only
// setTimeout and clearTimeout, so requestAnimationFrame stays real.
describe('long facet menus (#228)', () => {
  afterEach(() => { vi.useRealTimers() })

  const optionList = (n) => Array.from({ length: n }, (_, i) => `Option ${String(i + 1).padStart(2, '0')}`)
  const LONG = ['Firm', 'Warm', ...optionList(12)]
  const fakeTimers = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const advance = async (ms) => { await vi.advanceTimersByTimeAsync(ms); await tick() }
  const field = () => screen.getByRole('combobox')
  const listbox = () => screen.getByRole('listbox')
  const rows = () => within(listbox()).getAllByRole('option')
  const names = (elements) => elements.map((el) => el.textContent?.trim())
  const valueRows = () => rows().filter((row) => !['Any', 'Clear'].includes(row.textContent?.trim() ?? '') && row.getAttribute('aria-disabled') !== 'true')
  const status = () => document.querySelector('[role="status"]')
  const activeId = () => field().getAttribute('aria-activedescendant') ?? ''
  const isOpen = () => screen.queryByRole('dialog') !== null

  /** Focus the trigger and press ↓, as red 2 does, then wait for Ark's focus frame. */
  async function openByArrow(name) {
    const trigger = screen.getByRole('button', { name })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    await frames2()
    return trigger
  }

  it('1. threshold: 12 options stay a menu; 13 open the filter (C1)', async () => {
    const short = render(FacetMenu, { props: { label: 'Tone', options: optionList(12) } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Any' }))
    expect(await screen.findByRole('menu')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).toBeNull()
    short.unmount()

    render(FacetMenu, { props: { label: 'Tone', options: optionList(13) } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Any' }))
    await frames2()
    expect(screen.getByRole('combobox', { name: 'Filter Tone' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: 'Tone' })).toBe(listbox())
    expect(names(rows())).toEqual(['Any', ...optionList(13), 'Clear'])
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('1. threshold: 22 tones, Alpine\'s real range, open the filter flat, in the given order (Q-A)', async () => {
    const tones = optionList(22).reverse()
    render(FacetMenu, { props: { label: 'Tone', options: tones } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Any' }))
    await frames2()
    expect(screen.getByRole('combobox', { name: 'Filter Tone' })).toBeInTheDocument()
    expect(within(listbox()).queryAllByRole('group')).toEqual([])
    expect(names(valueRows())).toEqual(tones)
  })

  // N1: groups normalisation lands in this slice, so it is tested here (formerly S3 reds 1, 3, 4).
  it('1. short grouped renders flat: 12 options in 3 groups give a menu in group order (Minor 10)', async () => {
    const groups = [
      { label: 'Language C', options: optionList(12).slice(8) },
      { label: 'Language A', options: optionList(12).slice(0, 4) },
      { label: 'Language B', options: optionList(12).slice(4, 8) },
    ]
    render(FacetMenu, { props: { label: 'Accent', groups } })
    await fireEvent.click(screen.getByRole('button', { name: 'Accent: Any' }))
    const menu = await screen.findByRole('menu')
    expect(within(menu).queryAllByRole('group')).toEqual([])
    for (const { label } of groups) expect(screen.queryByText(label)).toBeNull()
    expect(names(within(menu).getAllByRole('menuitemcheckbox'))).toEqual(groups.flatMap((g) => g.options))
  })

  it('3. flat stays flat: no role="group" in either variant, and filtered values sit directly in the listbox', async () => {
    const short = render(FacetMenu, { props: { label: 'Tone', options: optionList(3) } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Any' }))
    expect(within(await screen.findByRole('menu')).queryAllByRole('group')).toEqual([])
    short.unmount()

    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    await fireEvent.click(screen.getByRole('button', { name: 'Tone: Any' }))
    await frames2()
    expect(within(listbox()).queryAllByRole('group')).toEqual([])
    for (const row of valueRows()) expect(row.parentElement).toBe(listbox())
  })

  it('4. a value repeated across 3 distinct grouped values renders a flat menu of x, y, z (Minor 9)', async () => {
    render(FacetMenu, { props: { label: 'Accent', groups: [{ label: 'A', options: ['x', 'y'] }, { label: 'B', options: ['x', 'z'] }] } })
    await fireEvent.click(screen.getByRole('button', { name: 'Accent: Any' }))
    const menu = await screen.findByRole('menu')
    expect(names(within(menu).getAllByRole('menuitemcheckbox'))).toEqual(['x', 'y', 'z'])
  })

  it('2. ↓, Enter, Space and a mouse click on the trigger open into the field (M1)', async () => {
    const user = userEvent.setup()
    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    const trigger = screen.getByRole('button', { name: 'Tone: Any' })
    trigger.focus()
    const notPrevented = await fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    expect(notPrevented, 'the ↓ keydown is default-prevented').toBe(false)
    await frames2()
    expect(isOpen()).toBe(true)
    expect(field()).toHaveFocus()

    for (const key of ['{Enter}', ' ']) {
      await user.keyboard('{Escape}')
      await frames2()
      expect(isOpen()).toBe(false)
      trigger.focus()
      await user.keyboard(key)
      await frames2()
      expect(field(), `opened by ${key}`).toHaveFocus()
    }

    await user.keyboard('{Escape}')
    await frames2()
    await fireEvent.pointerDown(trigger, { pointerType: 'mouse' })
    await fireEvent.click(trigger)
    await frames2()
    expect(field()).toHaveFocus()
  })

  it('3. filters while hidden choices stay chosen; Enter toggles the active option and stays open', async () => {
    const user = userEvent.setup()
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, values: ['Warm'], onselect } })
    await openByArrow('Tone: Warm')
    await user.keyboard('fir')
    expect(names(rows())).toEqual(['Any', 'Firm', 'Clear'])
    expect(screen.getByRole('button', { name: 'Tone: Warm' })).toBeInTheDocument()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeId()).toBe(screen.getByRole('option', { name: 'Firm' }).id)
    await user.keyboard('{Enter}')
    expect(onselect).toHaveBeenLastCalledWith(['Warm', 'Firm'])
    expect(isOpen()).toBe(true)
  })

  it('4. Space types into the field, with or without an active option; Enter toggles (Q-B)', async () => {
    const user = userEvent.setup()
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, onselect } })
    await openByArrow('Tone: Any')
    await user.keyboard(' ')
    expect(field()).toHaveValue(' ')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeId()).toBe(screen.getByRole('option', { name: 'Firm' }).id)
    await user.keyboard(' ')
    expect(field()).toHaveValue('  ')
    expect(onselect).not.toHaveBeenCalled()
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onselect).toHaveBeenLastCalledWith(['Firm'])
  })

  it('5. aria-selected is the checked state, never the active row (M3)', async () => {
    const user = userEvent.setup()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, values: ['Warm'] } })
    await openByArrow('Tone: Warm')
    expect(listbox()).toHaveAttribute('aria-multiselectable', 'true')
    const selected = () => valueRows().map((row) => [row.textContent?.trim(), row.getAttribute('aria-selected')])
    expect(selected()).toEqual(LONG.map((value) => [value, value === 'Warm' ? 'true' : 'false']))
    for (const name of ['Any', 'Clear']) expect(screen.getByRole('option', { name })).not.toHaveAttribute('aria-selected')
    const before = selected()
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(activeId()).not.toBe('')
    expect(selected()).toEqual(before)
  })

  it('6. Esc clears the text first, then closes; Shift+Tab closes onto the trigger (Minor 1, Minor 4)', async () => {
    const user = userEvent.setup({ delay: null })
    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    const trigger = await openByArrow('Tone: Any')
    fakeTimers()
    await user.keyboard('zzz')
    await advance(500)
    expect(status()).toHaveTextContent('No options match.')
    await user.keyboard('{Escape}')
    expect(field()).toHaveValue('')
    expect(isOpen()).toBe(true)
    expect(status()?.textContent).toBe('')
    await advance(500)
    expect(status()?.textContent).toBe('')
    vi.useRealTimers()

    await user.keyboard('{Escape}')
    await frames2()
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()

    await openByArrow('Tone: Any')
    expect(field()).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    await frames2()
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
  })

  // N2: with text, Esc clears the text and the active row; a second Esc closes. The ↓
  // between them makes a row active again, so only the open path's reset can clear it.
  const closePaths = {
    'Esc twice': async (user) => {
      await user.keyboard('{Escape}{ArrowDown}')
      expect(activeId()).toBe(screen.getByRole('option', { name: 'Any' }).id)
      await user.keyboard('{Escape}')
    },
    'a pointerdown outside': async (_user, outside) => { await fireEvent.pointerDown(outside, { pointerType: 'mouse' }) },
    'choosing Any': async () => { await fireEvent.click(screen.getByRole('option', { name: 'Any' })) },
    Tab: async (user) => { await user.tab() },
  }
  const reopens = {
    '↓ on the trigger': async (trigger) => { trigger.focus(); await fireEvent.keyDown(trigger, { key: 'ArrowDown' }) },
    'a mouse click': async (trigger) => { await fireEvent.pointerDown(trigger, { pointerType: 'mouse' }); await fireEvent.click(trigger) },
  }
  const cases = Object.keys(closePaths).flatMap((close) => Object.keys(reopens).map((reopen) => [close, reopen]))

  it.each(cases)('7. closed by %s and reopened by %s, the menu starts clean (M2, PR-A)', async (close, reopen) => {
    const user = userEvent.setup({ delay: null })
    const outside = document.createElement('button')
    outside.textContent = 'Outside'
    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    document.body.append(outside)
    try {
      const trigger = await openByArrow('Tone: Any')
      fakeTimers()
      await user.keyboard('fi')
      await advance(500)
      expect(status()).toHaveTextContent('1 option')
      await user.keyboard('r')
      await user.keyboard('{ArrowDown}')
      expect(activeId()).not.toBe('')

      await closePaths[close](user, outside)
      // zag dismisses an outside pointerdown or focus in a deferred frame, then the close
      // goes through the controlled `open`: two frames are not enough, four are.
      await frames2()
      await frames2()
      expect(isOpen(), `closed by ${close}`).toBe(false)
      await reopens[reopen](trigger)
      await frames2()

      expect(isOpen()).toBe(true)
      expect(field()).toHaveValue('')
      expect(names(valueRows())).toEqual(LONG)
      expect(activeId()).toBe('')
      expect(listbox().querySelector('[data-active]')).toBeNull()
      expect(status()?.textContent).toBe('')
      await advance(500)
      expect(status()?.textContent).toBe('')
      await user.keyboard('{ArrowDown}')
      expect(activeId()).toBe(screen.getByRole('option', { name: 'Any' }).id)
    } finally { outside.remove() }
  })

  it('7b. Enter with no active row chooses nothing and stays open (PR M1)', async () => {
    const user = userEvent.setup()
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, values: ['Warm'], onselect } })
    await openByArrow('Tone: Warm')
    expect(activeId()).toBe('')
    await user.keyboard('{Enter}')
    await user.keyboard('fir')
    expect(activeId()).toBe('')
    await user.keyboard('{Enter}')
    await frames2()
    expect(onselect).not.toHaveBeenCalled()
    expect(isOpen()).toBe(true)
    expect(field()).toHaveFocus()
  })

  it('7c. the filtered variant renders the host note outside the listbox, as the popover\'s description (PR m1)', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: LONG, note: 'Host note text.' } })
    await openByArrow('Tone: Any')
    const dialog = screen.getByRole('dialog')
    const note = document.getElementById(dialog.getAttribute('aria-describedby') ?? '')
    expect(note).toHaveTextContent(/^Host note text\.$/)
    expect(dialog.contains(note)).toBe(true)
    expect(listbox().contains(note)).toBe(false)
  })

  it('7d. pressing a row keeps focus in the field: every row default-prevents pointerdown (PR m2)', async () => {
    const user = userEvent.setup()
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, onselect } })
    await openByArrow('Tone: Any')
    for (const name of ['Any', 'Firm', 'Clear']) {
      const notPrevented = await fireEvent.pointerDown(screen.getByRole('option', { name }), { pointerType: 'mouse' })
      expect(notPrevented, `${name} default-prevents pointerdown`).toBe(false)
    }
    // user-event skips the mousedown, and its focus move, after a prevented pointerdown.
    await user.pointer({ keys: '[MouseLeft>]', target: screen.getByRole('option', { name: 'Firm' }) })
    expect(field()).toHaveFocus()
    await user.pointer({ keys: '[/MouseLeft]', target: screen.getByRole('option', { name: 'Firm' }) })
    expect(onselect).toHaveBeenLastCalledWith(['Firm'])
    expect(field()).toHaveFocus()

    await user.keyboard('zzz')
    const none = screen.getByRole('option', { name: 'No options match.' })
    expect(await fireEvent.pointerDown(none, { pointerType: 'mouse' }), 'the no-match row default-prevents pointerdown').toBe(false)
    await user.pointer({ keys: '[MouseLeft]', target: none })
    expect(field()).toHaveFocus()
  })

  it('8. no match: a disabled row between Any and Clear, which keys reach and nothing selects; the status settles (Minor 3, Minor 5)', async () => {
    const user = userEvent.setup({ delay: null })
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, onselect, noMatch: 'No tones match.', matchCount: (n) => `${n} matching tones` } })
    await openByArrow('Tone: Any')
    fakeTimers()
    await user.keyboard('zzz')
    const none = screen.getByRole('option', { name: 'No tones match.' })
    expect(none).toHaveAttribute('aria-disabled', 'true')
    expect(none).not.toHaveAttribute('aria-selected')
    expect(names(rows())).toEqual(['Any', 'No tones match.', 'Clear'])
    expect(status()?.textContent).toBe('')
    await advance(499)
    expect(status()?.textContent).toBe('')
    await advance(1)
    expect(status()?.textContent).toBe('No tones match.')

    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeId()).toBe(none.id)
    await user.keyboard('{Enter}')
    expect(onselect).not.toHaveBeenCalled()
    await user.keyboard('{ArrowDown}')
    expect(activeId()).toBe(screen.getByRole('option', { name: 'Clear' }).id)
    await fireEvent.click(none)
    expect(onselect).not.toHaveBeenCalled()
    expect(isOpen()).toBe(true)

    await user.clear(field())
    await user.keyboard('w')
    await advance(400)
    await user.keyboard('a')
    await advance(400)
    expect(status()?.textContent).toBe('')
    await advance(100)
    expect(status()?.textContent).toBe('1 matching tones')
  })

  it.each(['Any', 'Clear'])('9. %s reports empty, closes and returns focus to the trigger', async (name) => {
    const onselect = vi.fn()
    render(FacetMenu, { props: { label: 'Tone', options: LONG, values: ['Firm'], onselect } })
    const trigger = await openByArrow('Tone: Firm')
    await fireEvent.click(screen.getByRole('option', { name }))
    expect(onselect).toHaveBeenLastCalledWith([])
    await frames2()
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
  })

  it('10. a touch open focuses the popover content, not the field (M6)', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    const trigger = screen.getByRole('button', { name: 'Tone: Any' })
    await fireEvent.pointerDown(trigger, { pointerType: 'touch' })
    await fireEvent.click(trigger)
    await frames2()
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(screen.getByRole('dialog'))
    expect(document.activeElement).not.toBe(field())
  })

  it('11. a keyboard open after a touch still focuses the field (Minor 9)', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    const trigger = screen.getByRole('button', { name: 'Tone: Any' })
    await fireEvent.pointerDown(trigger, { pointerType: 'touch' })
    await openByArrow('Tone: Any')
    expect(field()).toHaveFocus()
  })

  it('12. ↓ and ↑ stop at the ends and land on the no-match row (Minor 5)', async () => {
    const user = userEvent.setup()
    render(FacetMenu, { props: { label: 'Tone', options: LONG } })
    await openByArrow('Tone: Any')
    const any = screen.getByRole('option', { name: 'Any' })
    const clear = screen.getByRole('option', { name: 'Clear' })
    await user.keyboard('{ArrowUp}')
    expect(activeId()).toBe(any.id)
    await user.keyboard('{ArrowUp}')
    expect(activeId()).toBe(any.id)
    await user.keyboard('{ArrowDown}'.repeat(LONG.length + 1))
    expect(activeId()).toBe(clear.id)
    await user.keyboard('{ArrowDown}')
    expect(activeId()).toBe(clear.id)

    await user.keyboard('zzz')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(activeId()).toBe(screen.getByRole('option', { name: 'Clear' }).id)
    await user.keyboard('{ArrowUp}')
    expect(activeId()).toBe(screen.getByRole('option', { name: 'No options match.' }).id)
  })

  it('13. a checked row shows the check icon; an unchecked row does not (Minor 5)', async () => {
    render(FacetMenu, { props: { label: 'Tone', options: LONG, values: ['Warm'] } })
    await openByArrow('Tone: Warm')
    expect(screen.getByRole('option', { name: 'Warm' }).querySelector('.ph-check')).not.toBeNull()
    expect(screen.getByRole('option', { name: 'Firm' }).querySelector('.ph-check')).toBeNull()
  })

  // Slice 3: grouped options, headed in the filtered variant only.
  const accents = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => `Accent ${String(from + i).padStart(2, '0')}`)
  const GROUPED = [
    { label: 'Language A', options: accents(1, 5) },
    { label: 'Language B', options: accents(6, 9) },
    { label: 'Language C', options: accents(10, 13) },
  ]
  const groupNames = () => within(listbox()).queryAllByRole('group').map((group) => group.getAttribute('aria-labelledby')?.split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim()).join(' '))

  it('S3 2. long grouped: 13 options in 3 groups render 3 named groups; headings are not options (Minor 9)', async () => {
    const user = userEvent.setup()
    render(FacetMenu, { props: { label: 'Accent', groups: GROUPED } })
    await openByArrow('Accent: Any')
    const groups = within(listbox()).getAllByRole('group')
    expect(groups.map((group) => group.getAttribute('aria-labelledby'))).not.toContain(null)
    expect(groupNames()).toEqual(['Language A', 'Language B', 'Language C'])
    expect(screen.getAllByRole('group').map((group) => within(group).getAllByRole('option').map((o) => o.textContent?.trim()))).toEqual(GROUPED.map((g) => g.options))
    expect(names(rows())).toEqual(['Any', ...accents(1, 13), 'Clear'])
    for (const { label } of GROUPED) expect(within(listbox()).getByText(label).closest('[role="option"]')).toBeNull()

    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeId()).toBe(screen.getByRole('option', { name: 'Accent 01' }).id)

    await user.keyboard('language b')
    expect(groupNames()).toEqual(['Language B'])
    expect(names(valueRows())).toEqual(accents(6, 9))

    await user.clear(field())
    await user.keyboard('accent 11')
    expect(groupNames()).toEqual(['Language C'])
    expect(names(valueRows())).toEqual(['Accent 11'])
    for (const label of ['Language A', 'Language B']) expect(within(listbox()).queryByText(label)).toBeNull()
  })

  it('S3 4. a value repeated under a later group shows once, under the first (Minor 9)', async () => {
    const groups = [{ label: 'A', options: ['x', 'y'] }, { label: 'B', options: ['x', 'z'] }, { label: 'C', options: accents(1, 10) }]
    render(FacetMenu, { props: { label: 'Accent', groups } })
    await openByArrow('Accent: Any')
    expect(screen.getAllByRole('option', { name: 'x' })).toHaveLength(1)
    const [a, b] = within(listbox()).getAllByRole('group')
    expect(within(a).getAllByRole('option').map((o) => o.textContent?.trim())).toEqual(['x', 'y'])
    expect(within(b).getAllByRole('option').map((o) => o.textContent?.trim())).toEqual(['z'])
  })

  it('S3 5. headings stick and reuse the eyebrow class; rows clear a sticky heading (source-read)', () => {
    const source = readFileSync(join(import.meta.dirname, '../../../..', 'components/svelte/internal/FacetFilterList.svelte'), 'utf8')
    const css = (source.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '')
    const rule = (selector) => css.match(new RegExp(`(?:^|})\\s*${selector.replace(/[.[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`))?.[1] ?? ''
    expect(rule('.facet-filter__heading')).toMatch(/(?:^|;)\s*position:\s*sticky/)
    expect(rule('.facet-filter__heading')).toMatch(/(?:^|;)\s*top:\s*0/)
    expect(rule('.facet-filter__heading')).toMatch(/background:\s*var\(--surface-raised\)/)
    expect(rule('.facet-filter__row')).toMatch(/scroll-margin-top:\s*calc\(/)
    expect(source).toMatch(/class="eyebrow facet-filter__heading"/)
  })

  // Found by the native check: a `display` rule on the content beats the UA's
  // `[hidden] { display: none }`, so a closed popover stayed laid out. jsdom cannot see it.
  it('the filtered content\'s display rule yields to [hidden], so a closed popover is not laid out (#228)', () => {
    const source = readFileSync(join(import.meta.dirname, '../../../..', 'components/svelte/internal/FacetFilterList.svelte'), 'utf8')
    const css = (source.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '')
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selector, body]) => /facet-menu__content--filtered/.test(selector) && /(?:^|;)\s*display\s*:/.test(body))
    expect(rules.length).toBeGreaterThan(0)
    for (const [, selector] of rules) expect(selector.trim()).toMatch(/:not\(\[hidden\]\)\)?$/)
  })

  // RULES.md, "Testing and delivery", class 1: jsdom resolves no stylesheets, so the
  // filtered variant's CSS is read from source. No colour literal, no length literal but 0.
  it('the filtered variant\'s CSS mints no colour or length literal (PR Minor 3)', () => {
    const source = readFileSync(join(import.meta.dirname, '../../../..', 'components/svelte/internal/FacetFilterList.svelte'), 'utf8')
    const css = (source.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/var\(--[\w-]+\)/g, 'var()')
    expect(css.trim()).not.toBe('')
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(css).not.toMatch(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i)
    expect(css).not.toMatch(/(?<![\w-])(?:white|black|red|green|blue|gray|grey|silver|yellow|orange|purple|pink|brown|navy|teal|gold)(?![\w-])/i)
    const lengths = [...css.matchAll(/(?<![\w-])(-?\d*\.?\d+)(px|r?em|ex|ch|vh|vw|vmin|vmax|dvh|svh|lvh|%|pt|cm|mm|in)\b/g)].map((m) => m[0])
    expect(lengths.filter((l) => Number.parseFloat(l) !== 0)).toEqual([])
  })
})
