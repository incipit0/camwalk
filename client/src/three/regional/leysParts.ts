import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { lid, pitch } from './groveJudgeParts'
import { block, curve, deck, face, onSide, rect, soffit, spandrel } from './judgeParts'
import { sheet, type P3 } from './placeParts'

// Walls, windows and roofs of the Leys School, the south side of Peterhouse and
// the James Dyson Building. A building is a list of wings, each with four
// corners, four sides and a roof. Local +X runs from left to right along a wall
// as seen from outdoors and +Z faces outdoors. Heights are above the building's
// floor level, and few finishes serve the whole school.
export const red = 'brick:#b08d80',
  dress = 'stone:#e8d6b0',
  slate = 'slate:#8d959d',
  tile = 'slate:#a9806f',
  buff = 'stock:#ecd9ae',
  white = '#ece8dd',
  dark = '#33383c',
  felt = 'matte:#74777a',
  lead = 'metal:#8f979c',
  zinc = 'metal:#b4babd'
const panes = ['glass:#3c4752', 'glass:#4b5864']

export type Light = {
  /** Sill, height and width of each opening. */
  y: number
  h: number
  w: number
  /** Middles of the openings, or how many equal bays fill the wall. */
  at: number | number[]
  /** Upright lights between mullions, and cross bars as shares of the height. */
  lights?: number
  rails?: number[]
  /** Glazing bars of a sash: columns and rows across the whole opening. */
  sash?: Vec2
  /** Height of an arched head. A pointed arch when it is over half the width. */
  rise?: number
  /** False leaves out the stone round the opening. */
  plain?: boolean
  bars?: string
  depth?: number
}
export type Skin = {
  wall: string
  /** Stone of the bands, sills and surrounds. */
  dress?: string
  /** Stone courses as pairs of level and height. */
  bands?: Vec2[]
  bars?: string
  seed?: number
}

/** Middles of n equal bays, with a margin at both ends. */
export const bays = (x: number, X: number, n: number) =>
  Array.from({ length: n }, (_, i) => x + ((X - x) * (i + 0.5)) / n)

/** A two-centred arch from left to right. */
function pointed(x: number, spring: number, half: number, rise: number, n: number): Vec2[] {
  const r = (half * half + rise * rise) / (2 * half),
    end = Math.asin(rise / r),
    left = Array.from({ length: n / 2 + 1 }, (_, i): Vec2 => {
      const t = (end * i) / (n / 2)
      return [x - half + r - r * Math.cos(t), spring + r * Math.sin(t)]
    })
  return [
    ...left,
    ...left
      .slice(0, -1)
      .reverse()
      .map(([u, v]): Vec2 => [2 * x - u, v]),
  ]
}
const arch = (x: number, spring: number, half: number, rise: number) =>
  rise > half ? pointed(x, spring, half, rise, 8) : curve(x, spring, half, rise, 8)

/** Flat strip that follows an arch at a small distance before the wall. */
function hood(k: Kit, inner: Vec2[], outer: Vec2[], z: number, finish: string) {
  inner.slice(1).forEach((b, i) => {
    const corners = [inner[i], b, outer[i + 1], outer[i]].map(([x, y]): P3 => [x, y, z])
    face(k, corners, finish)
  })
}

