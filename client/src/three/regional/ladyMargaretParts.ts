import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { beam, plane, studs } from './conduitShell'
import { coat, face, panel } from './homeFinish'
import { sheet, stack, threshold, walls, type P3 } from './placeParts'
import { dormer } from './storeysWayParts'

// Large detached houses round Lady Margaret Road, Madingley Road and Grange
// Road. Their outlines have too many corners for the house kit. Walls follow
// the mapped outline and each roof is a rectangle in the frame of the house:
// u runs along its longest wall from corner 0, and v away from that wall,
// outdoors. Finishes are those of the house kit, with colours as seen in flat
// daylight. Heights are metres above the floor.

/** The finishes of the group. Neighbours share them, which keeps the number of draws low. */
export const red = 'brick:#94604c',
  tiles = 'plain:#6b473b',
  brown = 'plain:#57483d',
  roughcast = 'dash:#b3a68c',
  white = 'render:#e6e2d6',
  joinery = '#ebe8df',
  iron = '#2f3132',
  black = '#2b2724',
  glass = 'glass:#354153',
  stone = 'stone:#d5cbb9'

/** A finish of the house kit, or any other as it is. An equals sign keeps the raw tint of a shared material. */
const known = /^(brick|gault|render|painted|dash|tile|board|plank|zinc|plain|slate|concrete|pantile|felt):/
export const paintOf = (finish: string) =>
  known.test(finish) ? coat(finish) : { tint: finish.replace('=', ''), gain: 1, scale: 1 }

/**
 * `w` a window, `p` glazed doors, `d` a panelled door, `g` a garage door and `n` a dark doorway.
 * Then the middle from 0 at the left end of the wall to 1, the sill, width, height and lights.
 */
export type Open = [
  kind: 'w' | 'p' | 'd' | 'g' | 'n',
  at: number,
  sill: number,
  w: number,
  h: number,
  lights?: number,
]
export type Side = {
  /** Height of this wall, or its top from left to right: part of the width, then height. */
  high?: number
  top?: Vec2[]
  wall?: string
  upper?: string
  open?: Open[]
  /** More on this wall, from its middle. The second number is its foot. */
  draw?: (k: Kit, w: number, base: number) => void
}
export type Roof = {
  at: [u0: number, u1: number, v0: number, v1: number]
  /** One height, or that of the side at the lower and at the higher end. */
  eaves: number | Vec2
  ridge: number
  /** Ridge along v. */
  turn?: boolean
  /** Place of the ridge across the roof. Default: the middle. */
  off?: number
  /** How far the hip runs in at the lower and the higher end. Zero gives a gable, -1 an end inside another roof. */
  hips?: Vec2
  /** Finish of the gables, and the colour of timbers on them. */
  gable?: string
  timber?: string
  /** Openings in the gables. */
  lights?: [low: Open[], high: Open[]]
  over?: number
  cover?: string
}
export type Dormer = {
  roof: number
  /** On the slope towards the higher u or v, or the lower. */
  side: 1 | -1
  /** Metres from the lower end of the ridge. */
  at: number
  w: number
  h?: number
  up?: number
  /** Rise of a tiled hat and the run of its hip. Without it the top is flat. */
  hat?: Vec2
  wall?: string
}
export type House = {
  eaves: number
  wall: string
  upper?: string
  split?: number
  /** Course at the foot of the upper wall. */
  band?: string
  cover: string
  trim?: string
  /** Window frames, with the width of their bars and panes across and down in each light. */
  frame?: string
  bar?: number
  panes?: Vec2
  sill?: string
  /** Colour of the front doors. */
  door?: string
  /** Windows of every wall that names none: metres from one to the next, width, lights, then sill and height of each row. */
  usual: { step: number; w: number; lights: number; rows: Vec2[] }
  sides?: Record<number, Side>
  roofs: Roof[]
  dormers?: Dormer[]
  /** Convex tops of bays and low parts: corners of the outline at one height, or points u, y, v. */
  lids?: [y: number, finish: string, ...corners: (number | P3)[]][]
  /** Roofs of round bays: their peak u, y, v, the height of the eaves, and their corners. */
  caps?: [peak: P3, eaves: number, ...corners: number[]][]
  /** Walls that rise behind a low part, from left to right as seen from outdoors: foot, top, openings and finish. */
  inner?: [from: Vec2, to: Vec2, low: number, high: number, open?: Open[], wall?: string][]
  /** u, v, top, pots, and whether the stack is long in v. */
  stacks?: [u: number, v: number, top: number, pots: number, turn?: boolean][]
  /** More in the frame of the house. */
  extra?: (k: Kit) => void
}

