import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'
import { eastBays, reach, shallow, westBays } from './places/plans/wychfieldGreenLane'
import { glass, hole, pierced, quad, type Hole } from './wychfieldParts'

// Roofs, dormers, vents and bays of the Green Lane ranges and Round Court A,
// Trinity Hall. Wall parts use the frame of a wall: X runs left to right as seen
// from outdoors and Z points outdoors. Roof parts use the frame of a range: X
// runs along the ridge from the street gable and Z to its east side.

export const brick = 'stock:#c9b5a0',
  tile = 'slate:#cc8a6e',
  terne = 'metal:#87929b',
  dark = 'metal:#3b4146',
  pale = 'portland:#d9d2c4',
  render = 'matte:#cdccc5'
const oaks = ['#8f887c', '#898276', '#938c80', '#8c8579'].map((c) => 'matte:' + c)
export const pitch = 1.33

/** Weathered oak in level boards. Neighbouring boards differ a little. */
export function boards(k: Kit, l: number, r: number, y: number, Y: number, z: number) {
  const n = Math.max(1, Math.round((Y - y) / 0.145)),
    h = (Y - y) / n
  for (let i = 0; i < n; i++)
    quad(k, l, r, y + i * h, y + (i + 1) * h, z, oaks[(i * 5 + ((i * i) >> 1)) % oaks.length])
}

/** Convex upright face. It keeps the courses of the wall below in line. */
export function upright(k: Kit, ring: Vec2[], finish: string, z = 0) {
  const [o, ...rest] = ring.map(([x, y]): P3 => [x, y, z])
  for (let i = 1; i < rest.length; i++) k.tri(o, rest[i - 1], rest[i], finish)
}

/** `wide` has an oak shutter between two lights, `half` has one beside a light. */
export type Lights = 'wide' | 'half' | 'pair' | 'one'
export function lights(k: Kit, h: Hole, kind: Lights, z = -0.1) {
  const n = { wide: 3, half: 2, pair: 2, one: 1 }[kind]
  glass(k, h, z, { tint: 'glass:#51626a', frame: dark, lights: n })
  if (kind === 'pair' || kind === 'one') return
  const w = (h.r - h.l) / n
  quad(k, h.l + w + 0.03, h.l + 2 * w - 0.03, h.y + 0.06, h.Y - 0.06, z + 0.04, 'matte:#aba08d')
}

type Dormer = {
  w?: number
  foot: number
  head: number
  front?: number
  /** Where the tiles meet the foot, then the head. */
  knee?: number
  back: number
}
/** Metal box dormer. Its frame splays in towards the window. */
export function dormer(
  k: Kit,
  x: number,
  { w = 1.9, foot, head, front = 0.04, knee = 0, back }: Dormer,
  kind: Lights = 'half'
) {
  const h = w / 2,
    o = { l: 0.15 - h, r: h - 0.15, y: foot + 0.12, Y: head - 0.17 },
    i = { l: 0.29 - h, r: h - 0.29, y: foot + 0.26, Y: head - 0.3 },
    deep = front - 0.26
  k.at(x, 0, 0, 0, () => {
    quad(k, -h, o.l, foot, head, front, terne)
    quad(k, o.r, h, foot, head, front, terne)
    quad(k, o.l, o.r, foot, o.y, front, terne)
    quad(k, o.l, o.r, o.Y, head, front, terne)
    const splay = (a: P3, b: P3, c: P3, d: P3) => {
      k.tri(a, b, c, terne)
      k.tri(a, c, d, terne)
    }
    splay([o.l, o.y, front], [i.l, i.y, deep], [i.l, i.Y, deep], [o.l, o.Y, front])
    splay([i.r, i.y, deep], [o.r, o.y, front], [o.r, o.Y, front], [i.r, i.Y, deep])
    splay([o.l, o.y, front], [o.r, o.y, front], [i.r, i.y, deep], [i.l, i.y, deep])
    splay([i.l, i.Y, deep], [i.r, i.Y, deep], [o.r, o.Y, front], [o.l, o.Y, front])
    lights(k, i, kind, deep)
    for (const s of [-1, 1]) {
      const [a, b, c, d]: P3[] = [
        [s * h, foot, front],
        [s * h, foot, knee],
        [s * h, head, back],
        [s * h, head, front],
      ]
      if (s > 0) splay(a, b, c, d)
      else splay(a, d, c, b)
      // Seams of the metal sheets
      for (const t of [0.36, 0.7]) {
        const end = knee + (back - knee) * t
        k.box(s * h, foot + (head - foot) * t, (front + end) / 2, 0.025, 0.025, front - end, terne)
      }
    }
    k.box(0, head + 0.02, (front + back) / 2 + 0.02, w + 0.08, 0.05, front - back + 0.08, terne)
  })
}