function opening(k: Kit, x: number, o: Light, skin: Skin, seed: number) {
  const { y, h, w, rise = 0, lights = 1, rails = [], depth = 0.16 } = o,
    l = x - w / 2,
    r = x + w / 2,
    top = y + h,
    spring = top - rise,
    stone = skin.dress ?? dress,
    lining = o.plain ? skin.wall : stone,
    bars = o.bars ?? skin.bars ?? stone,
    back = -depth
  for (const [q, s] of [
    [l, 1],
    [r, -1],
  ]) {
    const jamb: P3[] = [
      [q, y, 0],
      [q, y, back],
      [q, spring, back],
      [q, spring, 0],
    ]
    face(k, s > 0 ? jamb : jamb.reverse(), lining)
  }
  const head: Vec2[] = rise
    ? arch(x, spring, w / 2, rise)
    : [
        [l, top],
        [r, top],
      ]
  if (rise) spandrel(k, head, top, 0, skin.wall)
  soffit(k, head, 0, back, lining)
  if (y < 5) block(k, [l - 0.08, r + 0.08], [y - 0.12, y], [back, 0.07], stone, 'ftlr')
  else rect(k, l - 0.08, r + 0.08, y - 0.12, y, 0.03, stone)
  if (!o.plain) {
    const e = Math.min(0.17, w * 0.16)
    for (const [a, b, s] of [
      [l - e, l, -1],
      [r, r + e, 1],
    ]) {
      rect(k, a, b, y, spring, 0.022, stone)
      // Longer blocks bond into the brickwork at every other course.
      const n = Math.max(1, Math.round((spring - y) / 0.8))
      for (let i = 0; i < n; i++) {
        const v = y + ((i + 0.25) * (spring - y)) / n
        rect(k, s < 0 ? a - e * 0.7 : b, s < 0 ? a : b + e * 0.7, v, v + 0.34, 0.022, stone)
      }
    }
    if (rise) hood(k, head, arch(x, spring, w / 2 + e, rise + e), 0.03, stone)
    else rect(k, l - e, r + e, top, top + 0.24, 0.022, stone)
  }
  rect(k, l, r, y, top, back, panes[seed % 2])
  if (seed % 5 === 2) rect(k, l, r, top - h * 0.34, top, back + 0.014, '#cbc5b4')
  const bar = bars === white || bars === dark ? 0.05 : 0.1,
    front: Vec2 = [back, bar > 0.06 ? back + 0.09 : back + 0.04]
  for (let i = 1; i < lights; i++) {
    const c = l + (w * i) / lights
    block(k, [c - bar / 2, c + bar / 2], [y, top - (rise ? 0.15 : 0)], front, bars, 'flr')
  }
  for (const t of rails) block(k, [l, r], [y + h * t - bar / 2, y + h * t + bar / 2], front, bars, 'ft')
  // Small arches close each light below a traceried head.
  if (rise && lights > 1) {
    const half = w / lights / 2
    for (let i = 0; i < lights; i++) {
      const c = l + half * (2 * i + 1)
      hood(
        k,
        arch(c, spring - 0.05, half - 0.05, half * 1.15),
        arch(c, spring - 0.05, half, half * 1.15 + 0.08),
        front[1],
        bars
      )
    }
  }
  if (o.sash) {
    const [n, m] = o.sash,
      z = back + 0.03
    for (let i = 0; i <= n; i++) {
      const c = l + (w * i) / n,
        t = i % n ? 0.018 : 0.06
      rect(k, Math.max(l, c - t), Math.min(r, c + t), y, top, z, white)
    }
    for (let i = 0; i <= m; i++) {
      const v = y + (h * i) / m,
        t = i % m ? (2 * i === m ? 0.04 : 0.018) : 0.06
      rect(k, l, r, Math.max(y, v - t), Math.min(top, v + t), z + 0.008, white)
    }
  }
}

/** A wall with its rows of openings listed upwards. Rows may not overlap in height. */
export function elevation(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, rows: Light[], skin: Skin) {
  const placed = rows.map((row) => ({
    ...row,
    mids: typeof row.at === 'number' ? bays(x + 0.5, X - 0.5, row.at) : row.at,
  }))
  let from = y
  placed.forEach((row, j) => {
    const top = row.y + row.h
    rect(k, x, X, from, row.y, 0, skin.wall)
    let edge = x
    row.mids.forEach((c, i) => {
      rect(k, edge, c - row.w / 2, row.y, top, 0, skin.wall)
      opening(k, c, row, skin, (skin.seed ?? 0) + i * 3 + j * 7 + ((i * i) % 5))
      edge = c + row.w / 2
    })
    rect(k, edge, X, row.y, top, 0, skin.wall)
    from = top
  })
  rect(k, x, X, from, Y, 0, skin.wall)
  for (const [low, high] of skin.bands ?? []) {
    if (low < y || low + high > Y + 0.01) continue
    const row = placed.find((r) => r.y - 0.12 < low + high && r.y + r.h > low)
    let edge = x
    for (const c of row?.mids ?? []) {
      rect(k, edge, c - row!.w / 2, low, low + high, 0.014, skin.dress ?? dress)
      edge = c + row!.w / 2
    }
    rect(k, edge, X, low, low + high, 0.014, skin.dress ?? dress)
  }
}

