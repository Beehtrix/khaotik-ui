/**
 * Create once per window and share its snapshots/callbacks with every sample glyph.
 * The host stops it on workspace exit and disposes it on window destruction.
 * Audio is created only on play, so importing/creating this owner is server-safe.
 * @param {{ createAudio?: () => HTMLAudioElement }} [options] Optional media factory for deterministic lifecycle tests.
 */
export function createPlayback({ createAudio = () => new Audio() } = {}) {
  /** @type {import('./types.js').PlaybackState} */
  let state = Object.freeze({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
  /** @type {Set<(state: import('./types.js').PlaybackState) => void>} */
  const observers = new Set()
  /** @type {{audio: HTMLAudioElement, started: boolean, handlers: Map<string, () => void>} | null} */
  let active = null
  let disposed = false

  /** @param {Partial<import('./types.js').PlaybackState>} next */
  function update(next) {
    state = Object.freeze({ ...state, ...next })
    for (const observer of observers) observer(state)
  }

  function release() {
    const old = active
    active = null
    if (!old) return
    for (const [name, handler] of old.handlers) old.audio.removeEventListener(name, handler)
    old.audio.pause()
    old.audio.removeAttribute('src')
    old.audio.load()
  }

  function stop() {
    if (disposed) return
    release()
    update({ id: null, state: 'stopped', elapsedMs: 0, durationMs: null, error: null })
  }

  /**
   * Toggle the active voice, or interrupt it before playing another. URL is used only
   * for this attempt; pass the host's refreshed URL again on an explicit retry.
   * @param {string} id
   * @param {string | null | undefined} url
   * @param {{label?: string}} [options]
   */
  async function play(id, url, { label = id } = {}) {
    if (disposed) return
    if (active && state.id === id) { stop(); return }
    release()
    update({ id, state: 'busy', elapsedMs: 0, durationMs: null, error: null })
    if (!url?.trim()) {
      update({ state: 'unavailable', error: `There's no sample of ${label} yet.` })
      return
    }
    /** @type {typeof active} */
    let attempt = null
    try {
      const audio = createAudio()
      attempt = { audio, started: false, handlers: new Map() }
      active = attempt
      const current = attempt
      /** Every saved media callback checks identity separately from the play promise. @param {string} name @param {() => void} action */
      const on = (name, action) => {
        const handler = () => { if (active === current && !disposed) action() }
        current.handlers.set(name, handler)
        audio.addEventListener(name, handler)
      }
      const progress = () => {
        const durationMs = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : null
        const elapsed = Number.isFinite(audio.currentTime) ? Math.max(0, audio.currentTime * 1000) : 0
        update({ durationMs, elapsedMs: durationMs === null ? elapsed : Math.min(elapsed, durationMs) })
      }
      on('loadedmetadata', progress)
      on('durationchange', progress)
      on('timeupdate', progress)
      on('waiting', () => update({ state: 'busy' }))
      on('canplay', () => { if (current.started) update({ state: 'playing' }) })
      on('ended', stop)
      on('error', () => {
        release()
        update({ state: 'error', error: `Couldn't play ${label}'s sample. The sample couldn't be decoded or loaded.` })
      })
      audio.src = url
      await audio.play()
      if (active !== current || disposed) { audio.pause(); return }
      current.started = true
      update({ state: 'playing' })
    } catch (error) {
      if (attempt && active !== attempt || disposed) return
      release()
      const reason = error instanceof Error && error.name === 'NotAllowedError'
        ? 'Playback needs a new play gesture.' : "The sample couldn't be decoded or loaded."
      update({ state: 'error', error: `Couldn't play ${label}'s sample. ${reason}` })
    }
  }

  return {
    get state() { return state },
    play,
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
    },
  }
}
