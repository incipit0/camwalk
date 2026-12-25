import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { threshold, walls, type P3 } from './placeParts'
import { along } from './places/plans/brookgate'
import { courses, deck, glaze, inside, pane, pierced, plantRoom, row, swingDoor } from './stationOffices'
import { ribs } from './stationSquareFacades'

// The four student halls round Brookgate, about 2011 to 2013, for the place `brookgate`.
// Bricks, windows, oriels, zinc floors and shopfronts: Geograph photographs
// 3590115 (2013), 4825563 (2016), 5562690 (2017), 6855779 and 6855780 (2021),
// 7170992 (2022), 7646184 and 7845221 (2023). https://www.geograph.org.uk/photo/4825563
// Both corners at Hills Road stand on a round column over an open recess, as in 6855779.
// Heights: Environment Agency 1 m lidar, December 2019, within about 0.3 m.
// Estimated: window rhythm on the sides away from the street, the courts and all
// doors but the one of Bragg House. The shops are left without names.
type Span = [from: number, to: number]
const brick = 'stock:#fff8dc',
  pale = 'stock:#fffbe6',
  red = 'matte:#a85a40',
  frame = 'metal:#3f454a',
  louvre = 'metal:#6f777d',
  zinc = 'metal:#8d959b',
  felt = 'matte:#7f8180',
  steel = 'metal:#4b535a'
const panes = ['glass:#4c5b66', 'glass:#566671', 'glass:#435059', 'glass:#66757b']

/** Window with a grey louvred panel at one side. */
function light(k: Kit, [l, r]: Span, [b, t]: Span, z: number, n: number) {
  const edge = 0.055,
    side = Math.min(0.4, (r - l) * 0.27),
    flip = n % 2 === 0
  pane(k, [l, r], [b, t], z, frame)
  const [a, c] = flip ? [l + side, r] : [l, r - side]
  pane(k, [a + edge, c - edge], [b + edge, t - edge], z + 0.012, panes[(n * 7) % panes.length])
  pane(k, flip ? [l + edge, l + side] : [r - side, r - edge], [b + edge, t - edge], z + 0.012, louvre)
  pane(k, [a + edge, c - edge], [b + 0.5, b + 0.55], z + 0.018, frame)
}
const bays = ([l, r]: Span, wide = 1.55, pitch = 3.2) =>
  r - l < wide ? [] : row([l, r], Math.max(1, Math.round((r - l) / pitch)), wide)

type Ground = (k: Kit, wall: { w: number; base: number; foot: number; high: number }) => void
type Range = {
  /** Floor levels, then the top of the brick. */
  floors: number[]
  /** Length at each end of a wall that an oriel takes from the upper floors, by edge. */
  ends?: Record<number, Span>
  /** Walls that stand only above a lower neighbour, by edge. */
  above?: Record<number, number>
  /** Lowest floor, where it differs. */
  ground?: Record<number, Ground>
  /** Finish of the lowest floor, and whether red courses cross it. */
  plinth?: string
  banded?: boolean
  skip?: number[]
  /** The walls start at the first level instead of the ground. */
  upper?: boolean
}
/** Brick walls of one range, with their windows and coping. */
function range(k: Kit, site: Feature, ring: Vec2[], spec: Range) {
  const { floors, ends = {}, above = {}, ground = {}, plinth = brick, banded = true, skip = [], upper } = spec
  const top = floors.at(-1)!
  walls(
    k,
    site,
    top,
    (wall, base, i) => {
      if (skip.includes(i)) return
      const { w } = wall,
        [a, b] = ends[i] ?? [0, 0]
      for (let j = 0; j < floors.length - 1; j++) {
        const street = !j && !upper,
          [low, high] = [street ? base : floors[j], floors[j + 1]]
        if (above[i] !== undefined && high <= above[i]) continue
        if (street && ground[i]) {
          ground[i](k, { w, base, foot: threshold(k, site, wall, 0), high })
          continue
        }
        // An oriel stops below the parapet.
        const last = j === floors.length - 2,
          part: Span = !street ? [a - w / 2, w / 2 - b] : [-w / 2, w / 2],
          sill = floors[j] + 0.85,
          head = floors[j] + 2.65
        const holes = above[i] === undefined ? bays([part[0] + 0.35, part[1] - 0.35]) : []
        const lid = last && (a || b) ? high - 0.32 : high
        pierced(k, part, [low, lid], [sill, head], holes, 0.17, street ? plinth : brick)
        if (lid < high) pane(k, [-w / 2, w / 2], [lid, high], 0, brick)
        holes.forEach((gap, n) => light(k, gap, [sill, head], -0.17, i + j * 2 + n))
        if (street && banded)
          courses(k, part, [0.55, 1.15, 1.75, 2.35, 2.95], 0.075, red, holes, [sill, head], 0.006)
        if (street && !banded)
          courses(k, part, [0.55, 1.1, 1.65, 2.2, 2.75], 0.02, 'matte:#a08f6b', holes, [sill, head], 0.006)
      }
      k.box(0, top + 0.03, -0.13, w + 0.02, 0.1, 0.34, banded ? red : 'metal:#8f979c')
    },
    ring
  )
  deck(k, ring, top - 0.25, felt)
}

