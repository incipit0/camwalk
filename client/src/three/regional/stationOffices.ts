import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { threshold, walls } from './placeParts'
import { face, jamb, ribs, soffit } from './stationSquareFacades'

// Parts of the office blocks at 10, 20, 21 and 22 Station Road. Their walls have
// real openings, because the deep brick and stone reveals give each its depth.
// Elevation coordinates: +X runs left to right from outdoors and +Z faces out.
type Span = [from: number, to: number]
export const steel = 'metal:#b4b8ba',
  dark = 'metal:#33363a'
const panes = ['glass:#3d4c5c', 'glass:#465869', 'glass:#36434f', 'glass:#40535f']

export const pane = (k: Kit, [l, r]: Span, [b, t]: Span, z: number, tint: string) =>
  face(k, (l + r) / 2, (b + t) / 2, z, r - l, t - b, tint)

/**
 * A strip of wall with openings between two heights. An opening that reaches
 * the end of the strip has no jamb there, so that glass can turn the corner.
 */
export function pierced(
  k: Kit,
  [l, r]: Span,
  [low, high]: Span,
  [sill, head]: Span,
  holes: Span[],
  deep: number,
  tint: string,
  z = 0
) {
  // The piers run 3 mm into the bands, or the sky shows through the joints.
  const lap = 0.003,
    mid = (sill + head) / 2
  if (sill - low > lap) pane(k, [l, r], [low, sill], z, tint)
  if (high - head > lap) pane(k, [l, r], [head, high], z, tint)
  let from = l
  for (const [a, b] of [...holes, [r, r]]) {
    if (a - from > lap) pane(k, [from, a], [sill - lap, head + lap], z, tint)
    from = b
  }
  for (const [a, b] of holes) {
    if (a > l + lap) jamb(k, a, mid, z - deep / 2, deep, head - sill, tint)
    if (b < r - lap) jamb(k, b, mid, z - deep / 2, deep, head - sill, tint)
    soffit(k, (a + b) / 2, head, z - deep / 2, b - a, deep, tint)
    if (sill - low > lap) soffit(k, (a + b) / 2, sill, z - deep / 2, b - a, deep, tint)
  }
}

type Glazing = {
  frame?: string
  glass?: string
  /** Mullions as fractions of the width, and rails as fractions of the height. */
  bars?: number[]
  rails?: number[]
  /** Width and depth of a mullion, which stands forward of the glass. */
  bar?: [width: number, depth: number, tint: string]
  /** Depth of a metal sill. */
  sill?: number
}
/** Glass in a flat frame at one depth. The frame shows between the panes. */
export function glaze(
  k: Kit,
  [l, r]: Span,
  [b, t]: Span,
  z: number,
  { frame = dark, glass, bars = [], rails = [], bar = [0.08, 0.07, frame], sill = 0 }: Glazing = {}
) {
  pane(k, [l, r], [b, t], z, frame)
  const across = [0, ...bars, 1].map((f) => l + f * (r - l)),
    up = [0, ...rails, 1].map((f) => b + f * (t - b)),
    edge = 0.045
  // Neighbouring windows reflect a little differently.
  const tint = glass ?? panes[Math.abs(Math.round(l * 3.1 + b * 1.7)) % panes.length]
  for (let i = 1; i < across.length; i++)
    for (let j = 1; j < up.length; j++)
      pane(k, [across[i - 1] + edge, across[i] - edge], [up[j - 1] + edge, up[j] - edge], z + 0.012, tint)
  for (const x of across.slice(1, -1)) k.box(x, (b + t) / 2, z + bar[1] / 2, bar[0], t - b, bar[1], bar[2])
  if (sill) k.box((l + r) / 2, b + 0.02, z + sill / 2, r - l, 0.05, sill, frame)
}

