import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/svelte'
import { createRawSnippet } from 'svelte'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import OutcomeBanner from '@khaos-machine/khaotik-ui/components/svelte/OutcomeBanner.svelte'

// #27 — khaos-app's ADR-0007 rule 3 requires every mutation to report its
// outcome, and on failure to show THE ENGINE'S OWN MESSAGE rather than a generic
// one.
//
// That is the constraint worth guarding. khaosd's errors are specific
// ("projectPath query param required", "project is not a git repository"), and
// replacing them with "Something went wrong" discards the only part that tells
// anyone what to do next.

// A real khaosd error envelope message, verbatim.
const ENGINE_ERROR = 'projectPath query param required'

describe('OutcomeBanner carries the engine\'s own words', () => {
  it('renders the detail verbatim', () => {
    render(OutcomeBanner, { props: { tone: 'error', title: 'Could not delete project', detail: ENGINE_ERROR } })
    expect(screen.getByText(ENGINE_ERROR)).toBeInTheDocument()
  })

  it('renders a long message whole, with no ellipsis of its own', () => {
    // An error clipped mid-sentence is worse than no error, because it reads as
    // complete. Wrapping is the component's answer to length, never truncation.
    const long =
      'failed to open project at /Users/k/khaos/projects/broken in 4 places.kspd: ' +
      'the .kspd directory exists but contains no info.json, so it cannot be read as a project'
    render(OutcomeBanner, { props: { tone: 'error', detail: long } })

    const el = screen.getByText(long)
    expect(el.textContent).toBe(long)
    expect(el.textContent).not.toContain('…')
  })

  it('shows the title alone when there is no engine message', () => {
    render(OutcomeBanner, { props: { tone: 'success', title: 'Project deleted' } })
    expect(screen.getByText('Project deleted')).toBeInTheDocument()
  })

  it('renders neither line when given neither, rather than an empty box of prose', () => {
    const { container } = render(OutcomeBanner, { props: { tone: 'success' } })
    expect(container.querySelector('.outcome__title')).toBeNull()
    expect(container.querySelector('.outcome__detail')).toBeNull()
  })
})

