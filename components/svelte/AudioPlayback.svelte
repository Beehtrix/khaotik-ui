<script>
  // A single audio clip's transport: play/pause, a seekable scrubber, and a
  // current/total readout — what a voice panel needs once it has generated audio
  // it must scrub, rewind, and re-audition in place. Native <audio> works in the Tauri webview and the browser.
  import { untrack } from 'svelte'
  import Icon from './Icon.svelte'
  import Waveform from './Waveform.svelte'
  import { applyOffset, checkOffset } from './lib/media-offset.js'

  /**
   * @typedef {Object} Props
   * @property {string} [src] Audio source URL — an http(s) URL or a blob/object URL from `URL.createObjectURL`. A swap is a change of value: passing the same string again does nothing, so a refreshed URL must differ (a presigned refresh does). `''` releases the clip.
   * @property {string} [label] The clip's name, used for the accessible transport names. Defaults to "Audio playback".
   * @property {{version: number, channels: number, sample_rate: number, samples_per_pixel: number, bits: number, length: number, data: number[]} | null} [peaks] The clip's waveform peaks, audiowaveform JSON v2 as khaosd serves them. Given, a Waveform draws behind the scrubber; the scrubber stays the control. Absent, nothing changes.
   * @property {string} [peaksError] khaosd's message for a failed peaks read, **verbatim**. The clip still plays: the transport is untouched, and the message stands where the waveform would be, as a status. No control is added. Blank or whitespace-only means none.
   * @property {number} [resumeAt] Seconds to resume the next `src` at: read once, when `src` changes, and applied once the clip's metadata has loaded. A clip that was playing (or was stopped by a media error while playing) plays on from there; a paused one is placed there. At or past the clip's end is a natural end. Changing it alone does nothing. Throws `RangeError` unless finite and non-negative.
   * @property {(seconds: number) => void} [ontime] The clip's position in seconds, from its `timeupdate` and `seeked` events only; while a resume is pending, that resume's offset. Never called by `seek()`.
   * @property {(kind: 'network' | 'source' | 'decode' | 'blocked' | 'unknown') => void} [onmediaerror] The current clip failed: `network`, `decode` and `source` from the element's `MediaError` code (`source` is an unsupported or unreachable source, a 403 on load included; the element cannot tell them apart), `blocked` when the browser refused a resume's playback, `unknown` otherwise. Called after the transport shows the failure.
   */

  /** @type {Props} */
  let { src = '', label = 'Audio playback', peaks = null, peaksError = '', resumeAt = undefined, ontime = undefined, onmediaerror = undefined } = $props()

  let playing = $state(false)
  let currentTime = $state(0)
  let duration = $state(0)
  let loading = $state(false)
  let error = $state(false)

  // One element per instance (#202), made on the first non-empty `src`. `token` counts every
  // `src` change and the destroy: each listener, play() settlement and the metadata step of an
  // older clip finds it moved on and does nothing, so stale work never lands on the clip after it.
  /** @type {HTMLAudioElement | null} */
  let audio = null
  let token = 0
  /** The current clip's listeners; null while there is no clip. */
  let listening = null
  /** Seconds a resume or an early seek waits to apply at `loadedmetadata`, or null. */
  let pending = null
  /** The clip stopped on a failure while it was playing: a swap with `resumeAt` plays on. */
  let failedWhilePlaying = false
  /** The `src` the element holds. The effect can rerun with the same string (a parent's
   *  getter re-evaluated); the same string is not a swap. */
  let loaded = ''

  const MEDIA_ERRORS = { 2: 'network', 3: 'decode', 4: 'source' }

  $effect(() => {
    const url = src
    untrack(() => load(url))
  })

  $effect(() => () => {
    token++
    release()
  })

  /** Abort the clip's listeners; with `empty`, also stop the element and drop its source. */
  function release(empty = true) {
    listening?.abort()
    listening = null
    pending = null
    if (empty && audio) {
      // Pause, remove, load: emptying `src` instead fires `error` (WebKit), and removing the
      // attribute alone leaves the old resource loaded.
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
  }

  /** @param {string} url */
  function load(url) {
    if (url === loaded) return
    const at = url ? resumeAt : undefined
    if (at !== undefined && at !== null) checkOffset(at, 'resumeAt')
    const resume = (playing || failedWhilePlaying) && at !== undefined && at !== null
    const t = ++token
    loaded = url
    failedWhilePlaying = false
    duration = 0
    loading = false
    error = false
    if (!url) {
      release()
      playing = false
      currentTime = 0
      return
    }
    release(false)
    if (!audio) {
      audio = new Audio()
      audio.preload = 'metadata'
    }
    listen(audio, t)
    audio.src = url
    if (at === undefined || at === null) {
      playing = false
      currentTime = 0
      return
    }
    pending = at
    currentTime = at
    // Held at the resume intent, so the button does not flip to Play mid-resume.
    playing = resume
    if (resume) settle(audio.play(), t, true)
  }

  /** @param {HTMLAudioElement} el @param {number} t */
  function listen(el, t) {
    listening = new AbortController()
    const signal = listening.signal
    const on = (type, handler) => el.addEventListener(type, () => { if (t === token) handler() }, { signal })
    // The metadata step applies the offset pending now: a seek may have replaced it, or
    // landed already and left nothing (#202, K1, G1).
    on('loadedmetadata', () => {
      duration = el.duration
      if (pending === null) return
      const offset = pending
      pending = null
      if (applyOffset(el, offset) === 'end') end()
    })
    on('durationchange', () => (duration = el.duration))
    on('timeupdate', report)
    on('seeked', report)
    on('play', () => (playing = true))
    on('pause', () => (playing = false))
    on('ended', () => {
      playing = false
      currentTime = 0
    })
    on('waiting', () => (loading = true))
    on('canplay', () => (loading = false))
    on('error', () => {
      if (error) return
      fail()
      onmediaerror?.(MEDIA_ERRORS[el.error?.code] ?? 'unknown')
    })
  }

  /** The position the transport shows and reports: a pending offset wins over the element's 0. */
  function report() {
    const seconds = pending ?? audio.currentTime
    currentTime = seconds
    ontime?.(seconds)
  }

  /** The error state. Clears the pending offset: a failed clip never reaches it. One failure
   *  is one report: the error event and a rejected play() each skip a clip already failed. */
  function fail() {
    failedWhilePlaying = playing
    pending = null
    error = true
    loading = false
    playing = false
  }

  /** A natural end reached by an offset: paused and rewound, so nothing is left playing. */
  function end() {
    audio.pause()
    audio.currentTime = 0
    playing = false
    currentTime = 0
  }

  /**
   * Settle a play() promise. A stale clip's, or an AbortError (a swap or pause interrupted
   * it), changes nothing. A refusal is not a broken clip: Play stays enabled, and only a
   * resume reports it. Anything else is the error state.
   * @param {Promise<void> | undefined} promise @param {number} t @param {boolean} resume
   */
  function settle(promise, t, resume) {
    promise?.catch((reason) => {
      // `error`: the element's own error event reported this failure already (Chrome
      // rejects the pending play() as well).
      if (t !== token || error || reason?.name === 'AbortError') return
      if (reason?.name === 'NotAllowedError') {
        playing = false
        if (resume) onmediaerror?.('blocked')
        return
      }
      fail()
      onmediaerror?.('unknown')
    })
  }

  function toggle() {
    if (!audio) return
    if (audio.paused) settle(audio.play(), token, false)
    else audio.pause()
  }

  /**
   * Move the clip to `seconds`. Before metadata, it is applied once metadata loads (latest
   * wins); at or past the end, the clip ends, paused and rewound. Calls no host code.
   * Returns false, touching nothing, with no clip or after an error.
   * @param {number} seconds
   * @returns {boolean}
   */
  export function seek(seconds) {
    checkOffset(seconds, 'seek')
    if (!listening || error) return false
    const placed = applyOffset(audio, seconds)
    if (placed === 'pending') {
      pending = seconds
      currentTime = seconds
      return true
    }
    pending = null
    if (placed === 'end') end()
    else currentTime = audio.currentTime
    return true
  }

  /** @param {Event & { currentTarget: HTMLInputElement }} event */
  function scrub(event) {
    seek(Number(event.currentTarget.value))
  }

  /** @param {number} s Seconds. Returns `m:ss`, or a dash when unknown. */
  function fmt(s) {
    if (!Number.isFinite(s) || s < 0) return '—'
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  const current = $derived(fmt(currentTime))
  const total = $derived(fmt(duration))
  const disabled = $derived(!src || error)
  // Until the clip reports its duration, the waveform spans the whole of its peaks.
  // A blank message is no message, the same rule TakeList's `error` follows.
  const peaksMessage = $derived(String(peaksError ?? '').trim() ? String(peaksError) : '')
  const peaksSeconds = $derived(peaks ? (peaks.length * peaks.samples_per_pixel) / peaks.sample_rate : 0)
</script>

<div class="ui-audio">
  <button
    class="ui-audio__toggle"
    aria-label={playing ? `Pause ${label}` : `Play ${label}`}
    onclick={toggle}
    disabled={disabled}
  >
    <Icon name={playing ? 'pause' : 'play'} weight="fill" />
  </button>

  {#snippet scrubber()}
    <input
      class="ui-audio__scrubber ui-range"
      type="range"
      min="0"
      max={duration || 0}
      step="0.01"
      value={currentTime}
      oninput={scrub}
      aria-label={`Seek ${label}`}
      disabled={disabled || duration === 0}
    />
  {/snippet}

  {#if peaksMessage}
    <!-- A peaks failure is not the clip's: the scrubber stays the control, and the
         waveform's place says what failed. -->
    <div class="ui-audio__track ui-audio__track--failed">
      {@render scrubber()}
      <span class="ui-audio__peaks-error" role="status">{peaksMessage}</span>
    </div>
  {:else if peaks}
    <!-- The waveform is painted first so the range input sits over it and stays the
         one control: same name, same step, same keys. -->
    <div class="ui-audio__track">
      <Waveform {peaks} from={0} to={duration || peaksSeconds} />
      {@render scrubber()}
    </div>
  {:else}
    {@render scrubber()}
  {/if}

  <span class="ui-audio__time" aria-hidden="true">
    {error ? '—' : `${current} / ${total}`}
  </span>
</div>

<style>
  .ui-audio {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    min-width: 0;
  }

  :global(.ui-audio__toggle) {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-default);
    background: var(--surface-raised);
    color: var(--text-primary);
    cursor: pointer;
  }

  :global(.ui-audio__toggle:hover:not(:disabled)) {
    border-color: var(--border-focus);
  }

  :global(.ui-audio__toggle:focus-visible) {
    outline: 2px solid var(--border-focus);
    outline-offset: 2px;
  }

  :global(.ui-audio__toggle:disabled) {
    opacity: 0.5;
    cursor: default;
  }

  :global(.ui-audio__toggle .ph) {
    font-size: var(--body-md-size);
    line-height: 1;
  }

  :global(.ui-audio__scrubber) {
    flex: 1;
    min-width: 0;
    cursor: pointer;
  }

  .ui-audio__track {
    position: relative;
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;
    height: 28px;
  }

  .ui-audio__track :global(.ui-waveform) {
    position: absolute;
    inset: 0;
  }

  .ui-audio__track :global(.ui-audio__scrubber) {
    position: relative;
  }

  .ui-audio__track--failed {
    flex-direction: column;
    align-items: stretch;
    height: auto;
  }

  /* In a column, the scrubber's `flex: 1` is a basis of 0 on the vertical axis: it drew
     2px tall in khaos-app's inspector (P1-A6, measured). Its own height, then. */
  .ui-audio__track--failed :global(.ui-audio__scrubber) {
    flex: none;
  }

  .ui-audio__peaks-error {
    font-size: var(--caption-size);
    line-height: var(--caption-line);
    color: var(--text-secondary);
    overflow-wrap: anywhere;
  }

  :global(.ui-audio__scrubber:disabled) {
    cursor: default;
  }

  .ui-audio__time {
    flex: none;
    font-size: var(--caption-size);
    line-height: var(--caption-line);
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