export type Roof = {
  finish: string
  /** Distance of each hip from its end along the ridge. Zero gives a gable. */
  hips?: Vec2
  /** Overhang at the eaves. */
  over?: number
  /** Raised stone along the gables, or a plain verge. */
  cope?: string | false
  ridge?: string
  gutter?: string | false
}
export type Side = {
  rows?: Light[]
  /** Foot of a wall that starts above a lower roof. */
  from?: number
  /** Openings in the gable above the eaves are drawn by hand here. */
  paint?: (w: number, base: number) => void
  /** One tall opening that reaches up into the gable. */
  tall?: Light
  bands?: Vec2[]
}
export type Wing = {
  /** Corners in the order of the map outline. The first side faces out from a to b. */
  at: [Vec2, Vec2, Vec2, Vec2]
  eaves: number
  /** Left out for a flat roof. */
  ridge?: number
  /** The ridge runs beside the first side, or beside the second. */
  along?: 0 | 1
  sides: (Side | number | null)[]
  skin: Skin
  roof?: Roof
  /** Height of a flat roof's parapet. */
  parapet?: number
}

/** Flat-roofed volume over any map outline. Sides follow the edges of the outline. */
export function volume(
  k: Kit,
  site: Feature,
  ring: Vec2[],
  top: number,
  sides: (Side | number | null)[],
  skin: Skin,
  {
    cap = skin.dress ?? dress,
    roof = felt,
    parapet = 0.3,
  }: { cap?: string; roof?: string; parapet?: number } = {}
) {
  const level = foundationLevel(site)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      side = sides[i]
    if (side === null || side === undefined) return
    const { rows = [], from, paint, bands }: Side = typeof side === 'number' ? { from: side } : side,
      base = from ?? foot(k, a, b, level)
    onSide(k, a, b, (w) => {
      elevation(k, [0, w], [base, top], rows, {
        ...skin,
        bands: bands ?? skin.bands,
        seed: (skin.seed ?? 0) + i * 11,
      })
      block(k, [-0.03, w + 0.03], [top, top + 0.1], [-0.3, 0.06], cap, 'ftbu')
      if (parapet) rect2(k, w, top - parapet, top, -0.29, skin.wall)
      paint?.(w, base)
    })
  })
  lid(k, ring, top - parapet, roof)
}

/** Volume under one slope, low along its first side and high along its third. */
export function lean(
  k: Kit,
  site: Feature,
  at: [Vec2, Vec2, Vec2, Vec2],
  [low, high]: Vec2,
  sides: (Side | number | null)[],
  skin: Skin,
  roof: string
) {
  const level = foundationLevel(site)
  at.forEach((a, i) => {
    const b = at[(i + 1) % 4],
      side = sides[i]
    if (side === null || side === undefined) return
    const { rows = [], from, paint }: Side = typeof side === 'number' ? { from: side } : side,
      base = from ?? foot(k, a, b, level),
      top = i === 2 ? high : low
    onSide(k, a, b, (w) => {
      elevation(k, [0, w], [base, top], rows, { ...skin, seed: (skin.seed ?? 0) + i * 11 })
      if (i % 2) {
        const [l, r] = i === 1 ? [low, high] : [high, low],
          corners: P3[] =
            i === 1
              ? [
                  [0, low, 0],
                  [w, low, 0],
                  [w, high, 0],
                ]
              : [
                  [0, low, 0],
                  [w, low, 0],
                  [0, high, 0],
                ]
        face(k, corners, skin.wall)
        k.rod(-0.1, l + 0.04, 0.03, w + 0.1, r + 0.04, 0.03, 0.09, skin.dress ?? dress, 4)
      } else k.box(w / 2, top + 0.02, 0.1, w + 0.2, 0.16, 0.24, skin.dress ?? dress)
      paint?.(w, base)
    })
  })
  const edge = (p: Vec2, y: number): P3 => [p[0], y + 0.08, p[1]]
  pitch(k, [edge(at[0], low), edge(at[1], low), edge(at[2], high), edge(at[3], high)], roof)
}