/**
 * Zinc floor behind the parapet, with standing seams and small windows. It
 * leans in by `lean` at the top. Edges in `skip` meet a taller neighbour.
 */
function attic(
  k: Kit,
  ring: Vec2[],
  [low, high]: Span,
  by: number | number[],
  lean = 0,
  skip: number[] = [],
  blind: number[] = []
) {
  const more = typeof by === 'number' ? by + lean : by.map((n) => (n ? n + lean : 0))
  const foot = inside(ring, by),
    head = inside(ring, more),
    tall = high - low
  foot.forEach((a, i) => {
    if (skip.includes(i)) return
    const j = (i + 1) % foot.length,
      [b, c, d] = [foot[j], head[j], head[i]],
      w = length(a, b),
      yaw = yawOf(a, b)
    const point = (s: number, y: number, out: number): P3 => {
      const u = s / w,
        v = y / tall
      const mix = (n: 0 | 1) => (a[n] + (b[n] - a[n]) * u) * (1 - v) + (d[n] + (c[n] - d[n]) * u) * v
      return [mix(0) + Math.sin(yaw) * out, low + y, mix(1) + Math.cos(yaw) * out]
    }
    const skin = ([l, r]: Span, [y, Y]: Span, out: number, tint: string) => {
      const [p, q, s, t] = [point(l, y, out), point(r, y, out), point(r, Y, out), point(l, Y, out)]
      k.tri(p, q, s, tint, [
        [l, y],
        [r, y],
        [r, Y],
      ])
      k.tri(p, s, t, tint, [
        [l, y],
        [r, Y],
        [l, Y],
      ])
    }
    skin([0, w], [0, tall], 0, zinc)
    skin([0, w], [tall - 0.14, tall], 0.02, 'metal:#747c82')
    const seams = Math.round(w / 0.62)
    for (let n = 1; n < seams; n++) {
      const s = (n / seams) * w
      skin([s - 0.017, s + 0.017], [0, tall - 0.14], 0.014, 'metal:#6d757b')
    }
    if (blind.includes(i)) return
    for (const [l, r] of bays([1, w - 1], 1.15)) {
      skin([l, r], [0.85, 2.25], 0.026, frame)
      skin([l + 0.07, r - 0.07], [0.92, 2.18], 0.036, panes[(i + Math.round(l)) % 4])
    }
  })
  deck(k, head, high, felt)
}

/**
 * Glazed steel box round a corner of the outline, on two floors. It stands off
 * both walls by less than 60 cm. `on` is the slab level under each floor.
 */
