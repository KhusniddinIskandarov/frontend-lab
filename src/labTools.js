// Pure calculations shared by the interactive lab and its tests.
export function parseHex(value) {
  if (typeof value !== 'string') return null
  let hex = value.trim().replace(/^#/, '')
  if (/^[\da-f]{3}$/i.test(hex)) hex = [...hex].map(c => c + c).join('')
  if (!/^[\da-f]{6}$/i.test(hex)) return null
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
}

export function luminance(rgb) {
  const [r, g, b] = rgb.map(v => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(foreground, background) {
  const a = parseHex(foreground), b = parseHex(background)
  if (!a || !b) return null
  const x = luminance(a), y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

const rounded = value => Number(value.toFixed(4))
export function fluidScale(minRem, maxRem, minWidth, maxWidth) {
  if (![minRem, maxRem, minWidth, maxWidth].every(Number.isFinite) ||
      minRem <= 0 || maxRem < minRem || minWidth <= 0 || maxWidth <= minWidth) return null
  const slope = (maxRem - minRem) * 16 / (maxWidth - minWidth)
  const intercept = minRem - slope * minWidth / 16
  const vw = rounded(slope * 100)
  const sign = intercept < 0 ? '-' : '+'
  return 'clamp(' + rounded(minRem) + 'rem, calc(' + rounded(Math.abs(intercept)) + 'rem ' + sign + ' ' + vw + 'vw), ' + rounded(maxRem) + 'rem)'
}

export function motionCurve(points, duration) {
  if (!Array.isArray(points) || points.length !== 4 || !points.every(Number.isFinite) ||
      points[0] < 0 || points[0] > 1 || points[2] < 0 || points[2] > 1 ||
      !Number.isFinite(duration) || duration <= 0) return null
  return { easing: 'cubic-bezier(' + points.join(', ') + ')',
    css: 'transition: transform ' + duration + 'ms cubic-bezier(' + points.join(', ') + ');' }
}

export function remainingTime(deadline, now) {
  return Math.max(0, deadline - now)
}
export function formatClock(ms) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000)
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}