/** Foot of a wall between two map points, relative to the floor. */
const foot = (k: Kit, a: Vec2, b: Vec2, level: number) =>
  k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base

export function wing(k: Kit, site: Feature, { at, eaves, ridge, along = 0, sides, skin, ...o }: Wing) {
  const level = foundationLevel(site),
    pitched = ridge !== undefined,
    hips = o.roof?.hips ?? [0, 0],
    top = pitched ? eaves : eaves + (o.parapet ?? 0.35)
  at.forEach((a, i) => {
    const b = at[(i + 1) % 4],
      side = sides[i]
    if (side === null || side === undefined) return
    const { rows = [], from, paint, tall, bands }: Side = typeof side === 'number' ? { from: side } : side
    const ground = from ?? foot(k, a, b, level),
      coat = { ...skin, bands: bands ?? skin.bands, seed: (skin.seed ?? 0) + i * 11 }
    // Gables are the two ends across the ridge.
    const end = pitched && i % 2 !== along && !hips[i === 1 || i === 2 ? 1 : 0]
    onSide(k, a, b, (w) => {
      if (end && ridge !== undefined) gableWall(k, w, [ground, eaves], ridge, rows, coat, tall)
      else elevation(k, [0, w], [ground, top], rows, coat)
      paint?.(w, ground)
    })
  })
  if (pitched) roofOver(k, at, eaves, ridge, along, o.roof ?? { finish: slate }, skin)
  else {
    deck(k, at, eaves, o.roof?.finish ?? felt)
    if (o.parapet !== 0)
      at.forEach((a, i) => {
        if (sides[i] !== null)
          onSide(k, a, at[(i + 1) % 4], (w) => {
            block(k, [-0.03, w + 0.03], [top, top + 0.09], [-0.3, 0.05], skin.dress ?? dress, 'ftbu')
            rect2(k, w, eaves, top, -0.28, skin.wall)
          })
      })
  }
}
/** The back of a parapet, seen from above. */
function rect2(k: Kit, w: number, y: number, Y: number, z: number, finish: string) {
  face(
    k,
    [
      [w, y, z],
      [0, y, z],
      [0, Y, z],
      [w, Y, z],
    ],
    finish
  )
}

/** End wall with its gable. A tall opening may cross the level of the eaves. */
export function gableWall(
  k: Kit,
  w: number,
  [y, eaves]: Vec2,
  apex: number,
  rows: Light[],
  skin: Skin,
  tall?: Light
) {
  const slope = (apex - eaves) / (w / 2),
    at = (x: number) => eaves + slope * Math.min(x, w - x)
  if (!tall) {
    elevation(k, [0, w], [y, eaves], rows, skin)
    face(
      k,
      [
        [0, eaves, 0],
        [w, eaves, 0],
        [w / 2, apex, 0],
      ],
      skin.wall
    )
    return
  }
  // Openings in the middle stay in one strip with the tall one.
  const mids = rows.filter((row) => middle(row, w)),
    half = Math.max(tall.w, ...mids.map((row) => row.w)) / 2 + 0.35,
    [l, r] = [w / 2 - half, w / 2 + half],
    head = Math.min(tall.y + tall.h + 0.02, at(l)),
    beside = (from: number, to: number) =>
      rows
        .filter((row) => !middle(row, w))
        .map((row) => ({ ...row, at: (row.at as number[]).filter((x) => x > from && x < to) }))
  elevation(k, [0, l], [y, eaves], beside(0, l), skin)
  elevation(k, [r, w], [y, eaves], beside(r, w), skin)
  elevation(k, [l, r], [y, head], [...mids, { ...tall, at: [w / 2] }], {
    ...skin,
    bands: skin.bands?.filter(([v]) => v < tall.y),
  })
  const wall = (corners: Vec2[]) =>
    face(
      k,
      corners.map(([u, v]): P3 => [u, v, 0]),
      skin.wall
    )
  wall([
    [0, eaves],
    [l, eaves],
    [l, at(l)],
  ])
  wall([
    [r, eaves],
    [w, eaves],
    [r, at(r)],
  ])
  wall([
    [l, head],
    [r, head],
    [r, at(r)],
    [w / 2, apex],
    [l, at(l)],
  ])
}
const middle = ({ at }: Light, w: number) =>
  typeof at !== 'number' && at.length === 1 && Math.abs(at[0] - w / 2) < 0.3

