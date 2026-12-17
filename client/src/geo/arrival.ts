import type { Vec2 } from './index'

// The nearest pavement may be well outside the pin's building. Ignore
// sub-cell errors but distinguish this from actually reaching the pin.
export function pinGap(end: Vec2, pin: Vec2) {
  const gap = Math.hypot(end[0] - pin[0], end[1] - pin[1])
  return gap > 2 ? Math.round(gap) : 0
}

export function arrivalMessage(end: Vec2, pin: Vec2, label: string) {
  const gap = pinGap(end, pin)
  if (gap) return 'Stopped ' + gap + ' m from the pin on safe ground.'
  return label === 'Dropped pin' ? 'Arrived at your pin' : 'Arrived at ' + label
}
