import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { tick } from 'svelte'
import VoiceProfile from '@khaos-machine/khaotik-ui/components/svelte/VoiceProfile.svelte'

// Cast legibility K7: the selected candidate described in full, under the cast bar. Every
// word is the host's: the label, the values, the source suffixes, the note and the footer
// (product-cast-decisions §4, product-arch-decisions §5). The traits are DIAGNOSTIC
// (D62/D74) over a captured Gemini voice's name and description.
const voice = {
  id: 'vp_01KDVDNA00CSF4TZ3G0H8GGP3M',
  name: 'Achernar',
  description: 'Soft voice. Gemini 2.5 Flash TTS with natural language style control. Supports prompt-directed tone, accent, pace, and multi-speaker conversations.',
  tone: 'Soft',
  gender: 'Female',
  age: '40s',
  ageSource: "from Google's description",
  accent: 'General American',
  pitch: '',
  ethnicity: 'Placeholder label A',
  ethnicitySource: 'labelled by listening, Dec 2026',
}
const fields = [
  { key: 'tone', label: 'Tone', priority: 0, value: (v) => v.tone },
  { key: 'gender', label: 'Gender', priority: 2, value: (v) => v.gender },
  { key: 'age', label: 'Age', priority: 3, value: (v) => v.age, source: (v) => v.ageSource },
  // Single-valued across the catalog, so the table draws no column for it: still a profile line.
  { key: 'accent', label: 'Accent', priority: 4, value: (v) => v.accent },
  { key: 'pitch', label: 'Pitch', priority: 6, value: (v) => v.pitch },
  { key: 'ethnicity', label: 'Perceived ethnicity', column: false, value: (v) => v.ethnicity, source: (v) => v.ethnicitySource },
]
const footer = "Other details from Google's voice list, Dec 2026."
const lineTexts = (region) => [...region.querySelectorAll('dt')].map((dt) => [dt.textContent?.trim(), dt.nextElementSibling?.textContent?.trim()])

describe('VoiceProfile (Cast legibility K7)', () => {
  afterEach(() => { vi.restoreAllMocks() })

  it('the profile lists every declared trait in field order with source suffixes, then the description and footer', () => {
    render(VoiceProfile, { props: { voice, fields, label: 'Achernar details', footer } })
    const region = screen.getByRole('region', { name: 'Achernar details' })
    expect(lineTexts(region)).toEqual([
      ['Tone', 'Soft'],
      ['Gender', 'Female'],
      ['Age', "40s · from Google's description"],
      ['Accent', 'General American'],
      ['Perceived ethnicity', 'Placeholder label A · labelled by listening, Dec 2026'],
    ])
    expect(region).not.toHaveTextContent('Pitch')
    expect(region).not.toHaveTextContent(/Unknown|Not stated/)
    const paragraphs = [...region.querySelectorAll('p')].map((p) => p.textContent)
    expect(paragraphs).toEqual([voice.description, footer])
    const dl = region.querySelector('dl')
    expect(Boolean(dl.compareDocumentPosition(region.querySelector('p')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
  })

  it('a tone-only voice shows Tone, then the host note (C7)', () => {
    const note = 'Engine describes this voice by its tone only.'
    render(VoiceProfile, { props: { voice: { id: 'v', name: 'Kore', tone: 'Firm' }, fields, label: 'Kore details', note } })
    const region = screen.getByRole('region', { name: 'Kore details' })
    expect(lineTexts(region)).toEqual([['Tone', 'Firm']])
    const said = screen.getByText(note)
    expect(Boolean(region.querySelector('dl').compareDocumentPosition(said) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
  })

  it('has no default copy, and draws nothing without a voice', () => {
    const { container, rerender } = render(VoiceProfile, { props: { voice, fields } })
    expect(container.querySelector('section')).not.toHaveAttribute('aria-label')
    expect(screen.queryByRole('region')).toBeNull()
    rerender({ voice: null })
    return tick().then(() => expect(container.querySelector('section')).toBeNull())
  })

  describe('keyboard reach when the text overflows (designer Q1, M9)', () => {
    /** @type {(() => void)[]} */
    let observers = []
    function stubObserver() {
      observers = []
      vi.stubGlobal('ResizeObserver', class {
        constructor(/** @type {() => void} */ callback) { observers.push(callback) }
        observe() {}
        unobserve() {}
        disconnect() {}
      })
    }
    /** @param {HTMLElement} el @param {number} scrollHeight @param {number} clientHeight */
    function size(el, scrollHeight, clientHeight) {
      Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => scrollHeight })
      Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => clientHeight })
      for (const callback of observers) callback()
    }
    afterEach(() => { vi.unstubAllGlobals() })

    it('takes a tab stop only while it overflows, keeps focus when the overflow ends, and resets scroll for a new voice', async () => {
      stubObserver()
      const { rerender } = render(VoiceProfile, { props: { voice, fields, label: 'Achernar details', footer } })
      const region = screen.getByRole('region', { name: 'Achernar details' })
      size(region, 200, 200)
      await tick()
      expect(region).not.toHaveAttribute('tabindex')
      size(region, 600, 200)
      await tick()
      expect(region).toHaveAttribute('tabindex', '0')
      region.focus()
      expect(region).toHaveFocus()
      size(region, 200, 200)
      await tick()
      expect(region).toHaveFocus()
      expect(region).toHaveAttribute('tabindex', '0')
      region.blur()
      await tick()
      expect(region).not.toHaveAttribute('tabindex')
      size(region, 600, 200)
      await tick()
      region.scrollTop = 120
      await rerender({ voice: { ...voice, id: 'other', name: 'Kore' }, label: 'Kore details' })
      expect(screen.getByRole('region', { name: 'Kore details' }).scrollTop).toBe(0)
    })
  })

  it('keeps the description to 70ch, never animates, and rings only under :focus-visible', () => {
    const source = readFileSync(`${import.meta.dirname}/../../../../components/svelte/VoiceProfile.svelte`, 'utf8')
    const style = source.split('<style>')[1].split('</style>')[0]
    expect(style).toMatch(/\.voice-profile__description\s*\{[^}]*max-width:\s*70ch/)
    expect(style).toMatch(/\.voice-profile\s*\{[^}]*max-height:\s*var\(--voice-profile-max,\s*none\)[^}]*overflow:\s*auto/)
    expect(style).not.toMatch(/transition|animation/)
    const rings = [...style.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, , body]) => /box-shadow|outline:(?!\s*none)/.test(body))
    expect(rings.length).toBeGreaterThan(0)
    for (const [, selector] of rings) expect(selector).toContain(':focus-visible')
    expect(style).not.toMatch(/line-clamp|text-overflow:\s*ellipsis/)
  })
})