/** Roof over four corners, with its ridge beside the first or second side. */
export function roofOver(
  k: Kit,
  at: Vec2[],
  eaves: number,
  ridge: number,
  along: 0 | 1,
  { finish, hips = [0, 0], over = 0.22, cope = dress, ridge: crest, gutter = dark }: Roof,
  skin?: Skin
) {
  const [a, b, c, d] = along ? [at[1], at[2], at[3], at[0]] : at
  const x = (a[0] + b[0] + c[0] + d[0]) / 4,
    z = (a[1] + b[1] + c[1] + d[1]) / 4,
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    deep = Math.hypot(c[0] - b[0], c[1] - b[1])
  k.at(x, 0, z, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    const w = len / 2,
      h = deep / 2,
      slope = (ridge - eaves) / h,
      drop = eaves - slope * over,
      out = h + over,
      ends = hips.map((hip) => w + (hip ? over : 0)),
      [l, r] = hips.map((hip) => w - hip)
    for (const s of [-1, 1]) {
      const corners: P3[] = [
        [-ends[0], drop, s * out],
        [ends[1], drop, s * out],
        [r, ridge, 0],
        [-l, ridge, 0],
      ]
      sheet(k, s > 0 ? corners : [corners[1], corners[0], corners[3], corners[2]], finish)
      if (gutter)
        k.box((ends[1] - ends[0]) / 2, drop - 0.03, s * (out + 0.03), ends[0] + ends[1], 0.14, 0.12, gutter)
      if (over > 0.3)
        k.at(0, 0, 0, 0, () => {
          const under: P3[] = [
            [-ends[0], drop - 0.02, s * out],
            [ends[1], drop - 0.02, s * out],
            [ends[1], drop - 0.02, s * h],
            [-ends[0], drop - 0.02, s * h],
          ]
          face(k, s > 0 ? under.reverse() : under, white)
        })
    }
    hips.forEach((hip, i) => {
      const s = i ? 1 : -1
      if (hip) {
        sheet(
          k,
          [
            [s * ends[i], drop, s * out],
            [s * ends[i], drop, -s * out],
            [s * (w - hip), ridge, 0],
          ],
          finish
        )
        if (gutter) k.box(s * (ends[i] + 0.03), drop - 0.03, 0, 0.12, 0.14, 2 * out, gutter)
      } else if (cope) copes(k, s * (w - 0.14), h, eaves, ridge, cope)
    })
    k.rod(-l, ridge + 0.02, 0, r, ridge + 0.02, 0, 0.1, crest ?? finish, 6)
  })
}

/** Raised stone along both slopes of a gable whose wall crosses the ridge at x. */
function copes(k: Kit, x: number, h: number, eaves: number, ridge: number, finish: string) {
  const pitch = Math.atan2(ridge - eaves, h),
    run = Math.hypot(ridge - eaves, h)
  for (const s of [-1, 1]) {
    k.box(x, (eaves + ridge) / 2 + 0.12, (s * h) / 2, 0.36, 0.26, run + 0.12, finish, s * pitch)
    k.box(x, eaves + 0.02, s * (h + 0.06), 0.38, 0.5, 0.42, finish)
  }
  k.box(x, ridge + 0.32, 0, 0.3, 0.5, 0.3, finish)
}

