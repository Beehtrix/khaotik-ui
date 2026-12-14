import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import { flushSync } from 'svelte'
import AudioPlayback from '@khaos-machine/khaotik-ui/components/svelte/AudioPlayback.svelte'

// A stand-in for HTMLAudioElement: jsdom's does not load media. It records every
// element made, and emptying `src` fires `error` later, as WebKit does. Assigning `src`,
// `removeAttribute('src')` and `load()` rewind it and drop `readyState` to 0, as the HTML
// load algorithm does. `play()` returns a deferred the test settles; every call, every `src`
// assignment and every listener added is logged, so a test can call an old clip's saved handler.
const made = []
class FakeAudio extends EventTarget {
  constructor(src) {
    super()
    this._src = ''
    this.paused = true
    this.duration = NaN
    this.currentTime = 0
    this.readyState = 0
    this.error = null
    this.calls = []
    this.srcLog = []
    this.listened = []
    this.plays = []
    made.push(this)
    if (src !== undefined) this.src = src
  }
  get src() {
    return this._src
  }
  set src(value) {
    this._src = value
    this.srcLog.push(value)
    this.calls.push(['src', value])
    this.currentTime = 0
    this.readyState = 0
    this.paused = true
    if (value === '') queueMicrotask(() => this.dispatchEvent(new Event('error')))
  }
  addEventListener(type, handler, options) {
    this.listened.push({ type, handler })
    super.addEventListener(type, handler, options)
  }
  /** The last `type` handler this element was given, even after it was removed. */
  saved(type) {
    return this.listened.filter((l) => l.type === type).at(-1).handler
  }
  removeAttribute(name) {
    this.calls.push(['removeAttribute', name])
    if (name === 'src') this._src = ''
  }
  load() {
    this.calls.push(['load'])
    this.currentTime = 0
    this.readyState = 0
  }
  pause() {
    this.calls.push(['pause'])
    const was = this.paused
    this.paused = true
    if (!was) this.dispatchEvent(new Event('pause'))
  }
  play() {
    this.calls.push(['play'])
    this.paused = false
    this.dispatchEvent(new Event('play'))
    return new Promise((resolve, reject) => this.plays.push({ resolve, reject }))
  }
  /** Reject the newest `play()` as an engine does: the element is paused again. */
  refuse(name) {
    this.paused = true
    this.plays.at(-1).reject(new DOMException('refused', name))
  }
  /** Metadata arrives: duration known, HAVE_METADATA, then `loadedmetadata`. */
  metadata(duration) {
    this.duration = duration
    this.readyState = 1
    this.emit('loadedmetadata')
  }
  emit(type) {
    this.dispatchEvent(new Event(type))
  }
}

afterEach(() => {
  made.length = 0
  vi.unstubAllGlobals()
})

describe('AudioPlayback across a change of clip', () => {
  it('keeps the new clip playable when the old one errors on the way out', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { rerender } = render(AudioPlayback, { props: { src: 'blob:first', label: 'Take' } })
    await rerender({ src: 'blob:second', label: 'Take' })
    await Promise.resolve()
    flushSync()
    // One element per instance (#202): the swap reuses it rather than making a second.
    expect(made).toHaveLength(1)
    expect(made[0].src).toBe('blob:second')
    expect(screen.getByRole('button', { name: 'Play Take' })).toBeEnabled()
  })

  it('still disables on an error from the clip it is playing', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    render(AudioPlayback, { props: { src: 'blob:broken', label: 'Take' } })
    made[0].dispatchEvent(new Event('error'))
    flushSync()
    expect(screen.getByRole('button', { name: 'Play Take' })).toBeDisabled()
  })
})