function oriel(k: Kit, points: Vec2[], corner: number, [before, after]: Span, on: number[], out = 0.5) {
  const n = points.length,
    c = points[corner],
    towards = (p: Vec2): Vec2 => {
      const d = length(c, p)
      return [(p[0] - c[0]) / d, (p[1] - c[1]) / d]
    }
  const back = towards(points[(corner + n - 1) % n]),
    on2 = towards(points[(corner + 1) % n])
  // Outward normals of the two walls that meet here
  const m: Vec2 = [back[1], -back[0]],
    p: Vec2 = [-on2[1], on2[0]]
  const fit = out / (1 + m[0] * p[0] + m[1] * p[1])
  const start: Vec2 = [c[0] + back[0] * before, c[1] + back[1] * before],
    end: Vec2 = [c[0] + on2[0] * after, c[1] + on2[1] * after]
  const line: Vec2[] = [
    start,
    [start[0] + m[0] * out, start[1] + m[1] * out],
    [c[0] + (m[0] + p[0]) * fit, c[1] + (m[1] + p[1]) * fit],
    [end[0] + p[0] * out, end[1] + p[1] * out],
    end,
  ]
  const low = on[0],
    high = on.at(-1)!
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const posts = Math.max(1, Math.round(w / 1.15))
      for (let j = 1; j < on.length; j++)
        pane(k, [-w / 2, w / 2], [on[j - 1], on[j]], 0, (i + j) % 2 ? 'glass:#7e9599' : 'glass:#8ba1a3')
      if (w < 0.7) return
      for (const y of on)
        k.box(0, y + (y === high ? -0.09 : y === low ? 0.09 : 0), 0, w + 0.12, 0.2, 0.14, steel)
      for (let j = 0; j <= posts; j++)
        k.box((j / posts - 0.5) * w, (low + high) / 2, 0.01, j % posts ? 0.06 : 0.14, high - low, 0.12, steel)
    })
  })
  deck(k, [...line, c], high, 'metal:#5b6268')
  deck(k, [c, ...line.reverse()], low, steel)
}

/** Shop window with a blank fascia inside the brick opening. */
function shop(k: Kit, gap: Span, foot: number, fascia: string, door = false) {
  const [l, r] = gap
  if (door) {
    const cut = r - 1.15
    glaze(k, [l, cut], [0.15, 2.4], -0.24, { frame, glass: 'glass:#5a676c', rails: [0.75] })
    k.at(0, foot, 0, 0, () => swingDoor(k, (cut + r) / 2, -0.24, 1.15, 2.4 - foot, frame))
  } else glaze(k, gap, [0.15, 2.4], -0.24, { frame, glass: 'glass:#5a676c', bars: [0.5], rails: [0.75] })
  k.box((l + r) / 2, 2.66, -0.13, r - l, 0.52, 0.22, fascia)
}

/** Glazed double door under a dark canopy, on the face of a wall. */
function entrance(k: Kit, x: number, foot: number, canopy = 2.5, posts = true) {
  k.at(x, foot, 0, 0, () => {
    k.box(0, 1.25, 0.03, 2.3, 2.5, 0.08, frame)
    for (const s of [-1, 1]) {
      pane(k, [s * 0.54 - 0.46, s * 0.54 + 0.46], [0.12, 2.38], 0.08, 'glass:#5d6b70')
      k.rod(s * 0.14, 0.8, 0.13, s * 0.14, 1.6, 0.13, 0.016, 'metal:#c3c7c8', 6)
    }
    k.box(0, 2.72, 0.6, canopy, 0.14, 1.2, steel)
    if (posts) for (const s of [-1, 1]) k.box(s * (canopy / 2 - 0.1), 1.33, 1.1, 0.09, 2.68, 0.09, steel)
  })
}

const courseLines = [0.55, 1.15, 1.75, 2.35]
/** A run of shop bays in a banded wall. Bays without a fascia keep their brick heads. */
function shopfront(
  k: Kit,
  [l, r]: Span,
  { base, foot }: { base: number; foot: number },
  high: number,
  fascias: (string | undefined)[],
  door = -1
) {
  const gaps = bays([l + 0.2, r - 0.2], 2.6)
  gaps.forEach((gap, n) => {
    const from = n ? (gaps[n - 1][1] + gap[0]) / 2 : l,
      to = n < gaps.length - 1 ? (gap[1] + gaps[n + 1][0]) / 2 : r,
      fascia = fascias[n]
    if (fascia) {
      pierced(k, [from, to], [base, high], [0.15, 2.92], [gap], 0.3, brick)
      courses(k, [from, to], courseLines, 0.075, red, [gap], [0.15, 2.92], 0.006)
      shop(k, gap, foot, fascia, n === door)
      return
    }
    const [a, b]: Span = [(gap[0] + gap[1]) / 2 - 0.78, (gap[0] + gap[1]) / 2 + 0.78]
    pierced(k, [from, to], [base, high], [0.95, 2.75], [[a, b]], 0.17, brick)
    courses(k, [from, to], [...courseLines, 2.95], 0.075, red, [[a, b]], [0.95, 2.75], 0.006)
    light(k, [a, b], [0.95, 2.75], -0.17, n)
  })
}