export type Cross = {
  /** Middle, width, foot of the slopes and top. */
  x: number
  w: number
  y: number
  apex: number
  /** The main roof behind: level at the wall and rise for each metre back. */
  eaves: number
  slope: number
  /** Distance of the front behind the wall. */
  back?: number
  finish: string
  wall?: string
  cope?: string | false
}
/** A gable that stands on a wall or a roof slope, with its own small roof. */
export function crossGable(
  k: Kit,
  { x, w, y, apex, eaves, slope, back = 0, finish, wall, cope = dress }: Cross
) {
  const z = -back,
    l = x - w / 2,
    r = x + w / 2,
    low = Math.min(z, -(y - eaves) / slope),
    high = -(apex - eaves) / slope
  if (wall)
    face(
      k,
      [
        [l, y, z],
        [r, y, z],
        [x, apex, z],
      ],
      wall
    )
  sheet(
    k,
    [
      [l, y, low],
      [l, y, z],
      [x, apex, z],
      [x, apex, high],
    ],
    finish
  )
  sheet(
    k,
    [
      [r, y, z],
      [r, y, low],
      [x, apex, high],
      [x, apex, z],
    ],
    finish
  )
  if (y > eaves + slope * back + 0.02)
    for (const [q, s] of [
      [l, -1],
      [r, 1],
    ]) {
      const foot = eaves + slope * back,
        cheek: P3[] = [
          [q, foot, z],
          [q, y, z],
          [q, y, low],
        ]
      face(k, s > 0 ? cheek.reverse() : cheek, wall ?? lead)
    }
  if (!cope) return
  const pitch = Math.atan2(apex - y, w / 2),
    run = Math.hypot(apex - y, w / 2)
  for (const s of [-1, 1])
    k.box(x + (s * w) / 4, (y + apex) / 2 + 0.08, z - 0.05, run + 0.1, 0.2, 0.3, cope, 0, 0, -s * pitch)
  k.box(x, apex + 0.26, z - 0.05, 0.16, 0.5, 0.16, cope)
}

/** Dormer with one window under a small gabled or hipped roof. */
export function dormer(
  k: Kit,
  x: number,
  [w, h]: Vec2,
  roof: Pick<Cross, 'eaves' | 'slope' | 'finish'> & {
    back: number
    paint?: string
    lights?: number
    rise?: number
  }
) {
  const foot = roof.eaves + roof.slope * roof.back,
    y = foot + h,
    z = -roof.back,
    paint = roof.paint ?? white
  crossGable(k, { ...roof, x, w: w + 0.3, y, apex: y + (roof.rise ?? w * 0.42), wall: paint, cope: false })
  rect(k, x - w / 2 - 0.15, x + w / 2 + 0.15, foot, y, z, paint)
  const l = x - w / 2 + 0.06,
    r = x + w / 2 - 0.06,
    n = roof.lights ?? 2
  rect(k, l, r, foot + 0.12, y - 0.08, z + 0.012, panes[Math.round(x) & 1])
  for (let i = 1; i < n; i++) {
    const c = l + ((r - l) * i) / n
    rect(k, c - 0.03, c + 0.03, foot + 0.12, y - 0.08, z + 0.024, paint)
  }
  rect(k, l, r, foot + h * 0.55, foot + h * 0.55 + 0.04, z + 0.026, paint)
}

/** Rooflights in the slope behind the present wall, each w by h, from a distance behind it. */
export function rooflights(k: Kit, at: number[], [w, h]: Vec2, eaves: number, slope: number, back: number) {
  for (const x of at) {
    const spot = (u: number, d: number, up: number): P3 => [u, eaves + slope * (back + d) + up, -back - d]
    for (const [e, up, finish] of [
      [0.08, 0.05, dark],
      [0, 0.07, panes[0]],
    ] as const)
      sheet(
        k,
        [
          spot(x - w / 2 - e, -e, up),
          spot(x + w / 2 + e, -e, up),
          spot(x + w / 2 + e, h + e, up),
          spot(x - w / 2 - e, h + e, up),
        ],
        finish
      )
  }
}

