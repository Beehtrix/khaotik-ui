import { applyOffset, checkOffset } from './media-offset.js'

/**
 * One entry of a host's ordered sequence. It carries host identity and words only —
 * never a URL, an Engine record, a chosen-take policy or a cast order.
 * @typedef {Object} PlaybackItem
 * @property {string} id Host identity; the snapshot's `id` while this item is current.
 * @property {string} [label] Host name used in safe failure copy; defaults to `id`.
 * @property {string} [noun] Host noun used in safe failure copy ("line", "take"); defaults to "sample".
 */

/**
 * The item a sequence callback reports, with its zero-based position in the list.
 * @template {PlaybackItem} [T=PlaybackItem]
 * @typedef {{item: T, index: number}} PlaybackStep
 */

/**
 * A sequence failure: the item it failed on and the same safe copy the snapshot shows.
 * @template {PlaybackItem} [T=PlaybackItem]
 * @typedef {{item: T, index: number, error: string}} PlaybackFailure
 */

/**
 * How a sequence runs and what it reports. Callbacks run synchronously from the owner, and
 * any of them — or a subscriber — may stop or replace playback; the cancelled sequence
 * then does nothing further.
 * @template {PlaybackItem} [T=PlaybackItem]
 * @typedef {Object} PlaybackSequenceOptions
 * @property {(item: T) => Promise<string | null | undefined> | string | null | undefined} resolveUrl Asked for each item's URL just before it plays — never prefetched, never stored. A null or blank URL skips the item; a throw or rejection ends the sequence through `onerror`.
 * @property {number} [startMs] Milliseconds into `items[0]` to start from, applied once its metadata has loaded; default 0. Finite and non-negative. Discarded if `items[0]` is skipped; later items start at 0. At or past the item's duration it ends naturally and the sequence moves on, so clamp to `durationMs` to mean "the end of this item".
 * @property {number} [gapMs] Milliseconds of silence after an item ends naturally and before the next one resolves. Finite and non-negative; default 0. Skipped items add no gap; there is no trailing gap.
 * @property {(index: number) => number | null | undefined} [gapAfter] Overrides `gapMs` after item `index` ends; null/undefined falls back to `gapMs`. An invalid value or a throw ends the sequence through `onerror`.
 * @property {(step: PlaybackStep<T>) => void} [onadvance] An item started playing.
 * @property {(step: PlaybackStep<T>) => void} [onskip] An item had no media and was skipped.
 * @property {() => void} [onend] Called once when the list is exhausted naturally — also for an empty or all-skipped list.
 * @property {(failure: PlaybackFailure<T>) => void} [onerror] Called once when resolution, the media factory, play or the media fails; progression stops.
 */

/** @param {unknown} value */
const isGap = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0

/**
 * Safe copy for a failed play; never a native message or URL.
 * @param {unknown} error @param {string} label @param {string} noun
 */
function failure(error, label, noun) {
  const reason = error instanceof Error && error.name === 'NotAllowedError'
    ? 'Playback needs a new play gesture.' : `The ${noun} couldn't be decoded or loaded.`
  return `Couldn't play ${label}'s ${noun}. ${reason}`
}

/**
 * Create once per window and share its snapshots/callbacks with every sample glyph.
 * The host stops it on workspace exit and disposes it on window destruction.
 * The owner holds one audio element, created on the first play gesture (a single play
 * with a URL, or a non-empty sequence) and reused for every later play by swapping its
 * `src`. Importing/creating this owner is server-safe. Creating the element inside the
 * gesture does not by itself guarantee a browser keeps the gesture's unlock across an
 * awaited host URL.
 * @param {{ createAudio?: () => HTMLAudioElement }} [options] Optional media factory for deterministic lifecycle tests.
 */