/** Three storeys. The corner at Hills Road stands on a round column. */
export function aston(k: Kit, site: Feature) {
  const p = site.points,
    front = along(p[0], p[1]),
    west = along(p[6], p[0]),
    [w0, w6] = [length(p[0], p[1]), length(p[6], p[0])]
  const cut = 2.5,
    inner: Vec2 = front(cut, -cut)
  // The ground floor steps back under the corner oriel.
  const foot = [west(w6 - cut, 0), inner, front(cut, 0), ...p.slice(1)]
  const redSign = 'enamel:#8e2430',
    blackSign = 'enamel:#26282a'
  walls(
    k,
    site,
    3.2,
    (wall, base, i) => {
      const { w } = wall,
        at = { base, foot: threshold(k, site, wall, 0) },
        whole: Span = [-w / 2, w / 2]
      if (i < 2) {
        pane(k, whole, [base, 0.15], 0, frame)
        glaze(k, whole, [0.15, 2.5], 0, { frame, glass: 'glass:#5a676c', bars: [0.5], rails: [0.75] })
        pane(k, whole, [2.5, 3.2], 0, redSign)
        if (i) k.at(0, at.foot, 0, 0, () => swingDoor(k, 0.55, 0.03, 1.1, 2.35 - at.foot, frame))
        return
      }
      if (i === 2)
        shopfront(k, whole, at, 3.2, [redSign, redSign, blackSign, blackSign, blackSign, blackSign], 4)
      else if (i === 8) shopfront(k, whole, at, 3.2, [undefined, redSign, redSign])
      else {
        const holes = bays([-w / 2 + 0.35, w / 2 - 0.35])
        pierced(k, whole, [base, 3.2], [0.95, 2.75], holes, 0.17, brick)
        courses(k, whole, [...courseLines, 2.95], 0.075, red, holes, [0.95, 2.75], 0.006)
        holes.forEach((gap, n) => light(k, gap, [0.95, 2.75], -0.17, i + n))
        // Gate of the cycle store, towards the lane
        if (i === 5) k.box(4.4, 1.15, 0.03, 1.9, 2.3, 0.07, louvre)
      }
    },
    foot
  )
  deck(k, [p[0], front(cut, 0), inner, west(w6 - cut, 0)], 3.19, soffitTint)
  range(k, site, p, {
    floors: [3.2, 6.3, 9.5],
    ends: { 0: [3.2, 2.4], 1: [1.4, 1.4], 2: [2.4, 0], 6: [0, 2.4] },
    upper: true,
  })
  const [x, z] = front(0.55, -0.55)
  k.cyl(x, 1.5, z, 0.16, 0.16, 3.4, steel, 14)
  oriel(k, p, 0, [2.4, 3.2], [3.2, 6.25, 9.18])
  oriel(k, p, 1, [2.4, 1.4], [3.2, 6.25, 9.18])
  oriel(k, p, 2, [1.4, 2.4], [3.2, 6.25, 9.18])
  // The brick stands half a metre higher round the bend, with louvred plant behind it.
  for (const [i, from, to] of [
    [0, w0 - 11, w0],
    [1, 0, length(p[1], p[2])],
    [2, 0, 8],
  ]) {
    const line = along(p[i], p[i + 1]),
      [a, b] = [line(from, 0), line(to, 0)]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 9.78, -0.15, to - from, 0.5, 0.3, brick)
      k.box(0, 10.07, -0.15, to - from + 0.04, 0.08, 0.36, red)
    })
  }
  plantRoom(
    k,
    site,
    [front(w0 - 12, -3.2), front(w0 - 3, -3.2), front(w0 - 3, -8.4), front(w0 - 12, -8.4)],
    [9.25, 11.2],
    '#6a7177'
  )
  // Street name beside the shops
  k.at(...mount(front(16.2, 0.03), yawOf(p[0], p[1])), () =>
    k.sign(0, 3.02, 0, 1.3, 0.2, 'BROOKGATE', '#eeece4', '#22231f', 0, {
      font: 'Arial,sans-serif',
      weight: 600,
      height: 0.56,
    })
  )
}
/** Floors of the open corners under the oriels of Aston House and Bragg House. */
export const openCorners: Vec2[][] = [
  [
    [1112.6, 1268.9],
    [1111.49, 1266.66],
    [1113.65, 1265.52],
    [1114.81, 1267.73],
  ],
  [
    [1125, 1290.9],
    [1127.34, 1289.76],
    [1128.72, 1292.41],
    [1126.43, 1293.53],
  ],
]
const soffitTint = 'matte:#d6d3ca'
const mount = ([x, z]: Vec2, yaw: number): [number, number, number, number] => [x, 0, z, yaw]