/** Battlements along the top of a wall: merlons with stone caps. */
export function merlons(
  k: Kit,
  [x, X]: Vec2,
  y: number,
  {
    wall,
    cap = dress,
    pitch = 1.5,
    high = 0.55,
    deep = 0.3,
  }: { wall: string; cap?: string; pitch?: number; high?: number; deep?: number }
) {
  const n = Math.max(1, Math.round((X - x) / pitch)),
    step = (X - x) / n
  block(k, [x, X], [y, y + 0.1], [-deep, 0.04], cap, 'ftb')
  for (let i = 0; i < n; i++) {
    const c = x + step * (i + 0.5),
      half = step * 0.29
    block(k, [c - half, c + half], [y + 0.1, y + high], [-deep, 0], wall, 'flrb')
    block(k, [c - half - 0.03, c + half + 0.03], [y + high, y + high + 0.1], [-deep - 0.03, 0.04], cap, 'flrtb')
  }
}

/** Upright prism over a map or local outline in the order of a map ring. */
export function prism(k: Kit, ring: Vec2[], [y, Y]: Vec2, finish: string, top?: string) {
  ring.forEach((a, i) => onSide(k, a, ring[(i + 1) % ring.length], (w) => rect(k, 0, w, y, Y, 0, finish)))
  if (top) deck(k, ring, Y, top)
}
/** Regular outline round a point, in the order of a map ring. */
export const polygon = (x: number, z: number, r: number, n = 8, turn = Math.PI / 8): Vec2[] =>
  Array.from({ length: n }, (_, i) => {
    const t = turn - (i * 2 * Math.PI) / n
    return [x + r * Math.cos(t), z + r * Math.sin(t)]
  })
/** Pointed roof over a regular outline. */
export function spire(k: Kit, ring: Vec2[], [x, z]: Vec2, y: number, apex: number, finish: string) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    sheet(
      k,
      [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [x, apex, z],
      ],
      finish
    )
  })
}

/** Chimney stack with a projecting cap and a row of pots along X. */
export function chimney(k: Kit, x: number, z: number, [y, top]: Vec2, wall: string, pots = 3, deep = 0.7) {
  const w = 0.3 + pots * 0.36
  k.box(x, (y + top) / 2, z, w, top - y, deep, wall)
  k.box(x, top - 0.3, z, w + 0.14, 0.16, deep + 0.14, wall)
  k.box(x, top + 0.05, z, w + 0.1, 0.12, deep + 0.1, dress)
  for (let i = 0; i < pots; i++)
    k.cyl(x + (i - (pots - 1) / 2) * 0.36, top + 0.32, z, 0.1, 0.13, 0.5, '#a8674e', 6)
}

/** Weathered buttress in two stages against a wall. */
export function buttress(k: Kit, x: number, w: number, d: number, [y, top]: Vec2, wall: string, cap = dress) {
  const step = y + (top - y) * 0.55
  block(k, [x - w / 2, x + w / 2], [y, step], [0, d], wall, 'flr')
  block(k, [x - w / 2, x + w / 2], [step, top], [0, d * 0.6], wall, 'flr')
  for (const [v, z, Z, s] of [
    [step, d * 0.6, d, 0.35],
    [top, 0, d * 0.6, 0.6],
  ]) {
    face(
      k,
      [
        [x - w / 2 - 0.02, v, Z + 0.03],
        [x + w / 2 + 0.02, v, Z + 0.03],
        [x + w / 2 + 0.02, v + s, z],
        [x - w / 2 - 0.02, v + s, z],
      ],
      cap
    )
    for (const [q, t] of [
      [x - w / 2, -1],
      [x + w / 2, 1],
    ]) {
      const side: P3[] = [
        [q, v, z],
        [q, v, Z],
        [q, v + s, z],
      ]
      face(k, t > 0 ? side.reverse() : side, wall)
    }
  }
}

