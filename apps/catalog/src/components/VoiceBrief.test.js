import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/svelte'
import VoiceBrief from '@khaos-machine/khaotik-ui/components/svelte/VoiceBrief.svelte'
import CharacterSide from '@khaos-machine/khaotik-ui/components/svelte/CharacterSide.svelte'
import voiceBriefs from '../data/voice-briefs.json'
import { fixtures } from '../fixtures.js'

// The engine's voice brief, captured from khaosd (voice-briefs.json). What the analysis suggests
// is kept apart from what the script states, so nothing suggested reads as stated.

const madison = { kind: 'ready', brief: voiceBriefs.madison }

describe('VoiceBrief', () => {
  it('shows what the script says, what the analysis suggests beyond it, and lines to audition', () => {
    const { container } = render(VoiceBrief, { props: { name: 'Madison', read: madison } })
    expect(screen.getByText('From the script')).toBeInTheDocument()
    expect(screen.getByText(voiceBriefs.madison.description)).toBeInTheDocument()
    const [suggested, lines] = container.querySelectorAll('.ui-voice-brief__list')
    expect(suggested.querySelectorAll('li')).toHaveLength(voiceBriefs.madison.suggested.length)
    expect(suggested.textContent).toContain(voiceBriefs.madison.suggested[0].restsOn)
    expect(lines.querySelectorAll('li')).toHaveLength(voiceBriefs.madison.auditionLines.length)
  })

  it('leaves out what the voice studio already shows: the description and the first line', () => {
    const { container } = render(VoiceBrief, { props: { name: 'Madison', read: madison, description: false, linesFrom: 1 } })
    expect(screen.queryByText('From the script')).toBeNull()
    expect(screen.getByText('More lines to audition')).toBeInTheDocument()
    const lines = [...container.querySelectorAll('.ui-voice-brief__list')].at(-1)
    expect(lines.querySelectorAll('li')).toHaveLength(voiceBriefs.madison.auditionLines.length - 1)
    expect(lines.textContent).not.toContain(voiceBriefs.madison.auditionLines[0].line)
  })

  it("says what the narrator's story doesn't give", () => {
    render(VoiceBrief, { props: { name: 'Narrator', read: { kind: 'ready', brief: { ...voiceBriefs.narrator, gaps: ['genre', 'premise'] } } } })
    expect(screen.getByText("The story doesn't give a genre or a premise.")).toBeInTheDocument()
  })

  it('says a character with no lines has nothing to design from, and nothing else', () => {
    const { container } = render(VoiceBrief, { props: { name: 'POP', read: { kind: 'ready', brief: { speaks: false, description: 'ignored', auditionLines: [], suggested: [] } } } })
    expect(screen.getByText('POP has no lines, so there is nothing to design a voice from.')).toBeInTheDocument()
    expect(container.querySelector('.ui-voice-brief__list')).toBeNull()
  })

  it("announces a read that failed, in the host's words", () => {
    render(VoiceBrief, { props: { name: 'Madison', read: { kind: 'failed', message: "Madison hasn't been analysed yet." } } })
    expect(screen.getByRole('alert')).toHaveTextContent("Madison hasn't been analysed yet.")
  })
})

// KR1 (#199): Engine's brief has no one-string description; it serves facts, each with what the
// script gives as its footing (basis) and the scenes it rests on. ILLUSTRATIVE values, in the
// design's own examples (khaos-home docs/plans/2026-12-14-alpine-phase2-phase4-design.md §A2.1).
const facts = [
  { label: 'Gender', value: 'Male', basis: 'stated', scenes: [{ n: 4, href: '#scene-4' }] },
  { label: 'Age', value: '30s', basis: 'shown', scenes: [{ n: 2, href: '#scene-2' }, { n: 9, href: '#scene-9' }] },
  { label: 'Register', value: 'casual' },
  { label: 'Accent', value: 'Dublin English', scenes: [{ n: 2 }, { n: 9 }] },
  { label: 'Design note', value: 'A quick, plain-spoken voice with a hard edge: short sentences, casual grammar, and a habit of turning a joke into a direct question.' },
]
const factsBrief = { kind: 'ready', brief: { speaks: true, facts, auditionLines: voiceBriefs.madison.auditionLines, suggested: voiceBriefs.madison.suggested } }
const style = () => readFileSync(`${import.meta.dirname}/../../../../components/svelte/VoiceBrief.svelte`, 'utf8').split('<style>')[1].split('</style>')[0]