// P1-U2: with peaks, a Waveform draws behind the scrubber. The range input stays the only
// focusable scrubber, with the same name and step; the canvas is decoration.
describe('AudioPlayback with peaks', () => {
  const peaks = { version: 2, channels: 1, sample_rate: 24000, samples_per_pixel: 240, bits: 8, length: 2, data: [-4, 9, -12, 3] }

  it('draws a waveform behind the scrubber and keeps the scrubber the control', () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { container } = render(AudioPlayback, { props: { src: 'blob:clip', label: 'Take 1', peaks } })
    const canvas = container.querySelector('canvas')
    expect(canvas).not.toBeNull()
    expect(canvas.getAttribute('aria-hidden')).toBe('true')
    const sliders = screen.getAllByRole('slider')
    expect(sliders).toHaveLength(1)
    expect(sliders[0].getAttribute('aria-label')).toBe('Seek Take 1')
    expect(sliders[0].getAttribute('step')).toBe('0.01')
    expect(sliders[0].type).toBe('range')
    // The canvas sits before the input in the same track, so the input paints over it.
    expect(canvas.compareDocumentPosition(sliders[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect([...container.querySelectorAll('[tabindex]')].filter((el) => el.tabIndex >= 0)).toHaveLength(0)
  })

  it('renders exactly what it did before when there are no peaks', () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { container } = render(AudioPlayback, { props: { src: 'blob:clip', label: 'Take 1' } })
    expect(container.querySelector('canvas')).toBeNull()
    expect(container.querySelector('.ui-audio__track')).toBeNull()
    expect(screen.getByRole('slider').parentElement.classList.contains('ui-audio')).toBe(true)
  })
})

// P1-U4: a peaks failure is not the clip's failure. The clip still plays; the waveform's
// place says what failed, in the engine's words, and nothing is offered in its stead.
describe('AudioPlayback with peaksError', () => {
  const message = "the generation's audio is audio/mpeg; peaks are drawn from audio/wav only"

  it('keeps play and the scrubber enabled and shows the message verbatim as a status', () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { container } = render(AudioPlayback, { props: { src: 'blob:clip', label: 'Take 1', peaksError: message } })
    made[0].duration = 3
    made[0].dispatchEvent(new Event('loadedmetadata'))
    flushSync()
    expect(screen.getByRole('button', { name: 'Play Take 1' })).toBeEnabled()
    expect(screen.getByRole('slider', { name: 'Seek Take 1' })).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent(message)
    expect(screen.getByRole('status').textContent.trim()).toBe(message)
    expect(container.querySelector('canvas')).toBeNull()
    // The transport is the only control: no retry, no extra button.
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('treats a blank peaksError as none, rendering exactly what it did before', () => {
    vi.stubGlobal('Audio', FakeAudio)
    const before = render(AudioPlayback, { props: { src: 'blob:clip', label: 'Take 1' } }).container.innerHTML
    document.body.innerHTML = ''
    const after = render(AudioPlayback, { props: { src: 'blob:clip', label: 'Take 1', peaksError: '  ' } }).container.innerHTML
    expect(after).toBe(before)
    expect(screen.queryByRole('status')).toBeNull()
  })
})

// Measured live in khaos-app (P1-A6): in the failed track's column, the scrubber's
// `flex: 1` became a flex-basis of 0 on the vertical axis and the range input rendered
// 2px tall. jsdom resolves no stylesheets, so this reads the rule from source.
describe('AudioPlayback peaksError layout, read from source', () => {
  it('keeps the scrubber at its own height in the failed track', async () => {
    const { readFileSync } = await import('node:fs')
    const { join } = await import('node:path')
    const css = readFileSync(join(import.meta.dirname, '../../../../components/svelte/AudioPlayback.svelte'), 'utf8')
      .match(/<style>([\s\S]*)<\/style>/)[1]
      .replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).toMatch(/\.ui-audio__track--failed\s*\{[^}]*flex-direction:\s*column/)
    expect(css).toMatch(/\.ui-audio__track--failed\s+:global\(\.ui-audio__scrubber\)\s*\{[^}]*flex:\s*none/)
  })
})

// #202 (plan docs/plans/2026-12-14-playback-offset-seek.md §4.2, §5.2): resumeAt, ontime,
// seek and onmediaerror on the one element per instance. Numbers are the plan's test numbers.
describe('AudioPlayback resume, time, seek and media errors (#202)', () => {
  const settled = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve()
    flushSync()
  }
  const button = () => screen.getByRole('button')
  const readout = (container) => container.querySelector('.ui-audio__time').textContent.trim()
  const since = (el, mark) => el.calls.slice(mark)

  /** Mount, press Play, and let the play() settle: a playing clip on its one element. */
  function playing(props) {
    vi.stubGlobal('Audio', FakeAudio)
    const result = render(AudioPlayback, { props: { label: 'Take', ...props } })
    const el = made[0]
    button().click()
    flushSync()
    el.plays.at(-1).resolve()
    return { ...result, el }
  }

  it('1. keeps one element per instance; an old clip\'s saved error does nothing to the new one', async () => {
    const onmediaerror = vi.fn()
    vi.stubGlobal('Audio', FakeAudio)
    const { rerender } = render(AudioPlayback, { props: { src: 'blob:first', label: 'Take', onmediaerror } })
    const oldError = made[0].saved('error')
    rerender({ src: 'blob:second' })
    made[0].error = { code: 4 }
    oldError(new Event('error'))
    await settled()
    expect(made).toHaveLength(1)
    expect(made[0].srcLog).toEqual(['blob:first', 'blob:second'])
    expect(screen.getByRole('button', { name: 'Play Take' })).toBeEnabled()
    expect(onmediaerror).not.toHaveBeenCalled()
  })

  it('2. a resume swap sets src once, plays at once on the same element, and places it at metadata', async () => {
    const { el, rerender, container } = playing({ src: 'blob:a' })
    await settled()
    expect(button()).toHaveAccessibleName('Pause Take')
    const mark = el.calls.length
    rerender({ src: 'blob:b', resumeAt: 12 })
    // One assignment, then play() before any metadata (M8).
    expect(since(el, mark)).toEqual([['src', 'blob:b'], ['play']])
    expect(made).toHaveLength(1)
    // Held at the resume intent until play() settles (minor 7).
    expect(button()).toHaveAccessibleName('Pause Take')
    expect(readout(container)).toBe('0:12 / 0:00')
    el.metadata(30)
    flushSync()
    expect(el.currentTime).toBe(12)
    // Not a swap: a label change, the same string again, a settled play(), a pause.
    rerender({ src: 'blob:b', resumeAt: 12, label: 'Clip' })
    rerender({ src: 'blob:b' })
    el.plays.at(-1).resolve()
    await settled()
    screen.getByRole('button', { name: 'Pause Clip' }).click()
    await settled()
    expect(el.srcLog).toEqual(['blob:a', 'blob:b'])
    expect(screen.getByRole('button', { name: 'Play Clip' })).toBeEnabled()
  })

  it('2. a paused clip is placed, not played; without resumeAt a swap resets to 0 and paused', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { rerender } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take' } })
    const el = made[0]
    rerender({ src: 'blob:b', resumeAt: 5 })
    el.metadata(30)
    flushSync()
    expect(el.calls.filter((c) => c[0] === 'play')).toHaveLength(0)
    expect(el.currentTime).toBe(5)
    expect(button()).toHaveAccessibleName('Play Take')

    el.currentTime = 0
    button().click()
    el.plays.at(-1).resolve()
    await settled()
    const mark = el.calls.length
    rerender({ src: 'blob:c', resumeAt: undefined })
    el.metadata(30)
    flushSync()
    expect(since(el, mark)).toEqual([['src', 'blob:c']])
    expect(el.currentTime).toBe(0)
    expect(button()).toHaveAccessibleName('Play Take')
    expect(screen.getByRole('slider')).toHaveValue('0')
  })

  it('3. a clip stopped by a media error while playing resumes on the swap', async () => {
    const { el, rerender } = playing({ src: 'blob:a' })
    await settled()
    el.error = { code: 2 }
    el.emit('error')
    flushSync()
    expect(button()).toBeDisabled()
    const mark = el.calls.length
    rerender({ src: 'blob:a2', resumeAt: 4 })
    expect(since(el, mark)).toEqual([['src', 'blob:a2'], ['play']])
    expect(button()).toBeEnabled()
    expect(button()).toHaveAccessibleName('Pause Take')
  })

  it('4. ontime reports seconds from timeupdate and seeked, never from seek() itself', async () => {
    const ontime = vi.fn()
    vi.stubGlobal('Audio', FakeAudio)
    const { component } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', ontime } })
    const el = made[0]
    el.metadata(30)
    el.currentTime = 2.5
    el.emit('timeupdate')
    el.currentTime = 3.25
    el.emit('seeked')
    expect(ontime.mock.calls).toEqual([[2.5], [3.25]])
    ontime.mockClear()
    expect(component.seek(3)).toBe(true)
    expect(ontime).not.toHaveBeenCalled()
  })

  it('4. a host that seeks from ontime runs once per dispatched event (no recursion)', () => {
    let calls = 0
    let api
    const ontime = () => {
      calls++
      if (calls < 10) api.seek(1)
    }
    vi.stubGlobal('Audio', FakeAudio)
    api = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', ontime } }).component
    made[0].metadata(30)
    made[0].emit('timeupdate')
    expect(calls).toBe(1)
    made[0].emit('seeked')
    expect(calls).toBe(2)
  })

  it('5. seek places a loaded clip, defers to metadata before it, and refuses with no clip or after an error', () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { component, container, rerender } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take' } })
    const el = made[0]
    expect(component.seek(4)).toBe(true)
    expect(el.currentTime).toBe(0)
    el.metadata(30)
    flushSync()
    expect(el.currentTime).toBe(4)
    expect(component.seek(3)).toBe(true)
    flushSync()
    expect(el.currentTime).toBe(3)
    expect(readout(container)).toBe('0:03 / 0:30')
    expect(() => component.seek(-1)).toThrow(RangeError)
    expect(() => component.seek(Number.NaN)).toThrow(RangeError)

    el.emit('error')
    flushSync()
    expect(component.seek(2)).toBe(false)
    expect(el.currentTime).toBe(3)
    rerender({ src: '' })
    expect(component.seek(2)).toBe(false)
  })

  it('5. a seek past the duration while playing pauses and rewinds the element (M4)', async () => {
    const { el, component, container } = playing({ src: 'blob:a' })
    el.metadata(30)
    el.currentTime = 20
    el.emit('timeupdate')
    await settled()
    const mark = el.calls.length
    expect(component.seek(31)).toBe(true)
    flushSync()
    expect(since(el, mark)).toEqual([['pause']])
    expect(el.paused).toBe(true)
    expect(el.currentTime).toBe(0)
    expect(button()).toHaveAccessibleName('Play Take')
    expect(readout(container)).toBe('0:00 / 0:30')
  })

  it('6. onmediaerror maps MediaError codes, after the error state is set', () => {
    vi.stubGlobal('Audio', FakeAudio)
    for (const [code, kind] of [[2, 'network'], [3, 'decode'], [4, 'source'], [1, 'unknown'], [null, 'unknown']]) {
      const seen = []
      const onmediaerror = (k) => {
        flushSync()
        seen.push([k, screen.getByRole('button').disabled])
      }
      const { unmount } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', onmediaerror } })
      const el = made.at(-1)
      el.error = code === null ? null : { code }
      el.emit('error')
      expect(seen).toEqual([[kind, true]])
      unmount()
    }
  })

  it('6. a host that swaps src inside onmediaerror gets a clip that is enabled and not broken (M2)', () => {
    let rerender
    const onmediaerror = () => rerender({ src: 'blob:fresh' })
    vi.stubGlobal('Audio', FakeAudio)
    ;({ rerender } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', onmediaerror } }))
    made[0].error = { code: 4 }
    made[0].emit('error')
    flushSync()
    expect(made[0].src).toBe('blob:fresh')
    expect(button()).toBeEnabled()
    expect(screen.getByText('0:00 / 0:00')).toBeTruthy()
  })

  it('7. a refused resume reports blocked and stays paused at resumeAt with Play enabled', async () => {
    const onmediaerror = vi.fn()
    const { el, rerender, container } = playing({ src: 'blob:a', onmediaerror })
    await settled()
    rerender({ src: 'blob:b', resumeAt: 7 })
    el.refuse('NotAllowedError')
    await settled()
    expect(onmediaerror.mock.calls).toEqual([['blocked']])
    expect(button()).toHaveAccessibleName('Play Take')
    expect(button()).toBeEnabled()
    expect(el.paused).toBe(true)
    expect(readout(container)).toBe('0:07 / 0:00')
    el.metadata(30)
    expect(el.currentTime).toBe(7)
  })

  it('7. AbortError, from a resume or from Play, is not a failure', async () => {
    const onmediaerror = vi.fn()
    const { rerender } = playing({ src: 'blob:a', onmediaerror })
    await settled()
    // `made.at(-1)`: the element the new clip is on, whatever the implementation made.
    rerender({ src: 'blob:b', resumeAt: 2 })
    made.at(-1).refuse('AbortError')
    await settled()
    expect(button()).toBeEnabled()
    rerender({ src: 'blob:c', resumeAt: undefined })
    button().click()
    made.at(-1).refuse('AbortError')
    await settled()
    expect(button()).toBeEnabled()
    expect(onmediaerror).not.toHaveBeenCalled()
  })

  it('7. Play refused by the browser leaves the clip playable, with no error and no callback', async () => {
    const onmediaerror = vi.fn()
    vi.stubGlobal('Audio', FakeAudio)
    render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', onmediaerror } })
    button().click()
    made[0].refuse('NotAllowedError')
    await settled()
    expect(button()).toHaveAccessibleName('Play Take')
    expect(button()).toBeEnabled()
    expect(onmediaerror).not.toHaveBeenCalled()
  })

  it('7. any other rejection is unknown, with the error state', async () => {
    const onmediaerror = vi.fn()
    const { el, rerender, container } = playing({ src: 'blob:a', onmediaerror })
    await settled()
    rerender({ src: 'blob:b', resumeAt: 2 })
    el.refuse('NotSupportedError')
    await settled()
    expect(onmediaerror.mock.calls).toEqual([['unknown']])
    expect(button()).toBeDisabled()
    expect(readout(container)).toBe('—')
  })

  it('7. a resume play() settled after a second swap changes nothing on the new clip (M2)', async () => {
    for (const outcome of ['resolve', 'NotAllowedError', 'NotSupportedError']) {
      const onmediaerror = vi.fn()
      const { rerender, unmount } = playing({ src: 'blob:a', onmediaerror })
      await settled()
      rerender({ src: 'blob:b', resumeAt: 3 })
      const stale = made.at(-1).plays.at(-1)
      rerender({ src: 'blob:c', resumeAt: undefined })
      flushSync()
      if (outcome === 'resolve') stale.resolve()
      else stale.reject(new DOMException('late', outcome))
      await settled()
      expect(onmediaerror).not.toHaveBeenCalled()
      expect(button()).toBeEnabled()
      expect(button()).toHaveAccessibleName('Play Take')
      unmount()
      made.length = 0
    }
  })

  it('8. changing resumeAt alone neither seeks nor sets src', () => {
    vi.stubGlobal('Audio', FakeAudio)
    const { rerender } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take' } })
    const el = made[0]
    el.metadata(30)
    const mark = el.calls.length
    rerender({ resumeAt: 9 })
    rerender({ resumeAt: 11 })
    el.emit('timeupdate')
    expect(since(el, mark)).toEqual([])
    expect(el.currentTime).toBe(0)
  })

  it('9. src emptied while playing pauses, removes the source and reloads; Play is disabled', async () => {
    const { el, rerender } = playing({ src: 'blob:a' })
    await settled()
    const mark = el.calls.length
    rerender({ src: '' })
    expect(since(el, mark)).toEqual([['pause'], ['removeAttribute', 'src'], ['load']])
    expect(el.paused).toBe(true)
    expect(button()).toHaveAccessibleName('Play Take')
    expect(button()).toBeDisabled()
  })

  it('10. while a resume is pending, timeupdate reports the offset, not the element\'s 0 (M6)', async () => {
    const ontime = vi.fn()
    const { el, rerender, container } = playing({ src: 'blob:a', ontime })
    await settled()
    rerender({ src: 'blob:b', resumeAt: 12 })
    el.emit('timeupdate')
    flushSync()
    expect(ontime.mock.calls).toEqual([[12]])
    expect(readout(container)).toBe('0:12 / 0:00')
  })

  describe('11. a seek inside the pending window (G1)', () => {
    /** A playing clip swapped to `blob:b` at resumeAt 12, duration known before loadedmetadata. */
    async function windowOpen(extra = {}) {
      const ontime = vi.fn()
      const r = playing({ src: 'blob:a', ontime, ...extra })
      await settled()
      r.rerender({ src: 'blob:b', resumeAt: 12 })
      r.el.duration = 30
      r.el.readyState = 1
      r.el.emit('durationchange')
      return { ...r, ontime }
    }

    it('a host seek supersedes resumeAt: the element stays at 1 and every report after it reads 1 (K2)', async () => {
      const { el, component, container, ontime } = await windowOpen()
      ontime.mockClear()
      expect(component.seek(1)).toBe(true)
      flushSync()
      expect(readout(container)).toBe('0:01 / 0:30')
      el.emit('loadedmetadata')
      flushSync()
      expect(el.currentTime).toBe(1)
      expect(readout(container)).toBe('0:01 / 0:30')
      el.emit('seeked')
      el.emit('timeupdate')
      flushSync()
      expect(ontime.mock.calls).toEqual([[1], [1]])
      expect(readout(container)).toBe('0:01 / 0:30')
    })

    it('a seek from the ontime host supersedes resumeAt the same way', async () => {
      let api
      const seen = []
      const ontime = (s) => {
        seen.push(s)
        if (seen.length === 1) api.seek(1)
      }
      const r = await windowOpen({ ontime })
      api = r.component
      r.el.emit('timeupdate')
      expect(seen).toEqual([12])
      r.el.emit('loadedmetadata')
      r.el.emit('seeked')
      r.el.emit('timeupdate')
      flushSync()
      expect(r.el.currentTime).toBe(1)
      expect(seen).toEqual([12, 1, 1])
      expect(readout(r.container)).toBe('0:01 / 0:30')
    })

    it('the metadata step applies the current pending offset, not resumeAt (K1)', async () => {
      const r = playing({ src: 'blob:a' })
      await settled()
      r.rerender({ src: 'blob:b', resumeAt: 12 })
      expect(r.component.seek(5)).toBe(true)
      r.el.metadata(30)
      flushSync()
      expect(r.el.currentTime).toBe(5)
      expect(readout(r.container)).toBe('0:05 / 0:30')
    })

    it('a seek past the end in the window ends once, and the later metadata step does nothing', async () => {
      const { el, component, container, ontime } = await windowOpen()
      ontime.mockClear()
      const mark = el.calls.length
      expect(component.seek(31)).toBe(true)
      flushSync()
      expect(since(el, mark)).toEqual([['pause']])
      expect(el.paused).toBe(true)
      expect(button()).toHaveAccessibleName('Play Take')
      el.emit('loadedmetadata')
      el.emit('timeupdate')
      flushSync()
      expect(el.currentTime).toBe(0)
      expect(since(el, mark)).toEqual([['pause']])
      expect(ontime.mock.calls).toEqual([[0]])
      expect(readout(container)).toBe('0:00 / 0:30')
    })
  })

  // Plan review condition: every error path clears the pending offset, so nothing reports or
  // applies a resume the failed clip will never reach.
  describe('an error clears the pending offset', () => {
    it('from the media error event', async () => {
      const ontime = vi.fn()
      const { el, rerender } = playing({ src: 'blob:a', ontime })
      await settled()
      rerender({ src: 'blob:b', resumeAt: 12 })
      el.error = { code: 2 }
      el.emit('error')
      el.emit('timeupdate')
      el.metadata(30)
      expect(ontime.mock.calls).toEqual([[0]])
      expect(el.currentTime).toBe(0)
    })

    it('from a rejected resume play()', async () => {
      const ontime = vi.fn()
      const { el, rerender } = playing({ src: 'blob:a', ontime })
      await settled()
      rerender({ src: 'blob:b', resumeAt: 12 })
      el.refuse('NotSupportedError')
      await settled()
      el.emit('timeupdate')
      el.metadata(30)
      expect(ontime.mock.calls).toEqual([[0]])
      expect(el.currentTime).toBe(0)
    })
  })

  // Measured natively (Chrome 158, evidence native/run.out 3b): a failed source fires `error`
  // AND rejects the pending play() with a non-Abort error. One failure is one report.
  it('a failure that both fires error and rejects play() reports once, whichever lands first', async () => {
    for (const errorFirst of [true, false]) {
      const onmediaerror = vi.fn()
      vi.stubGlobal('Audio', FakeAudio)
      const { unmount } = render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', onmediaerror } })
      const el = made.at(-1)
      button().click()
      el.error = { code: 4 }
      if (errorFirst) el.emit('error')
      el.refuse('NotSupportedError')
      await settled()
      if (!errorFirst) el.emit('error')
      flushSync()
      expect(onmediaerror.mock.calls).toEqual([[errorFirst ? 'source' : 'unknown']])
      expect(button()).toBeDisabled()
      unmount()
    }
  })

  it('a resumeAt at or past the clip\'s end is a natural end at metadata: paused and rewound', async () => {
    const { el, rerender, container } = playing({ src: 'blob:a' })
    await settled()
    rerender({ src: 'blob:b', resumeAt: 30 })
    const mark = el.calls.length
    el.metadata(30)
    flushSync()
    expect(since(el, mark)).toEqual([['pause']])
    expect(el.paused).toBe(true)
    expect(el.currentTime).toBe(0)
    expect(button()).toHaveAccessibleName('Play Take')
    expect(readout(container)).toBe('0:00 / 0:30')
  })

  it('the scrubber seeks through seek(): inside the clip it places it, at its end it ends', async () => {
    const { el, container } = playing({ src: 'blob:a' })
    el.metadata(30)
    await settled()
    await fireEvent.input(screen.getByRole('slider'), { target: { value: '7.5' } })
    expect(el.currentTime).toBe(7.5)
    expect(readout(container)).toBe('0:07 / 0:30')
    await fireEvent.input(screen.getByRole('slider'), { target: { value: '30' } })
    expect(el.paused).toBe(true)
    expect(el.currentTime).toBe(0)
    expect(button()).toHaveAccessibleName('Play Take')
  })

  it('an invalid resumeAt throws RangeError and sets no src', () => {
    vi.stubGlobal('Audio', FakeAudio)
    expect(() => render(AudioPlayback, { props: { src: 'blob:a', label: 'Take', resumeAt: -1 } })).toThrow(RangeError)
    expect(made.flatMap((el) => el.srcLog)).toEqual([])
  })

  it('destroy pauses, removes the source and reloads the one element', async () => {
    const { el, unmount } = playing({ src: 'blob:a' })
    await settled()
    const mark = el.calls.length
    unmount()
    expect(since(el, mark)).toEqual([['pause'], ['removeAttribute', 'src'], ['load']])
  })
})
