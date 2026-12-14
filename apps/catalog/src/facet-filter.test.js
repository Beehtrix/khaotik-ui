import { describe, it, expect } from 'vitest'
import { filterFacetGroups } from '@khaos-machine/khaotik-ui/components/svelte/lib/facet-filter.js'

// #228: the long facet menu's matching. Pure, so case, diacritics, headings and empty
// groups are tested without a rendered menu. The option strings are served accents.
describe('filterFacetGroups (#228)', () => {
  const english = { label: 'English', options: ['East Coast', 'Portuguese-Accented English'] }
  const spanish = { label: 'Spanish', options: ['Argentina Spanish', 'Castilian Spanish', 'Mexico Spanish'] }
  const portuguese = { label: 'Portuguese', options: ['Brazilian Portuguese'] }
  const served = [english, spanish, portuguese]

  it('folds case and diacritics, matches option or heading, and drops empty groups', () => {
    const quebec = [{ label: 'French', options: ['Québec French', 'Parisian'] }]
    expect(filterFacetGroups(quebec, 'quebec')).toEqual([{ label: 'French', options: ['Québec French'] }])
    expect(filterFacetGroups(quebec, 'QUÉBEC')).toEqual([{ label: 'French', options: ['Québec French'] }])
    expect(filterFacetGroups([{ label: '', options: ['Quebec French', 'Parisian'] }], 'québec')).toEqual([{ label: '', options: ['Quebec French'] }])

    expect(filterFacetGroups(served, 'spanish')).toEqual([spanish])
    expect(filterFacetGroups(served, ' spanish')).toEqual([spanish])
    expect(filterFacetGroups(served, 'english')).toEqual([english])
    expect(filterFacetGroups(served, 'portuguese')).toEqual([{ label: 'English', options: ['Portuguese-Accented English'] }, portuguese])
    expect(filterFacetGroups(served, 'coast')).toEqual([{ label: 'English', options: ['East Coast'] }])

    const francais = { label: 'Français', options: ['Canadian'] }
    expect(filterFacetGroups([francais, spanish], 'francais')).toEqual([francais])

    expect(filterFacetGroups(served, 'zzz')).toEqual([])
    expect(filterFacetGroups(served, '')).toEqual(served)
    expect(filterFacetGroups(served, '   ')).toEqual(served)

    // A flat list is one group labelled '': only the option text can match.
    const flat = [{ label: '', options: ['Bright', 'Firm', 'Warm'] }]
    expect(filterFacetGroups(flat, 'ir')).toEqual([{ label: '', options: ['Firm'] }])
    expect(filterFacetGroups(flat, 'zzz')).toEqual([])
  })
})
