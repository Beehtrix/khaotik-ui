import { describe, it, expect, vi, afterEach } from 'vitest'
import { createPlayback } from '@khaos-machine/khaotik-ui/components/svelte/lib/playback.js'

/** Settle queued promise continuations without touching (possibly fake) timers. */
async function flush() { for (let i = 0; i < 20; i++) await Promise.resolve() }

function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

/**
 * A reusable fake element: every `play()` call gets its own deferred handle, and every
 * listener ever added stays in `saved` so an obsolete handler can be replayed later.
 */
function harness() {
  const media = []
  const createAudio = vi.fn(() => {
    const handlers = new Map(), saved = [], plays = [], srcs = []
    let src = ''
    const audio = {
      get src() { return src },
      set src(value) { src = value; srcs.push(value) },
      currentTime: 0, duration: NaN,
      play: vi.fn(() => { const handle = deferred(); plays.push(handle); return handle.promise }),
      pause: vi.fn(), load: vi.fn(),
      removeAttribute: vi.fn((name) => { if (name === 'src') src = '' }),
      addEventListener: (name, callback) => {
        if (!handlers.has(name)) handlers.set(name, new Set())
        handlers.get(name).add(callback)
        saved.push({ name, callback })
      },
      removeEventListener: (name, callback) => { handlers.get(name)?.delete(callback) },
      emit: (name) => { for (const callback of [...(handlers.get(name) ?? [])]) callback() },
      listeners: () => [...handlers.values()].reduce((count, set) => count + set.size, 0),
      /** Saved handlers for `name`, oldest attempt first. */
      savedFor: (name) => saved.filter((entry) => entry.name === name).map((entry) => entry.callback),
      plays, srcs,
    }
    media.push(audio)
    return audio
  })
  return { owner: createPlayback({ createAudio }), media, createAudio }
}

function spies() {
  return { onadvance: vi.fn(), onskip: vi.fn(), onend: vi.fn(), onerror: vi.fn() }
}

const indices = (spy) => spy.mock.calls.map(([step]) => step.index)
const mediaEvents = ['ended', 'error', 'timeupdate', 'loadedmetadata', 'durationchange', 'waiting', 'canplay']

/** Drive every started item to a natural end until the run settles. */
async function runToEnd(audio, run) {
  let settled = false
  run.then(() => { settled = true })
  for (let n = 0; n < 50 && !settled; n++) {
    await flush()
    const handle = audio?.plays.at(-1)
    if (handle && !handle.done) {
      handle.done = true
      handle.resolve(); await flush()
      audio.emit('ended')
    }
  }
  expect(settled).toBe(true)
}

afterEach(() => { vi.useRealTimers() })

