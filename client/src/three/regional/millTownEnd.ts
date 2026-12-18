import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'
import { bevel, panel, quad, strip } from './millPanels'

// Small details for Nos. 2–9 at the town end of Mill Road. Keep all the
// panels in wall space so masonry keeps the same physical texture scale.
// Faces are double sided. Repeated relief details share instanced solids.
export const paint = '#f4eee0'
export const lead = '#39383a'
export const slate = 'slate:#87868b'

// Chamfered joinery. One splayed surface round the front, lighter on the
// return into the opening. Also suitable for the fielded door leaves.
export function field(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  margin: number,
  depth: number,
  trim: string,
  infill: string
) {
  // Raised fields share one instanced panel. Save the sloping reveal
  // geometry for recessed stone openings, where the chamfer is visible.
  if (depth > 0) {
    panel(k, x, y, z, w, h, trim)
    k.box(x, y, z + (depth - 0.003) / 2, w - 2 * margin, h - 2 * margin, depth + 0.003, infill)
    return
  }
  bevel(k, x, y, z, w, h, margin, -depth, trim)
  panel(k, x, y, z + depth, w - 2 * margin, h - 2 * margin, infill)
}

const sashGlass = ['glass:#57636a', 'glass:#697785', 'glass:#52565b', 'glass:#58616c']

// Sliding meeting rail, narrow stiles and a little daylight around the
// unevenly drawn curtains. The one-over-one lights are distinct from the
// six-pane texture on the generic Cambridge sashes.
export function sash(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  variation: number,
  frame = paint
) {
  const drape = variation % 4
  panel(k, x, y, z - 0.029, w, h, frame)
  panel(k, x, y, z - 0.024, w - 0.092, h - 0.114, sashGlass[drape])
  if (drape) {
    const top = y + h / 2 - 0.058,
      sill = y - h / 2 + 0.058
    const dir = drape % 2 ? 1 : -1,
      inset = x + dir * (w / 2 - 0.047)
    const spread = dir * (0.09 + 0.051 * drape) * w
    const cloth = variation % 3 === 0 ? '#a89d8c' : '#bdbab1'
    quad(
      k,
      [inset, sill, z - 0.021],
      [inset - spread, sill, z - 0.021],
      [inset - spread * 1.18, top, z - 0.021],
      [inset, top, z - 0.021],
      cloth
    )
  }
  // Let the projecting rail cast its own shadow across the two lights.
  k.box(x, y - 0.013, z - 0.012, w - 0.019, 0.052, 0.038, frame)
}

export function stack(k: Kit, wall: string, pots: number) {
  const span = pots * 0.348 + 0.196
  k.box(0, 0.068, 0, 0.658, 1.918, span, wall)
  k.box(0, 0.763, 0, 0.735, 0.106, span + 0.094, 'stock:#ab8e6e')
  k.box(0, 0.966, 0, 0.825, 0.152, span + 0.17, wall)
  // The same taper serves both rows. At pavement level the pot tops
  // are above the sight line, so omit the internal surfaces.
  for (let i = 0; i < pots; i++) {
    const z = (i - (pots - 1) / 2) * 0.348,
      height = 0.57 - (i % 3) * 0.017
    k.cyl(0, 1.039 + height / 2, z, 0.112, 0.135, height, i % 2 ? '#a95f47' : '#b87256', 6)
  }
}

// Half-span, setback, shoulder height, ridge height and sash width.
const dormers = {
  brick: [1.436, 0.028, 6.89, 8.79, 1.374],
  narrow: [0.604, -0.535, 7.946, 8.707, 0.943],
  truss: [0.93, -0.535, 7.946, 8.707, 1.562],
  house: [0.93, -0.36, 8.016, 8.845, 1.562],
} as const

// Pierced clay ridge tiles. Only the two older groups have surviving
// loops in the views from Petersfield and Willis Road.
function crest(k: Kit, peak: number, end: number) {
  const count = Math.round(-end / 0.209)
  const length = 0.085 - end,
    mid = (end + 0.085) / 2,
    span = length / count
  k.box(0, peak + 0.004, mid, 0.079, 0.062, length, '#805746')
  k.box(0, peak + 0.105, mid, 0.031, 0.025, length, '#754b3a')
  // Share the crown and foot of the little pierced tiles. The two
  // triangular webs leave a lozenge of sky between neighbouring tiles.
  for (let i = 0; i <= count; i++) {
    const z = 0.085 - span * i,
      a = z + (i ? span * 0.49 : 0),
      b = z - (i < count ? span * 0.49 : 0)
    k.tri([0, peak + 0.028, a], [0, peak + 0.028, b], [0, peak + 0.064, z], '#7c5140')
    k.tri([0, peak + 0.099, b], [0, peak + 0.099, a], [0, peak + 0.064, z], '#7c5140')
  }
}

