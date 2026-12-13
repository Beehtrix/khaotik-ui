import { describe, it, expect, vi } from 'vitest'
import { createPlayback } from '@khaos-machine/khaotik-ui/components/svelte/lib/playback.js'

function harness() {
  const media = []
  const createAudio = () => {
    let resolve, reject
    const promise = new Promise((yes, no) => { resolve = yes; reject = no })
    const handlers = new Map(), saved = new Map()
    const audio = {
      src: '', currentTime: 0, duration: NaN,
      play: vi.fn(() => promise), pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn(),
      addEventListener: (name, callback) => { handlers.set(name, callback); saved.set(name, callback) },
      removeEventListener: (name, callback) => { if (handlers.get(name) === callback) handlers.delete(name) },
      emit: (name) => handlers.get(name)?.(), resolve, reject, handlers, saved,
    }
    media.push(audio)
    return audio
  }
  return { owner: createPlayback({ createAudio }), media }
}

describe('one window playback owner (#175)', () => {
  it('is idle until a gesture, not on creation or subscription', () => {
    const { owner, media } = harness(), observer = vi.fn()
    const unsubscribe = owner.subscribe(observer)
    expect(owner.state).toEqual({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
    expect(observer).toHaveBeenCalledExactlyOnceWith(owner.state)
    expect(media).toHaveLength(0)
    unsubscribe(); owner.dispose()
  })

  it('interrupts A before starting B, detaches listeners and releases its source', async () => {
    const { owner, media } = harness()
    const a = owner.play('a', 'local-test:a', { label: 'A' })
    const b = owner.play('b', 'local-test:b', { label: 'B' })
    expect(media[0].pause).toHaveBeenCalledOnce()
    expect(media[0].handlers.size).toBe(0)
    expect(media[0].removeAttribute).toHaveBeenCalledWith('src')
    expect(media[0].load).toHaveBeenCalledOnce()
    expect(owner.state).toMatchObject({ id: 'b', state: 'busy' })
    media[1].resolve(); await b
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing' })
    media[0].resolve(); await a
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing', error: null })
    owner.dispose()
  })

  it.each(['resolve', 'reject'])('a stale promise %s cannot replace B or restart A', async (completion) => {
    const { owner, media } = harness()
    const a = owner.play('a', 'local-test:a')
    const b = owner.play('b', 'local-test:b')
    media[0][completion](new Error('signed URL must never appear in state'))
    await a
    expect(owner.state).toMatchObject({ id: 'b', state: 'busy', error: null })
    media[1].resolve(); await b
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing', error: null })
    expect(media[0].pause).toHaveBeenCalled()
    expect(media[0].play).toHaveBeenCalledOnce()
    owner.dispose()
  })

  it.each(['stop', 'dispose'])('pending %s cannot be undone by later resolution or rejection', async (action) => {
    for (const completion of ['resolve', 'reject']) {
      const { owner, media } = harness(), observer = vi.fn()
      owner.subscribe(observer)
      const pending = owner.play('a', 'local-test:a')
      owner[action]()
      const after = owner.state, count = observer.mock.calls.length
      media[0][completion](new Error('private URL'))
      await pending
      expect(owner.state).toEqual(after)
      expect(observer).toHaveBeenCalledTimes(count)
      expect(media[0].pause).toHaveBeenCalled()
      expect(media[0].handlers.size).toBe(0)
    }
  })

  it.each(['ended', 'error', 'timeupdate', 'loadedmetadata', 'durationchange', 'waiting', 'canplay'])('saved obsolete %s handler cannot corrupt B or disposed state', async (event) => {
    const { owner, media } = harness()
    const a = owner.play('a', 'local-test:a'), old = media[0]
    const b = owner.play('b', 'local-test:b')
    media[1].resolve(); await b
    old.currentTime = 900; old.duration = 999
    expect(old.saved.has(event)).toBe(true)
    old.saved.get(event)()
    expect(owner.state).toEqual({ id: 'b', state: 'playing', elapsedMs: 0, durationMs: null, error: null })
    owner.dispose()
    const stopped = owner.state
    old.saved.get(event)()
    expect(owner.state).toEqual(stopped)
    old.resolve(); await a
  })

  it('toggles the active id from another glyph without creating another element', async () => {
    const { owner, media } = harness()
    const pending = owner.play('a', 'local-test:a')
    await owner.play('a', 'local-test:refreshed')
    expect(media).toHaveLength(1)
    expect(owner.state.state).toBe('stopped')
    media[0].resolve(); await pending
    const retry = owner.play('a', 'local-test:refreshed')
    expect(media[1].src).toBe('local-test:refreshed')
    media[1].resolve(); await retry
    owner.dispose()
  })

  it.each([undefined, '', '   '])('no URL (%s) is unavailable and never plays', async (url) => {
    const { owner, media } = harness()
    const pending = owner.play('a', url, { label: 'A' })
    expect(media).toHaveLength(0)
    await pending
    expect(owner.state).toMatchObject({ id: 'a', state: 'unavailable', error: "There's no sample of A yet." })
    owner.dispose()
  })

  it('reports active play refusal safely, then allows explicit retry', async () => {
    const { owner, media } = harness()
    const pending = owner.play('a', 'local-test:a', { label: 'A' })
    media[0].reject(Object.assign(new Error('https://private.invalid/?signature=secret'), { name: 'NotAllowedError' }))
    await pending
    expect(owner.state).toMatchObject({ state: 'error', error: "Couldn't play A's sample. Playback needs a new play gesture." })
    expect(JSON.stringify(owner.state)).not.toMatch(/private|signature|secret/)
    expect(media[0].handlers.size).toBe(0)
    const retry = owner.play('a', 'local-test:refreshed', { label: 'A' })
    media[1].resolve(); await retry
    expect(owner.state.state).toBe('playing')
    owner.dispose()
  })

  it('handles active media errors, waiting/canplay and normal end without announcing start', async () => {
    const { owner, media } = harness()
    let pending = owner.play('a', 'local-test:a', { label: 'A' })
    media[0].resolve(); await pending
    media[0].emit('waiting'); expect(owner.state.state).toBe('busy')
    media[0].emit('canplay'); expect(owner.state.state).toBe('playing')
    media[0].emit('error')
    expect(owner.state).toMatchObject({ state: 'error', error: "Couldn't play A's sample. The sample couldn't be decoded or loaded." })
    expect(media[0].handlers.size).toBe(0)
    pending = owner.play('a', 'local-test:new')
    media[1].resolve(); await pending
    media[1].emit('ended')
    expect(owner.state.state).toBe('stopped')
    expect(media[1].pause).toHaveBeenCalled()
    expect(media[1].handlers.size).toBe(0)
    owner.dispose()
  })

  it.each([NaN, Infinity, 0, -1])('unknown duration %s stays unknown; finite measured progress is bounded', async (duration) => {
    const { owner, media } = harness()
    const pending = owner.play('a', 'local-test:a')
    media[0].duration = duration; media[0].emit('loadedmetadata')
    expect(owner.state.durationMs).toBeNull()
    media[0].duration = 2; media[0].currentTime = 3; media[0].emit('durationchange'); media[0].emit('timeupdate')
    expect(owner.state).toMatchObject({ durationMs: 2000, elapsedMs: 2000 })
    media[0].currentTime = NaN; media[0].emit('timeupdate')
    expect(owner.state.elapsedMs).toBe(0)
    media[0].resolve(); await pending
    owner.dispose()
  })

  it('independent window owners never interrupt one another; unsubscribe/dispose are final', async () => {
    const first = harness(), second = harness(), observer = vi.fn()
    const unsubscribe = first.owner.subscribe(observer)
    const a = first.owner.play('a', 'local-test:a'), b = second.owner.play('b', 'local-test:b')
    first.media[0].resolve(); second.media[0].resolve(); await Promise.all([a, b])
    expect(first.media[0].pause).not.toHaveBeenCalled()
    expect(second.media[0].pause).not.toHaveBeenCalled()
    unsubscribe(); const calls = observer.mock.calls.length
    first.owner.dispose(); first.owner.dispose()
    await first.owner.play('c', 'local-test:c')
    expect(first.media).toHaveLength(1)
    expect(observer).toHaveBeenCalledTimes(calls)
    expect(second.owner.state.state).toBe('playing')
    second.owner.dispose()
  })
})
