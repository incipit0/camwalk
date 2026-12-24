import type { Kit } from '../kit'

// The opening is centred on (x, y). z is the face of the backing or
// reveal, positive Z faces the street. All dimensions are in metres.
// The outer (upper) sash slides past the inner sash. Split the glazing
// bars at the meeting rail so the two halves read separately from the side.
const ivory = '#ede7d8'
export type SashLights = 1 | 2 | 3

export function sashWindow(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  lights: SashLights,
  paint = ivory
) {
  const stile = Math.min(0.053, 0.074 * w, 0.084 * h)
  const inner = w - 2 * stile
  const height = h / 2 - stile
  for (const sign of [-1, 1]) {
    const upper = sign === 1
    const level = y + (sign * height) / 2
    const face = z + (upper ? 0.039 : 0.017)
    k.box(x + (sign * (w - stile)) / 2, y, z + 0.032, stile, h, 0.072, paint)
    k.box(x, y + (sign * (h - stile)) / 2, z + 0.029, inner, stile, 0.066, paint)
    k.box(x, level, face - 0.012, inner, height, 0.024, upper ? 'glass:#354153' : 'glass:#2e3643')
    for (let i = 1; i < lights; i++)
      k.box(x + (i / lights - 0.5) * inner, level, face + 0.008, 0.023, height, 0.021, paint)
    if (lights === 3) k.box(x, level, face + 0.012, inner, 0.024, 0.021, paint)
  }
  k.box(x, y, z + 0.035, inner, 0.065, 0.064, paint)
}

// Plain one-over-one windows on secondary elevations and unsurveyed
// terraces. Three instances per opening, shared with the street batches.
export function plainSash(k: Kit, x: number, y: number, z: number, w: number, h: number) {
  k.box(x, y, z + 0.015, w, h, 0.048, '#d8d4ca')
  k.box(x, y, z + 0.035, w - 0.094, h - 0.105, 0.026, 'glass:#414c5a')
  k.box(x, y, z + 0.052, w - 0.075, 0.056, 0.031, '#e1ddce')
}
