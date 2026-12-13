<script>
  // The Characters inspector: Identity, controlled Casting summary (or the retained prototype
  // Voice pop-up), Aliases as tokens, Mentions and Appears with. A selected line shows here instead,
  // through the host's dialogue inspector passed as the `dialogue` snippet. The narrator's row
  // shows the narrator's casting. Every change is reported. Moved from Khaos App (catalog
  // app-coverage plan, T2).
  //
  // It draws Khaos Engine's character item. Casting and the headshot are drawn only for a host
  // that offers them, since Engine serves no voices or portraits (OQ-D, "Web features too"), and
  // Mentions only for a host that reads them, since Engine serves no mention groups (R02). A host
  // passes its own sections, for what only it can do to a character, as the `sections` snippet:
  // drawn bare after Appears with and before Delete, keyed to the character (#127).
  import AudioPlayback from './AudioPlayback.svelte'
  import BarChart from './BarChart.svelte'
  import VoiceBrief from './VoiceBrief.svelte'
  import Button from './Button.svelte'
  import CastingSummary from './CastingSummary.svelte'
  import CharacterAliases from './CharacterAliases.svelte'
  import CharacterMentions from './CharacterMentions.svelte'
  import InspectorSection from './InspectorSection.svelte'
  import Popover from './Popover.svelte'
  import Portrait from './Portrait.svelte'
  import PropertyRow from './PropertyRow.svelte'
  import Sheet from './Sheet.svelte'
  import TokenField from './TokenField.svelte'
  import { aliasGroups } from './lib/character-aliases.js'
  import { NARRATOR, characterIdentity, coAppearanceBars, originLabel, voiceChoices } from './lib/characters.js'

  /** @typedef {import('./lib/characters.js').CharacterItem} CharacterItem */
  /** @typedef {import('./lib/characters.js').CastableVoice} CastableVoice */
  /** @typedef {import('./lib/types.js').Stranded} Stranded */
  /** @typedef {import('./lib/types.js').BindTarget} BindTarget */

  /**
   * @typedef {Object} Props
   * @property {CharacterItem | null} [character] The selected character: Khaos Engine's item (`GET /v0/stories/{id}/characters/{characterId}`, Engine 0.11.2), or null.
   * @property {boolean} [narrator] The narrator's row is selected.
   * @property {import('svelte').Snippet | undefined} [dialogue] The host's dialogue inspector, rendered in place of everything else while a line is selected; undefined while none is.
   * @property {string} [portrait] The character's resolved headshot URL.
   * @property {import('svelte').ComponentProps<typeof CastingSummary> | undefined} [casting] Controlled summary and host-owned navigation. When supplied, replaces all legacy casting controls, brief and preview; dialogue still replaces everything. Omit to retain prototype behavior.
   * @property {readonly CastableVoice[]} [castable] The voices a character or the narrator can be cast to.
   * @property {string} [castLabel] The Voice pop-up's text: the cast voice, "Not cast", or the read's state.
   * @property {boolean} [cast] The character is cast, so no voice is suggested.
   * @property {string} [narratorLabel] The narrator's voice name, or "Not set".
   * @property {{ kind: 'none' } | { kind: 'making' } | { kind: 'ready', src: string } | { kind: 'failed', message: string } | null} [narratorPreview] Hearing the narrator's voice in place: `none` offers Preview voice, `making` while the host makes the clip, `ready` plays it, `failed` says why and offers it again. Null, with no voice set, draws nothing.
   * @property {() => void} [onPreviewNarrator] Preview voice was pressed: make the narrator's preview clip.
   * @property {string} [castDisabledReason] Why casting is unavailable now; empty when it is.
   * @property {{ name: string, profileId: string } | null} [castUnlocked] The character's own cast voice, when it is not locked yet.
   * @property {(profileId: string) => void} [onCast] Reports a voice picked for the selection.
   * @property {(profileId: string) => void} [onLockVoice] Reports Lock… on the unlocked cast voice.
   * @property {(characterId: string, characterName: string) => void} [onDesignVoice] Reports Design a voice….
   * @property {import('svelte').ComponentProps<typeof VoiceBrief>['read']} [voiceBrief] The selection's voice brief, shown under the voice picker; absent shows none.
   * @property {readonly { id: string, name: string }[]} [characters] The story's characters: where stranded mentions can be moved.
   * @property {Stranded | null} [stranded] Mentions left bound through a removed alias.
   * @property {boolean} [aliasBusy] An alias change is being written.
   * @property {(alias: string) => void} [onAddAlias] Reports an alias to add. Without it no add field is drawn: Engine serves no alias write.
   * @property {(alias: string, origin: 'authored' | 'introduced') => boolean | void | Promise<boolean | void>} [onRemoveAlias] Reports an alias to remove or reject.
   * @property {(mentionIds: string[], to: BindTarget, destinationName: string) => void | Promise<void>} [onMoveMentions] Reports a move of stranded mentions.
   * @property {() => void} [onLeaveMentions] Reports leaving stranded mentions.
   * @property {(sceneId: string) => number | null} [sceneNumber] A scene's 1-based number, or null.
   * @property {import('./lib/types.js').MentionsRead} [mentions] The character's mention wordings. Without it no Mentions section is drawn.
   * @property {string | null} [selectedMention] The chosen wording.
   * @property {(wording: string | null) => void} [onSelectMention] Reports a chosen wording, or null.
   * @property {Record<string, unknown> | null} [graphContext] The character item's `graph_context`, for Appears with.
   * @property {import('svelte').Snippet | undefined} [sections] The host's own inspector sections, for what only the host can do to a character (merge, relations), drawn after Appears with and before Delete, with no kit chrome around them; none without it. Not drawn for the narrator, or while `dialogue` is shown, which unmounts them. Keyed to `character.id`: a change of character remounts the component state inside the snippet, but does not reset state the host closes over, which the host resets itself.
   * @property {boolean} [deletable] Offers Delete….
   * @property {boolean} [deleteBusy] A deletion is being written.
   * @property {string} [restoreNote] Appended to the deletion's confirmation: how it can be undone.
   * @property {() => void} [onDelete] Reports a confirmed deletion.
   */

  /** @type {Props} */
  let {
    character = null,
    narrator = false,
    dialogue = undefined,
    portrait = '',
    casting = undefined,
    castable = [],
    castLabel = '',
    cast = false,
    narratorLabel = '',
    narratorPreview = null,
    onPreviewNarrator = undefined,
    castDisabledReason = '',
    castUnlocked = null,
    onCast = undefined,
    onLockVoice = undefined,
    onDesignVoice = undefined,
    voiceBrief = undefined,
    characters = [],
    stranded = null,
    aliasBusy = false,
    onAddAlias = undefined,
    onRemoveAlias = undefined,
    onMoveMentions = undefined,
    onLeaveMentions = undefined,
    sceneNumber = () => null,
    mentions = undefined,
    selectedMention = null,
    onSelectMention = undefined,
    graphContext = null,
    sections = undefined,
    deletable = false,
    deleteBusy = false,
    restoreNote = '',
    onDelete = undefined,
  } = $props()

  let deleting = $state(false)

  const choices = $derived(voiceChoices(narrator ? 'Narrator' : (character?.name ?? 'Narrator'), castable))
  // Engine sends one `aliases` list and does not say who asserted each name, so none is read as
  // authored or introduced: every alias is one Engine matched.
  const named = $derived(character ? { id: character.id, name: character.name, aliases: character.aliases ?? [] } : null)
  const groups = $derived(named ? aliasGroups(named) : null)
  const aliasCount = $derived(Array.isArray(character?.aliases) ? character.aliases.length : null)
  // Casting is a web feature: drawn only when the host offers a voice to pick, designs one, or
  // passes the cast's state.
  const legacyCasting = $derived(castable.length > 0 || !!onCast || !!onDesignVoice || !!castUnlocked || !!voiceBrief || !!narratorPreview)
  const coBars = $derived(coAppearanceBars(graphContext))

  /** @param {string} alias */
  function removeAlias(alias) {
    if (!groups) return
    void onRemoveAlias?.(alias, groups.introduced.includes(alias) ? 'introduced' : 'authored')
  }