/** Three brick storeys below a zinc one, bent along the road. */
export function bragg(k: Kit, site: Feature) {
  const p = site.points,
    floors = [0.1, 3.2, 6.3, 9.4]
  // A dark glazed corner under each oriel, then banded brick
  const corner =
    (left: number, right: number, rest: Ground, open = false): Ground =>
    (k, wall) => {
      const { w, base } = wall
      for (const [a, b] of [
        [-w / 2, left - w / 2],
        [w / 2 - right, w / 2],
      ] as Span[]) {
        if (b - a < 0.1 || open) continue
        pane(k, [a, b], [base, 0.15], 0, frame)
        glaze(k, [a, b], [0.15, 3.2], 0, { frame, glass: 'glass:#46535a', bars: [0.5], rails: [0.78] })
      }
      k.at((left - right) / 2, 0, 0, 0, () => rest(k, { ...wall, w: w - left - right }))
    }
  const plain: Ground = (k, { w, base, high }) => {
    const holes = bays([-w / 2 + 0.35, w / 2 - 0.35]),
      whole: Span = [-w / 2, w / 2]
    pierced(k, whole, [base, high], [0.95, 2.75], holes, 0.17, brick)
    courses(k, whole, [...courseLines, 2.95], 0.075, red, holes, [0.95, 2.75], 0.006)
    holes.forEach((gap, n) => light(k, gap, [0.95, 2.75], -0.17, n))
  }
  const green = 'enamel:#2f6b46'
  range(k, site, p, {
    floors,
    ends: { 3: [0, 2], 4: [3.4, 0], 6: [0, 2.6], 7: [3, 0] },
    ground: {
      3: corner(0, 2, plain),
      4: corner(3.4, 0, plain),
      // Main door at the bend
      5(k, { w, base, foot, high }) {
        pane(k, [-w / 2, w / 2], [base, high], 0, brick)
        courses(k, [-w / 2, w / 2], [...courseLines, 2.95], 0.075, red, [[-1.2, 1.2]], [base, 2.6], 0.006)
        entrance(k, 0, foot)
      },
      6: corner(
        0,
        2.6,
        (k, wall) => {
          // The shop runs on round the corner for two bays.
          const { w, base, high } = wall
          shopfront(k, [w / 2 - 6.4, w / 2], wall, high, [green, green])
          k.at(-3.2, 0, 0, 0, () => plain(k, { ...wall, w: w - 6.4, base }))
        },
        true
      ),
      7: corner(
        3,
        0,
        (k, wall) =>
          shopfront(k, [-wall.w / 2, wall.w / 2], wall, wall.high, [green, green, undefined, undefined], 0),
        true
      ),
    },
  })
  // The shop steps back under the oriel at Hills Road.
  const [from, to] = [along(p[6], p[7]), along(p[7], p[0])],
    end = length(p[6], p[7])
  const recess = [from(end - 2.6, 0), from(end - 2.6, -3), to(3, 0)]
  recess.slice(1).forEach((b, i) => {
    const a = recess[i],
      half = length(a, b) / 2
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      pane(k, [-half, half], [wallFooting(a, b, foundationLevel(site), -0.12), 0.15], 0, frame)
      glaze(k, [-half, half], [0.15, 3.2], 0, { frame, glass: 'glass:#46535a', bars: [0.5], rails: [0.78] })
    })
  })
  deck(k, [p[7], to(3, 0), recess[1], recess[0]], 3.19, soffitTint)
  const [x, z] = to(0.6, -0.6)
  k.cyl(x, 1.45, z, 0.16, 0.16, 3.5, steel, 14)
  oriel(k, p, 4, [2, 3.4], [3.2, 6.2, 9.08])
  oriel(k, p, 7, [2.6, 3], [3.2, 6.2, 9.08])
  attic(k, p, [9.15, 12.4], 0.5)
}