type Curtain = {
  count: number
  frame: string
  vision: string
  /** Opaque panel below each floor line, and the pale screen above it. */
  spandrel: string
  band: number
  screen?: string
  frost?: number
}
/** Floor-high glass with a coloured band at each floor. */
export function curtain(
  k: Kit,
  [l, r]: Span,
  floors: number[],
  z: number,
  { count, frame, vision, spandrel, band, screen = spandrel, frost = 0 }: Curtain
) {
  const top = floors.length - 1
  for (let i = 0; i < top; i++) {
    const [low, high] = [floors[i], floors[i + 1]]
    if (frost) pane(k, [l, r], [low, low + frost], z, screen)
    pane(k, [l, r], [low + frost, high - band], z, vision)
    pane(k, [l, r], [high - band, high], z, spandrel)
    for (const y of [low + 0.03, high - band]) pane(k, [l, r], [y - 0.03, y + 0.03], z + 0.012, frame)
  }
  const middle = (floors[0] + floors[top]) / 2
  for (let i = 0; i <= count; i++)
    k.box(l + ((r - l) * i) / count, middle, z + 0.025, 0.06, floors[top] - floors[0], 0.09, frame)
}

type Corner = {
  /** Length of glass along the wall and its distance behind the face. */
  cut: number
  inset: number
  floors: number[]
  look: Curtain
  /** Finish and height of the wall that stops at the glass. */
  wall: string
  low: number
  high: number
}
/** Half of a set-back glass corner, at the left (-1) or right (1) end of a wall. */
export function glassCorner(
  k: Kit,
  w: number,
  end: -1 | 1,
  { cut, inset, floors, look, wall, low, high }: Corner
) {
  const inner = end * (w / 2 - cut),
    outer = end * (w / 2 - inset),
    top = floors.at(-1)!
  jamb(k, inner, (low + high) / 2, -inset / 2, inset, high - low, wall)
  curtain(k, inner < outer ? [inner, outer] : [outer, inner], floors, -inset, look)
  // The far sides show above the roof. One of the two walls carries the lid.
  if (top > high) {
    pane(k, inner < outer ? [inner, outer] : [outer, inner], [high - 0.5, top], -cut, look.spandrel)
    if (end > 0) soffit(k, (inner + outer) / 2, top, -(cut + inset) / 2, cut - inset, cut - inset, dark)
  }
}

/** Thin courses across the piers of a pierced strip, or the joints between them. */
export function courses(
  k: Kit,
  [l, r]: Span,
  heights: number[],
  thick: number,
  tint: string,
  holes: Span[] = [],
  [sill, head]: Span = [0, 0],
  z = 0.005
) {
  for (const y of heights) {
    const gaps = y + thick > sill && y - thick < head ? holes : []
    let from = l
    for (const [a, b] of [...gaps, [r, r]]) {
      if (a - from > 0.01) pane(k, [from, a], [y - thick / 2, y + thick / 2], z, tint)
      from = b
    }
  }
}

/** Small round wall light that shines up and down. */
export const uplight = (k: Kit, x: number, y: number) => k.cyl(x, y, 0.13, 0.1, 0.075, 0.34, steel, 8)

/** Evenly spaced openings of one width, between two ends. */
export const row = ([l, r]: Span, count: number, wide: number) =>
  Array.from({ length: count }, (_, i): Span => {
    const x = l + ((i + 0.5) * (r - l)) / count
    return [x - wide / 2, x + wide / 2]
  })

/** Drum of a revolving door with its canopy, at ground level. */
export function revolver(k: Kit, x: number, z: number, r: number, h: number, finish = steel) {
  k.at(x, 0, z, 0, () => {
    k.cyl(0, h + 0.17, 0, r + 0.06, r + 0.06, 0.34, finish, 20)
    k.cyl(0, 0.015, 0, r, r, 0.03, 'metal:#6b6e70', 20)
    // The curved sides leave the way in and out open.
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const at = (j: number): Vec2 => {
          const turn = -0.8 + (j * 1.6) / 5
          return [s * r * Math.cos(turn), r * Math.sin(turn)]
        }
        const [[a, b], [c, d]] = [at(i), at(i + 1)]
        k.tri([a, 0.05, b], [c, 0.05, d], [c, h, d], 'glass:#6b7f86')
        k.tri([a, 0.05, b], [c, h, d], [a, h, b], 'glass:#6b7f86')
        if (i === 0 || i === 4) {
          const [u, v] = i ? [c, d] : [a, b]
          k.rod(u, 0, v, u, h, v, 0.045, finish, 6)
        }
      }
    for (const turn of [0.5, 0.5 + Math.PI / 2])
      k.at(0, 0, 0, turn, () => {
        k.box(0, h / 2, 0, 2 * r - 0.2, h - 0.1, 0.02, 'glass:#59696f')
        for (const s of [-1, 1]) {
          k.box(s * (r - 0.12), h / 2, 0, 0.06, h - 0.08, 0.05, finish)
          k.box(s * r * 0.55, 1.05, 0.05, r * 0.6, 0.05, 0.04, finish)
        }
        for (const y of [0.1, h - 0.06]) k.box(0, y, 0, 2 * r - 0.2, 0.12, 0.05, finish)
      })
  })
}

