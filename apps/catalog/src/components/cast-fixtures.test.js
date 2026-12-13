import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import FilterField from '@khaos-machine/khaotik-ui/components/svelte/FilterField.svelte'
import { fixtures, GROUP_LABELS, SECTION_GROUPS } from '../fixtures.js'
import voices from '../data/voices.json'
import * as kit from '@khaos-machine/khaotik-ui/components/svelte'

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
    expect(browser.examples[0].props.voices).toBe(voices)
    expect(browser.examples[0].label).toMatch(/khaosd/)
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