/** One light on each side of a round bay, for every row: sill and height. */
export const roundBay = (edges: number[], ...rows: Vec2[]): Record<number, Side> =>
  Object.fromEntries(
    edges.map((i) => [i, { open: rows.map(([sill, high]): Open => ['w', 0.5, sill, 0.95, high, 1]) }])
  )

/** Upright convex outline on the current wall, anticlockwise. */
export function plate(k: Kit, ring: Vec2[], z: number, finish: string) {
  face(
    k,
    ring.map(([x, y]) => [x, y, z]),
    paintOf(finish),
    ring
  )
}

/** One opening on the current wall, centred at x. Bars are flat strips, so that a house stays light. */
export function opening(k: Kit, x: number, y: number, o: Open, h: House) {
  const [kind, , , w, high, lights = 1] = o,
    paint = h.frame ?? joinery,
    door = h.door ?? '#3b4a42'
  const strip = (l: number, r: number, low: number, top: number, z: number, finish: string) => {
    k.tri([l, low, z], [r, low, z], [r, top, z], finish)
    k.tri([l, low, z], [r, top, z], [l, top, z], finish)
  }
  if (kind === 'n') return strip(x - w / 2, x + w / 2, y, y + high, 0.02, '#23211f')
  k.box(x, y + high / 2, 0.02, w + 0.12, high + 0.12, 0.07, kind === 'g' ? door : paint)
  if (kind === 'g') {
    for (let i = 1; i < 6; i++)
      strip(x - w / 2, x + w / 2, y + (i * high) / 6 - 0.012, y + (i * high) / 6 + 0.012, 0.058, iron)
    return
  }
  if (kind === 'd') {
    strip(x - w / 2, x + w / 2, y, y + high, 0.058, door)
    strip(x - w * 0.3, x + w * 0.3, y + high * 0.62, y + high * 0.88, 0.062, glass)
    k.box(x, y - 0.09, 0.25, w + 0.3, 0.18, 0.5, stone)
    return
  }
  const bar = h.bar ?? 0.07,
    each = (w - bar * (lights - 1)) / lights,
    cut = kind === 'w' && high > 1.7 ? [0, high * 0.68] : [0]
  for (let i = 0; i < lights; i++) {
    const l = x - w / 2 + i * (each + bar)
    cut.forEach((from, j) => {
      const low = y + from + (kind === 'p' ? 0.18 : 0),
        top = j === cut.length - 1 ? y + high : y + cut[j + 1] - bar
      strip(l, l + each, low, top, 0.058, glass)
      const [across, down] = kind === 'w' ? (h.panes ?? [1, 1]) : [1, 1],
        rows = cut.length > 1 && j ? Math.max(1, Math.round(down / 2)) : down
      for (let n = 1; n < across; n++) {
        const at = l + (n * each) / across
        strip(at - 0.011, at + 0.011, low, top, 0.061, paint)
      }
      for (let n = 1; n < rows; n++) {
        const at = low + (n * (top - low)) / rows
        strip(l, l + each, at - 0.011, at + 0.011, 0.061, paint)
      }
    })
  }
  if (kind === 'w' && h.sill) k.box(x, y - 0.1, 0.05, w + 0.24, 0.09, 0.14, paintOf(h.sill).tint)
}

