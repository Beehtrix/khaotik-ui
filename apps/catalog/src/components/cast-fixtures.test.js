import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import FilterField from '@khaos-machine/khaotik-ui/components/svelte/FilterField.svelte'
import { fixtures, GROUP_LABELS, SECTION_GROUPS } from '../fixtures.js'
import voices from '../data/voices.json'
import * as kit from '@khaos-machine/khaotik-ui/components/svelte'
import Workspace from './cast/CastWorkspaceFixture.svelte'
import { characterItems } from '../engine-capture.js'

describe('Cast catalog registration (#175)', () => {
  it.each([
    ['VoiceBrowser', 'components', 'lists'], ['CastingSummary', 'components', 'inspectors'],
    ['PlayToggle', 'components', 'media'], ['FacetMenu', 'foundation', 'adopted'],
    ['CastBar', 'screens', 'storyCast'], ['CastTable', 'screens', 'storyCast'],
  ])('imports and files %s with honest populated/empty examples', (name, section, group) => {
    const fixture = fixtures.find((item) => item.name === name)
    expect(fixture).toMatchObject({ component: kit[name], section, group })
    expect(fixture.examples.length).toBeGreaterThan(1)
  })
  it('declares Story · Cast and demonstrates captured voice fields without inventing V2', () => {
    expect(GROUP_LABELS.storyCast).toBe('Story · Cast')
    expect(SECTION_GROUPS.screens).toContain('storyCast')
    const browser = fixtures.find((item) => item.name === 'VoiceBrowser')
    const props = browser.examples[0].props
    expect('voices' in props && props.voices).toBe(voices)
    expect(browser.examples[0].label).toMatch(/khaosd/)
  })
  // #250: VoiceBrowser hosted as a library, without Cast's columns and with its own copy.
  it('shows VoiceBrowser as a library with castColumns false and host copy', () => {
    const browser = fixtures.find((item) => item.name === 'VoiceBrowser')
    const library = browser.examples.filter((example) => example.props.castColumns === false)
    expect(library.length).toBeGreaterThan(0)
    for (const example of library) expect(example.props).toMatchObject({ loadingLabel: 'Reading your voices…', empty: 'Engine offers no voices.' })
  })
  // Cast legibility K6: labelled, unlabelled and designed voices, each saying its source.
  it('shows labelled, unlabelled and designed voices in the host trait fields example', () => {
    const browser = fixtures.find((item) => item.name === 'VoiceBrowser')
    const { voices: traits } = browser.examples.find((example) => example.props.fields).props
    const designed = traits.filter((v) => v.ethnicitySource === 'designed by Khaos')
    expect(designed.length).toBeGreaterThan(0)
    expect(traits.some((v) => !v.ethnicity && !v.ethnicitySource)).toBe(true)
    expect(new Set(traits.filter((v) => v.ethnicity && !designed.includes(v)).map((v) => v.ethnicitySource)).size).toBe(2)
    expect(traits.filter((v) => v.ethnicity && !v.ethnicitySource)).toEqual([])
  })
})

describe('CharacterSide catalog composition (#176)', () => {
  it('keeps the existing export and filing, with separate summary and compatibility examples', () => {
    const side = fixtures.find(item => item.name === 'CharacterSide')
    expect(side).toMatchObject({ component: kit.CharacterSide, section: 'screens', group: 'characters' })
    expect(side.examples.some(example => example.props.casting?.state === 'named')).toBe(true)
    expect(side.examples.some(example => /compatibility/i.test(example.label) && example.props.castable)).toBe(true)
  })

  it('composes the actual inspector and shared Cast owner with captured identity', () => {
    const character = characterItems.find(item => item.name === 'MADISON')
    render(Workspace, { props: { characters: [character], roles: [{ kind: 'character', id: character.id, name: character.name, state: 'named', voice: { voiceId: 'diagnostic', name: 'Diagnostic stored voice', playable: false } }] } })
    expect(screen.getByRole('region', { name: 'Identity' })).toHaveTextContent(character.name)
    expect(screen.getByRole('group', { name: 'Also matched' })).toHaveTextContent(character.aliases[0])
    expect(screen.getByRole('region', { name: /^Appears with/ })).toHaveTextContent(character.graph_context.co_characters[0].name)
    expect(screen.getByRole('link', { name: 'Open in Cast' })).toHaveAttribute('href', '#diagnostic-cast')
    expect(screen.queryByRole('button', { name: /Design a voice/ })).toBeNull()
  })
})

// #175's controlled query composition depends on the existing FilterField.
// The sealed baseline replay patch contains this witness and only its FilterField import.
describe('Cast fixture prerequisite: controlled search', () => {
  it('keeps the confirmed query visible when the host rejects a requested edit', async () => {
    const oninput = vi.fn()
    const { rerender } = render(FilterField, { props: { value: 'Confirmed', label: 'Search voices', oninput } })
    const input = screen.getByRole('searchbox', { name: 'Search voices' })
    expect(input).toHaveValue('Confirmed')
    // Positive control: a changed host value does reach the native input.
    await rerender({ value: 'Accepted' })
    expect(input).toHaveValue('Accepted')
    await fireEvent.input(input, { target: { value: 'Requested' } })
    expect(oninput).toHaveBeenLastCalledWith('Requested')
    // The host deliberately keeps its confirmed value, not the requested one.
    await rerender({ value: 'Accepted' })
    expect(input).toHaveValue('Accepted')
  })
})
