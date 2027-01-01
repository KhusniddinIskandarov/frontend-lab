import test from 'node:test'
import assert from 'node:assert/strict'
import { parseHex, contrastRatio, fluidScale, motionCurve, remainingTime, formatClock } from './labTools.js'

test('contrast accepts short hex, rejects invalid input and handles extremes', () => {
  assert.deepEqual(parseHex('#abc'), [170, 187, 204])
  assert.equal(parseHex('#xyz'), null)
  assert.equal(contrastRatio('#000', '#fff'), 21)
  assert.equal(contrastRatio('#fff', '#fff'), 1)
  assert.equal(contrastRatio('bad input', '#fff'), null)
})

test('fluid scale validates bounds and generates a responsive CSS expression', () => {
  assert.equal(fluidScale(1, 2, 320, 1120), 'clamp(1rem, calc(0.6rem + 2vw), 2rem)')
  assert.equal(fluidScale(2, 1, 320, 1120), null)
  assert.equal(fluidScale(1, 2, 800, 800), null)
  assert.equal(fluidScale(NaN, 2, 320, 1120), null)
})

test('motion validates CSS control points and timer handles delayed ticks', () => {
  assert.equal(motionCurve([0, 0, 1, 1], 300).css, 'transition: transform 300ms cubic-bezier(0, 0, 1, 1);')
  assert.equal(motionCurve([2, 0, 1, 1], 300), null)
  assert.equal(remainingTime(1000, 1500), 0)
  assert.equal(formatClock(61001), '01:02')
  assert.equal(formatClock(-10), '00:00')
})