/** A pitched roof on a rectangle with its soffits, gutters and gables. */
export function pitch(k: Kit, r: Roof, h: House, dormers: Dormer[] = []) {
  const [u0, u1, v0, v1] = r.at,
    trim = h.trim ?? joinery,
    w = (r.turn ? v1 - v0 : u1 - u0) / 2,
    d = (r.turn ? u1 - u0 : v1 - v0) / 2,
    [far, near] = typeof r.eaves === 'number' ? [r.eaves, r.eaves] : r.eaves,
    zr = ((r.off ?? 0.5) - 0.5) * 2 * d,
    over = r.over ?? 0.35,
    cover = paintOf(r.cover ?? h.cover).tint
  // The frame of a turned roof runs from the higher v to the lower.
  const ends = (r.hips ?? [0, 0]).map((hip, i) => ({ hip, lights: r.lights?.[i] ?? [] }))
  if (r.turn) ends.reverse()
  k.at((u0 + u1) / 2, 0, (v0 + v1) / 2, r.turn ? Math.PI / 2 : 0, () => {
    const slopes = [-1, 1].map((s) => {
      const eaves = s > 0 ? near : far,
        rise = (r.ridge - eaves) / (d - s * zr)
      return { s, rise, y: eaves - rise * over, z: s * (d + over) }
    })
    const out = ends.map(({ hip }) =>
        hip > 0 ? (over * slopes[1].rise * hip) / (r.ridge - near) : hip ? 0 : 0.16
      ),
      foot = ends.map((_, i) => w + out[i]),
      head = ends.map(({ hip }, i) => (hip > 0 ? w - hip : w + out[i]))
    for (const { s, y, z } of slopes) {
      const ring: P3[] = [
        [-foot[0], y, z],
        [foot[1], y, z],
        [head[1], r.ridge, zr],
        [-head[0], r.ridge, zr],
      ]
      sheet(k, s > 0 ? ring : [ring[1], ring[0], ring[3], ring[2]], cover)
      const under: P3[] = [
        [-foot[0], y - 0.02, s * (d - 0.02)],
        [foot[1], y - 0.02, s * (d - 0.02)],
        [foot[1], y - 0.02, z],
        [-foot[0], y - 0.02, z],
      ]
      sheet(k, s > 0 ? under : under.reverse(), trim)
      const [c, size] = [(foot[1] - foot[0]) / 2, foot[0] + foot[1]]
      k.box(c, y - 0.06, z, size, 0.13, 0.04, trim)
      k.box(c, y + 0.01, z + s * 0.06, size, 0.09, 0.1, iron)
    }
    ends.forEach(({ hip, lights }, i) => {
      const s = i ? 1 : -1
      if (hip > 0) {
        const [a, b] = slopes
        const end: P3[] = [
          [s * foot[i], b.y, b.z],
          [s * foot[i], a.y, a.z],
          [s * head[i], r.ridge, zr],
        ]
        sheet(k, s > 0 ? end : [end[1], end[0], end[2]], cover)
        k.box(s * foot[i], b.y - 0.04, (a.z + b.z) / 2, 0.1, 0.17, b.z - a.z, iron)
      }
      if (hip) return
      k.at(s * w, 0, 0, (s * Math.PI) / 2, () => {
        const [left, right] = s > 0 ? [near, far] : [far, near],
          low = Math.min(near, far),
          ring: Vec2[] = [
            [-d, low],
            [d, low],
            [d, right],
            [-s * zr, r.ridge],
            [-d, left],
          ]
        const corners = ring.filter((p, n) => n < 2 || n === 3 || p[1] > low + 0.01)
        plate(k, corners, 0, r.gable ?? h.upper ?? h.wall)
        if (r.timber) {
          studs(k, corners, r.timber, 0.55)
          k.box(0, low + 0.06, 0.03, 2 * d, 0.2, 0.07, r.timber)
        }
        for (const o of lights) opening(k, (o[1] - 0.5) * 2 * d, o[2], o, h)
        for (const t of [-1, 1]) {
          const eave = slopes.find((q) => q.s === -s * t)!
          beam(
            k,
            [t * (d + over), eave.y - 0.06, 0.14],
            [-s * zr, r.ridge - 0.09, 0.14],
            0.19,
            0.05,
            r.timber ?? trim
          )
        }
      })
    })
    k.rod(-head[0], r.ridge + 0.02, zr, head[1], r.ridge + 0.02, zr, 0.09, cover, 5)
    for (const { side, at, w: wide, h: high = 1.1, up = 0.5, hat, wall } of dormers) {
      const { rise } = slopes[side > 0 ? 1 : 0],
        eaves = side > 0 ? near : far,
        z = side * (d - up / rise)
      const x = r.turn ? w - at : at - w
      k.at(x, 0, z, side > 0 ? 0 : Math.PI, () =>
        dormer(
          k,
          {
            w: wide,
            low: eaves + up,
            top: eaves + up + high + 0.18,
            pitch: rise,
            side: paintOf(wall ?? h.cover).tint,
            roof: hat ? cover : 'matte:#5c6064',
            over: 0.14,
            hat,
            trim,
          },
          () =>
            opening(
              k,
              0,
              eaves + up + 0.1,
              ['w', 0, 0, wide - 0.34, high, Math.max(1, Math.round(wide / 0.65))],
              h
            )
        )
      )
    }
  })
}

/** The frame of a house: corner 0 of its outline, turned to the longest wall. */
export function houseYaw({ points }: Feature) {
  const sides = points.map((a, i) => [a, points[(i + 1) % points.length]] as const)
  const [a, b] = sides.reduce((p, q) => (length(...q) > length(...p) ? q : p))
  return yawOf(a, b)
}
export const inHouse = (k: Kit, site: Feature, paint: (local: Vec2[]) => void) => {
  const yaw = houseYaw(site),
    [x, z] = site.points[0],
    [c, s] = [Math.cos(yaw), Math.sin(yaw)]
  const local = site.points.map(([X, Z]): Vec2 => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c])
  k.at(x, 0, z, yaw, () => paint(local))
}

const usualRow = (w: number, { step, w: wide, lights, rows }: House['usual'], high: number): Open[] => {
  if (w < wide + 0.7) return []
  const n = Math.max(1, Math.floor((w - 0.5) / step))
  return rows
    .filter(([sill, size]) => sill + size < high - 0.05)
    .flatMap(([sill, size]) =>
      Array.from({ length: n }, (_, i): Open => ['w', (i + 0.5) / n, sill, wide, size, lights])
    )
}