/** Tapered metal shaft on a ridge, louvres and a flat dark cap. The cap ends 1.4 m above the ridge. */
export function vent(k: Kit, x: number, ridge: number) {
  const face = (b: number, y: number, t: number, Y: number, finish: string) => {
    for (let i = 0; i < 4; i++)
      k.at(x, 0, 0, (i * Math.PI) / 2, () => {
        k.tri([-b, y, b], [b, y, b], [t, Y, t], finish)
        k.tri([-b, y, b], [t, Y, t], [-t, Y, t], finish)
      })
  }
  face(0.47, ridge - 0.65, 0.36, ridge + 0.82, 'metal:#a7afb4')
  k.box(x, ridge + 0.95, 0, 0.56, 0.3, 0.56, dark)
  const cap = 'metal:#2c3034',
    y = ridge + 1.08
  face(0.68, y, 0.12, ridge + 1.38, cap)
  k.box(x, y, 0, 1.34, 0.03, 1.34, cap)
}

/** Slope on one side of the ridge: distance of the eaves from it, and their height. */
export type Slope = [half: number, eaves: number]
/** Tiled roof with tight verges between two gables. */
export function gabledRoof(k: Kit, long: number, ridge: number, west: Slope, east: Slope, gutters = [1, 1]) {
  for (const [i, [half, eaves]] of [west, east].entries()) {
    const s = i ? 1 : -1,
      fall = (ridge - eaves) / half,
      z = s * (half + 0.08),
      y = eaves - 0.08 * fall,
      [l, r] = [-0.06, long + 0.06],
      run = Math.hypot(ridge - y, half + 0.08)
    // One lift of tiles at a time. On a longer slope, rounding can cost the
    // sheet a corner at the ridge.
    const lifts = Math.ceil(run / 2.7)
    for (let j = 0; j < lifts; j++) {
      const at = (x: number, n: number): P3 => [x, y + ((ridge - y) * n) / lifts, z * (1 - n / lifts)],
        ring = [at(l, j), at(r, j), at(r, j + 1), at(l, j + 1)]
      sheet(k, i ? ring : [ring[1], ring[0], ring[3], ring[2]], tile)
    }
    if (gutters[i]) k.box(long / 2, y - 0.03, s * (half + 0.07), long + 0.1, 0.1, 0.13, dark)
    // Pale edge tiles along both verges
    for (const x of [-0.05, long + 0.05])
      k.at(x, 0, 0, Math.PI / 2, () =>
        k.box(
          (-s * half) / 2,
          (ridge + y) / 2 - 0.05,
          0,
          run,
          0.1,
          0.09,
          'matte:#c3ad92',
          0,
          0,
          s * Math.atan(fall)
        )
      )
  }
  k.box(long / 2, ridge, 0, long + 0.14, 0.13, 0.3, terne)
}

