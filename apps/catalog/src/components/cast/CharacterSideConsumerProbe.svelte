<script>
  import { CharacterSide, CastingSummary, InspectorSection, PropertyRow, Button } from '@khaos-machine/khaotik-ui/components/svelte'

  /** @typedef {import('svelte').ComponentProps<typeof CharacterSide>} SideProps */
  /** @typedef {import('svelte').ComponentProps<typeof CastingSummary>} SummaryProps */
  /**
   * @typedef {Object} Props
   * @property {'app'|'alpine'|'summary'} [mode]
   * @property {SideProps['character']} [character]
   * @property {boolean} [narrator]
   * @property {SideProps['dialogue']} [dialogue]
   * @property {SideProps['castable']} [castable]
   * @property {SideProps['narratorPreview']} [narratorPreview]
   * @property {SummaryProps} [casting]
   * @property {(characterId: string, profileId: string) => void} [onassign]
   * @property {(profileId: string) => void} [onnarrator]
   * @property {SideProps['onDesignVoice']} [onDesignVoice]
   * @property {SideProps['onLockVoice']} [onLockVoice]
   * @property {SideProps['onPreviewNarrator']} [onPreviewNarrator]
   * @property {() => void} [onmerge]
   */
  /** @type {Props} */
  let { mode = 'app', character = null, narrator = false, dialogue = undefined, castable = [], narratorPreview = null,
    casting = undefined, onassign = undefined, onnarrator = undefined, onDesignVoice = undefined,
    onLockVoice = undefined, onPreviewNarrator = undefined, onmerge = undefined } = $props()
  /** @param {string} id */
  function pick(id) {
    const voice = castable.find(item => item.profileId === id)
    if (!voice) return
    if (character && !narrator) onassign?.(character.id, voice.profileId)
    else onnarrator?.(voice.profileId)
  }
</script>

<!-- Committed call bodies, not application models or migration proof:
     khaos-app 41834c3a041fc491d1857303d3648dca41b9c2bf src/ui/shell/CharacterSide.svelte;
     Alpine 2b341ad4d1cb95deffc1596f29ab0bcece64052e src/screens/Entities.svelte:322–388. -->
{#if mode === 'alpine'}
  <CharacterSide {character} graphContext={character?.graph_context}>
    {#snippet sections()}
      <InspectorSection title="Host relations"><PropertyRow label="Character" value={character?.name} /></InspectorSection>
      <InspectorSection title="Host merge"><Button onclick={onmerge}>Merge…</Button></InspectorSection>
    {/snippet}
  </CharacterSide>
{:else}
  <CharacterSide {character} {narrator} {dialogue} {castable} castLabel="Prototype stored voice" cast={true}
    narratorLabel="Prototype narrator" {narratorPreview} {onPreviewNarrator} onCast={pick} {onLockVoice} {onDesignVoice}
    castUnlocked={character ? { name: 'Prototype stored voice', profileId: 'prototype' } : null}
    graphContext={character?.graph_context} casting={mode === 'summary' ? casting : undefined} />
{/if}