describe('one window playback owner (#175)', () => {
  it('is idle until a gesture, not on creation or subscription', () => {
    const { owner, media } = harness(), observer = vi.fn()
    const unsubscribe = owner.subscribe(observer)
    expect(owner.state).toEqual({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
    expect(observer).toHaveBeenCalledExactlyOnceWith(owner.state)
    expect(media).toHaveLength(0)
    unsubscribe(); owner.dispose()
  })

  it('interrupts A before starting B on the same element, detaching A and releasing its source', async () => {
    const { owner, media } = harness()
    const a = owner.play('a', 'local-test:a', { label: 'A' })
    const b = owner.play('b', 'local-test:b', { label: 'B' })
    expect(media).toHaveLength(1)
    const audio = media[0]
    expect(audio.pause).toHaveBeenCalledOnce()
    expect(audio.removeAttribute).toHaveBeenCalledWith('src')
    expect(audio.load).toHaveBeenCalledOnce()
    expect(audio.savedFor('ended')).toHaveLength(2)
    expect(audio.listeners()).toBe(mediaEvents.length)
    expect(audio.srcs).toEqual(['local-test:a', 'local-test:b'])
    expect(owner.state).toMatchObject({ id: 'b', state: 'busy' })
    audio.plays[1].resolve(); await b
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing' })
    audio.plays[0].resolve(); await a
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing', error: null })
    expect(audio.pause).toHaveBeenCalledOnce()
    owner.dispose()
  })

  it.each(['resolve', 'reject'])('a stale promise %s cannot replace B, restart A or pause the shared element', async (completion) => {
    const { owner, media } = harness()
    const a = owner.play('a', 'local-test:a')
    const b = owner.play('b', 'local-test:b')
    const audio = media[0]
    audio.plays[0][completion](new Error('signed URL must never appear in state'))
    await a
    expect(owner.state).toMatchObject({ id: 'b', state: 'busy', error: null })
    audio.plays[1].resolve(); await b
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing', error: null })
    expect(audio.pause).toHaveBeenCalledOnce()
    expect(audio.play).toHaveBeenCalledTimes(2)
    expect(audio.src).toBe('local-test:b')
    owner.dispose()
  })

  it.each(['stop', 'dispose'])('pending %s cannot be undone by later resolution or rejection', async (action) => {
    for (const completion of ['resolve', 'reject']) {
      const { owner, media } = harness(), observer = vi.fn()
      owner.subscribe(observer)
      const pending = owner.play('a', 'local-test:a')
      owner[action]()
      const after = owner.state, count = observer.mock.calls.length
      media[0].plays[0][completion](new Error('private URL'))
      await pending
      expect(owner.state).toEqual(after)
      expect(observer).toHaveBeenCalledTimes(count)
      expect(media[0].pause).toHaveBeenCalledOnce()
      expect(media[0].listeners()).toBe(0)
    }
  })

  it.each(mediaEvents)('saved obsolete %s handler cannot corrupt B or disposed state', async (event) => {
    const { owner, media } = harness()
    const a = owner.play('a', 'local-test:a')
    const old = media[0].savedFor(event)[0]
    const b = owner.play('b', 'local-test:b')
    media[0].plays[1].resolve(); await b
    media[0].currentTime = 900; media[0].duration = 999
    old()
    expect(owner.state).toEqual({ id: 'b', state: 'playing', elapsedMs: 0, durationMs: null, error: null })
    owner.dispose()
    const stopped = owner.state
    old()
    expect(owner.state).toEqual(stopped)
    media[0].plays[0].resolve(); await a
  })

  it('toggles the active id from another glyph and retries on the same element', async () => {
    const { owner, media } = harness()
    const pending = owner.play('a', 'local-test:a')
    await owner.play('a', 'local-test:refreshed')
    expect(media).toHaveLength(1)
    expect(owner.state.state).toBe('stopped')
    media[0].plays[0].resolve(); await pending
    const retry = owner.play('a', 'local-test:refreshed')
    expect(media).toHaveLength(1)
    expect(media[0].src).toBe('local-test:refreshed')
    media[0].plays[1].resolve(); await retry
    expect(owner.state).toMatchObject({ id: 'a', state: 'playing' })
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
    media[0].plays[0].reject(Object.assign(new Error('https://private.invalid/?signature=secret'), { name: 'NotAllowedError' }))
    await pending
    expect(owner.state).toMatchObject({ state: 'error', error: "Couldn't play A's sample. Playback needs a new play gesture." })
    expect(JSON.stringify(owner.state)).not.toMatch(/private|signature|secret/)
    expect(media[0].listeners()).toBe(0)
    const retry = owner.play('a', 'local-test:refreshed', { label: 'A' })
    media[0].plays[1].resolve(); await retry
    expect(owner.state.state).toBe('playing')
    expect(media).toHaveLength(1)
    owner.dispose()
  })

  it('handles active media errors, waiting/canplay and normal end without announcing start', async () => {
    const { owner, media } = harness()
    let pending = owner.play('a', 'local-test:a', { label: 'A' })
    const audio = media[0]
    audio.plays[0].resolve(); await pending
    audio.emit('waiting'); expect(owner.state.state).toBe('busy')
    audio.emit('canplay'); expect(owner.state.state).toBe('playing')
    audio.emit('error')
    expect(owner.state).toMatchObject({ state: 'error', error: "Couldn't play A's sample. The sample couldn't be decoded or loaded." })
    expect(audio.listeners()).toBe(0)
    pending = owner.play('a', 'local-test:new')
    audio.plays[1].resolve(); await pending
    audio.emit('ended')
    expect(owner.state.state).toBe('stopped')
    expect(audio.pause).toHaveBeenCalledTimes(2)
    expect(audio.listeners()).toBe(0)
    expect(media).toHaveLength(1)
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
    media[0].plays[0].resolve(); await pending
    owner.dispose()
  })

  it('independent window owners never interrupt one another; unsubscribe/dispose are final', async () => {
    const first = harness(), second = harness(), observer = vi.fn()
    const unsubscribe = first.owner.subscribe(observer)
    const a = first.owner.play('a', 'local-test:a'), b = second.owner.play('b', 'local-test:b')
    first.media[0].plays[0].resolve(); second.media[0].plays[0].resolve(); await Promise.all([a, b])
    expect(first.media[0].pause).not.toHaveBeenCalled()
    expect(second.media[0].pause).not.toHaveBeenCalled()
    unsubscribe(); const calls = observer.mock.calls.length
    first.owner.dispose(); first.owner.dispose()
    await first.owner.play('c', 'local-test:c')
    await first.owner.playSequence([{ id: 'c' }], { resolveUrl: () => 'local-test:c' })
    expect(first.createAudio).toHaveBeenCalledOnce()
    expect(observer).toHaveBeenCalledTimes(calls)
    expect(second.owner.state.state).toBe('playing')
    second.owner.dispose()
  })

  it('a media factory failure on a single play is reported safely', async () => {
    const owner = createPlayback({ createAudio: () => { throw new Error('no audio here') } })
    await owner.play('a', 'local-test:a', { label: 'A' })
    expect(owner.state).toMatchObject({ id: 'a', state: 'error', error: "Couldn't play A's sample. The sample couldn't be decoded or loaded." })
    owner.dispose()
  })

  it('uses the host noun in single-play failure copy; "sample" stays the default', async () => {
    const { owner, media } = harness()
    await owner.play('t3', '', { label: 'Take 3', noun: 'take' })
    expect(owner.state.error).toBe("There's no take of Take 3 yet.")
    const pending = owner.play('t3', 'local-test:t3', { label: 'Take 3', noun: 'take' })
    media[0].plays[0].resolve(); await pending
    media[0].emit('error')
    expect(owner.state.error).toBe("Couldn't play Take 3's take. The take couldn't be decoded or loaded.")
    owner.dispose()
  })
})

describe('story-order sequence on the one owner (#187)', () => {
  const lines = [
    { id: 'l1', label: 'Line 1', noun: 'line' },
    { id: 'l2', label: 'Line 2', noun: 'line' },
    { id: 'l3', label: 'Line 3', noun: 'line' },
  ]
  const urlOf = (item) => `local-test:${item.id}`

  it('one element across three sequence items and later single play', async () => {
    const { owner, media, createAudio } = harness(), states = [], callbacks = spies()
    owner.subscribe((state) => states.push(state))
    const resolveUrl = vi.fn(async (item) => urlOf(item))
    const run = owner.playSequence(lines, { gapMs: 0, resolveUrl, ...callbacks })
    expect(createAudio).toHaveBeenCalledOnce()
    const audio = media[0]
    for (let i = 0; i < lines.length; i++) {
      await flush()
      expect(resolveUrl).toHaveBeenCalledTimes(i + 1)
      expect(owner.state).toMatchObject({ id: lines[i].id, state: 'busy' })
      expect(audio.plays).toHaveLength(i + 1)
      audio.plays[i].resolve(); await flush()
      expect(owner.state).toMatchObject({ id: lines[i].id, state: 'playing', error: null })
      expect(callbacks.onadvance).toHaveBeenLastCalledWith({ item: lines[i], index: i })
      audio.emit('ended')
    }
    await run
    expect(callbacks.onend).toHaveBeenCalledOnce()
    expect(callbacks.onadvance).toHaveBeenCalledTimes(3)
    expect(callbacks.onskip).not.toHaveBeenCalled()
    expect(callbacks.onerror).not.toHaveBeenCalled()
    expect(owner.state).toEqual({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
    expect(resolveUrl.mock.calls.map(([item]) => item.id)).toEqual(['l1', 'l2', 'l3'])

    const single = owner.play('voice', 'local-test:voice')
    audio.plays[3].resolve(); await single
    expect(owner.state).toMatchObject({ id: 'voice', state: 'playing' })
    expect(createAudio).toHaveBeenCalledOnce()
    expect(media).toHaveLength(1)
    expect(audio.srcs).toEqual(['local-test:l1', 'local-test:l2', 'local-test:l3', 'local-test:voice'])
    expect(JSON.stringify(states)).not.toMatch(/local-test/)
    owner.dispose()
  })

  it.each([
    ['first', [null, 'b', 'c'], [0], [1, 2]],
    ['middle', ['a', '', 'c'], [1], [0, 2]],
    ['last', ['a', 'b', undefined], [2], [0, 1]],
    ['all', [null, '  ', undefined], [0, 1, 2], []],
  ])('skips the %s item without media, reports it once and still ends once', async (_, urls, skipped, advanced) => {
    const { owner, media } = harness(), callbacks = spies()
    const items = urls.map((__, i) => ({ id: `i${i}` }))
    const resolveUrl = vi.fn((item) => urls[Number(item.id.slice(1))])
    const run = owner.playSequence(items, { resolveUrl, ...callbacks })
    await runToEnd(media[0], run)
    expect(indices(callbacks.onskip)).toEqual(skipped)
    expect(indices(callbacks.onadvance)).toEqual(advanced)
    expect(callbacks.onskip.mock.calls.map(([step]) => step.item)).toEqual(skipped.map((i) => items[i]))
    expect(callbacks.onend).toHaveBeenCalledOnce()
    expect(callbacks.onerror).not.toHaveBeenCalled()
    expect(media[0].play).toHaveBeenCalledTimes(advanced.length)
    expect(owner.state).toMatchObject({ id: null, state: 'stopped', error: null })
    owner.dispose()
  })

  it('an empty list ends once without creating an element', async () => {
    const { owner, createAudio } = harness(), callbacks = spies(), resolveUrl = vi.fn()
    await owner.playSequence([], { resolveUrl, ...callbacks })
    expect(callbacks.onend).toHaveBeenCalledOnce()
    expect(resolveUrl).not.toHaveBeenCalled()
    expect(createAudio).not.toHaveBeenCalled()
    expect(owner.state).toMatchObject({ id: null, state: 'stopped' })
  })

  it('asks for each URL just in time and waits the default and overridden gaps exactly, with no trailing gap', async () => {
    vi.useFakeTimers()
    const { owner, media } = harness(), callbacks = spies()
    const resolveUrl = vi.fn(urlOf)
    const gapAfter = vi.fn((i) => (i === 0 ? 1200 : undefined))
    const run = owner.playSequence(lines, { gapMs: 500, gapAfter, resolveUrl, ...callbacks })
    const audio = media[0]
    await flush()
    audio.plays[0].resolve(); await flush()
    expect(resolveUrl).toHaveBeenCalledTimes(1)
    audio.emit('ended')
    expect(gapAfter).toHaveBeenLastCalledWith(0)
    expect(owner.state).toMatchObject({ id: 'l2', state: 'busy' })
    await vi.advanceTimersByTimeAsync(1199)
    expect(resolveUrl).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1); await flush()
    expect(resolveUrl).toHaveBeenCalledTimes(2)
    audio.plays[1].resolve(); await flush()
    audio.emit('ended')
    await vi.advanceTimersByTimeAsync(499)
    expect(resolveUrl).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1); await flush()
    expect(resolveUrl).toHaveBeenCalledTimes(3)
    audio.plays[2].resolve(); await flush()
    audio.emit('ended')
    expect(gapAfter).toHaveBeenCalledTimes(2)
    await run
    expect(callbacks.onend).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
    owner.dispose()
  })

  it('a zero gap moves on without a timer, and a skipped item adds no gap of its own', async () => {
    vi.useFakeTimers()
    const { owner, media } = harness(), callbacks = spies()
    const urls = { a: 'local-test:a', b: null, c: 'local-test:c' }
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    const run = owner.playSequence(items, { gapMs: 300, gapAfter: () => 0, resolveUrl: (item) => urls[item.id], ...callbacks })
    const audio = media[0]
    await flush(); audio.plays[0].resolve(); await flush()
    audio.emit('ended')
    expect(vi.getTimerCount()).toBe(0)
    await flush()
    expect(indices(callbacks.onskip)).toEqual([1])
    expect(audio.plays).toHaveLength(2)
    audio.plays[1].resolve(); await flush(); audio.emit('ended')
    await run
    expect(callbacks.onend).toHaveBeenCalledOnce()

    const gapped = spies(), resolveUrl = vi.fn((item) => urls[item.id])
    const again = owner.playSequence(items, { gapMs: 300, resolveUrl, ...gapped })
    await flush(); audio.plays[2].resolve(); await flush(); audio.emit('ended')
    await vi.advanceTimersByTimeAsync(300); await flush()
    expect(resolveUrl).toHaveBeenCalledTimes(3)
    expect(audio.plays).toHaveLength(4)
    expect(vi.getTimerCount()).toBe(0)
    audio.plays[3].resolve(); await flush(); audio.emit('ended')
    await again
    expect(gapped.onend).toHaveBeenCalledOnce()
    owner.dispose()
  })

  it.each([-1, NaN, Infinity, '5', null])('rejects an invalid gapMs (%s) synchronously, before any state change', (gapMs) => {
    const { owner, createAudio } = harness(), before = owner.state
    expect(() => owner.playSequence(lines, { gapMs, resolveUrl: urlOf })).toThrow(RangeError)
    expect(owner.state).toBe(before)
    expect(createAudio).not.toHaveBeenCalled()
  })

  it('requires a resolveUrl function', () => {
    const { owner, createAudio } = harness()
    expect(() => owner.playSequence(lines, {})).toThrow(TypeError)
    expect(createAudio).not.toHaveBeenCalled()
  })

  it.each([
    ['returns a negative gap', () => -5],
    ['returns NaN', () => NaN],
    ['throws', () => { throw new Error('https://private.invalid/gap') }],
  ])('gapAfter that %s ends the sequence through onerror once', async (_, gapAfter) => {
    const { owner, media } = harness(), callbacks = spies()
    const resolveUrl = vi.fn(urlOf)
    const run = owner.playSequence(lines, { gapAfter, resolveUrl, ...callbacks })
    await flush(); media[0].plays[0].resolve(); await flush()
    media[0].emit('ended')
    await run
    const error = "Couldn't continue after Line 1's line."
    expect(callbacks.onerror).toHaveBeenCalledExactlyOnceWith({ item: lines[0], index: 0, error })
    expect(owner.state).toMatchObject({ id: 'l1', state: 'error', error })
    expect(resolveUrl).toHaveBeenCalledOnce()
    expect(callbacks.onend).not.toHaveBeenCalled()
  })

  it.each([
    ['throws synchronously', () => { throw new Error('https://private.invalid/?signature=secret') }],
    ['rejects', () => Promise.reject(new Error('https://private.invalid/?signature=secret'))],
  ])('a resolver that %s fails safely with the host noun, once, and stops', async (_, resolveUrl) => {
    const { owner } = harness(), callbacks = spies()
    await owner.playSequence(lines, { resolveUrl, ...callbacks })
    const error = "Couldn't play Line 1's line. The line couldn't be loaded."
    expect(callbacks.onerror).toHaveBeenCalledExactlyOnceWith({ item: lines[0], index: 0, error })
    expect(owner.state).toMatchObject({ id: 'l1', state: 'error', error })
    expect(JSON.stringify(owner.state)).not.toMatch(/private|signature|secret/)
    expect(callbacks.onadvance).not.toHaveBeenCalled()
    expect(callbacks.onend).not.toHaveBeenCalled()
  })

  it('a resolver rejecting after stop reports nothing', async () => {
    const { owner, media } = harness(), callbacks = spies(), pending = deferred()
    const run = owner.playSequence(lines, { resolveUrl: () => pending.promise, ...callbacks })
    owner.stop(); await run
    const after = owner.state
    pending.reject(new Error('https://private.invalid/late')); await flush()
    expect(owner.state).toBe(after)
    expect(callbacks.onerror).not.toHaveBeenCalled()
    expect(media[0].play).not.toHaveBeenCalled()
  })

  it('a host that stops inside onskip ends the run there, quietly', async () => {
    const { owner } = harness(), resolveUrl = vi.fn(() => null), onend = vi.fn()
    const onskip = vi.fn(() => owner.stop())
    await owner.playSequence(lines, { resolveUrl, onskip, onend })
    expect(onskip).toHaveBeenCalledOnce()
    expect(resolveUrl).toHaveBeenCalledOnce()
    expect(onend).not.toHaveBeenCalled()
    expect(owner.state).toMatchObject({ id: null, state: 'stopped' })
  })

  it('a media factory failure fails the first item safely', async () => {
    const callbacks = spies()
    const owner = createPlayback({ createAudio: () => { throw new Error('no audio here') } })
    await owner.playSequence(lines, { resolveUrl: urlOf, ...callbacks })
    expect(callbacks.onerror).toHaveBeenCalledExactlyOnceWith({ item: lines[0], index: 0, error: "Couldn't play Line 1's line. The line couldn't be decoded or loaded." })
    expect(owner.state).toMatchObject({ id: 'l1', state: 'error' })
  })

  it('play refusal on a later item reports it once with gesture copy and stops progression', async () => {
    const { owner, media } = harness(), callbacks = spies(), resolveUrl = vi.fn(urlOf)
    const run = owner.playSequence(lines, { resolveUrl, ...callbacks })
    const audio = media[0]
    await flush(); audio.plays[0].resolve(); await flush(); audio.emit('ended'); await flush()
    audio.plays[1].reject(Object.assign(new Error('https://private.invalid/'), { name: 'NotAllowedError' }))
    await run
    const error = "Couldn't play Line 2's line. Playback needs a new play gesture."
    expect(callbacks.onerror).toHaveBeenCalledExactlyOnceWith({ item: lines[1], index: 1, error })
    expect(owner.state).toMatchObject({ id: 'l2', state: 'error', error })
    expect(resolveUrl).toHaveBeenCalledTimes(2)
    expect(audio.listeners()).toBe(0)
  })

  it('terminals are reported once: error then ended/error/rejected play; final ended then stop', async () => {
    const { owner, media } = harness(), callbacks = spies()
    const run = owner.playSequence(lines, { resolveUrl: urlOf, ...callbacks })
    const audio = media[0]
    await flush()
    const oldEnded = audio.savedFor('ended')[0], oldError = audio.savedFor('error')[0]
    audio.emit('error')
    await run
    const after = owner.state
    oldError(); oldEnded()
    audio.plays[0].reject(new Error('late rejection'))
    await flush()
    expect(callbacks.onerror).toHaveBeenCalledOnce()
    expect(callbacks.onerror.mock.calls[0][0]).toMatchObject({ index: 0, error: "Couldn't play Line 1's line. The line couldn't be decoded or loaded." })
    expect(callbacks.onend).not.toHaveBeenCalled()
    expect(callbacks.onadvance).not.toHaveBeenCalled()
    expect(owner.state).toBe(after)

    const done = spies()
    const last = owner.playSequence([lines[0]], { resolveUrl: urlOf, ...done })
    await flush(); audio.plays[1].resolve(); await flush()
    const finalEnded = audio.savedFor('ended').at(-1)
    audio.emit('ended')
    await last
    finalEnded(); owner.stop()
    expect(done.onend).toHaveBeenCalledOnce()
    expect(done.onerror).not.toHaveBeenCalled()
    owner.dispose()
  })

  /** Bring a three-item sequence to `phase` on its first item, keeping what's needed to deliver stale work later. */
  async function reach(phase) {
    vi.useFakeTimers()
    const { owner, media, createAudio } = harness(), callbacks = spies()
    const pendingUrl = deferred()
    const resolveUrl = vi.fn((item) => (phase === 'resolving' && item.id === 'l1' ? pendingUrl.promise : urlOf(item)))
    let settled = false
    const run = owner.playSequence(lines, { gapMs: 400, resolveUrl, ...callbacks })
    run.then(() => { settled = true })
    const audio = media[0]
    await flush()
    if (phase === 'gap') { audio.plays[0].resolve(); await flush(); audio.emit('ended') }
    const old = mediaEvents.map((name) => audio.savedFor(name)[0]).filter(Boolean)
    const stale = async () => {
      pendingUrl.resolve('local-test:late')
      audio.plays[0]?.resolve()
      await vi.advanceTimersByTimeAsync(5000)
      await flush()
      for (const handler of old) handler()
    }
    return { owner, audio, createAudio, callbacks, resolveUrl, stale, isSettled: () => settled }
  }

  describe.each(['resolving', 'pending play', 'gap'])('cancellation during %s', (phase) => {
    it.each(['stop', 'dispose'])('%s settles the run quietly and later delivery changes nothing', async (action) => {
      const { owner, audio, callbacks, resolveUrl, stale, isSettled } = await reach(phase)
      const resolved = resolveUrl.mock.calls.length, plays = audio.play.mock.calls.length
      owner[action]()
      expect(vi.getTimerCount()).toBe(0)
      await flush()
      expect(isSettled()).toBe(true)
      const after = owner.state, pauses = audio.pause.mock.calls.length, srcs = audio.srcs.length
      await stale()
      expect(owner.state).toBe(after)
      expect(owner.state).toMatchObject({ id: null, state: 'stopped' })
      expect(resolveUrl).toHaveBeenCalledTimes(resolved)
      expect(audio.play).toHaveBeenCalledTimes(plays)
      expect(audio.pause).toHaveBeenCalledTimes(pauses)
      expect(audio.srcs).toHaveLength(srcs)
      expect(audio.listeners()).toBe(0)
      expect(vi.getTimerCount()).toBe(0)
      expect(callbacks.onend).not.toHaveBeenCalled()
      expect(callbacks.onerror).not.toHaveBeenCalled()
      expect(callbacks.onadvance).toHaveBeenCalledTimes(phase === 'gap' ? 1 : 0)
    })

    it('a single play replaces it on the same element and stale delivery cannot touch B', async () => {
      const { owner, audio, createAudio, callbacks, resolveUrl, stale, isSettled } = await reach(phase)
      const resolved = resolveUrl.mock.calls.length
      const b = owner.play('voice', 'local-test:voice')
      expect(vi.getTimerCount()).toBe(0)
      await flush()
      expect(isSettled()).toBe(true)
      audio.plays.at(-1).resolve(); await b
      expect(owner.state).toMatchObject({ id: 'voice', state: 'playing' })
      const pauses = audio.pause.mock.calls.length, plays = audio.play.mock.calls.length, loads = audio.load.mock.calls.length
      await stale()
      expect(owner.state).toEqual({ id: 'voice', state: 'playing', elapsedMs: 0, durationMs: null, error: null })
      expect(audio.src).toBe('local-test:voice')
      expect(audio.pause).toHaveBeenCalledTimes(pauses)
      expect(audio.load).toHaveBeenCalledTimes(loads)
      expect(audio.play).toHaveBeenCalledTimes(plays)
      expect(resolveUrl).toHaveBeenCalledTimes(resolved)
      expect(createAudio).toHaveBeenCalledOnce()
      expect(callbacks.onend).not.toHaveBeenCalled()
      expect(callbacks.onerror).not.toHaveBeenCalled()
      owner.dispose()
    })

    it('another sequence replaces it and only the new run reports', async () => {
      const { owner, audio, createAudio, callbacks, stale, isSettled } = await reach(phase)
      const next = spies()
      const run = owner.playSequence([{ id: 'n1' }], { resolveUrl: urlOf, ...next })
      await flush()
      expect(isSettled()).toBe(true)
      audio.plays.at(-1).resolve(); await flush()
      expect(owner.state).toMatchObject({ id: 'n1', state: 'playing' })
      await stale()
      expect(owner.state).toMatchObject({ id: 'n1', state: 'playing' })
      expect(audio.src).toBe('local-test:n1')
      audio.emit('ended'); await run
      expect(next.onadvance).toHaveBeenCalledOnce()
      expect(next.onend).toHaveBeenCalledOnce()
      expect(callbacks.onend).not.toHaveBeenCalled()
      expect(createAudio).toHaveBeenCalledOnce()
      owner.dispose()
    })
  })

  it('a sequence replaces a single play; stale single-play delivery cannot pause or advance it', async () => {
    const { owner, media } = harness(), callbacks = spies()
    const single = owner.play('voice', 'local-test:voice')
    const audio = media[0], oldEnded = audio.savedFor('ended')[0], oldError = audio.savedFor('error')[0]
    const run = owner.playSequence(lines, { resolveUrl: urlOf, ...callbacks })
    await flush()
    audio.plays[1].resolve(); await flush()
    expect(owner.state).toMatchObject({ id: 'l1', state: 'playing' })
    const pauses = audio.pause.mock.calls.length
    audio.plays[0].reject(new Error('late')); await single
    oldEnded(); oldError()
    expect(owner.state).toMatchObject({ id: 'l1', state: 'playing', error: null })
    expect(audio.pause).toHaveBeenCalledTimes(pauses)
    expect(callbacks.onadvance).toHaveBeenCalledOnce()
    expect(audio.plays).toHaveLength(2)
    owner.stop(); await run
    expect(callbacks.onend).not.toHaveBeenCalled()
  })

  it('repeated ids advance by position; the same id toggled from a glyph cancels rather than advances', async () => {
    const { owner, media } = harness(), callbacks = spies(), resolveUrl = vi.fn(urlOf)
    const items = [{ id: 'a' }, { id: 'a' }, { id: 'b' }]
    const run = owner.playSequence(items, { resolveUrl, ...callbacks })
    await runToEnd(media[0], run)
    expect(indices(callbacks.onadvance)).toEqual([0, 1, 2])
    expect(resolveUrl).toHaveBeenCalledTimes(3)

    const again = spies()
    const second = owner.playSequence(items, { resolveUrl, ...again })
    await flush(); media[0].plays.at(-1).resolve(); await flush()
    expect(owner.state).toMatchObject({ id: 'a', state: 'playing' })
    await owner.play('a', 'local-test:a')
    await second
    expect(owner.state).toMatchObject({ id: null, state: 'stopped' })
    expect(indices(again.onadvance)).toEqual([0])
    expect(again.onend).not.toHaveBeenCalled()
    expect(resolveUrl).toHaveBeenCalledTimes(4)
  })

  it('reports waiting/canplay and measured progress for the current item', async () => {
    const { owner, media } = harness()
    const run = owner.playSequence(lines, { resolveUrl: urlOf })
    const audio = media[0]
    await flush(); audio.plays[0].resolve(); await flush()
    audio.emit('waiting'); expect(owner.state).toMatchObject({ id: 'l1', state: 'busy' })
    audio.emit('canplay'); expect(owner.state).toMatchObject({ id: 'l1', state: 'playing' })
    audio.duration = 4; audio.currentTime = 1.5; audio.emit('timeupdate')
    expect(owner.state).toMatchObject({ id: 'l1', durationMs: 4000, elapsedMs: 1500 })
    audio.duration = Infinity; audio.emit('durationchange')
    expect(owner.state.durationMs).toBeNull()
    audio.emit('ended'); await flush()
    expect(owner.state).toMatchObject({ id: 'l2', state: 'busy', elapsedMs: 0, durationMs: null })
    owner.dispose(); await run
  })

  it('dispose during a sequence clears subscribers and leaves later calls inert', async () => {
    const { owner, media, createAudio } = harness(), observer = vi.fn(), callbacks = spies()
    owner.subscribe(observer)
    const run = owner.playSequence(lines, { resolveUrl: urlOf, ...callbacks })
    await flush(); media[0].plays[0].resolve(); await flush()
    owner.dispose(); await run
    const calls = observer.mock.calls.length
    await owner.playSequence(lines, { resolveUrl: () => 'local-test:x', ...callbacks })
    await owner.play('x', 'local-test:x')
    expect(observer).toHaveBeenCalledTimes(calls)
    expect(createAudio).toHaveBeenCalledOnce()
    expect(callbacks.onend).not.toHaveBeenCalled()
    expect(callbacks.onerror).not.toHaveBeenCalled()
  })
})

describe('re-entrant host code cannot revive a cancelled run or attempt (#187)', () => {
  const lines = [
    { id: 'l1', label: 'Line 1', noun: 'line' },
    { id: 'l2', label: 'Line 2', noun: 'line' },
    { id: 'l3', label: 'Line 3', noun: 'line' },
  ]
  const urlOf = (item) => `local-test:${item.id}`
  const stopped = { id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null }

  /** Start `lines`, let the first item play, and end it naturally. */
  async function endFirst(owner, media, options) {
    const run = owner.playSequence(lines, options)
    await flush(); media[0].plays[0].resolve(); await flush()
    media[0].emit('ended')
    return run
  }

  it('a host replacing playback inside gapAfter keeps the replacement as the current id', async () => {
    const { owner, media } = harness(), callbacks = spies(), resolveUrl = vi.fn(urlOf)
    let replacement
    const gapAfter = vi.fn(() => { replacement = owner.play('b', 'local-test:b'); return 0 })
    const run = await endFirst(owner, media, { resolveUrl, gapAfter, ...callbacks })
    await run; await flush()
    expect(owner.state).toMatchObject({ id: 'b', state: 'busy', error: null })
    media[0].plays.at(-1).resolve(); await replacement
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing', error: null })
    expect(resolveUrl.mock.calls.map(([item]) => item.id)).toEqual(['l1'])
    expect(media[0].srcs).toEqual(['local-test:l1', 'local-test:b'])
    expect(callbacks.onadvance).toHaveBeenCalledOnce()
    expect(callbacks.onend).not.toHaveBeenCalled()
    expect(callbacks.onerror).not.toHaveBeenCalled()
    owner.dispose()
  })

  it.each([0, 200])('a host stopping inside gapAfter (%i ms) ends the run there: stopped, no URL, no timer', async (gap) => {
    vi.useFakeTimers()
    const { owner, media } = harness(), callbacks = spies(), resolveUrl = vi.fn(urlOf)
    const gapAfter = vi.fn(() => { owner.stop(); return gap })
    const run = await endFirst(owner, media, { resolveUrl, gapAfter, ...callbacks })
    await run; await flush()
    expect(owner.state).toEqual(stopped)
    expect(vi.getTimerCount()).toBe(0)
    expect(resolveUrl).toHaveBeenCalledOnce()
    expect(callbacks.onend).not.toHaveBeenCalled()
    expect(callbacks.onerror).not.toHaveBeenCalled()
    owner.dispose()
  })

  it('a subscriber stopping on "playing" suppresses the abandoned advance', async () => {
    const { owner, media } = harness(), callbacks = spies()
    owner.subscribe((state) => { if (state.state === 'playing') owner.stop() })
    const run = owner.playSequence(lines, { resolveUrl: urlOf, ...callbacks })
    await flush(); media[0].plays[0].resolve(); await run; await flush()
    expect(owner.state).toEqual(stopped)
    expect(callbacks.onadvance).not.toHaveBeenCalled()
    expect(callbacks.onend).not.toHaveBeenCalled()
    owner.dispose()
  })

  it('a subscriber stopping on an item\'s busy snapshot stops before its URL is requested', async () => {
    const { owner } = harness(), callbacks = spies(), resolveUrl = vi.fn(urlOf)
    owner.subscribe((state) => { if (state.id === 'l1' && state.state === 'busy') owner.stop() })
    await owner.playSequence(lines, { resolveUrl, ...callbacks }); await flush()
    expect(owner.state).toEqual(stopped)
    expect(resolveUrl).not.toHaveBeenCalled()
    expect(callbacks.onend).not.toHaveBeenCalled()
  })

  it('a subscriber stopping on the gap\'s busy snapshot leaves no gap timer behind', async () => {
    vi.useFakeTimers()
    const { owner, media } = harness(), callbacks = spies(), resolveUrl = vi.fn(urlOf)
    owner.subscribe((state) => { if (state.id === 'l2' && state.state === 'busy') owner.stop() })
    const run = await endFirst(owner, media, { resolveUrl, gapMs: 200, ...callbacks })
    await run
    expect(owner.state).toEqual(stopped)
    expect(vi.getTimerCount()).toBe(0)
    expect(resolveUrl).toHaveBeenCalledOnce()
    owner.dispose()
  })

  it('a subscriber stopping on a single play\'s busy snapshot keeps the element silent', async () => {
    const { owner, media } = harness()
    const unsubscribe = owner.subscribe((state) => { if (state.id === 'a' && state.state === 'busy') owner.stop() })
    owner.play('x', 'local-test:x')
    const audio = media[0]
    void owner.play('a', 'local-test:a'); await flush()
    expect(owner.state).toEqual(stopped)
    expect(audio.srcs).toEqual(['local-test:x'])
    expect(audio.play).toHaveBeenCalledOnce()
    unsubscribe(); owner.dispose()
  })

  it('a subscriber replacing a single play on its busy snapshot keeps the replacement', async () => {
    const { owner, media } = harness()
    let replacement
    owner.subscribe((state) => {
      if (state.id === 'a' && state.state === 'busy') replacement = owner.play('b', 'local-test:b')
    })
    const a = owner.play('a', null)
    const audio = media[0]
    audio.plays[0].resolve(); await replacement; await a
    expect(owner.state).toMatchObject({ id: 'b', state: 'playing', error: null })
    expect(audio.srcs).toEqual(['local-test:b'])
    owner.dispose()
  })

  it.each(['play', 'playSequence'])('a media factory that stops the owner leaves %s silent', async (call) => {
    const audio = { src: '', play: vi.fn(() => Promise.resolve()), pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }
    const resolveUrl = vi.fn(urlOf)
    const owner = createPlayback({ createAudio: () => { owner.stop(); return audio } })
    await (call === 'play' ? owner.play('a', 'local-test:a') : owner.playSequence(lines, { resolveUrl }))
    await flush()
    expect(owner.state).toEqual(stopped)
    expect(audio.play).not.toHaveBeenCalled()
    expect(audio.addEventListener).not.toHaveBeenCalled()
    expect(resolveUrl).not.toHaveBeenCalled()
    owner.dispose()
  })
})
