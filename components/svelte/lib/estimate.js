// Engine's price estimate as the writer reads it (#191), shared by Alpine's Perform lines and
// Studio. Engine sends money as the shortest exact decimal string, or null (khaos-engine
// src/application/money.rs), and a single line costs a fraction of a cent. `Number(usd)
// .toFixed(2)`, as lib/budget.js's `dollars` does for a budget, would read "$0.00" for a line
// that costs something.
//
// The format (kit lead's decision, KP8 review): the figure shows max(2, the decimals two
// significant figures need) places, rounded half up from the string's own digits, with no float.
// So a figure of $1 or more shows cents ("12.345" → "12.35", "996" → "996.00"), a figure under
// $1 keeps two significant figures ("0.000594" → "0.00059", "0.0995" → "0.10"), and "0" reads
// "0.00". The first cut kept two significant figures at every size and padded with zeros, which
// printed digits Engine never sent ("12.34" → "12.00", "996" → "1000.00"). Nothing here shows a
// digit that is not in Engine's figure, beyond the rounding.

/** The caption that goes with an estimate wherever one is shown. */
export const ESTIMATE_CAPTION = 'Estimate. Engine charges what the recording uses.'

const DECIMAL = /^(\d+)(?:\.(\d+))?$/

/**
 * A decimal string at max(2, the decimals two significant figures need) places, rounded half
 * up: "12.345" → "12.35", "996" → "996.00", "0.000594" → "0.00059", "0.0392" → "0.039",
 * "0.995" → "1.00", "0" → "0.00". A positive figure never reads as zero. Null for anything but
 * a non-negative plain decimal string (no sign, exponent, or bare point).
 * @param {string | null | undefined} decimal
 * @returns {string | null}
 */
export function priceFigure(decimal) {
  const match = typeof decimal === 'string' ? DECIMAL.exec(decimal) : null
  if (!match) return null
  const whole = match[1]
  const fraction = match[2] ?? ''
  // 1 for tenths, 2 for hundredths…: where the first significant digit of a figure under $1 is.
  const lead = /[1-9]/.test(whole) ? 0 : fraction.search(/[1-9]/) + 1
  let places = lead === 0 ? 2 : Math.max(2, lead + 1)
  let units = roundHalfUp(whole, fraction, places)
  // A round that carries into the next place up ("0.0995" → "0.100") leaves a third figure,
  // always a zero; drop it while the figure still has more than two decimals.
  if (places > 2 && units === 10n ** BigInt(places - lead + 1)) {
    units /= 10n
    places -= 1
  }
  const text = units.toString().padStart(places + 1, '0')
  return `${text.slice(0, -places)}.${text.slice(-places)}`
}

/**
 * The figure in units of 10^-places, rounded half up on the first dropped digit.
 * @param {string} whole
 * @param {string} fraction
 * @param {number} places
 * @returns {bigint}
 */
function roundHalfUp(whole, fraction, places) {
  const kept = BigInt(whole + fraction.padEnd(places, '0').slice(0, places))
  return (fraction[places] ?? '0') >= '5' ? kept + 1n : kept
}

/**
 * @typedef {Object} EstimateLabels
 * @property {string} approx The short form, for a control or a cell: "≈$0.00059".
 * @property {string} about The form to read in a sentence or as an accessible name: "About $0.00059".
 * @property {string} words The words form: "estimated 0.00059 dollars".
 */

/**
 * An Engine estimate's labels, or null when there is no figure to show.
 * @param {string | null | undefined} usd The estimate's decimal string, as Engine sends money.
 * @returns {EstimateLabels | null}
 */
export function estimateLabels(usd) {
  const figure = priceFigure(usd)
  if (figure === null) return null
  return { approx: `≈$${figure}`, about: `About $${figure}`, words: `estimated ${figure} dollars` }
}
