import type { Kit } from '../kit'
import type { P3 } from './placeParts'

// Low planting round the Ray Dolby Centre. Y is the level of the soil. Plants shade
// towards the foot, which only works inside rigid(), not terrain().

export const leaves = {
  green: ['matte:#6d8a47', 'matte:#86a055', 'matte:#58763d', 'matte:#7a9460'],
  dark: ['matte:#4f6d3d', 'matte:#648148', 'matte:#435f38', 'matte:#5c7850'],
  sage: ['matte:#8b9879', 'matte:#a0a98c', 'matte:#7b8a6d', 'matte:#9b9aa2'],
  rust: ['matte:#a98548', 'matte:#96733c', 'matte:#8b8c4a', 'matte:#b79a5e'],
}
const straw = ['matte:#d9c79d', 'matte:#cdb88e', 'matte:#e0d5b3', 'matte:#c9b389']

/** Rounded shrub: a shaded core under a loose coat of leaves. */
export function bush(k: Kit, x: number, y: number, z: number, size: number, seed: number, tints: string[]) {
  const [r, h] = [0.42 * size, 0.5 * size]
  const on = (turn: number, rise: number, out = 1): P3 => [
    x + r * out * Math.cos(turn) * Math.cos(rise),
    y + h * out * Math.sin(rise),
    z + r * out * Math.sin(turn) * Math.cos(rise),
  ]
  // The turf texture breaks up the flat faces of the core. It is dark, so the shades are above 1.
  const core = tints[2].replace('matte', 'grass'),
    shoulder = 0.75,
    top: P3 = [x, y + h * 0.96, z]
  for (let i = 0; i < 7; i++) {
    const a = seed + (i * 2 * Math.PI) / 7,
      b = a + (2 * Math.PI) / 7
    k.tri(on(b, 0), on(a, 0), on(a, shoulder), core, undefined, [1.5, 1.5, 2.7])
    k.tri(on(b, 0), on(a, shoulder), on(b, shoulder), core, undefined, [1.5, 2.7, 2.7])
    k.tri(on(b, shoulder), on(a, shoulder), top, core, undefined, [2.7, 2.7, 3])
  }
  const n = 30
  for (let i = 0; i < n; i++) {
    const rise = Math.asin(((i + 0.3) / n) * 0.95),
      turn = seed + i * 2.4,
      light = 0.46 + 0.22 * (i / n),
      // Keep the leaves as wide near the top, where the circle is small.
      wide = (0.085 - 0.012 * (i % 3)) / Math.max(0.35, Math.cos(rise)),
      lean = ((i * 7) % 5) * 0.09 - 0.18
    // Leaves lie up the slope of the core and lift a little at their tips.
    k.tri(
      on(turn + wide, rise, 1.01),
      on(turn - wide, rise, 1.01),
      on(turn + lean, rise + 0.17 + 0.03 * (i % 4), 1.06),
      tints[i % 4],
      undefined,
      [light * 0.9, light * 0.9, light * 1.08]
    )
  }
}

/** A clump of arching blades. Half of them face in, so it looks full from every side. */
function blades(
  k: Kit,
  [x, y, z]: P3,
  n: number,
  height: number,
  spread: number,
  wide: number,
  seed: number,
  tint: (i: number) => string
) {
  for (let i = 0; i < n; i++) {
    const a = seed + i * 2.4,
      c = Math.cos(a),
      s = Math.sin(a),
      reach = spread * (0.35 + (0.65 * ((i * 5 + seed) % 7)) / 6),
      tall = height * (1.05 - (0.35 * reach) / spread - 0.06 * (i % 3)),
      flip = i % 2 ? 1 : -1
    const at = (out: number, up: number, half: number): P3 => [
      x + c * out - s * half * flip,
      y + up,
      z + s * out + c * half * flip,
    ]
    const foot = at(0.04, 0, 0),
      left = at(reach * 0.42, tall * 0.62, wide),
      right = at(reach * 0.42, tall * 0.62, -wide),
      tip = at(reach * 1.1, tall, 0)
    k.tri(left, foot, right, tint(i), undefined, [1, 0.7, 1])
    k.tri(left, right, tip, tint(i), undefined, [1, 1, 1.2])
  }
}
export function featherGrass(k: Kit, x: number, y: number, z: number, size: number, seed: number) {
  blades(k, [x, y, z], 13, 0.7 * size, 0.42 * size, 0.012, seed, (i) => straw[(seed + (i >> 2)) % 4])
}
export function lavender(k: Kit, x: number, y: number, z: number, size: number, seed: number) {
  bush(k, x, y, z, size * 0.8, seed, leaves.sage)
  blades(k, [x, y + 0.2 * size, z], 10, 0.42 * size, 0.34 * size, 0.014, seed, (i) =>
    i % 4 ? 'matte:#8f7cab' : 'matte:#a596bd'
  )
}
