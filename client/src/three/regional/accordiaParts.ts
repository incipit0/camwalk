import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { door, pierced, type Opening } from './ironworksParts'

// Accordia, A Design Guide, ACRA, 16 March 2020 pp.10–18, 20, 25–37.
// https://www.greatercambridgeplanning.org/media/30wjtk0q/accordia-design-guide.pdf
// The same buff facing brick, black-grey external frames and copper trim run
// through the estate. Tints estimate weathering in the years since completion.
export const buff = 'stock:#f4e7d2',
  frame = 'metal:#373c3c',
  copper = 'metal:#806453',
  cedar = 'matte:#a78360',
  weathered = 'matte:#938776',
  oak = 'matte:#977453',
  roof = 'matte:#888987'

/** Slabs for the folded outlines as well as the regular terraces. */
export function deck(k: Kit, outline: Vec2[], y: number, finish = roof, below = false) {
  const points = outline.map(([x, z]) => new Vector2(x, z))
  for (const [i, j, m] of ShapeUtils.triangulateShape(points, [])) {
    const [x, z] = outline[i],
      [u, v] = outline[j],
      [p, q] = outline[m]
    const up = (u - x) * (q - z) < (p - x) * (v - z)
    const a: [number, number, number] = [u, y, v],
      b: [number, number, number] = [p, y, q]
    k.tri([x, y, z], up === below ? b : a, up === below ? a : b, finish)
  }
}

export function opening(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: Opening['fill'],
  deep = 0.16,
  lining?: string
): Opening {
  return { x, y, w, h, deep, lining, plain: true, fill }
}

// A single frame behind individual panes keeps the long elevations light.
// The mullions, opening light, head and sill sit proud of the glazing.
export function sliders(n: number, shade = 0, rail = false): NonNullable<Opening['fill']> {
  return (k, w, h, deep) => {
    panel(k, 0, h / 2, 0.009, w, h, frame)
    const wide = (w - 0.055) / n,
      pane = wide - 0.055
    for (let i = 0; i < n; i++) {
      const x = wide * (i - (n - 1) / 2)
      panel(k, x, h / 2, 0.017, pane, h - 0.12, i === 0 ? 'glass:#536068' : 'glass:#46535a')
      if (shade && (n === 1 || i !== n - 1))
        panel(k, x, h - 0.06 - shade / 2, 0.023, pane, shade, 'glass:#9faaa7')
      if (i) k.box(x - wide / 2, h / 2, 0.032, 0.057, h - 0.08, 0.047, frame)
    }
    if (rail) k.box(0, h * 0.73, 0.032, w, 0.048, 0.05, frame)
    k.box(0, 0.018, deep / 2 + 0.02, w, 0.038, deep + 0.04, frame)
    panel(k, 0, h - 0.04, 0.03, w, 0.068, frame)
  }
}

export function windowBay(x: number, y: number, w: number, h: number, lights = 2, shade = 0): Opening {
  return opening(x, y, w, h, sliders(lights, shade), 0.18)
}

/** Vertical timber boards, with a dark joint in the face of the door. */
export function boards(k: Kit, x: number, y: number, z: number, w: number, h: number, finish = cedar) {
  const count = Math.ceil(w / 0.145)
  panel(k, x, y, z, w, h, finish)
  for (let i = 1; i < count; i++) panel(k, x + w * (i / count - 0.5), y, z + 0.004, 0.013, h, 'matte:#635547')
}

export function garage(x: number, y: number, w: number, paint = weathered): Opening {
  return opening(
    x,
    y,
    w,
    2.34 - y,
    (k, width, h, depth) => {
      boards(k, 0, h / 2, 0.02, width, h, paint)
      k.box(0, 0.015, depth / 2, width, 0.03, depth, 'stone:#b0ada4')
      k.box(width * 0.32, 0.94, 0.055, 0.2, 0.04, 0.04, frame)
      k.box(0, h - 0.075, 0.044, width, 0.15, 0.07, frame)
    },
    0.34,
    frame
  )
}

export function entrance(x: number, y: number, w: number, paint: string, side = 1): Opening {
  return opening(
    x,
    y,
    w,
    2.43 - y,
    (k, width, h, d) => {
      const leaf = 1.06,
        fixed = width - leaf
      k.at((-side * fixed) / 2, 0, 0, 0, () => door(paint, frame)(k, leaf, h, d))
      if (fixed > 0.09) k.at((side * leaf) / 2, 0, 0, 0, () => sliders(1)(k, fixed, h, d))
      k.box((-side * fixed) / 2, 0.97, 0.074, 0.27, 0.055, 0.03, 'metal:#bfc1b9')
      k.box(-side * (width / 2 - 0.037), 1.43, d * 0.68, 0.082, 0.2, 0.12, 'metal:#bbc3bc')
    },
    0.6,
    'matte:#826e58'
  )
}

export function guard(k: Kit, x: number, y: number, z: number, w: number, glass = false) {
  const rail = 1.02
  k.box(x, y + rail, z, w + 0.04, 0.043, 0.048, frame)
  for (let sign of [-1, 1]) k.box(x + (sign * (w - 0.04)) / 2, y + 0.5, z, 0.04, 1.03, 0.04, frame)
  if (glass) panel(k, x, y + 0.51, z, w - 0.042, 0.94, 'plateGlass:#a4bcc2')
  else {
    const count = Math.ceil(w / 0.135)
    k.box(x, y + 0.095, z, w, 0.04, 0.04, frame)
    for (let i = 1; i < count; i++) panel(k, x + w * (i / count - 0.5), y + 0.55, z, 0.024, 0.9, frame)
  }
}

/** Oriel with a metal skin and a single deep window in its front. */
export function oriel(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  skin = copper,
  out = 0.67,
  lights = 2
) {
  k.at(x, y, out, 0, () => {
    pierced(k, [-w / 2, w / 2], [0, h], skin, [
      opening(0, 0.16, w - 0.32, h - 0.32, sliders(lights), 0.14, frame),
    ])
    for (const sign of [-1, 1]) {
      k.box(sign * (w / 2 - 0.04), h / 2, -out / 2 - 0.01, 0.08, h, out + 0.02, skin)
      k.box(0, h / 2 + sign * (h / 2 - 0.04), -out / 2 - 0.01, w - 0.16, 0.08, out + 0.02, skin)
    }
  })
}

export function trim(k: Kit, w: number, y: number, paint = copper) {
  k.box(0, y - 0.035, -0.075, w + 0.014, 0.07, 0.23, paint)
}
