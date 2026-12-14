import { readFileSync } from 'node:fs'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import StatusBar from '@khaos-machine/khaotik-ui/components/svelte/StatusBar.svelte'

// StatusBar (data-layer plan K12; audit §1.15, §3.15, §3.16, §4.1). The window's bottom
// line: the engine's state, the running jobs, and the last action's result. Undo is
// offered only where the host can reverse the write, which is only when the engine
// serves an inverse (khaos-manager #688), so the bar draws Undo only when it is given one.
//
// A running job is a progress bar pinned to the bar's right edge (operator, 2026-10-11:
// "embed temporal progress bar in our dashboard's footer/statusbar ... maybe pin bar to
// right edge of status bar"): its label, done/total, elapsed and time left.

const engine = { state: 'ready', label: 'khaosd 0.91.0 ready' }

const analysing = {
  id: 'j1',
  label: 'Analysing scenes',
  progress: { completed: 12, total: 54 },
  elapsedMs: 83_000,
  remainingMs: 290_000,
}

describe('StatusBar', () => {
  it('is a status live region carrying the engine state', () => {
    render(StatusBar, { props: { engine } })
    expect(screen.getByRole('status')).toHaveTextContent('khaosd 0.91.0 ready')
  })

  it('no Undo control without an action', () => {
    render(StatusBar, { props: { engine, result: { text: 'Cast DESMOND to Desmond' } } })
    expect(screen.getByText('Cast DESMOND to Desmond')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Undo/ })).toBeNull()
  })

  it('an Undo control when the host passes one, which asks the host', async () => {
    const undo = vi.fn()
    render(StatusBar, { props: { engine, result: { text: 'Decided 116 mentions', undo } } })
    await fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(undo).toHaveBeenCalled()
  })

  it('no Dismiss control unless the host can withdraw the result', () => {
    render(StatusBar, { props: { engine, result: { text: 'Cast DESMOND to Desmond' } } })
    expect(screen.queryByRole('button', { name: /Dismiss/ })).toBeNull()
  })

  // Launcher, 2026-10-14: a notice stayed on screen with nothing to clear it.
  it('a Dismiss control when the host passes one, which asks the host', async () => {
    const dismiss = vi.fn()
    render(StatusBar, { props: { engine, result: { text: 'Not indexed yet', tone: 'error', dismiss } } })
    await fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(dismiss).toHaveBeenCalled()
  })

  it('a running job is a determinate bar with its count, elapsed and time left', () => {
    const { container } = render(StatusBar, { props: { engine, jobs: [analysing] } })
    const bar = screen.getByRole('progressbar', { name: 'Analysing scenes' })
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '54')
    expect(bar).toHaveAttribute('aria-valuenow', '12')
    expect(bar).toHaveAttribute('aria-valuetext', '12 of 54, about 5 min left')
    const job = container.querySelector('[data-ui-id="status.job"]')
    expect(job).toHaveTextContent('Analysing scenes')
    expect(job).toHaveTextContent('12/54')
    expect(job).toHaveTextContent('1:23')
    expect(job).toHaveTextContent('about 5 min left')
  })

  it('the bar sits after the live region, at the right edge, so a ticking clock is never announced', () => {
    const { container } = render(StatusBar, { props: { engine, jobs: [analysing] } })
    const footer = container.querySelector('footer')
    expect(footer.lastElementChild).toBe(container.querySelector('[data-ui-id="status.job"]'))
    expect(screen.getByRole('status')).not.toHaveTextContent('1:23')
  })

  it('announces that a job is running, without its clock', () => {
    render(StatusBar, { props: { engine, jobs: [analysing] } })
    expect(screen.getByRole('status')).toHaveTextContent('Analysing scenes')
  })

  it('is indeterminate with no count, and says nothing about time it was not told', () => {
    const { container } = render(StatusBar, { props: { engine, jobs: [{ id: 'j1', label: 'Extracting entities' }] } })
    const bar = screen.getByRole('progressbar', { name: 'Extracting entities' })
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar).not.toHaveAttribute('aria-valuemax')
    expect(bar).toHaveAttribute('data-indeterminate', 'true')
    expect(container.querySelector('[data-ui-id="status.job"]')).not.toHaveTextContent('left')
  })

  it('a count that is not real renders as indeterminate rather than a wrong fill', () => {
    render(StatusBar, { props: { engine, jobs: [{ id: 'j1', label: 'X', progress: { completed: 9, total: 3 } }] } })
    expect(screen.getByRole('progressbar', { name: 'X' })).not.toHaveAttribute('aria-valuenow')
  })

  it('says "estimating time left" while a count moves and no projection exists yet', () => {
    const { container } = render(StatusBar, { props: { engine, jobs: [{ ...analysing, remainingMs: undefined }] } })
    expect(container.querySelector('[data-ui-id="status.job"]')).toHaveTextContent('estimating time left')
  })

  it('with several jobs, shows the first and counts the others, listing them on hover', () => {
    const jobs = [analysing, { id: 'j2', label: 'Extracting entities', progress: { completed: 3, total: 57 } }, { id: 'j3', label: 'Reading S48' }]
    render(StatusBar, { props: { engine, jobs } })
    expect(screen.getAllByRole('progressbar')).toHaveLength(1)
    const more = screen.getByText('+2')
    expect(more).toHaveAttribute('title', 'Extracting entities, 3 of 57\nReading S48')
    expect(more).toHaveAccessibleName('2 more running: Extracting entities, 3 of 57; Reading S48')
  })

  it('none when no jobs are given', () => {
    const { rerender } = render(StatusBar, { props: { engine, jobs: [analysing] } })
    rerender({ engine, jobs: [] })
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('a Cancel control for a job the host can cancel, which asks the host; none otherwise', async () => {
    const cancel = vi.fn()
    const { rerender } = render(StatusBar, { props: { engine, jobs: [{ id: 'j1', label: 'Adjudication', cancel }] } })
    await fireEvent.click(screen.getByRole('button', { name: 'Cancel Adjudication' }))
    expect(cancel).toHaveBeenCalled()
    rerender({ engine, jobs: [{ id: 'j1', label: 'Adjudication' }] })
    expect(screen.queryByRole('button', { name: /Cancel/ })).toBeNull()
  })

  // KP10 (#193): a job whose stop is not immediate says so, e.g. Perform's "Stop after these
  // lines", where the lines in flight finish first (sign-off §2 honesty condition).
  it('a job’s cancelLabel replaces the fixed "Cancel", in the text and the accessible name', async () => {
    const cancel = vi.fn()
    render(StatusBar, { props: { engine, jobs: [{ id: 'j1', label: 'Performing lines', cancel, cancelLabel: 'Stop after these lines' }] } })
    const button = screen.getByRole('button', { name: 'Stop after these lines Performing lines' })
    expect(button.textContent).toBe('Stop after these lines')
    expect(screen.queryByRole('button', { name: /^Cancel/ })).toBeNull()
    await fireEvent.click(button)
    expect(cancel).toHaveBeenCalledOnce()
  })

  it('a cancelLabel without a cancel draws no button: the host still decides whether the job can stop', () => {
    render(StatusBar, { props: { engine, jobs: [{ id: 'j1', label: 'Performing lines', cancelLabel: 'Stop after these lines' }] } })
    expect(screen.queryByRole('button', { name: /Stop after these lines/ })).toBeNull()
  })

  it('an empty cancelLabel falls back to "Cancel", so the button is never blank', () => {
    render(StatusBar, { props: { engine, jobs: [{ id: 'j1', label: 'Adjudication', cancel: () => {}, cancelLabel: '' }] } })
    expect(screen.getByRole('button', { name: 'Cancel Adjudication' }).textContent).toBe('Cancel')
  })

  it('an engine detail is offered through a button the host handles', async () => {
    const ondetails = vi.fn()
    render(StatusBar, { props: { engine, ondetails } })
    await fireEvent.click(screen.getByRole('button', { name: 'Details' }))
    expect(ondetails).toHaveBeenCalled()
  })

  it('the details button is an icon, named and drawn by the host', () => {
    render(StatusBar, { props: { engine, ondetails: () => {}, detailsLabel: 'Activity', detailsIcon: 'clock-counter-clockwise' } })
    const button = screen.getByRole('button', { name: 'Activity' })
    expect(button).toHaveAttribute('title', 'Activity')
    expect(button.textContent.trim()).toBe('')
    expect(button.querySelector('.ph-clock-counter-clockwise')).not.toBeNull()
  })

  it('a click on the bar asks for Details, but a click on its own controls does not', async () => {
    const ondetails = vi.fn()
    const cancel = vi.fn()
    const { container } = render(StatusBar, { props: { engine, ondetails, jobs: [{ ...analysing, cancel }] } })
    await fireEvent.click(screen.getByRole('button', { name: /Cancel/ }))
    expect(ondetails).not.toHaveBeenCalled()
    await fireEvent.click(container.querySelector('footer'))
    expect(ondetails).toHaveBeenCalledOnce()
  })
})