</script>

{#if dialogue}
  {@render dialogue()}
{:else if narrator}
  <!-- The character inspector's layout and controls (khaos-app#620; K: "the narrator inspect
       should match the other character inspectors visually"). Only what is the Narrator's
       alone differs: what it reads, and no aliases, mentions or deletion. -->
  <InspectorSection title="Identity" uiId="story.inspector.identity">
    <PropertyRow label="Name" value="Narrator" />
    <PropertyRow label="Reads" value="Every action line" />
  </InspectorSection>

  {#if casting}
    <CastingSummary {...casting} />
  {:else if legacyCasting}
  <InspectorSection title="Casting" uiId="story.inspector.casting">
    <PropertyRow label="Voice">
      <Popover label="Voice" value={narratorLabel} items={choices.items} onpick={onCast} disabledReason={castDisabledReason} uiId="story.inspector.narrator-voice" />
    </PropertyRow>
    {#if narratorPreview}
      <div class="ui-character-side__preview" data-ui-id="story.inspector.narrator-preview">
        {#if narratorPreview.kind === 'ready'}
          <AudioPlayback src={narratorPreview.src} label="Narrator voice preview" />
        {:else if narratorPreview.kind === 'making'}
          <p class="ui-character-side__note" role="status">Making a preview…</p>
        {:else}
          {#if narratorPreview.kind === 'failed'}<p class="ui-character-side__note" role="alert">{narratorPreview.message}</p>{/if}
          <Button variant="secondary" icon="play" onclick={() => onPreviewNarrator?.()}>Preview voice</Button>
        {/if}
      </div>
    {/if}
    <p class="ui-character-side__note">The narrator reads action and scene description.</p>
    {#if voiceBrief}<VoiceBrief name="Narrator" read={voiceBrief} />{/if}
    <div class="ui-character-side__actions"><Button variant="secondary" onclick={() => onDesignVoice?.(NARRATOR, 'Narrator')}>Design a voice for Narrator…</Button></div>
  </InspectorSection>
  {/if}
{:else if character}
  {#if portrait}<div class="ui-character-side__portrait" aria-label={`${character.name} headshot`}><Portrait src={portrait} name={character.name} identity={character.id} aspect="1 / 1" /></div>{/if}
  <InspectorSection title="Identity" uiId="story.inspector.identity">
    <PropertyRow label="Name" value={character.name} source={originLabel(character.origin)} />
    {#each characterIdentity(character) as [label, value] (label)}<PropertyRow {label} {value} />{/each}
  </InspectorSection>

  {#if casting}
    <CastingSummary {...casting} />
  {:else if legacyCasting}
  <InspectorSection title="Casting" uiId="story.inspector.casting">
    <PropertyRow label="Voice">
      <Popover
        label="Voice"
        value={castLabel}
        items={choices.items}
        suggested={cast ? '' : choices.suggested}
        onpick={onCast}
        disabledReason={castDisabledReason}
        uiId="story.inspector.voice" />
    </PropertyRow>
    {#if castUnlocked}
      <!-- Only this character's own voice, when it is cast but not locked yet: its lines will
           not read until it is. Other designs are not this character's business. -->
      <p class="ui-character-side__note"><strong>{castUnlocked.name}</strong> is not locked yet, so {character.name}'s lines will not read.</p>
      <Button variant="secondary" onclick={() => onLockVoice?.(castUnlocked.profileId)}>Lock {castUnlocked.name}…</Button>
    {/if}
    {#if voiceBrief}<VoiceBrief name={character.name} read={voiceBrief} />{/if}
    <div class="ui-character-side__actions"><Button variant="secondary" onclick={() => onDesignVoice?.(character.id, character.name)}>Design a voice for {character.name}…</Button></div>
  </InspectorSection>
  {/if}

  {#if groups && named}
    <!-- The count is the length of Engine's own aliases list, unfiltered (frame decision 5). -->
    <InspectorSection title="Aliases" count={aliasCount} uiId="story.inspector.aliases">
      <!-- Engine serves no alias write, so the add field is the host's: drawn only with `onAddAlias` (#112, D-12).
           Its own tokens, `aliasGroups`' authored and introduced, are always empty for `named`, so without
           the handler there is nothing for a read-only field to show (D-12 as amended). -->
      {#if onAddAlias}
        <TokenField
          tokens={[...groups.introduced, ...groups.authored]}
          label="Aliases"
          placeholder="Add an alias"
          onadd={onAddAlias}
          onremove={removeAlias}
          uiId="story.inspector.alias" />
      {/if}
      <!-- Engine's aliases as sent, in its order, the character's own name included, so the tokens agree with the count (#112, D-12). -->
      {#if named.aliases.length}<TokenField tokens={named.aliases} label="Also matched" readonly />{/if}
      {#if stranded?.characterId === character.id}
        <!-- Mentions left bound through a removed alias: the move flow. -->
        <CharacterAliases
          character={named}
          {characters}
          {stranded}
          busy={aliasBusy}
          {sceneNumber}
          onAdd={onAddAlias}
          onRemove={onRemoveAlias}
          onMove={onMoveMentions}
          onLeave={onLeaveMentions} />
      {/if}
    </InspectorSection>
  {/if}

  {#if mentions}<CharacterMentions read={mentions} characterName={character.name} selected={selectedMention} onselect={onSelectMention} />{/if}

  <InspectorSection title="Appears with" count={coBars.length} uiId="story.inspector.appears">
    <BarChart data={coBars} caption="Scenes shared with each character, as the engine counts them." emptyLabel="The engine measured no scenes shared with another character." />
  </InspectorSection>

  {#if sections}{#key character.id}{@render sections()}{/key}{/if}

  {#if deletable}
    <div class="ui-character-side__actions">
      <Button variant="secondary" disabled={deleteBusy} onclick={() => (deleting = true)}>Delete {character.name}…</Button>
    </div>
  {/if}
  {#if deleting}
    <Sheet
      title="Delete {character.name}?"
      target={character.name}
      message="Their bio, details and aliases are removed.{restoreNote}"
      confirmLabel="Delete"
      tone="danger"
      oncancel={() => (deleting = false)}
      onconfirm={() => {
        deleting = false
        onDelete?.()
      }} />
  {/if}
{/if}

<style>
  .ui-character-side__portrait { width: min(160px, 100%); margin: 0 auto var(--spacing-md); }
  .ui-character-side__note {
    margin: var(--spacing-2xs) 0;
    color: var(--text-secondary);
    font-size: var(--caption-size);
  }
  .ui-character-side__actions {
    padding: var(--spacing-sm);
  }
  .ui-character-side__preview {
    margin: var(--spacing-2xs) 0;
  }
</style>