/** Glazed swing door in a metal frame, at ground level. */
export function swingDoor(k: Kit, x: number, z: number, w = 1, h = 2.3, finish = dark) {
  glaze(k, [x - w / 2, x + w / 2], [0.02, h], z, { frame: finish, glass: 'glass:#4d5a60' })
  k.box(x, 0.17, z + 0.02, w - 0.1, 0.2, 0.03, finish)
  k.rod(x + w * 0.32, 0.75, z + 0.08, x + w * 0.32, 1.65, z + 0.08, 0.018, steel, 6)
}

/** Cut a square notch out of some corners of a ring. */
export function notch(points: Vec2[], corners: number[], cut: number): Vec2[] {
  const towards = (a: Vec2, b: Vec2): Vec2 => {
    const d = length(a, b)
    return [((b[0] - a[0]) * cut) / d, ((b[1] - a[1]) * cut) / d]
  }
  return points.flatMap((p, i) => {
    if (!corners.includes(i)) return [p]
    const [a, b] = towards(p, points.at(i - 1)!),
      [c, d] = towards(p, points[(i + 1) % points.length])
    return [
      [p[0] + a, p[1] + b],
      [p[0] + a + c, p[1] + b + d],
      [p[0] + c, p[1] + d],
    ] satisfies Vec2[]
  })
}

/** Move each edge of a ring inwards by its own distance. */
export function inside(points: Vec2[], by: number | number[]): Vec2[] {
  const lines = points.map((a, i) => {
    const b = points[(i + 1) % points.length],
      d = length(a, b),
      n: Vec2 = [(b[1] - a[1]) / d, (a[0] - b[0]) / d]
    return { n, c: a[0] * n[0] + a[1] * n[1] + (typeof by === 'number' ? by : by[i]) }
  })
  return lines.map(({ n: [u, v], c }, i) => {
    const {
      n: [s, t],
      c: e,
    } = lines.at(i - 1)!
    const q = u * t - v * s
    return [(c * t - e * v) / q, (e * u - c * s) / q]
  })
}

/** Level surface over a ring in map coordinates. */
export function deck(k: Kit, points: Vec2[], y: number, tint: string) {
  const ring = points.map((p) => new Vector2(...p))
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring, [])) {
    const [p, q, r] = [points[a], points[c], points[b]].map(([x, z]): [number, number, number] => [x, y, z])
    k.tri(p, q, r, tint)
  }
}

/** Louvred plant room on a roof. */
export function plantRoom(k: Kit, site: Feature, ring: Vec2[], [low, high]: Span, tint: string) {
  walls(
    k,
    site,
    high,
    ({ w }) => {
      ribs(k, 0, (low + high) / 2, 0, w, high - low, 'grate:' + tint, Math.round((high - low) * 7))
      k.box(0, high - 0.06, 0, w + 0.1, 0.14, 0.1, 'metal:' + tint)
    },
    ring
  )
  deck(k, ring, high - 0.02, 'matte:#8b8d8d')
}

export const buff = 'stock:#fffbe2'
const cream = 'portland:#ecdfc6',
  joint = 'matte:#998c74'
/**
 * No. 20 or No. 22: a matched pair of brick blocks with glass corners towards
 * the road. Edge 1 is the front. No. 22 stands on a banded stone ground floor.
 */