// StatusBar's rules, read from source because jsdom applies no CSS (RULES.md, "Testing and
// delivery"): each with its selectors, its declarations as [property, value], and the at-rule
// prelude it sits in ('' at the top level).
const statusRules = () => {
  const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/StatusBar.svelte`, 'utf8')
  const style = source.slice(source.indexOf('<style>') + 7, source.indexOf('</style>')).replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = []
  for (const m of style.matchAll(/(@[^{}]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}|([^{}@]+)\{([^{}]*)\}/g)) {
    const blocks = m[1] ? [...m[2].matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((b) => [m[1].trim(), b[1], b[2]]) : [['', m[3], m[4]]]
    for (const [at, selectors, body] of blocks) {
      rules.push({
        at,
        selectors: selectors.split(',').map((s) => s.trim()),
        declarations: body.split(';').map((d) => d.split(':')).filter((d) => d.length > 1).map(([p, ...v]) => [p.trim(), v.join(':').trim()]),
      })
    }
  }
  return rules
}

// #162 (product's K5 on khaos-alpine#71): the details button as a pinned, labelled toggle. Each
// prop is opt-in; without them the button is the icon-only one above, unchanged.
describe('StatusBar details toggle', () => {
  const details = (container) => container.querySelector('[data-ui-id="status.details"]')

  it('carries aria-expanded from detailsExpanded, and none when it is unset', async () => {
    const { container, rerender } = render(StatusBar, { props: { engine, ondetails: () => {}, detailsExpanded: false } })
    expect(details(container)).toHaveAttribute('aria-expanded', 'false')
    await rerender({ engine, ondetails: () => {}, detailsExpanded: true })
    expect(details(container)).toHaveAttribute('aria-expanded', 'true')
    await rerender({ engine, ondetails: () => {}, detailsExpanded: undefined })
    expect(details(container)).not.toHaveAttribute('aria-expanded')
  })

  it('carries aria-controls from detailsControls, and none when it is unset', async () => {
    const { container, rerender } = render(StatusBar, { props: { engine, ondetails: () => {}, detailsControls: 'runs-drawer' } })
    expect(details(container)).toHaveAttribute('aria-controls', 'runs-drawer')
    await rerender({ engine, ondetails: () => {}, detailsControls: undefined })
    expect(details(container)).not.toHaveAttribute('aria-controls')
  })

  it('looks pressed while expanded: the :active background on aria-expanded="true"', () => {
    const pressed = statusRules().filter((r) => r.at === '' && r.selectors.includes(".status__button[aria-expanded='true']"))
    expect(pressed.flatMap((r) => r.declarations)).toContainEqual(['background', 'color-mix(in oklab, var(--text-primary) 14%, transparent)'])
  })

  // Product, on khaotik-ui#162 (comment 7570889545): the label sits --spacing-2xs (4px) from the icon.
  it('sets the details text --spacing-2xs from its icon', () => {
    const icon = statusRules().filter((r) => r.at === '' && r.selectors.includes('.status__button--icon'))
    expect(icon.flatMap((r) => r.declarations)).toContainEqual(['gap', 'var(--spacing-2xs)'])
  })

  it("with detailsPlacement 'leading' is the bar's first item, and stays the same focused node when a job appears", async () => {
    const result = { text: 'Saved DESMOND', undo: () => {}, dismiss: () => {} }
    const props = { engine, result, ondetails: () => {}, detailsLabel: 'Runs', detailsPlacement: /** @type {'leading'} */ ('leading') }
    const { container, rerender } = render(StatusBar, { props })
    const footer = container.querySelector('footer')
    const button = details(container)
    expect(footer.firstElementChild).toBe(button)
    button.focus()
    expect(document.activeElement).toBe(button)
    await rerender({ ...props, jobs: [analysing] })
    expect(details(container)).toBe(button)
    expect(footer.firstElementChild).toBe(button)
    expect(document.activeElement).toBe(button)
  })

  it('without detailsPlacement follows Dismiss, where it always sat', () => {
    const result = { text: 'Saved DESMOND', undo: () => {}, dismiss: () => {} }
    const { container } = render(StatusBar, { props: { engine, result, ondetails: () => {} } })
    expect(details(container).previousElementSibling).toBe(screen.getByRole('button', { name: 'Dismiss' }))
  })

  it('with detailsText shows detailsLabel beside the icon, keeping the same accessible name', () => {
    const { container } = render(StatusBar, { props: { engine, ondetails: () => {}, detailsLabel: 'Runs', detailsIcon: 'clock-counter-clockwise', detailsText: true } })
    const button = screen.getByRole('button', { name: 'Runs' })
    expect(button.querySelector('.status__details-text')).toHaveTextContent(/^Runs$/)
    expect(button.querySelector('.ph-clock-counter-clockwise')).not.toBeNull()
    expect(details(container)).toBe(button)
  })

  it('without detailsText draws no text', () => {
    render(StatusBar, { props: { engine, ondetails: () => {}, detailsLabel: 'Runs' } })
    const button = screen.getByRole('button', { name: 'Runs' })
    expect(button.querySelector('.status__details-text')).toBeNull()
    expect(button.textContent.trim()).toBe('')
  })

  it('hides the text below 600px by the same two rules that hide the time', () => {
    const narrow = statusRules().filter((r) => /max-width: 599px/.test(r.at) && r.declarations.some(([p, v]) => p === 'display' && v === 'none'))
    expect(narrow.map((r) => r.at).sort()).toEqual(['@container viewport (max-width: 599px)', '@media (max-width: 599px)'])
    for (const rule of narrow) {
      expect(rule.selectors, rule.at).toContain('.status__time')
      expect(rule.selectors, rule.at).toContain('.status__details-text')
    }
  })
})

// The story budget: one dollar limit (K, 2026-10-24: "one fucking number ($USD) as MAX spend").
// Illustrative amounts in khaosd's shape (khaos-manager #1032).
describe('StatusBar story budget', () => {
  const loaded = (over = {}) => ({ kind: 'loaded', usd: '5.00', spentUsd: '1.23', remainingUsd: '3.77', ...over })
  const item = () => screen.getByRole('button', { name: /^Story budget/ })

  it('draws what is spent of the limit, and opens the budget', async () => {
    const onchangebudget = vi.fn()
    render(StatusBar, { props: { budget: loaded(), onchangebudget } })
    expect(item()).toHaveTextContent('$1.23 of $5.00')
    expect(item()).toHaveAccessibleName('Story budget: $1.23 of $5.00')
    expect(item()).not.toHaveAttribute('data-tone')
    await fireEvent.click(item())
    expect(onchangebudget).toHaveBeenCalledOnce()
  })

  it('takes the warning tone once the engine says nothing is left', () => {
    render(StatusBar, { props: { budget: loaded({ spentUsd: '5.00', remainingUsd: '0' }) } })
    expect(item()).toHaveAttribute('data-tone', 'warning')
  })

  it('says when the budget is being read, missing or unreadable, and draws nothing without one', () => {
    const { rerender } = render(StatusBar, { props: { budget: { kind: 'reading' } } })
    expect(item()).toHaveTextContent(/^Budget$/)
    rerender({ budget: { kind: 'none' } })
    expect(item()).toHaveTextContent('No budget set')
    rerender({ budget: { kind: 'failed', message: 'boom' } })
    expect(item()).toHaveTextContent('Budget unavailable')
    rerender({ budget: null })
    expect(screen.queryByRole('button', { name: /^Story budget/ })).toBeNull()
  })
})

// #167 (KD1): the host names the budget item and can have it read what is left, by product's
// table (khaotik-ui#167, comment 7570811580). The band is chosen from the number before `dollars`
// formats it, so rounding never crosses a band; it warns at or below 0.
describe('StatusBar budget, named by the host and reading what is left', () => {
  const loaded = (remainingUsd) => ({ kind: 'loaded', usd: '50.00', spentUsd: '3.17', remainingUsd })
  const item = () => screen.getByRole('button', { name: /^Account budget: / })

  it('reads "$46.83 left", named "Account budget: $46.83 left", in the default tone', () => {
    render(StatusBar, { props: { budget: loaded('46.83'), budgetName: 'Account budget', budgetReads: 'left' } })
    expect(item()).toHaveTextContent(/^\$46\.83 left$/)
    expect(item()).toHaveAccessibleName('Account budget: $46.83 left')
    expect(item()).not.toHaveAttribute('data-tone')
  })

  it.each([
    ['0.01', '$0.01 left', undefined],
    ['0.009', 'under $0.01 left', undefined],
    ['0.004', 'under $0.01 left', undefined],
    ['0', '$0.00 left', 'warning'],
    ['0.00', '$0.00 left', 'warning'],
    ['-0', '$0.00 left', 'warning'],
    ['-0.004', 'under $0.01 over', 'warning'],
    ['-0.009', 'under $0.01 over', 'warning'],
    ['-0.01', '$0.01 over', 'warning'],
    ['-1.20', '$1.20 over', 'warning'],
    ['abc', 'Budget unavailable', undefined],
  ])('remainingUsd %j reads %j, tone %s', (remainingUsd, text, tone) => {
    render(StatusBar, { props: { budget: loaded(remainingUsd), budgetName: 'Account budget', budgetReads: 'left' } })
    expect(item().textContent).toBe(text)
    expect(item()).toHaveAccessibleName(`Account budget: ${text}`)
    if (tone) expect(item()).toHaveAttribute('data-tone', tone)
    else expect(item()).not.toHaveAttribute('data-tone')
  })

  it('reads the same reading, none and failed texts as the spent mode, under the host\'s name', () => {
    const { rerender } = render(StatusBar, { props: { budget: { kind: 'reading' }, budgetName: 'Account budget', budgetReads: 'left' } })
    expect(item()).toHaveAccessibleName('Account budget: Budget')
    rerender({ budget: { kind: 'none' }, budgetName: 'Account budget', budgetReads: 'left' })
    expect(item()).toHaveAccessibleName('Account budget: No budget set')
    rerender({ budget: { kind: 'failed', message: 'boom' }, budgetName: 'Account budget', budgetReads: 'left' })
    expect(item()).toHaveAccessibleName('Account budget: Budget unavailable')
  })

  it('names the spent reading with budgetName alone', () => {
    render(StatusBar, { props: { budget: { kind: 'loaded', usd: '5.00', spentUsd: '1.23', remainingUsd: '3.77' }, budgetName: 'Account budget' } })
    expect(item()).toHaveAccessibleName('Account budget: $1.23 of $5.00')
  })
})
