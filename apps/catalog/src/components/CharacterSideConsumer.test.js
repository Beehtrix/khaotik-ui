import { describe, expect, it, vi } from 'vitest'
import { createRawSnippet } from 'svelte'
import { render, screen, fireEvent } from '@testing-library/svelte'
import Probe from './cast/CharacterSideConsumerProbe.svelte'
import { characterItems } from '../engine-capture.js'

const character = characterItems.find(item => item.name === 'MADISON')
const castable = [{ profileId: 'prototype', name: 'Prototype voice' }]

describe('committed consumer call shapes through the public kit (#176)', () => {
  it('preserves the app character chooser dispatch, lock and design callbacks without summary', async () => {
    expect(character).toBeTruthy()
    const onassign = vi.fn(), onnarrator = vi.fn(), onLockVoice = vi.fn(), onDesignVoice = vi.fn()
    render(Probe, { props: { character, castable, onassign, onnarrator, onLockVoice, onDesignVoice } })
    expect(screen.queryByRole('link', { name: 'Open in Cast' })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Voice: Prototype stored voice' }))
    await fireEvent.click(screen.getByRole('option', { name: 'Prototype voice' }))
    expect(onassign).toHaveBeenCalledExactlyOnceWith(character.id, 'prototype')
    expect(onnarrator).not.toHaveBeenCalled()
    await fireEvent.click(screen.getByRole('button', { name: 'Lock Prototype stored voice…' }))
    expect(onLockVoice).toHaveBeenCalledExactlyOnceWith('prototype')
    await fireEvent.click(screen.getByRole('button', { name: `Design a voice for ${character.name}…` }))
    expect(onDesignVoice).toHaveBeenCalledExactlyOnceWith(character.id, character.name)
  })

  it('retains narrator dispatch and preview, and actual dialogue replacement', async () => {
    const onassign = vi.fn(), onnarrator = vi.fn(), onPreviewNarrator = vi.fn(), onDesignVoice = vi.fn()
    const props = { character: null, narrator: true, castable, narratorPreview: { kind: 'none' }, onassign, onnarrator, onPreviewNarrator, onDesignVoice }
    const { rerender } = render(Probe, { props })
    await fireEvent.click(screen.getByRole('button', { name: 'Voice: Prototype narrator' }))
    await fireEvent.click(screen.getByRole('option', { name: 'Prototype voice' }))
    expect(onnarrator).toHaveBeenCalledExactlyOnceWith('prototype')
    expect(onassign).not.toHaveBeenCalled()
    await fireEvent.click(screen.getByRole('button', { name: 'Preview voice' }))
    expect(onPreviewNarrator).toHaveBeenCalledOnce()
    await fireEvent.click(screen.getByRole('button', { name: 'Design a voice for Narrator…' }))
    expect(onDesignVoice).toHaveBeenCalledExactlyOnceWith('@narrator', 'Narrator')
    const dialogue = createRawSnippet(() => ({ render: () => '<p>Host dialogue inspector</p>' }))
    await rerender({ ...props, dialogue })
    expect(screen.getByText('Host dialogue inspector')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Identity' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Preview voice' })).toBeNull()
  })

  it('leaves Alpine character/graphContext/sections uncased and interactive', async () => {
    const onmerge = vi.fn()
    render(Probe, { props: { mode: 'alpine', character, onmerge } })
    expect(screen.getByRole('region', { name: 'Identity' })).toHaveTextContent(character.name)
    expect(screen.queryByRole('region', { name: 'Casting' })).toBeNull()
    expect(screen.getByRole('region', { name: 'Host relations' })).toHaveTextContent(character.name)
    await fireEvent.click(screen.getByRole('button', { name: 'Merge…' }))
    expect(onmerge).toHaveBeenCalledOnce()
  })

  it('uses controlled summary and supplied navigation instead of the retained write workflow', async () => {
    const onassign = vi.fn(), onnarrator = vi.fn(), onDesignVoice = vi.fn(), onPreviewNarrator = vi.fn(), onplay = vi.fn()
    render(Probe, { props: { mode: 'summary', character, castable, onassign, onnarrator, onDesignVoice, onPreviewNarrator,
      casting: { state: 'named', voice: { voiceId: 'diagnostic', name: 'Diagnostic stored voice', playable: true }, onplay, castHref: '#supplied-cast' } } })
    expect(screen.getByRole('link', { name: 'Open in Cast' })).toHaveAttribute('href', '#supplied-cast')
    await fireEvent.click(screen.getByRole('button', { name: "Play Diagnostic stored voice's sample" }))
    expect(onplay).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: /Design a voice|Lock |Preview voice|^Voice$/ })).toBeNull()
    for (const callback of [onassign, onnarrator, onDesignVoice, onPreviewNarrator]) expect(callback).not.toHaveBeenCalled()
  })
})