describe('VoiceBrief facts, lines toggle and none read (KR1, #199)', () => {
  it('draws facts as property rows in the order given', () => {
    const { container } = render(VoiceBrief, { props: { name: 'VINCENT', read: factsBrief } })
    const rows = [...container.querySelectorAll('.ui-voice-brief__facts > div')]
    expect(rows.map((r) => r.querySelector('dt')?.textContent)).toEqual(facts.map((f) => f.label))
    expect(rows.map((r) => r.querySelector('dd')?.textContent)).toEqual([
      'Male · stated, scene 4',
      '30s · shown, scenes 2, 9',
      'casual',
      'Dublin English · scenes 2, 9',
      facts[4].value,
    ])
  })

  it('puts scene numbers in mono, as links only when the host gives an href', () => {
    const { container } = render(VoiceBrief, { props: { name: 'VINCENT', read: factsBrief } })
    const [gender, age, , accent] = container.querySelectorAll('.ui-voice-brief__facts dd')
    const link = within(gender).getByRole('link', { name: 'Scene 4' })
    expect(link).toHaveAttribute('href', '#scene-4')
    expect(link).toHaveTextContent('4')
    expect(link).toHaveClass('ui-voice-brief__scene')
    expect(within(age).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['#scene-2', '#scene-9'])
    expect(within(accent).queryByRole('link')).toBeNull()
    expect([...accent.querySelectorAll('.ui-voice-brief__scene')].map((s) => s.textContent)).toEqual(['2', '9'])
    expect(style()).toMatch(/\.ui-voice-brief__scene\s*\{[^}]*font-family:\s*var\(--font-mono\)/)
  })

  it('wraps values and never truncates them', () => {
    const css = style()
    expect(css).toMatch(/\.ui-voice-brief__facts\s*\{[^}]*grid-template-columns:\s*max-content minmax\(0,\s*1fr\)/)
    expect(css).toMatch(/\.ui-voice-brief__facts dd\s*\{[^}]*overflow-wrap:\s*anywhere/)
    expect(css).not.toMatch(/text-overflow|line-clamp|white-space:\s*nowrap/)
  })

  it('draws no description when the brief has none, and no facts when it has none', () => {
    const { container } = render(VoiceBrief, { props: { name: 'VINCENT', read: factsBrief } })
    expect(screen.queryByText('From the script')).toBeNull()
    const before = render(VoiceBrief, { props: { name: 'Madison', read: madison } })
    expect(before.container.querySelector('.ui-voice-brief__facts')).toBeNull()
    expect(container.querySelector('.ui-voice-brief__facts')).not.toBeNull()
  })

  it('heads what the analysis suggests "Beyond the script (suggested)", or in the host\'s words', () => {
    render(VoiceBrief, { props: { name: 'VINCENT', read: factsBrief } })
    expect(screen.getByText('Beyond the script (suggested)')).toBeInTheDocument()
    render(VoiceBrief, { props: { name: 'VINCENT', read: factsBrief, suggestedTitle: 'Suggested' } })
    expect(screen.getByText('Suggested')).toBeInTheDocument()
  })

  it('hides the audition lines with lines: false, and keeps everything else', () => {
    const { container } = render(VoiceBrief, { props: { name: 'VINCENT', read: factsBrief, lines: false } })
    expect(screen.queryByText('Lines to audition')).toBeNull()
    expect(container.querySelector('.ui-voice-brief__facts')).not.toBeNull()
    const lists = container.querySelectorAll('.ui-voice-brief__list')
    expect(lists).toHaveLength(1)
    expect(lists[0].textContent).not.toContain(voiceBriefs.madison.auditionLines[0].line)
  })

  it("draws only the host's message when there is no analysis", () => {
    const message = "The story's analysis doesn't describe VINCENT yet, so there's no brief. You can still audition and cast any voice."
    const { container } = render(VoiceBrief, { props: { name: 'VINCENT', read: { kind: 'none', message } } })
    const root = container.querySelector('.ui-voice-brief')
    expect(root?.children).toHaveLength(1)
    expect(root?.textContent?.trim()).toBe(message)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it("the catalog's Engine example draws Madison's captured traits, scenes numbered by the analysis", () => {
    const example = fixtures.find((f) => f.id === 'voice-brief')?.examples.find((e) => e.label.startsWith("Engine's facts: MADISON"))
    const { container } = render(VoiceBrief, { props: example?.props })
    const rows = Object.fromEntries([...container.querySelectorAll('.ui-voice-brief__facts > div')].map((r) => [r.querySelector('dt')?.textContent, r.querySelector('dd')?.textContent]))
    expect(rows.Gender).toBe('female · shown, scenes 21, 37')
    expect(rows.Age).toBe('Not stated')
    expect(rows.Accent).toBe('Not stated')
    expect(rows.Register).toBe('casual')
  })
})

describe("CharacterSide shows the selection's voice brief under the picker", () => {
  it('in Casting, for a character', () => {
    render(CharacterSide, { props: { character: { id: 'c1', name: 'Madison' }, voiceBrief: madison } })
    const casting = screen.getByRole('region', { name: /Casting/ })
    expect(within(casting).getByText(voiceBriefs.madison.description)).toBeInTheDocument()
  })

  // The narrator's inspector takes the character's sections (khaos-app#620).
  it('in Casting, for the narrator', () => {
    render(CharacterSide, { props: { narrator: true, voiceBrief: { kind: 'ready', brief: voiceBriefs.narrator } } })
    const casting = screen.getByRole('region', { name: /Casting/ })
    expect(within(casting).getByText(voiceBriefs.narrator.description)).toBeInTheDocument()
  })

  it('shows no brief when the host gives none', () => {
    const { container } = render(CharacterSide, { props: { character: { id: 'c1', name: 'Madison' } } })
    expect(container.querySelector('.ui-voice-brief')).toBeNull()
  })
})
