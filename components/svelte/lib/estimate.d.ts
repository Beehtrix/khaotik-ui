/**
 * A decimal string at max(2, the decimals two significant figures need) places, rounded half
 * up: "12.345" → "12.35", "996" → "996.00", "0.000594" → "0.00059", "0.0392" → "0.039",
 * "0.995" → "1.00", "0" → "0.00". A positive figure never reads as zero. Null for anything but
 * a non-negative plain decimal string (no sign, exponent, or bare point).
 * @param {string | null | undefined} decimal
 * @returns {string | null}
 */
export function priceFigure(decimal: string | null | undefined): string | null;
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
export function estimateLabels(usd: string | null | undefined): EstimateLabels | null;
/** The caption that goes with an estimate wherever one is shown. */
export const ESTIMATE_CAPTION: "Estimate. Engine charges what the recording uses.";
export type EstimateLabels = {
    /**
     * The short form, for a control or a cell: "≈$0.00059".
     */
    approx: string;
    /**
     * The form to read in a sentence or as an accessible name: "About $0.00059".
     */
    about: string;
    /**
     * The words form: "estimated 0.00059 dollars".
     */
    words: string;
};