/** Draw a house on its mapped outline, in the frame of a block's mass(). */
export function house(k: Kit, site: Feature, h: House) {
  walls(k, site, h.eaves, (elevation, base, i) => {
    const { w } = elevation,
      side = h.sides?.[i] ?? {},
      high = side.high ?? (side.top ? Math.min(...side.top.map(([, y]) => y)) : h.eaves),
      lower = side.wall ?? h.wall,
      upper = side.upper ?? (side.wall ? undefined : h.upper),
      split = upper && h.split && h.split < high ? h.split : high
    panel(k, -w / 2, w / 2, base, split, 0, paintOf(lower))
    if (split < high) panel(k, -w / 2, w / 2, split, high, 0.03, paintOf(upper!))
    // The rest of a sloping top stands on the level part.
    if (side.top)
      plate(
        k,
        [
          [-w / 2, high],
          [w / 2, high],
          ...side.top
            .filter(([, y]) => y > high + 0.01)
            .map(([t, y]): Vec2 => [(t - 0.5) * w, y])
            .reverse(),
        ],
        split < high ? 0.03 : 0,
        upper ?? lower
      )
    if (h.band && h.split && h.split < high) k.box(0, h.split, 0.02, w + 0.06, 0.14, 0.1, paintOf(h.band).tint)
    for (const o of side.open ?? usualRow(w, h.usual, high)) {
      const x = (o[1] - 0.5) * w,
        door = o[0] !== 'w' && o[2] < 0.3
      opening(k, x, door ? threshold(k, site, elevation, x) + 0.1 : o[2], o, h)
    }
    side.draw?.(k, w, base)
  })
  inHouse(k, site, (local) => {
    h.roofs.forEach((r, i) =>
      pitch(
        k,
        r,
        h,
        h.dormers?.filter((d) => d.roof === i)
      )
    )
    for (const [y, finish, ...corners] of h.lids ?? [])
      plane(
        k,
        corners.map((c): P3 => (typeof c === 'number' ? [local[c][0], y, local[c][1]] : c)),
        paintOf(finish).tint
      )
    for (const [[u, top, v], eaves, ...corners] of h.caps ?? []) {
      const rim = corners.map(
        (i): P3 => [u + (local[i][0] - u) * 1.12, eaves - 0.08, v + (local[i][1] - v) * 1.12]
      )
      rim.slice(1).forEach((p, i) => plane(k, [rim[i], p, [u, top, v]], paintOf(h.cover).tint))
    }
    for (const [a, b, low, high, open = [], wall] of h.inner ?? []) {
      const w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        panel(k, -w / 2, w / 2, low, high, 0, paintOf(wall ?? h.upper ?? h.wall))
        for (const o of open) opening(k, (o[1] - 0.5) * w, o[2], o, h)
      })
    }
    for (const [u, v, top, pots, turn] of h.stacks ?? []) {
      // The foot of a stack starts inside the roof.
      const from = Math.min(top - 1.6, h.eaves + 0.3)
      k.at(u, 0, v, turn ? Math.PI / 2 : 0, () => stack(k, 0, 0, from, top, coat(red).tint, pots))
    }
    h.extra?.(k)
  })
}

/** A glazed canted bay on the current wall, from its foot to a flat lead top. */
export function canted(
  k: Kit,
  x: number,
  h: House,
  size: { w: number; out: number; foot: number; top: number }
) {
  const { w, out, foot, top } = size,
    front = w - 1.2 * out
  const ring: Vec2[] = [
    [-w / 2, 0],
    [-front / 2, out],
    [front / 2, out],
    [w / 2, 0],
  ]
  ring.slice(1).forEach((b, i) => {
    const a = ring[i],
      wide = length(a, b)
    k.at(x + (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      panel(k, -wide / 2, wide / 2, foot, top, 0, paintOf(h.wall))
      const open = wide - 0.3
      opening(k, 0, 0.75, ['w', 0, 0, open, top - 1.05, Math.max(1, Math.round(open / 0.62))], h)
    })
  })
  plane(
    k,
    ring.map(([u, v]): P3 => [x + u * 1.05, top + 0.02, v * 1.08]),
    'matte:#6d7072'
  )
}

/** Dark joints between upright boards on the current wall. */
export function boards(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  gap = 0.3,
  tint = '#5d5954'
) {
  const n = Math.max(1, Math.round((x1 - x0) / gap))
  for (let i = 1; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / n
    k.tri([x - 0.012, y0, z], [x + 0.012, y0, z], [x + 0.012, y1, z], tint)
    k.tri([x - 0.012, y0, z], [x + 0.012, y1, z], [x - 0.012, y1, z], tint)
  }
}