/** Two legs of five brick storeys below a zinc floor. The southern one is a metre taller. */
export function brunel(k: Kit, site: Feature) {
  const [a, b, c, d, e, f] = site.points
  const step = (n: number, h: number) => Array.from({ length: n + 1 }, (_, i) => 0.1 + (i * (h - 0.1)) / n)
  const north = [c, d, e, f],
    south = [f, a, b, c]
  range(k, site, north, { floors: step(5, 14.8), skip: [3] })
  attic(k, north, [14.55, 17.8], 0.4, 0, [3])
  range(k, site, south, {
    floors: step(5, 15.8),
    above: { 3: 14.8 },
    ground: {
      2(k, { w, base, foot, high }) {
        const door = w / 2 - 2.2,
          holes = bays([-w / 2 + 0.35, door - 1.9])
        pierced(k, [-w / 2, w / 2], [base, high], [0.95, 2.75], holes, 0.17, pale)
        holes.forEach((gap, n) => light(k, gap, [0.95, 2.75], -0.17, n))
        entrance(k, door, foot, 3)
      },
    },
    plinth: pale,
    banded: false,
  })
  attic(k, south, [15.55, 19], 0.4, 0, [], [3])
}

/** Four brick storeys and a sloping zinc floor. A lower leg runs north from the west end. */
export function telford(k: Kit, site: Feature) {
  const [a, b, c, d, e, f] = site.points
  // The rear wall of the main range meets the west front here.
  const west = along(f, a),
    q = west(length(f, a) - 10.95, 0)
  const main = [a, b, c, q]
  range(k, site, [a, b, c, d, q], {
    floors: [0.1, 3, 6, 9, 12],
    above: { 3: 9.2 },
    ground: {
      0(k, { w, base, foot, high }) {
        const holes = bays([-w / 2 + 0.35, w / 2 - 0.35]),
          door = 5,
          open = holes.filter(([l]) => Math.abs(l + 0.78 - holes[door][0] - 0.78) > 0.1)
        pierced(k, [-w / 2, w / 2], [base, high], [0.85, 2.65], open, 0.17, pale)
        courses(
          k,
          [-w / 2, w / 2],
          [0.55, 1.1, 1.65, 2.2, 2.75],
          0.02,
          'matte:#a08f6b',
          open,
          [0.85, 2.65],
          0.006
        )
        open.forEach((gap, n) => light(k, gap, [0.85, 2.65], -0.17, n))
        const x = (holes[door][0] + holes[door][1]) / 2
        entrance(k, x, foot, 2.6, false)
        // Balcony over the door
        for (const y of [0.1, 1.05]) k.box(x, foot + 2.8 + y, 1.16, 2.6, 0.05, 0.05, frame)
        for (const s of [-1, 1]) k.box(x + s * 1.28, foot + 3.35, 0.6, 0.05, 1.05, 1.15, 'perforated:#4b535a')
        ribs(k, x, foot + 3.37, 1.17, 2.5, 0.94, 'grate:#5b6268', 16, true)
      },
    },
    plinth: pale,
    banded: false,
  })
  attic(k, main, [11.75, 15], 0.3, 0.7)
  const leg = [d, e, f, q]
  range(k, site, leg, { floors: [0.1, 3, 6, 9.2], skip: [3], plinth: pale, banded: false })
  // Its zinc floor stops 4 m short of the north end.
  const short = [d, along(d, e)(length(d, e) - 4, 0), along(f, q)(4, 0), q]
  attic(k, short, [8.95, 12.2], [0.3, 0.05, 0.3, 0], 0.7, [3])
}

/** Small brick service box on the path behind Bragg House. */
export function serviceBox(k: Kit, site: Feature) {
  const wall = 'brick:#a08c7c'
  walls(k, site, 2.5, ({ w }, base, i) => {
    pane(k, [-w / 2, w / 2], [base, 2.42], 0, wall)
    k.box(0, 2.45, -0.1, w, 0.1, 0.22, 'metal:#c9cbca')
    if (i !== 1) return
    k.box(0, 1.1, 0.02, 1.9, 2.1, 0.05, frame)
    for (const s of [-1, 1]) ribs(k, s * 0.46, 1.1, 0.05, 0.86, 1.96, 'grate:#7b8388', 16)
  })
  deck(k, site.points, 2.45, felt)
}
