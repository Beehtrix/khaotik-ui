import { describe, expect, it } from 'vitest'
import { ESTIMATE_CAPTION, estimateLabels, priceFigure } from '@khaos-machine/khaotik-ui/components/svelte/lib/estimate.js'

// #191 (KP8): Engine's price estimate as a writer reads it, in Alpine's Perform lines and #96's
// Studio. Engine sends money as the shortest exact decimal string; a fraction of a cent is common.
// The figure shows max(2, the decimals two significant figures need) places, rounded half up
// from the string itself. A float with two decimals would read "$0.00" for a recording that
// costs something, and a plain two-significant-figure cut would print zeros where Engine's
// figure has real digits ("12.34" as "12.00").

describe('priceFigure', () => {
  it.each([
    ['0.000594', '0.00059'],
    ['0.0392', '0.039'],
    ['0.000595', '0.00060'],
    ['0.0995', '0.10'],
    ['0.995', '1.00'],
    ['0.5', '0.50'],
    ['0.1', '0.10'],
    ['0.00000000000000000123', '0.0000000000000000012'],
  ])('keeps two significant figures under a dollar: %s reads as %s', (decimal, text) => {
    expect(priceFigure(decimal)).toBe(text)
  })

  it.each([
    ['12.34', '12.34'],
    ['12.345', '12.35'],
    ['1.54', '1.54'],
    ['1.5', '1.50'],
    ['2', '2.00'],
    ['996', '996.00'],
    ['1.005', '1.01'],
  ])('shows cents, rounded half up, from a dollar: %s reads as %s', (decimal, text) => {
    expect(priceFigure(decimal)).toBe(text)
  })

  it.each([
    ['9.995', '10.00'],
    ['99.995', '100.00'],
    ['0.0999', '0.10'],
    ['0.00999', '0.010'],
  ])('carries a half-up round across the decimal point: %s reads as %s', (decimal, text) => {
    expect(priceFigure(decimal)).toBe(text)
  })

  it.each([
    ['123456789.123', '123456789.12'],
    ['99999999999999999999.995', '100000000000000000000.00'],
    ['12345678901234567890123.456', '12345678901234567890123.46'],
  ])('keeps every digit of a large figure: %s reads as %s', (decimal, text) => {
    expect(priceFigure(decimal)).toBe(text)
  })

  it.each([
    ['0', '0.00'],
    ['0.000', '0.00'],
    ['007.5', '7.50'],
    ['00.0392', '0.039'],
  ])('reads zeros and leading zeros as the figure they are: %s reads as %s', (decimal, text) => {
    expect(priceFigure(decimal)).toBe(text)
  })

  it('never rounds a cost to zero', () => {
    expect(priceFigure('0.000001')).toBe('0.0000010')
  })

  it.each([[null], [undefined], [''], ['abc'], ['-0.5'], ['1e-4'], ['.5'], ['1.'], [0.5]])('has no output for %j', (value) => {
    expect(priceFigure(/** @type {any} */ (value))).toBeNull()
  })
})

describe('estimateLabels', () => {
  it('gives the short, spoken-out and words forms of one figure', () => {
    expect(estimateLabels('0.000594')).toEqual({
      approx: '≈$0.00059',
      about: 'About $0.00059',
      words: 'estimated 0.00059 dollars',
    })
    expect(estimateLabels('0.0392')?.approx).toBe('≈$0.039')
    expect(estimateLabels('12.34')?.approx).toBe('≈$12.34')
  })

  it('has no output without a figure', () => {
    expect(estimateLabels(null)).toBeNull()
    expect(estimateLabels(undefined)).toBeNull()
    expect(estimateLabels('not a number')).toBeNull()
  })
})

describe('ESTIMATE_CAPTION', () => {
  it('says the figure is an estimate and Engine charges what is used', () => {
    expect(ESTIMATE_CAPTION).toBe('Estimate. Engine charges what the recording uses.')
  })
})
