import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'

// Small details for Nos. 2–9 at the town end of Mill Road. Keep all the
// panels in wall space so masonry keeps the same physical texture scale.
// Faces are double sided. Repeated relief details share instanced solids.
export const paint = '#f4eee0'
export const lead = '#39383a'
export const slate = 'slate:#87868b'

export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

// Flush lettering details, fine glazing bars and painted fillets.
export function stroke(k: Kit, x: number, y: number, u: number, v: number, z: number, w: number, tint: string) {
  const s = w / (2 * Math.hypot(v - y, u - x)),
    dx = (v - y) * s,
    dy = (x - u) * s
  quad(k, [x + dx, y + dy, z], [u + dx, v + dy, z], [u - dx, v - dy, z], [x - dx, y - dy, z], tint)
}

// Chamfered joinery. One splayed surface round the front, lighter on the
// return into the opening. Also suitable for the fielded door leaves.
export function field(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bevel: number,
  depth: number,
  trim: string,
  infill: string
) {
  // Raised fields share one instanced panel. Save the sloping reveal
  // geometry for recessed stone openings, where the chamfer is visible.
  if (depth > 0) {
    panel(k, x, y, z, w, h, trim)
    k.box(x, y, z + (depth - 0.003) / 2, w - 2 * bevel, h - 2 * bevel, depth + 0.003, infill)
    return
  }
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  const a: Point = [l, b, z],
    c: Point = [r, b, z],
    d: Point = [r, t, z],
    e: Point = [l, t, z]
  const f: Point = [l + bevel, b + bevel, z + depth],
    g: Point = [r - bevel, b + bevel, z + depth],
    i: Point = [r - bevel, t - bevel, z + depth],
    j: Point = [l + bevel, t - bevel, z + depth]
  quad(k, a, c, g, f, trim)
  quad(k, c, d, i, g, trim)
  quad(k, d, e, j, i, trim)
  quad(k, e, a, f, j, trim)
  quad(k, f, g, i, j, infill)
}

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
  const tint = ['glass:#57636a', 'glass:#697785', 'glass:#52565b', 'glass:#58616c'][variation % 4]
  panel(k, x, y, z - 0.029, w, h, frame)
  panel(k, x, y, z - 0.024, w - 0.092, h - 0.114, tint)
  const top = y + h / 2 - 0.058,
    sill = y - h / 2 + 0.058
  if (variation % 4 !== 0) {
    const dir = variation % 2 ? 1 : -1,
      inset = x + dir * (w / 2 - 0.047)
    const spread = (0.09 + 0.051 * (variation % 4)) * w
    const cloth = variation % 3 === 0 ? '#a89d8c' : '#bdbab1'
    quad(
      k,
      [inset, sill, z - 0.021],
      [inset - dir * spread, sill, z - 0.021],
      [inset - dir * spread * 1.18, top, z - 0.021],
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

type DormerKind = 'brick' | 'narrow' | 'truss' | 'house'

// Pierced clay ridge tiles. Only the two older groups have surviving
// loops in the views from Petersfield and Willis Road.
function crest(k: Kit, peak: number, end: number) {
  const count = Math.round(-end / 0.209)
  const span = (0.085 - end) / count
  k.box(0, peak + 0.004, (end + 0.085) / 2, 0.079, 0.062, span * count, '#805746')
  k.box(0, peak + 0.105, (end + 0.085) / 2, 0.031, 0.025, span * count, '#754b3a')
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
export function dormer(k: Kit, x: number, kind: DormerKind, wall: string, variant: number) {
  const brick = kind === 'brick',
    narrow = kind === 'narrow',
    house = kind === 'house'
  const half = brick ? 1.436 : narrow ? 0.604 : 0.93
  const z = brick ? 0.028 : house ? -0.36 : -0.535
  const base = house ? 6.31 : 6.4,
    pitch = house ? 0.673 : 2.43 / 4.1
  const shoulder = brick ? 6.89 : house ? 8.016 : 7.946
  const peak = brick ? 8.79 : house ? 8.845 : 8.707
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
    if (house || kind === 'truss') crest(k, peak, slope(peak))
    if (narrow)
      for (let j = 1; j < 5; j++)
        panel(k, 0, shoulder + (j * rise) / 5, 0.007, half * 2 * (1 - j / 5), 0.014, '#b3ab9f')
    for (const side of [-1, 1]) {
      const end = half * side
      // Side slates need distance along Z for the horizontal UV.
      k.tri([end, sill, 0], [end, shoulder, 0], [end, shoulder, slope(shoulder)], brick ? wall : slate, [
        [0, sill],
        [0, shoulder],
        [-slope(shoulder), shoulder],
      ])
      const front: Point = [side * run, peak - drop, verge + 0.046],
        ridge: Point = [0, peak, verge + 0.046]
      const back: Point = [0, peak, slope(peak) - 0.027],
        heel: Point = [side * run, peak - drop, slope(peak - drop) - 0.031]
      const width = Math.hypot(run, drop)
      k.tri(front, ridge, back, slate, [
        [0, 0],
        [0, width],
        [-back[2], width],
      ])
      k.tri(front, back, heel, slate, [
        [0, 0],
        [-back[2], width],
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
      stroke(k, 0, y + 0.076, side * run, y - drop + 0.076, front[2] + 0.005, 0.044, lead)
      if (kind === 'truss' || house) stroke(k, 0, shoulder, side * 0.43, shoulder + 0.344, 0.029, 0.083, post)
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
    const width = brick ? 1.374 : narrow ? 0.943 : 1.562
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

// Sweep each change of moulding around the splayed cheeks. Intersecting
// the two offsets gives one mitre at each corner, also on sloping courses.
// Entries specify height, projection and the finish of the strip below.
// A null strip is filled by the window reveal instead of a backing skin.
export function bay(
  k: Kit,
  half: number,
  run: number,
  depth: number,
  profile: [number, number, string | null][],
  opening: (w: number, centre: boolean) => void
) {
  const angle = Math.atan2(depth, run),
    length = Math.hypot(depth, run)
  const ring = (y: number, d: number): [Point, Point, Point, Point] => {
    const inner = half + d * Math.tan(angle / 2),
      outer = half + run + (d * length) / depth
    return [
      [-outer, y, 0],
      [-inner, y, depth + d],
      [inner, y, depth + d],
      [outer, y, 0],
    ]
  }
  let bottom = ring(profile[0][0], profile[0][1])
  if (profile[0][0] > 0 && profile[0][2]) quad(k, ...bottom, profile[0][2])
  for (let i = 1; i < profile.length; i++) {
    const [y, offset, tint] = profile[i]
    const top = ring(y, offset)
    if (tint === null) {
      bottom = top
      continue
    }
    // Let the kit project shallow ledges in plan, so the stone grain
    // continues across their full depth. Vertical faces follow the cant.
    const ledge = Math.abs(offset - profile[i - 1][1]) > y - bottom[0][1]
    for (let j = 0; j < 3; j++) {
      const a = bottom[j],
        b = bottom[j + 1],
        c = top[j + 1],
        d = top[j]
      if (ledge) {
        quad(k, a, b, c, d, tint)
        continue
      }
      const span = Math.hypot(b[0] - a[0], b[2] - a[2])
      k.tri(a, b, c, tint, [
        [0, a[1]],
        [span, b[1]],
        [span, y],
      ])
      k.tri(a, c, d, tint, [
        [0, a[1]],
        [span, y],
        [0, y],
      ])
    }
    bottom = top
  }
  quad(k, bottom[0], bottom[1], bottom[2], bottom[3], lead)
  k.at(0, 0, depth, 0, () => opening(half * 2, true))
  for (const s of [-1, 1]) k.at(s * (half + run / 2), 0, depth / 2, s * angle, () => opening(length, false))
}
