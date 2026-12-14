/**
 * Throws RangeError unless value is a finite number >= 0.
 * @param {unknown} value
 * @param {string} name What the caller calls the value, for the error message.
 * @returns {asserts value is number}
 */
export function checkOffset(value: unknown, name: string): asserts value is number;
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
export function applyOffset(media: Pick<HTMLMediaElement, "readyState" | "duration" | "currentTime">, seconds: number): "pending" | "end" | "seeked";