/** Boarded door in a stone arch, in front of the wall. */
export function archDoor(k: Kit, x: number, y: number, w: number, h: number, paint: string, stone = dress) {
  const half = w / 2,
    rise = w * 0.42,
    inner = arch(x, y + h - rise, half, rise),
    outer = arch(x, y + h - rise, half + 0.26, rise + 0.26)
  for (const s of [-1, 1])
    rect(
      k,
      s < 0 ? x - half - 0.26 : x + half,
      s < 0 ? x - half : x + half + 0.26,
      y,
      y + h - rise,
      0.06,
      stone
    )
  hood(k, inner, outer, 0.06, stone)
  face(
    k,
    [[x - half, y] as Vec2, [x + half, y] as Vec2, ...[...inner].reverse()].map(([u, v]): P3 => [u, v, 0.03]),
    paint
  )
  for (let i = 1; i < 5; i++)
    rect(k, x - half + (w * i) / 5 - 0.01, x - half + (w * i) / 5 + 0.01, y, y + h - rise, 0.036, dark)
  block(k, [x - half - 0.2, x + half + 0.2], [y - 0.16, y], [0, 0.42], stone, 'flrt')
}

/** Plain glazed double door with a flat hood. */
export function hallDoor(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: string,
  hoodFinish?: string
) {
  rect(k, x - w / 2 - 0.08, x + w / 2 + 0.08, y, y + h + 0.08, 0.02, frame)
  for (const s of [-1, 1]) {
    const c = x + (s * w) / 4
    rect(k, c - w / 4 + 0.05, c + w / 4 - 0.05, y + 0.15, y + h - 0.05, 0.034, panes[0])
  }
  block(k, [x - w / 2 - 0.15, x + w / 2 + 0.15], [y - 0.15, y], [0, 0.6], 'portland:#cfcabd', 'flrt')
  if (hoodFinish)
    block(k, [x - w / 2 - 0.4, x + w / 2 + 0.4], [y + h + 0.2, y + h + 0.38], [0, 1.1], hoodFinish, 'flrtu')
}

export type Bay = {
  /** Width of the front, depth, and width of each splayed side along the wall. */
  front: number
  deep: number
  cant: number
  rows: Light[]
  /** Lights of the splayed sides, by default one in each row. */
  sides?: Partial<Light>
  /** Steps of a corbel below, in metres down from the foot. */
  corbel?: number
}
/** Three-sided bay or oriel against a wall, from its foot to its top. */
export function canted(k: Kit, x: number, [y, Y]: Vec2, bay: Bay, skin: Skin, top: string | false = lead) {
  const { front, deep, cant, rows, sides, corbel } = bay
  const ring = (s: number): Vec2[] => [
    [x - (front / 2 + cant) * s, 0],
    [x - (front / 2) * s, deep * s],
    [x + (front / 2) * s, deep * s],
    [x + (front / 2 + cant) * s, 0],
  ]
  const at = ring(1)
  for (let i = 0; i < 3; i++)
    onSide(k, at[i], at[i + 1], (w) =>
      elevation(
        k,
        [0, w],
        [y, Y],
        rows.map((row) =>
          i === 1
            ? { ...row, at: [w / 2] }
            : { ...row, w: Math.min(0.55, w - 0.3), lights: 1, plain: true, at: [w / 2], ...sides }
        ),
        { ...skin, seed: i }
      )
    )
  if (top) deck(k, at, Y, top)
  if (!corbel) return
  const n = 6
  for (let i = 0; i < n; i++) {
    const s = 1 - ((i + 1) / (n + 1)) ** 1.4,
      line = ring(s),
      high = y - (corbel * i) / n,
      low = y - (corbel * (i + 1)) / n
    for (let j = 0; j < 3; j++) onSide(k, line[j], line[j + 1], (w) => rect(k, 0, w, low, high, 0, skin.wall))
    // The underside of the course above
    const outer = i ? ring(1 - (i / (n + 1)) ** 1.4) : at
    deck2(k, outer, high, skin.wall)
  }
}
/** Level sheet that faces down. */
function deck2(k: Kit, ring: Vec2[], y: number, finish: string) {
  face(k, ring.map(([x, z]): P3 => [x, y, z]).reverse(), finish)
}

/** Point between two others. */
export const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** Point at a distance from a towards b. */
export const step = (a: Vec2, b: Vec2, d: number): Vec2 => mix(a, b, d / Math.hypot(b[0] - a[0], b[1] - a[1]))
/** Level of the ground just outside a wall at x, relative to the floor. */
export const sill = (k: Kit, x: number, level: number) =>
  k.scope === 'building' ? 0 : k.ground(x, 0.35) - level
