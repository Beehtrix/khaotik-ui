/**
 * The one offset rule shared by the playback owner (#210) and `AudioPlayback` (#202): an
 * offset is validated, deferred until metadata, treated as a natural end at or past the
 * duration, and otherwise a seek. Each surface keeps its own unit (the owner's
 * milliseconds, `AudioPlayback`'s seconds) and calls this in seconds.
 *
 * Internal: reachable through the package's `./components/svelte/*` wildcard, but not a
 * supported import. It is undocumented, unprobed, and may change without a version note.
 */

/** `HTMLMediaElement.HAVE_METADATA`, spelled out so this module stays server-safe. */
const HAVE_METADATA = 1

/**
 * Throws RangeError unless value is a finite number >= 0.
 * @param {unknown} value
 * @param {string} name What the caller calls the value, for the error message.
 * @returns {asserts value is number}
 */
export function checkOffset(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative number`)
  }
}

/**
 * Put `media` at `seconds`. Touches nothing but `media.currentTime` and calls no host code.
 * - `'pending'`: readyState < HAVE_METADATA; media untouched. The caller keeps the offset
 *   and re-applies it at `loadedmetadata`.
 * - `'end'`: the duration is known and `seconds` is at or past it; media untouched. The
 *   caller runs its natural-end path.
 * - `'seeked'`: `media.currentTime` was set.
 * @param {Pick<HTMLMediaElement, 'readyState' | 'duration' | 'currentTime'>} media
 * @param {number} seconds A value `checkOffset` accepted.
 * @returns {'pending' | 'end' | 'seeked'}
 */
export function applyOffset(media, seconds) {
  if (media.readyState < HAVE_METADATA) return 'pending'
  const duration = media.duration
  if (Number.isFinite(duration) && duration > 0 && seconds >= duration) return 'end'
  media.currentTime = seconds
  return 'seeked'
}