export function stationTwin(k: Kit, site: Feature, number: 20 | 22) {
  if (site.points.length !== 4) return false
  const stone = number === 22,
    parapet = 19.7,
    lines = [8.15, 12, 15.85, 20.1],
    // Sills and heads. The tallest windows pass a floor.
    rows: Span[] = stone
      ? [
          [4.52, 10.75],
          [11.35, 14.6],
          [15.2, 18.45],
        ]
      : [
          [0.7, 6.9],
          [8.4, 11.35],
          [12.25, 15.2],
          [16.1, 19],
        ]
  const look: Curtain = {
    count: 3,
    frame: dark,
    vision: 'glass:#4b6568',
    spandrel: 'glass:#1f2a36',
    band: stone ? 1.2 : 0.5,
    screen: 'glass:#93aba9',
    frost: stone ? 1.05 : 0,
  }
  const cut = 2.8,
    inset = 0.7
  walls(k, site, parapet, (wall, base, i) => {
    const { w } = wall,
      front = i === 1,
      rear = i === 3
    const l = i === 1 || i === 2 ? cut - w / 2 : -w / 2,
      r = i < 2 ? w / 2 - cut : w / 2,
      count = front ? 6 : rear ? 8 : 9,
      holes = row([l, r], count, 2.4),
      foot = threshold(k, site, wall, 0)
    // A stone ground floor, or a stone base below the brick.
    const start = stone ? 4.45 : 0.6
    const parts: Span[] = front
      ? [
          [l, -3.3],
          [3.3, r],
        ]
      : [[l, r]]
    if (stone) {
      const open: Span[] = front
        ? [
            [holes[0][0], holes[1][1]],
            [holes[4][0], holes[5][1]],
          ]
        : holes
      const joints = Array.from({ length: 8 }, (_, j) => 0.5 + j * 0.56)
      parts.forEach((part, j) => {
        const gaps = front ? [open[j]] : open
        pierced(k, part, [base, 4.45], [0.12, 3.5], gaps, 0.45, cream)
        courses(k, part, joints, 0.022, joint, gaps, [0.12, 3.5])
        for (const gap of gaps)
          glaze(k, gap, [0.12, 3.5], -0.45, { bars: front ? [0.13, 0.42, 0.71] : [0.3], sill: 0.4 })
      })
      if (front) {
        pierced(k, [-3.3, 3.3], [base, 4.45], [base, 3.5], [[-2.9, 2.9]], 1.1, cream)
        courses(k, [-3.3, 3.3], joints, 0.022, joint, [[-2.9, 2.9]], [-1, 3.5])
        k.at(0, foot, 0, 0, () => {
          glaze(k, [-2.9, 2.9], [0, 3.5 - foot], -1.1, {
            bars: [0.14, 0.62, 0.86],
            rails: [2.5 / (3.5 - foot)],
          })
          revolver(k, -0.75, -0.95, 1.15, 2.42)
          swingDoor(k, 1.45, -1.06, 1.05, 2.4)
        })
      }
      for (const x of holes.slice(1).map(([a], j) => (a + holes[j][1]) / 2))
        if (front || i === 0) uplight(k, x, 4.75)
    } else {
      parts.forEach((part) =>
        k.box((part[0] + part[1]) / 2, (base + 0.6) / 2, 0.01, part[1] - part[0], 0.6 - base, 0.06, cream)
      )
      if (front) {
        // The entrance fills the two middle bays, two floors high.
        pierced(k, [-3.3, 3.3], [base, 7.5], [base, 6.9], [[-2.85, 2.85]], 0.4, cream, 0.04)
        for (const s of [-1, 1]) jamb(k, s * 3.3, (base + 7.5) / 2, 0.02, 0.04, 7.5 - base, cream)
        k.at(0, foot, 0, 0, () => {
          glaze(k, [-2.85, 2.85], [0, 6.9 - foot], -0.4, {
            bars: [0.265, 0.735],
            rails: [2.9 / 6.9],
            bar: [0.36, 0.12, dark],
          })
          revolver(k, 0, -0.3, 0.92, 2.5)
          for (const s of [-1, 1]) swingDoor(k, s * 2.1, -0.35, 1.05, 2.4)
        })
      }
      for (const [j, x] of holes.slice(1).map(([a], j) => [j, (a + holes[j][1]) / 2] as const))
        if (front) uplight(k, x, j === 1 || j === 3 || j === 2 ? 7.95 : 5.3)
        else if (!rear) uplight(k, x, 7.95)
    }

    rows.forEach(([sill, head], j) => {
      // The first two strips of No. 20 meet at the top of its entrance.
      const seam = (n: number) => (!stone && !n ? 7.5 : (rows[n][1] + rows[n + 1][0]) / 2)
      const low = j ? seam(j - 1) : start,
        high = j < rows.length - 1 ? seam(j) : 19.1,
        tall = head - sill > 5
      for (const part of j || stone ? [[l, r] as Span] : parts) {
        const open = holes.filter(([a]) => a > part[0] && a < part[1])
        pierced(k, part, [low, high], [sill, head], open, 0.22, buff)
        if (!stone && !j) courses(k, part, [1.95, 3.2, 4.45, 5.7], 0.13, cream, open, [sill, head])
        open.forEach((gap) => {
          const left = holes.indexOf(gap) % 2 === (stone ? 0 : 1)
          glaze(k, gap, [sill, head], -0.22, {
            bars: [left ? 0.28 : 0.72],
            rails: tall ? (stone ? [0.45, 0.6] : [0.41, 0.585]) : [],
            sill: 0.26,
          })
        })
      }
    })
    if (!stone)
      for (const part of parts) k.box((part[0] + part[1]) / 2, 7.08, 0.01, part[1] - part[0], 0.34, 0.06, cream)

    k.box((l + r) / 2, 19.4, -0.17, r - l, 0.6, 0.46, cream)
    k.box((l + r) / 2, 19.74, -0.14, r - l, 0.08, 0.58, cream)
    const corner = { cut, inset, look, wall: buff, high: parapet }
    for (const end of [-1, 1] as const) {
      if (rear || (i === 0 && end < 0) || (i === 2 && end > 0)) continue
      glassCorner(k, w, end, {
        ...corner,
        floors: [stone ? 4.45 : base, ...(stone ? [] : [4.3]), ...lines],
        low: start,
      })
      if (!stone) {
        jamb(k, end * (w / 2 - cut), (base + start) / 2, -inset / 2, inset, start - base, cream)
        continue
      }
      // The stone turns in below the glass, with a window towards the road.
      const [a, b] = [w / 2 - cut, w / 2 - inset].map((x) => end * x).sort((p, q) => p - q)
      jamb(k, end * (w / 2 - cut), (base + 4.45) / 2, -inset / 2, inset, 4.45 - base, cream)
      const gap: Span[] = front ? [[(a + b) / 2 - 0.65, (a + b) / 2 + 0.65]] : []
      pierced(k, [a, b], [base, 4.45], [0.12, 3.5], gap, 0.3, cream, -inset + 0.03)
      if (front) glaze(k, gap[0], [0.12, 3.5], -inset - 0.27)
    }
  })

  // The set-back top floor steps in behind the glass corners.
  const roof = notch(site.points, [1, 2], cut),
    top = inside(roof, 1.6)
  deck(k, roof, 19.35, 'matte:#8d8f8c')
  walls(
    k,
    site,
    23,
    ({ w }) => {
      pane(k, [-w / 2, w / 2], [19.35, 22.35], 0, 'glass:#5b7376')
      const n = Math.max(1, Math.round(w / 1.36))
      for (let i = 0; i <= n; i++) {
        const post = i % 3 === 0
        k.box((i / n - 0.5) * w, 20.85, 0.04, post ? 0.3 : 0.07, 3, post ? 0.2 : 0.1, 'metal:#3d434c')
      }
      k.box(0, 22.62, -0.02, w + 0.44, 0.62, 0.5, 'metal:#343a45')
      k.box(0, 22.97, 0.03, w + 0.7, 0.08, 0.66, 'metal:#434a55')
    },
    top
  )
  deck(k, top, 22.98, 'matte:#6d7072')
  // Edges 0 to 3 run up the east side, along the front and back again.
  plantRoom(k, site, inside(site.points, [4.5, 15, 4.5, 3]), [22.98, stone ? 25.8 : 24.5], '#8e9498')
  if (stone) plantRoom(k, site, inside(site.points, [9, 17, 9, 12.5]), [25.8, 27.9], '#7d8387')
  return true
}
