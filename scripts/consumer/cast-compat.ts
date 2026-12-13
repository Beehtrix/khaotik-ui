import type { ComponentProps, Snippet } from 'svelte'
import { CharacterSide, CastingSummary } from '@khaos-machine/khaotik-ui/components/svelte'
import { NARRATOR, voiceChoices } from '@khaos-machine/khaotik-ui/components/svelte/lib/characters.js'

type Side = ComponentProps<typeof CharacterSide>
type Summary = ComponentProps<typeof CastingSummary>

// Kit-owned authored call shapes, not copied app models or adoption evidence.
// khaos-app 41834c3a041fc491d1857303d3648dca41b9c2bf src/ui/shell/CharacterSide.svelte.
export function appInspector(character: Side['character'], castable: NonNullable<Side['castable']>, narrator: boolean,
  assign: (characterId: string, profileId: string) => void, castNarrator: (profileId: string) => void,
  onDesignVoice: Side['onDesignVoice'], onLockVoice: Side['onLockVoice'], onPreviewNarrator: Side['onPreviewNarrator']): Side {
  return {
    character, narrator, castable, castLabel: 'Stored voice', cast: true,
    narratorLabel: 'Stored narrator', narratorPreview: { kind: 'none' },
    onCast: id => {
      const voice = castable.find(item => item.profileId === id)
      if (!voice) return
      if (character) assign(character.id, voice.profileId)
      else castNarrator(voice.profileId)
    },
    onDesignVoice, onLockVoice, onPreviewNarrator,
  }
}

// Alpine 2b341ad4d1cb95deffc1596f29ab0bcece64052e src/screens/Entities.svelte:322–388.
export function alpineInspector(character: NonNullable<Side['character']>, sections: Snippet): Side {
  return { character, graphContext: character.graph_context, sections }
}

// New summary uses the actual owner's props, not a duplicate interface.
export function summaryInspector(character: Side['character'], casting: Summary): Side {
  return { character, casting }
}
export const narratorSummary: Side = { narrator: true, casting: { state: 'unknown', onretry: () => {}, castHref: '#host-cast' } }
export const retainedChoices = voiceChoices(NARRATOR, [{ profileId: 'prototype', name: 'Prototype voice' }])