type Level = [y: number, Y: number, finish: 'oak' | 'glass' | 'tile']
type Bay = {
  /** Projection and width. */
  p: number
  w?: number
  /** Side of the pale fin: 1 for the right. */
  fin: number
  top: number
  eaves: number
  /** Fall of the roof behind it, per metre. */
  fall?: number
  levels: Level[]
  /** Floor level of a door beside the fin. */
  floor?: number
}
/** Projecting bay with a pale fin on one side, under a thin oversailing hood. */
export function bay(k: Kit, x: number, { p, w = 3, fin, top, eaves, fall = pitch, levels, floor }: Bay) {
  const h = w / 2,
    door = floor === undefined ? 0 : 0.98,
    back = Math.min(0, (eaves - top - 0.17) / fall)
  k.at(x, 0, 0, 0, () => {
    const skin = (l: number, r: number, z: number, kind: Lights) => {
      for (const [y, Y, finish] of levels)
        if (finish === 'oak') boards(k, l, r, y, Y, z)
        else if (finish === 'tile') quad(k, l, r, y, Y, z, tile)
        else lights(k, { l, r, y, Y }, kind, z - 0.05)
    }
    const [l, r] = fin > 0 ? [-h, h - door] : [door - h, h]
    skin(l, r, p, door ? 'pair' : 'wide')
    k.at(-fin * h, 0, p / 2, (-fin * Math.PI) / 2, () => skin(-p / 2, p / 2, 0, 'one'))
    if (floor !== undefined) {
      const [a, b] = fin > 0 ? [h - door, h] : [-h, door - h]
      quad(k, a, b, -0.35, floor, p, pale)
      glass(k, { l: a, r: b, y: floor, Y: top }, p - 0.05, {
        tint: 'glass:#43545a',
        frame: dark,
        bars: [2.12 / (top - floor)],
        bar: 0.09,
      })
      const grip = (a + b) / 2 - fin * 0.3
      k.rod(grip, floor + 0.85, p + 0.05, grip, floor + 1.35, p + 0.05, 0.016, terne, 6)
    }
    k.box(fin * (h + 0.13), (top - 0.35) / 2, (p + 0.3) / 2, 0.26, top + 0.35, p + 0.3, render)
    const [from, to] = fin > 0 ? [-h - 0.28, h + 0.34] : [-h - 0.34, h + 0.28]
    k.box((from + to) / 2, top + 0.085, (p + 0.42 + back) / 2, to - from, 0.17, p + 0.42 - back, terne)
    // Pale soffit
    k.tri([from, top - 0.012, 0], [to, top - 0.012, 0], [to, top - 0.012, p + 0.38], render)
    k.tri([from, top - 0.012, 0], [to, top - 0.012, p + 0.38], [from, top - 0.012, p + 0.38], render)
    if (top <= eaves) return
    // Hung tiles close the sides between the wall and the roof.
    k.at(h, 0, 0, Math.PI / 2, () =>
      upright(
        k,
        [
          [0, eaves],
          [-back, top],
          [0, top],
        ],
        tile
      )
    )
    k.at(-h, 0, 0, -Math.PI / 2, () =>
      upright(
        k,
        [
          [0, eaves],
          [0, top],
          [back, top],
        ],
        tile
      )
    )
  })
}

/** Landing and four steps down from a door at `floor`, with steel rails. It starts at z and runs outwards. */
export function steps(k: Kit, x: number, z: number, floor: number, grade: number, w = 1.3) {
  const foot = grade - 0.3,
    rise = (floor - grade) / 5,
    [landing, going] = [0.83, 0.28]
  const tread = (y: number, a: number, b: number) =>
    k.box(x, (y + foot) / 2, (a + b) / 2, w, y - foot, b - a, pale)
  tread(floor - 0.02, z, z + landing)
  for (let i = 1; i < 5; i++) {
    const a = z + landing + (i - 1) * going
    tread(floor - i * rise, a, a + going)
  }
  const end = z + landing + 4 * going - 0.1
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.05),
      at: P3[] = [
        [u, floor, z + 0.3],
        [u, floor, z + landing],
        [u, grade + rise, end],
      ]
    for (const [a, b, c] of at) k.rod(a, b - 0.1, c, a, b + 0.92, c, 0.02, 'metal:#a3a9ac', 5)
    for (const up of [0.5, 0.92])
      for (const i of [1, 2])
        k.rod(
          at[i - 1][0],
          at[i - 1][1] + up,
          at[i - 1][2],
          at[i][0],
          at[i][1] + up,
          at[i][2],
          0.018,
          'metal:#a3a9ac',
          5
        )
  }
}

const eaves = 5.7,
  foot = -0.4,
  low = 0.95,
  high = 3.55,
  tall = 1.5