describe('OutcomeBanner announces a failure differently from a success', () => {
  it('interrupts on error', () => {
    // A mutation that did not happen is worth interrupting a screen reader for.
    render(OutcomeBanner, { props: { tone: 'error', title: 'Could not delete project' } })
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('waits its turn on success', () => {
    render(OutcomeBanner, { props: { tone: 'success', title: 'Project deleted' } })
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('carries the tone as data, so the styling has something to key off', () => {
    const { container } = render(OutcomeBanner, { props: { tone: 'error' } })
    expect(container.querySelector('.outcome').dataset.tone).toBe('error')
  })
})

describe('OutcomeBanner dismissal', () => {
  it('reports a dismiss', async () => {
    const onDismiss = vi.fn()
    render(OutcomeBanner, { props: { tone: 'success', title: 'Project deleted', onDismiss } })

    await fireEvent.click(screen.getByRole('button', { name: /Dismiss/ }))
    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('names what it is dismissing', () => {
    // "Dismiss" alone gives a screen-reader user no idea which of two banners
    // they are on.
    render(OutcomeBanner, { props: { tone: 'error', title: 'Could not delete project' } })
    expect(screen.getByRole('button', { name: 'Dismiss: Could not delete project' })).toBeInTheDocument()
  })

  it('can be made permanent', () => {
    render(OutcomeBanner, { props: { tone: 'error', title: 'Could not delete project', dismissible: false } })
    expect(screen.queryByRole('button', { name: /Dismiss/ })).toBeNull()
  })

  it('does not throw when dismissed with no handler', async () => {
    render(OutcomeBanner, { props: { tone: 'success', title: 'Done' } })
    await fireEvent.click(screen.getByRole('button', { name: /Dismiss/ }))
    expect(screen.getByText('Done')).toBeInTheDocument()
  })
})

// KP11 (#194): an outcome may carry the host's next step — Resume, Try again — as an
// `actions` snippet of the host's own kit Buttons. Actions add no
// tone, and an outcome without them renders exactly as before.
describe('OutcomeBanner actions', () => {
  const tryAgain = createRawSnippet(() => ({ render: () => '<button type="button">Try again</button>' }))

  it('renders the host’s actions inside the banner, after the engine’s message', () => {
    const { container } = render(OutcomeBanner, {
      props: { tone: 'error', title: 'Could not delete project', detail: ENGINE_ERROR, actions: tryAgain },
    })
    const button = within(screen.getByRole('alert')).getByRole('button', { name: 'Try again' })
    const actions = container.querySelector('.outcome__actions')
    expect(actions).toContainElement(button)
    const detail = screen.getByText(ENGINE_ERROR)
    expect(detail.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('keeps its dismiss control alongside the actions', () => {
    render(OutcomeBanner, { props: { tone: 'success', title: 'Project deleted', actions: tryAgain } })
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dismiss: Project deleted' })).toBeInTheDocument()
  })

  it('draws no actions row when the host passes none', () => {
    const { container } = render(OutcomeBanner, { props: { tone: 'error', title: 'Could not delete project' } })
    expect(container.querySelector('.outcome__actions')).toBeNull()
  })
})

// Source-read, because jsdom computes no layout: a rule that truncates the
// engine's message would pass every rendered assertion above while shipping the
// exact defect this component exists to prevent.
describe('nothing in the styles can clip the engine message', () => {
  const source = readFileSync(
    join(import.meta.dirname, '../../../..', 'components/svelte/OutcomeBanner.svelte'),
    'utf8',
  )
  const styles = (source.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '')
  const detailRule = styles.match(/\.outcome__detail\s*\{([^}]*)\}/)?.[1] ?? ''

  it('the detail wraps rather than truncating', () => {
    expect(detailRule).toMatch(/overflow-wrap:\s*anywhere/)
    expect(detailRule).toMatch(/white-space:\s*pre-wrap/)
  })

  it('the detail declares no ellipsis and no line clamp', () => {
    expect(detailRule).not.toMatch(/text-overflow/)
    expect(detailRule).not.toMatch(/line-clamp/)
    expect(detailRule).not.toMatch(/white-space:\s*nowrap/)
  })
})

// A calm notice that is neither done nor failed (K: "the goal is to inspire not scare or
// intimidate creatives"). Polite, never an alert, and drawn in no warning or error colour.
describe('OutcomeBanner info tone', () => {
  it('is announced politely, never as an alert', () => {
    const { container } = render(OutcomeBanner, { props: { tone: 'info', title: 'Voices are still being cast' } })
    expect(screen.getByRole('status')).toHaveTextContent('Voices are still being cast')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(container.querySelector('.outcome').dataset.tone).toBe('info')
  })

  it('draws the info icon, not the success or failure icon', () => {
    const { container } = render(OutcomeBanner, { props: { tone: 'info', title: 'Note' } })
    const icon = container.querySelector('.outcome__icon i, .outcome__icon [class*="ph-"]')
    expect(icon?.className).toMatch(/\bph-info\b/)
  })

  it('uses no warning or danger colour (source read; jsdom resolves no CSS)', () => {
    const source = readFileSync(
      join(import.meta.dirname, '../../../..', 'components/svelte/OutcomeBanner.svelte'),
      'utf8',
    )
    const styles = (source.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '')
    const infoRules = [...styles.matchAll(/([^{}]*data-tone='info'[^{}]*)\{([^}]*)\}/g)].map((m) => m[2])
    expect(infoRules.length).toBeGreaterThan(0)
    for (const body of infoRules) {
      expect(body).toMatch(/--tone-neutral/)
      expect(body).not.toMatch(/--tone-(danger|warning|success)/)
    }
  })
})