export function createPlayback({ createAudio = () => new Audio() } = {}) {
  /** @type {import('./types.js').PlaybackState} */
  let state = Object.freeze({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
  /** @type {Set<(state: import('./types.js').PlaybackState) => void>} */
  const observers = new Set()
  /** @type {HTMLAudioElement | null} The one element; it outlives every attempt and run. */
  let audio = null
  /**
   * The current attempt's identity, separate from the element's. `offset` is the pending
   * start (ms), or null when none is pending; `seek` exists once the attempt owns the element.
   * @type {{started: boolean, handlers: Map<string, () => void>, offset: number | null, seek: ((ms: number) => void) | null} | null}
   */
  let active = null
  /** @type {{timer: ReturnType<typeof setTimeout> | undefined, settle: () => void} | null} The running sequence. */
  let run = null
  /** Bumped by every takeover (`stop`, `play`, `playSequence`, `dispose`), so a call can tell that host code it ran handed the owner on. */
  let turn = 0
  let disposed = false

  /** @param {Partial<import('./types.js').PlaybackState>} next */
  function update(next) {
    state = Object.freeze({ ...state, ...next })
    for (const observer of observers) observer(state)
  }

  function element() {
    if (!audio) audio = createAudio()
    return audio
  }

  /** Invalidate the current attempt first, then detach its listeners and release its source. */
  function release() {
    const old = active
    active = null
    if (!old || !audio) return
    for (const [name, handler] of old.handlers) audio.removeEventListener(name, handler)
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }

  /** Take the owner over: cancel the running sequence quietly — its gap timer, its pending resolution and its promise. */
  function cancel() {
    turn++
    const old = run
    run = null
    if (!old) return
    clearTimeout(old.timer)
    old.settle()
  }

  function stop() {
    if (disposed) return
    cancel()
    release()
    update({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
  }

  /**
   * Start `url` on the one element as a new attempt. Saved media callbacks and the play
   * promise check the attempt's identity, so stale work can never touch the attempt that
   * now owns the element — not even to pause it.
   * An offset is held on the attempt until metadata, so it dies with the attempt.
   * @param {string} url @param {string} label @param {string} noun
   * @param {{onstart?: () => void, onended: () => void, onfail: (error: string) => void}} hooks
   * @param {number | null} offset Pending start in ms, or null to start at 0.
   */
  async function attempt(url, label, noun, hooks, offset) {
    /** @type {NonNullable<typeof active>} */
    const current = { started: false, handlers: new Map(), offset, seek: null }
    active = current
    const live = () => active === current && !disposed
    let started = false
    try {
      const media = element()
      if (!live()) return
      /** @param {string} name @param {() => void} action */
      const on = (name, action) => {
        const handler = () => { if (live()) action() }
        current.handlers.set(name, handler)
        media.addEventListener(name, handler)
      }
      /** Publish the measured position, or the requested one while an offset is pending. */
      const progress = () => {
        const durationMs = Number.isFinite(media.duration) && media.duration > 0 ? media.duration * 1000 : null
        if (current.offset !== null) { update({ durationMs, elapsedMs: current.offset }); return }
        const elapsed = Number.isFinite(media.currentTime) ? Math.max(0, media.currentTime * 1000) : 0
        update({ durationMs, elapsedMs: durationMs === null ? elapsed : Math.min(elapsed, durationMs) })
      }
      // The one metadata step: place the element (or end it) before the only publish, so a
      // subscriber acts on an attempt with nothing left pending (#210, C1).
      on('loadedmetadata', () => {
        if (current.offset !== null) {
          const offset = current.offset
          current.offset = null
          if (applyOffset(media, offset / 1000) === 'end') { hooks.onended(); return }
        }
        progress()
      })
      on('durationchange', progress)
      on('timeupdate', progress)
      on('waiting', () => update({ state: 'busy' }))
      on('canplay', () => { if (current.started) update({ state: 'playing' }) })
      on('ended', hooks.onended)
      on('error', () => {
        release()
        hooks.onfail(`Couldn't play ${label}'s ${noun}. The ${noun} couldn't be decoded or loaded.`)
      })
      // A seek writes media first and publishes after; a `'seeked'` or `'end'` seek
      // supersedes the pending offset before anything else runs (#210, G1).
      current.seek = (ms) => {
        const placed = applyOffset(media, ms / 1000)
        if (placed === 'pending') { current.offset = ms; update({ elapsedMs: ms }); return }
        current.offset = null
        if (placed === 'end') { hooks.onended(); return }
        progress()
      }
      media.src = url
      await media.play()
      if (!live()) return
      current.started = true
      update({ state: 'playing' })
      started = true
    } catch (error) {
      if (!live()) return
      release()
      hooks.onfail(failure(error, label, noun))
    }
    if (started && live()) hooks.onstart?.()
  }

  /**
   * Toggle the active voice, or interrupt it (or a running sequence) before playing another.
   * URL is used only for this attempt; pass the host's refreshed URL again on an explicit retry.
   * @param {string} id
   * @param {string | null | undefined} url
   * @param {{label?: string, noun?: string, startMs?: number}} [options] `noun` names the media in failure copy; default "sample". `startMs` starts that far in, once metadata has loaded; default 0. At or past the duration it ends naturally, so clamp to `durationMs` to mean "the end".
   * @returns {Promise<void>}
   * @throws {RangeError} Synchronously, before any takeover, for a negative, non-finite or non-number `startMs`.
   */
  function play(id, url, { label = id, noun = 'sample', startMs = 0 } = {}) {
    checkOffset(startMs, 'startMs')
    return start(id, url, label, noun, startMs)
  }

  /** `play`'s body, after validation. @param {string} id @param {string | null | undefined} url @param {string} label @param {string} noun @param {number} startMs */
  async function start(id, url, label, noun, startMs) {
    if (disposed) return
    if (active && state.id === id) { stop(); return }
    cancel()
    release()
    const mine = turn
    update({ id, state: 'busy', elapsedMs: startMs, durationMs: null, error: null })
    if (turn !== mine) return
    if (!url?.trim()) {
      update({ state: 'unavailable', error: `There's no ${noun} of ${label} yet.` })
      return
    }
    await attempt(url, label, noun, { onended: stop, onfail: (error) => update({ state: 'error', error }) }, startMs > 0 ? startMs : null)
  }

  /**
   * Play `items` in order on the owner's one audio element. A single `play` or another
   * sequence cancels it, as does `stop()`/`dispose()`; cancellation calls neither `onend`
   * nor `onerror`. While it runs the snapshot names the current item: busy while its URL
   * resolves (and during the gap before it), playing once started.
   * @template {PlaybackItem} T
   * @param {readonly T[]} items
   * @param {PlaybackSequenceOptions<T>} options
   * @returns {Promise<void>} Settles when the sequence ends, fails or is cancelled; never rejects.
   * @throws {TypeError | RangeError} Synchronously, for a missing `resolveUrl` or an invalid `gapMs` or `startMs`.
   */
  function playSequence(items, options) {
    const { gapMs = 0, startMs = 0, gapAfter, resolveUrl, onadvance, onskip, onend, onerror } = options
    if (typeof resolveUrl !== 'function') throw new TypeError('playSequence needs a resolveUrl function')
    if (!isGap(gapMs)) throw new RangeError('gapMs must be a finite, non-negative number of milliseconds')
    checkOffset(startMs, 'startMs')
    if (disposed) return Promise.resolve()
    cancel()
    release()
    const list = [...items]
    /** @param {T} item @returns {[string, string]} */
    const words = (item) => [item.label ?? item.id, item.noun ?? 'sample']

    return new Promise((settle) => {
      /** @type {NonNullable<typeof run>} */
      const self = { timer: undefined, settle: () => settle() }
      run = self
      const live = () => run === self && !disposed

      function end() {
        run = null
        release()
        update({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
        onend?.()
        settle()
      }

      /**
       * @param {number} index @param {string} error
       * @param {Partial<import('./types.js').PlaybackState>} [position] Published with the error when nothing has published this item's position yet.
       */
      function fail(index, error, position) {
        if (!live()) return
        run = null
        release()
        update({ ...position, id: list[index].id, state: 'error', error })
        onerror?.({ item: list[index], index, error })
        settle()
      }

      /** Resolve just in time and start the first item from `index` that has media. @param {number} index */
      async function from(index) {
        for (; index < list.length; index++) {
          const item = list[index], [label, noun] = words(item)
          // Only items[0] carries the offset; skipping it discards the offset.
          const offset = index === 0 && startMs > 0 ? startMs : null
          update({ id: item.id, state: 'busy', elapsedMs: offset ?? 0, durationMs: null, error: null })
          if (!live()) return
          let url
          try {
            url = await resolveUrl(item)
          } catch {
            fail(index, `Couldn't play ${label}'s ${noun}. The ${noun} couldn't be loaded.`)
            return
          }
          if (!live()) return
          if (typeof url !== 'string' || !url.trim()) {
            onskip?.({ item, index })
            if (!live()) return
            continue
          }
          const at = index
          await attempt(url, label, noun, {
            onstart: () => onadvance?.({ item, index: at }),
            onended: () => after(at),
            onfail: (error) => fail(at, error),
          }, offset)
          return
        }
        end()
      }

      /** Item `index` ended naturally: wait its gap, then move on. No trailing gap. @param {number} index */
      function after(index) {
        release()
        if (index + 1 >= list.length) { end(); return }
        let wait = gapMs
        try {
          const override = gapAfter?.(index)
          if (override != null) wait = override
        } catch {
          wait = NaN
        }
        if (!live()) return
        if (!isGap(wait)) {
          const [label, noun] = words(list[index])
          fail(index, `Couldn't continue after ${label}'s ${noun}.`)
          return
        }
        update({ id: list[index + 1].id, state: 'busy', elapsedMs: 0, durationMs: null, error: null })
        if (!live()) return
        if (wait === 0) { void from(index + 1); return }
        self.timer = setTimeout(() => {
          self.timer = undefined
          if (live()) void from(index + 1)
        }, wait)
      }

      if (!list.length) { end(); return }
      try {
        element()
      } catch (error) {
        // Before any item publishes: the requested offset, not the last attempt's position.
        fail(0, failure(error, ...words(list[0])), { elapsedMs: startMs, durationMs: null })
        return
      }
      if (!live()) return
      void from(0)
    })
  }

  /**
   * Move the playing item to `ms`. Before its metadata this replaces the pending offset; at or
   * past its duration it ends the item naturally (a sequence moves on). Touches media first
   * and publishes after; never acts on anything but the current attempt.
   * @param {number} ms
   * @returns {boolean} False, touching nothing, when nothing is playing or about to play: stopped, failed, unavailable, resolving a URL, in a gap, or disposed.
   * @throws {RangeError} For a negative, non-finite or non-number `ms`.
   */
  function seek(ms) {
    checkOffset(ms, 'seek')
    const current = active
    if (!current?.seek) return false
    current.seek(ms)
    return true
  }

  return {
    get state() { return state },
    play,
    playSequence,
    seek,
    stop,
    /** @param {(state: import('./types.js').PlaybackState) => void} observer */
    subscribe(observer) {
      if (disposed) return () => {}
      observers.add(observer)
      observer(state)
      return () => { observers.delete(observer) }
    },
    dispose() {
      if (disposed) return
      stop()
      disposed = true
      observers.clear()
      audio = null
    },
  }
}