type Side = {
  bays: [d: number, kind: 'stair' | 'window'][]
  /** Distance, width and lights. `oak` joins the two storeys. */
  windows: [d: number, w: number, kind: Lights, oak?: 'oak'][]
  dormers: number[]
  rooflights: number[]
  doors: number[]
}
const east: Side = {
  bays: eastBays,
  windows: [
    [2.6, 1.7, 'wide'],
    [10.2, 1.5, 'half', 'oak'],
    [13.4, 1.5, 'half'],
    [20, 1.2, 'half'],
    [22, 1.2, 'pair'],
    [25.2, 1.5, 'half'],
    [28.4, 1.5, 'half', 'oak'],
    [31.8, 1.5, 'pair'],
    [35.2, 1.5, 'half'],
    [38.9, 1.2, 'pair'],
    [49.3, 1.5, 'half', 'oak'],
    [52.4, 1.5, 'half'],
    [59.4, 1.7, 'wide'],
  ],
  dormers: [2.6, 10.2, 13.4, 17.5, 22, 25.2, 28.4, 35.2, 38.4, 49.3, 52.4, 59.3],
  rooflights: [31.8],
  doors: [22, 38.9],
}
const west: Side = {
  bays: westBays,
  windows: [
    [2.5, 1.9, 'wide'],
    [6, 1.3, 'pair'],
    [9.2, 1.3, 'wide', 'oak'],
    [15.8, 1.3, 'half'],
    [22, 1.4, 'half'],
    [28.6, 1.4, 'half', 'oak'],
    [38.9, 1.2, 'pair'],
    [46.4, 1.5, 'half'],
    [52.9, 1.5, 'half', 'oak'],
    [56.2, 1.3, 'pair'],
    [59.2, 1.7, 'wide'],
  ],
  dormers: [2.5, 9.2, 15.8, 22, 25.6, 28.6, 36, 39.4, 46.4, 52.9, 59.1],
  rooflights: [5.9, 56.2],
  doors: [6, 22, 38.9],
}

function longSide(k: Kit, long: number, side: 1 | -1, reachOut: number, level: number) {
  const { bays, windows, dormers, rooflights, doors } = side > 0 ? east : west
  const at = (d: number) => side * (d - long / 2)
  const grade = (x: number, z: number) => (k.scope === 'building' ? 0 : k.ground(x, z) - level)
  const holes = windows.flatMap(([d, w]) => {
    const upper = hole(at(d), w, high, tall)
    return doors.includes(d) ? [upper] : [hole(at(d), w, low, tall), upper]
  })
  const ways = doors.map((d) => {
    const y = grade(at(d), 0.4)
    return hole(at(d), 1.1, y, 2.2, 0.16)
  })
  // The bays cover the wall behind them.
  const breaks = bays.map(([d]) => at(d)).sort((a, b) => a - b)
  const ends = [-long / 2, ...breaks.flatMap((x) => [x - 1.5, x + 1.5]), long / 2]
  for (let i = 0; i < ends.length; i += 2) {
    const own = [...holes, ...ways].filter((h) => h.l > ends[i] && h.r < ends[i + 1])
    pierced(k, [ends[i], ends[i + 1]], [foot, eaves], own, brick, 0.1)
  }
  for (const [d, w, kind, oak] of windows) {
    const ground = !doors.includes(d)
    for (const y of ground ? [low, high] : [high]) lights(k, hole(at(d), w, y, tall), kind)
    if (oak) boards(k, at(d) - w / 2, at(d) + w / 2, low + tall, high, 0.012)
  }
  for (const h of ways) {
    glass(k, h, -0.15, { tint: 'glass:#3f4d52', frame: dark, bars: [0.42], bar: 0.11 })
    k.box((h.l + h.r) / 2, h.Y + 0.12, 0.16, 1.5, 0.2, 0.34, pale)
    k.box((h.l + h.r) / 2, h.y - 0.05, 0.04, 1.3, 0.12, 0.4, pale)
  }
  for (const [d, kind] of bays) {
    const x = at(d)
    if (kind === 'window') {
      bay(k, x, {
        p: shallow,
        fin: side,
        top: 8.3,
        eaves,
        levels: [
          [foot, low, 'oak'],
          [low, 2.5, 'glass'],
          [2.5, high, 'oak'],
          [high, 5.1, 'glass'],
          [5.1, 6.35, 'oak'],
          [6.35, 8.3, 'glass'],
        ],
      })
      continue
    }
    const door = x + side * 1.01,
      floor = 0.7
    quad(k, x - 1.5, x + 1.5, 5.3, eaves, 0, brick)
    bay(k, x, {
      p: reachOut,
      fin: side,
      top: 5.34,
      eaves,
      floor,
      levels: [
        [foot, 3.3, 'oak'],
        [3.3, 5.34, 'glass'],
      ],
    })
    steps(k, door, reachOut, floor, grade(door, reachOut + 1.6))
  }
  for (const d of dormers)
    dormer(k, at(d), { foot: eaves + 0.03, head: 8.35, back: (eaves - 8.35) / pitch }, d < 3 ? 'wide' : 'half')
  const lean = Math.atan(pitch)
  for (const d of rooflights)
    for (const s of [-0.46, 0.46]) {
      const run = 0.95
      k.at(at(d) + s, eaves + run * pitch, -run, 0, () => {
        k.box(0, 0.02, 0.03, 0.8, 0.08, 1.25, dark, lean)
        k.box(0, 0.05, 0.06, 0.64, 0.06, 1.05, 'glass:#8fa3ad', lean)
      })
    }
  for (const d of [0.4, 33.4, long - 0.4]) k.rod(at(d), foot, 0.09, at(d), eaves, 0.09, 0.045, terne, 6)
}