// The yellow brick gables at Nos. 2 and 4 taper almost immediately above
// the gutter. The original white truss front at No. 6A sits further back.
// https://www.geograph.org.uk/photo/6713959
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
export function dormer(k: Kit, x: number, kind: keyof typeof dormers, wall: string, variant: number) {
  const brick = kind === 'brick',
    narrow = kind === 'narrow',
    house = kind === 'house'
  const [half, z, shoulder, peak, width] = dormers[kind]
  const base = house ? 6.31 : 6.4,
    pitch = house ? 0.673 : 2.43 / 4.1
  const verge = brick ? 0.03 : 0.096
  const run = half + verge,
    rise = peak - shoulder,
    drop = (rise * run) / half
  const slope = (y: number) => -(y - base) / pitch - z
  const post = brick || narrow ? paint : house ? '#d3c9b3' : '#f6f3ec'
  k.at(x, 0, z, 0, () => {
    const crown: Point = [0, peak, 0]
    const sill = brick ? base - 0.028 : base - z * pitch - 0.028
    const backing = brick ? wall : narrow ? '#e9e3d8' : '#605f5a'
    panel(k, 0, (sill + shoulder) / 2, 0, half * 2, shoulder - sill, backing)
    k.tri(
      [-half, shoulder, 0],
      [half, shoulder, 0],
      crown,
      brick || house ? wall : narrow ? '#e8e2d5' : '#464647'
    )
    const trussed = house || kind === 'truss'
    const ridgeEnd = slope(peak)
    if (trussed) crest(k, peak, ridgeEnd)
    if (narrow)
      for (let j = 1; j < 5; j++)
        panel(k, 0, shoulder + (j * rise) / 5, 0.007, half * 2 * (1 - j / 5), 0.014, '#b3ab9f')
    const diagonal = Math.hypot(run, drop)
    const cheek = slope(shoulder),
      heelZ = slope(peak - drop) - 0.031,
      ridge: Point = [0, peak, verge + 0.046],
      back: Point = [0, peak, ridgeEnd - 0.027]
    for (const side of [-1, 1]) {
      const end = half * side
      // Side slates need distance along Z for the horizontal UV.
      k.tri([end, sill, 0], [end, shoulder, 0], [end, shoulder, cheek], brick ? wall : slate, [
        [0, sill],
        [0, shoulder],
        [-cheek, shoulder],
      ])
      const front: Point = [side * run, peak - drop, ridge[2]],
        heel: Point = [side * run, peak - drop, heelZ]
      k.tri(front, ridge, back, slate, [
        [0, 0],
        [0, diagonal],
        [-back[2], diagonal],
      ])
      k.tri(front, back, heel, slate, [
        [0, 0],
        [-back[2], diagonal],
        [-heel[2], 0],
      ])
      // Bargeboards and their edge fillets below the slate overhang.
      const y = peak - 0.044
      quad(
        k,
        [0, y + 0.069, front[2]],
        [side * run, y - drop + 0.069, front[2]],
        [side * run, y - drop - 0.073, front[2]],
        [0, y - 0.073, front[2]],
        post
      )
      strip(k, 0, y + 0.076, side * run, y - drop + 0.076, front[2] + 0.005, 0.044, lead)
      if (trussed) strip(k, 0, shoulder, side * 0.43, shoulder + 0.344, 0.029, 0.083, post)
    }
    if (!brick) {
      panel(k, 0, shoulder - 0.015, 0.023, half * 2, 0.094, post)
      if (!narrow) panel(k, 0, shoulder + rise / 2, 0.041, 0.063, rise, post)
      if (!house) {
        panel(k, 0, peak + 0.082, verge + 0.057, 0.046, 0.25, lead)
        field(k, 0, peak + 0.184, verge + 0.06, 0.103, 0.092, 0.027, 0.034, lead, lead)
      }
    }
    const n = narrow ? 1 : 2
    const bottom = brick ? 6.492 : sill + 0.061
    const height = brick ? 1.197 : shoulder - bottom - 0.112
    const y = bottom + height / 2
    panel(k, 0, y, 0.013, width + 0.157, height + 0.16, '#514b43')
    panel(k, 0, y, 0.022, width + 0.092, height + 0.083, post)
    for (let i = 0; i < n; i++)
      sash(k, ((i - (n - 1) / 2) * width) / n, y, 0.061, width / n - 0.024, height, variant + i, post)
    k.box(0, bottom - 0.04, 0.061, width + 0.15, 0.085, 0.164, post)
  })
}