/** End wall of a range, 11.6 m wide. The street end has a panel of hung tiles between metal fins. */
function endWall(k: Kit, half: number, ridge: number, street: boolean) {
  const openings = [-half + 1.05, half - 1.05].flatMap((x) => [
    hole(x, 0.7, 1.55, 0.95),
    hole(x, 0.7, 4.2, 0.95),
  ])
  if (!street) openings.push(hole(0, 1.2, high, tall))
  pierced(k, [-half, half], [foot, eaves], openings, brick, 0.1)
  for (const h of openings) lights(k, h, 'one')
  upright(
    k,
    [
      [-half, eaves],
      [half, eaves],
      [0, ridge],
    ],
    brick
  )
  // Louvre near the apex
  louvre(k, 0, 10.6)
  if (!street) return
  quad(k, -1.6, 1.6, 0.5, 5.35, 0.3, tile)
  k.box(0, 0.25, 0.15, 3.2, 0.5, 0.34, brick)
  for (const s of [-1, 1]) k.box(s * 1.7, 2.6, 0.27, 0.2, 5.9, 0.54, terne)
  k.box(0, 5.42, 0.26, 3.6, 0.14, 0.52, terne)
}

export function louvre(k: Kit, x: number, y: number) {
  k.box(x, y, 0.02, 0.78, 0.78, 0.05, 'matte:#c9c5ba')
  for (let i = -2; i < 3; i++) k.box(x, y + i * 0.13, 0.05, 0.64, 0.03, 0.03, 'matte:#77746c')
}

/** A whole Green Lane range. The first corner of its outline is the east end of the street gable. */
export function greenLane(k: Kit, site: Feature, range: 'kp' | 'ej', ridge: number, vents: number[]) {
  const p = site.points,
    n = p.length,
    mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    a = mid(p[0], p[n - 1]),
    b = mid(p[n - 3], p[n - 2]),
    long = length(a, b),
    half = length(p[0], p[n - 1]) / 2,
    level = foundationLevel(site)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    gabledRoof(k, long, ridge, [half, eaves], [half, eaves])
    for (const d of vents) vent(k, d, ridge)
    k.at(0, 0, 0, -Math.PI / 2, () => endWall(k, half, ridge, true))
    k.at(long, 0, 0, Math.PI / 2, () => endWall(k, half, ridge, false))
    k.at(long / 2, 0, half, 0, () => longSide(k, long, 1, reach(range, 1), level))
    k.at(long / 2, 0, -half, Math.PI, () => longSide(k, long, -1, reach(range, -1), level))
  })
}
