import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { absolute, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { terrainHeight } from '@camwalk/shared'
import { face as upward } from '../eddingtonGround'
import { raisedFootway } from '../footways'
import { bushes } from '../margaretPlants'
import type { Place } from '../placePainters'
import { along, lampColumn, pave } from '../placeParts'
import { beside, strip, thicket, tuft } from '../ruralParts'
import plan, { poles, street } from './plans/margaretRoad'

// St Margaret's Road and Bandon Road, Girton, with the turning head, the drive
// to Nos 36 to 38 and Girton Footpath 12.
// Verge between kerb and footway, crossovers, columns, poles and small trees:
// Keith Edkins, 24 January 2008, https://www.geograph.org.uk/photo/667065
// Name plate at Girton Road: 9 May 2010, https://www.geograph.org.uk/photo/1849506
// Footpath, kerb, bed and barriers: CycleStreets, 5 July 2020,
//   https://www.cyclestreets.net/location/142123/ and /142124/
// Footpath width: Definitive Statement, Girton, Cambridgeshire County Council.
// Garden lines: OpenStreetMap, 25 December 2026. Trees: Environment Agency lidar.
// The real carriageway is about 5.5 m wide and lies south of the mapped line.
// The kerbs here move part of the way, so that walkers keep to the footways.
// Estimated: lamp and pole positions, crossovers away from the surveyed gaps,
// all of Bandon Road, and the finish of the footways in Wilderspin Close.
// There is no photograph of either street.
const road = 'asphalt:#c6c1b7',
  walk = 'asphalt:#aeaaa2',
  crossing = 'asphalt:#b9b4aa',
  mown = 'grass:#7d9c52',
  kerb = 'stone:#b2ada3',
  face = 'stone:#807a6f'

type Line = [s: number, kerb: number, inner: number, outer: number][]
type Kerbside = {
  /** Offsets of the kerb and of both edges of the footway, from the start of the way. */
  line: Line
  /** Drives across the verge, from one distance to another. */
  drives: Vec2[]
  /** Where a side road leaves no kerb. */
  open?: Vec2[]
}
const last = 154.1 // Distance to the straight that the plan measures along
const on = (...pairs: number[]) =>
  Array.from({ length: pairs.length / 2 }, (_, i): Vec2 => [last + pairs[2 * i], last + pairs[2 * i + 1]])
const sides: Record<string, { left?: Kerbside; right?: Kerbside } | undefined> = {
  w4076061: {
    left: {
      line: [
        [0, 2.7, 4.3, 5.9],
        [96, 2.6, 4, 5.5],
        [126, 2.2, 3.1, 4.75],
        [400, 2.2, 3.1, 4.75],
      ],
      drives: [
        [26, 29],
        [55.5, 58.5],
        [83, 86],
        [99, 102],
        [108, 111],
        [118, 121],
        [131, 134],
        ...on(-17.6, -14.6, -1.4, 1.6, 5, 8, 21.4, 24.2),
        ...on(26.9, 30.3, 42.7, 46.9, 52.1, 55.9, 59.4, 62.4, 70.6, 74.3, 85.4, 90.4, 94.4, 102.4),
      ],
      open: [[70, 79.1]],
    },
    right: {
      line: [
        [0, 2.95, 4.1, 5.6],
        [40, 2.95, 4.1, 5.6],
        [70, 3.3, 5, 6.5],
        [180, 3.3, 5.2, 6.8],
        [196, 3.3, 5.9, 7.5],
        [400, 3.3, 5.9, 7.5],
      ],
      drives: [
        [15.5, 18.5],
        [46.7, 49.7],
        [92, 95],
        [103.4, 106.4],
        [116, 119],
        [127.5, 130.5],
        [145.4, 148.4],
        ...on(8.4, 11.6, 13.3, 15.8, 47.7, 51.3, 66.4, 69.5, 77.6, 82.2, 90.5, 94.7),
      ],
      open: [on(29, 43)[0]],
    },
  },
  w4076063: {
    left: {
      line: [
        [0, 2.6, 3.7, 5.2],
        [205, 2.6, 3.7, 5.2],
      ],
      drives: [
        [45.2, 49],
        [60.4, 63.6],
        [76.8, 80.6],
        [82.2, 85.8],
        [98.6, 102.4],
        [103.5, 106.8],
        [117, 120],
        [136.5, 139.5],
        [150, 153],
        [165, 168],
        [186.6, 189.6],
      ],
      open: [[0, 7.3]],
    },
    right: {
      line: [
        [0, 2.95, 4.8, 6.4],
        [126, 2.95, 4.8, 6.4],
        [142, 2.8, 3, 4.45],
        [186, 2.8, 3, 4.45],
        [205, 2.8, 3.9, 5.4],
      ],
      drives: [
        [40.4, 43.4],
        [53.8, 56.8],
        [72.6, 78],
        [94.6, 99.4],
        [116.4, 119.4],
        [142.8, 145.8],
        [160.4, 163.4],
        [174.6, 177.4],
      ],
      open: [[0, 7.3]],
    },
  },
  // The far side of the turning head. Its drives lead to Nos 42 to 46.
  w122941334: {
    right: {
      line: [
        [0, 2.95, 2.95, 4.43],
        [40, 2.95, 2.95, 4.43],
      ],
      drives: [
        [0, 3.4],
        [14.1, 19.1],
      ],
    },
  },
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Offsets at a distance along the way. */
function edges(line: Line, s: number) {
  const i = Math.max(
      1,
      line.findIndex((p) => p[0] >= s)
    ),
    [a, b] = [line[i - 1], line[i]],
    t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])))
  return [1, 2, 3].map((j) => mix(a[j], b[j], t))
}
// Walkers rise from 30 mm at 2.95 m from the axis to 66 mm at 4.43 m, and
// stand on the ground beyond. Give the verge or footway there the same profile.
const crown = 4.43,
  toe = 4.86
const lift = (r: number) =>
  r < 2.95
    ? 0.018
    : r <= crown
      ? 0.03 + (0.036 * (r - 2.95)) / 1.48
      : r < toe
        ? (0.066 * (toe - r)) / (toe - crown)
        : 0

type Ribbon = NonNullable<Place['ribbon']>
type Section = Parameters<Ribbon>[3]
function kerbside(
  k: Kit,
  f: Feature,
  index: number,
  section: Section,
  side: 1 | -1,
  plan: Kerbside,
  from: number
) {
  const { point, d, half } = section,
    end = from + d
  // Height of the walking surface at each station, from 0 at a junction to 1.
  const a = point(0, side * half, 0),
    b = point(1, side * half, 0),
    run = Math.hypot(b[0] - a[0], b[2] - a[2])
  const rises: [t: number, u: number, from: number, to: number][] = []
  raisedFootway(f, index, side, section, undefined, (p, _q, _r, v) => {
    const at = (q: number[]) => Math.hypot(q[0] - a[0], q[2] - a[2]) / run
    rises.push([at(p), at(v), (p[1] + 0.037) / 0.067, (v[1] + 0.037) / 0.067])
  })
  const rise = (t: number, mid: number) => {
    const r = rises.find(([p, q]) => mid > p && mid < q)
    return r ? mix(r[2], r[3], (t - r[0]) / (r[1] - r[0])) : 0
  }
  const inside = (list: Vec2[] | undefined, s: number) => list?.some(([p, q]) => s > p && s < q)
  const cuts = [
    0,
    1,
    ...rises.flatMap(([p, q]) => [p, q]),
    ...[...plan.drives, ...(plan.open ?? [])]
      .flat()
      .concat(plan.line.map((p) => p[0]))
      .filter((s) => s > from && s < end)
      .map((s) => (s - from) / d),
  ].sort((p, q) => p - q)
  cuts.slice(1).forEach((u, i) => {
    const t = cuts[i],
      mid = (t + u) / 2
    if (u - t < 1e-4) return
    const s = from + mid * d
    const [A, B] = [t, u].map((v) => edges(plan.line, from + v * d)),
      up = [rise(t, mid), rise(u, mid)]
    const drive = inside(plan.drives, s),
      open = inside(plan.open, s)
    strip(k, section, 0, [side * A[0], side * B[0]], road, -0.009, t, u)
    /** A surface between two offsets. `low` is its height across a junction. A ramp starts at the kerb. */
    const surface = (from: Vec2, to: Vec2, finish: string, low: number, ramp = false) => {
      const breaks = [0, 1]
      if (ramp) breaks.push(Math.min(0.9, 0.45 / (to[0] - from[0])))
      for (const r of [2.95, crown, toe])
        if (r > Math.min(...from) + 0.02 && r < Math.max(...to) - 0.02)
          breaks.push(Math.max(0.01, Math.min(0.99, (r - from[0]) / (to[0] - from[0]))))
      const stops = [...new Set(breaks)].sort((p, q) => p - q)
      stops.slice(1).forEach((q, j) => {
        const p = stops[j],
          at = (v: number): Vec2 => [mix(from[0], to[0], v), mix(from[1], to[1], v)]
        const height = (v: number) =>
          at(v).map((r, e) => (ramp && !v ? -0.001 : mix(low, lift(r) || -0.008, up[e]))) as Vec2
        const [l, r] = [at(p), at(q)].map((v) => v.map((w) => side * w) as Vec2)
        strip(k, section, l, r, finish, [height(p), height(q)], t, u)
      })
    }
    const lip: Vec2 = [A[0], B[0]],
      back: Vec2 = [A[0] + 0.13, B[0] + 0.13]
    if (!open) {
      // Dropped at each drive, and close to level with the road at a junction
      const top = up.map((v) => (drive ? 0 : 0.004 + v * Math.max(0.014, lift(A[0]) - 0.004))) as Vec2
      strip(
        k,
        section,
        lip.map((r) => side * r) as Vec2,
        back.map((r) => side * r) as Vec2,
        kerb,
        [top, top],
        t,
        u
      )
      const p = (v: number, e: 0 | 1, h: number) => point(v, side * lip[e], h)
      const ring = [p(t, 0, -0.012), p(t, 0, top[0]), p(u, 1, top[1]), p(u, 1, -0.012)] as const
      if (side > 0) k.groundWall(...ring, face)
      else k.groundWall(ring[3], ring[2], ring[1], ring[0], face)
    }
    const inner: Vec2 = [Math.max(back[0], A[1]), Math.max(back[1], B[1])]
    const verge = inner[0] - back[0] + inner[1] - back[1] > 0.1
    // The corners of a side road have their own kerbs and grass
    if (verge && !open) surface(back, inner, drive ? crossing : mown, drive ? -0.024 : -0.036, drive)
    surface(inner, [A[2], B[2]], walk, -0.028, drive && !verge)
  })
}

const starts = new Map<string, number[]>()
for (const id of plan.ways) {
  const line = region.roads.find((f) => f.id === id)!.points,
    at = [0]
  line.slice(1).forEach((b, i) => at.push(at[i] + length(line[i], b)))
  starts.set(id, at)
}
const path: Ribbon = (k, _f, i, s) => {
  // About 2.3 m of tarmac survives between the overgrown edges.
  strip(k, s, -0.72, 1.6, 'asphalt:#a5a199', -0.016)
  // The bare margins begin with the fences.
  const start = i ? 0 : 0.246
  strip(k, s, -1.05, -0.7, 'aggregate:#7f7a5c', -0.026, start)
  strip(k, s, 1.58, 2.2, 'aggregate:#7f7a5c', -0.026, start)
  for (let t = 5 + i * 3; t < s.d - 3; t += 11.5) {
    const l = -0.5 + ((t * 7) % 4) * 0.2
    strip(k, s, l, l + 0.9, i % 2 ? 'asphalt:#8f8c86' : 'asphalt:#bdb9b0', -0.0105, t / s.d, (t + 1.9) / s.d)
  }
}
/** Wilderspin Close: a plain street with the usual kerbs and tarmac footways. */
const close: Ribbon = (k, f, i, s) => {
  strip(k, s, -s.half, s.half, road, -0.009)
  for (const side of [-1, 1])
    raisedFootway(f, i, side, s, {
      tri: (...[a, b, c, tint, uv]: Parameters<Kit['tri']>) =>
        upward(k, a, b, c, tint.startsWith('pavement') ? walk : tint, uv),
      groundWall: (...wall: Parameters<Kit['groundWall']>) => k.groundWall(...wall),
    })
}
const ribbon: Ribbon = (k, f, i, s) => {
  if (f.id === 'w4076062') return path(k, f, i, s)
  if (f.id === 'w4076065') return close(k, f, i, s)
  const plan = sides[f.id]
  if (!plan) return
  for (const side of [-1, 1] as const) {
    const own = side < 0 ? plan.left : plan.right
    if (own) kerbside(k, f, i, s, side, own, starts.get(f.id)![i])
  }
}

const arc = (s: number, r: number, size: number, from: number, to: number, n = 6): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [s + size * Math.cos(a), r + size * Math.sin(a)]
  })
const place = (ring: Vec2[]) => ring.map(([s, r]) => street(s, r))
/** Kerb stones along a line. Their road side is to the right. */
function stones(k: Kit, ring: Vec2[], up = 0.026) {
  const line = place(ring)
  terrain(k, () =>
    line.slice(1).forEach((b, i) => {
      const a = line[i]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
        k.box(0, up - 0.06, -0.065, length(a, b) + 0.03, 0.12, 0.13, kerb)
      )
    })
  )
}

// Kerb returns, in metres along and across St Margaret's Road
const north = arc(106.5, -7.4, 5.2, 90, 0),
  south = arc(109.6, 6.9, 3.6, -90, 0)
const west = arc(29, 7.3, 4, -90, 0),
  east = arc(42.5, 7.3, 4, 180, 270)

/** Street name on two short posts, facing local +Z. */
function plate(k: Kit, [x, z]: Vec2, yaw: number, text: string, w: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.16), 0.36, -0.04, 0.07, 0.9, 0.06, 'metal:#2f3231')
      k.box(0, 0.66, 0, w, 0.24, 0.025, 'enamel:#eeece4')
      k.sign(0, 0.66, 0.015, w - 0.04, 0.2, text, '#f0eee6', '#22231f', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.56,
      })
    })
  )
}

/** Weathered upright boards, which pass within reach on the footpath. Rails stand on the left of the line. */
function boards(k: Kit, line: Vec2[], height: number, tint: string) {
  const wood = 'matte:' + tint
  along(k, line, 1.83, (w, i, last) => {
    k.box(0, height / 2 + 0.06, 0, w, height - 0.12, 0.024, wood)
    // Every other board laps its neighbours. The tops are uneven.
    for (let j = 0; j < 6; j++) {
      const lift = (((i * 5 + j * 3) % 7) - 3) * 0.009
      k.box(((j + 0.5) / 6 - 0.5) * w, height / 2 + 0.06 + lift, 0, w / 11, height - 0.1, 0.056, wood)
    }
    for (const y of [0.4, height - 0.35]) k.box(0, y, -0.05, w, 0.08, 0.05, wood)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, height / 2, -0.06, 0.1, height, 0.1, wood)
  })
}

/** Two-rail tubular barrier with traces of yellow paint. */
function barrier(k: Kit, [a, b]: Vec2[]) {
  const w = length(a, b),
    steel = 'metal:#7f8688'
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (const s of [-1, 1]) k.rod((s * w) / 2, -0.1, 0, (s * w) / 2, 1, 0, 0.03, steel)
      for (const y of [0.42, 1]) {
        k.rod(-w / 2 - 0.02, y, 0, w / 2 + 0.02, y, 0, 0.03, steel)
        k.rod(-w * 0.42, y, 0, w * (y > 0.5 ? 0.36 : 0.2), y, 0, 0.0315, 'metal:#c2a243')
      }
    })
  )
}

const bare: Place = {
  at: [-1884, -2540],
  reach: 175,
  ribbon,
  *paint(k) {
    // Turning head, one sheet with the end of the road
    pave(
      k,
      place([
        [98, -2.2],
        ...north,
        [111.35, -12.4],
        [117.1, -12.4],
        [119.1, 7.8],
        [113.2, 7.8],
        ...[...south].reverse(),
        [98, 3.3],
      ]),
      -0.009,
      road
    )
    stones(k, [[104.4, -2.2], ...north], 0.018)
    stones(k, [[118.9, 7.8], [113.2, 7.8], ...[...south].reverse(), [107.6, 3.3]])
    // Tarmac apron at the mouth of the footpath, and lawn beside it
    const lawn = north.slice(3)
    pave(
      k,
      place([
        [104.3, -2.2],
        ...north.slice(0, 4),
        [109.4, -5.5],
        [108.9, -9],
        [107.4, -15],
        [106.6, -15],
        [105.8, -12.4],
        [106, -4.75],
        [104.3, -4.75],
      ]),
      -0.013,
      walk
    )
    pave(
      k,
      place([...lawn, [111.55, -9], [109.7, -11.2], [108.95, -12.3], [108.9, -9], [109.4, -5.5]]),
      -0.02,
      mown
    )
    pave(
      k,
      place([
        [111.55, -9],
        [109.7, -11.2],
        [109.2, -14],
        [108.7, -21],
        [107.75, -41.8],
        [111, -41.8],
        [112.1, -21],
        [112.9, -12.2],
      ]),
      -0.013,
      crossing
    )
    // Soil below the bed by the footpath
    pave(
      k,
      place([
        [107.2, -30.4],
        [107.7, -12.3],
        [108.9, -12.3],
        [108.35, -30.4],
      ]),
      -0.008,
      'aggregate:#6f5a47'
    )
    // Corner by Pilgrim's Way
    pave(k, place([[107.4, 3.3], ...south, [113.2, 7.8], [109.4, 7.9], [107.6, 6]]), -0.02, mown)
    yield
    // Wide mouth of Bandon Road, with grass between its kerbs and the footways
    pave(k, place([[29, 3.3], ...west, [32.8, 7.3], [31.4, 5.3], [29, 5.2]]), -0.033, mown)
    pave(k, place([...east, [43, 3.3], [43, 5.9], [40, 6], [38.7, 7.3]]), -0.033, mown)
    pave(k, place([[29, 3.2], ...west, [33.1, 9.2], [38.4, 9.2], ...east, [42.5, 3.2]]), -0.009, road)
    for (const corner of [west, east]) stones(k, [...corner].reverse(), 0.02)
    // Both footways of Bandon Road lead to the shared path at its end.
    pave(
      k,
      [
        [-1954.1, -2372.1],
        [-1944.5, -2366.9],
        [-1945.4, -2365.2],
        [-1955, -2370.4],
      ],
      -0.024,
      walk
    )
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'rail') barrier(k, line)
      else if (kind === 'ivy')
        thicket(k, line, depth, height, {
          rough: 0.12,
          core: ['#6a8a4a', '#729250'],
          tints: ['#b0cb94', '#9fbd85'],
          sprays: 17,
          size: 0.4,
        })
      else if (kind === 'bed')
        bushes(k, line, depth, height, {
          core: ['#6f8f46', '#7b9348'],
          tints: ['#b9cc84', '#d3cf6c', '#9ab77b'],
        })
      else if (kind === 'laurel')
        thicket(k, line, depth, height, {
          rough: 0.08,
          core: ['#6a8c54', '#62834d'],
          tints: ['#b5cfa2', '#a3c092'],
          sprays: 17,
          size: 0.44,
        })
      else boards(k, line, height, { brown: '#7a5c48', grey: '#8f887c', dark: '#66543f' }[kind]!)
      yield
    }
    // Weeds at the foot of the fences
    for (let i = 0; i < 46; i++) {
      const r = -14 - i * 2,
        s = i % 3 ? 104.75 + (i % 2) * 0.08 : 107.25
      tuft(
        k,
        ...street(s + (r > -30 ? 0.7 : r > -50 ? 0.25 : 0), r),
        0.28 + (i % 4) * 0.07,
        i % 5 ? 'matte:#6f8246' : 'matte:#8a8a50'
      )
    }
    yield
    const main = region.roads.find((f) => f.id === 'w4076061')!.points,
      side = region.roads.find((f) => f.id === 'w4076063')!.points
    for (const s of [22, 64, 105, 140, 178.5, 203.8, 237.2]) {
      const { x, z, yaw } = beside(main, s, s < 100 ? -4 : s < 125 ? -3.6 : -2.85)
      lampColumn(k, x, z, yaw, 6)
    }
    for (const s of [22, 66.8, 109.5, 157, 192]) {
      const { x, z, yaw } = beside(side, s, -3.45)
      lampColumn(k, x, z, yaw, 6)
    }
    for (const [s, r] of [
      [107.3, -43],
      [107.3, -76.5],
    ])
      lampColumn(k, ...street(s, r), -Math.PI / 2 - 0.616, 5)
    yield
    const tops = poles.map(([x, z]) => [x, terrainHeight(x, z), z])
    absolute(k, () => {
      tops.forEach(([x, y, z], i) => {
        k.cyl(x, y + 3.9, z, 0.09, 0.13, 8, 'matte:#6f5d4a', 8)
        k.box(x, y + 7.5, z, 0.9, 0.08, 0.08, 'matte:#6f5d4a', 0, 0.95)
        const next = tops[i + 1]
        if (!next) return
        // Each span sags a little in the middle.
        const sag = [(x + next[0]) / 2, (y + next[1]) / 2 + 7.1, (z + next[2]) / 2]
        k.rod(x, y + 7.62, z, sag[0], sag[1], sag[2], 0.011, 'matte:#2d2d2b', 4)
        k.rod(sag[0], sag[1], sag[2], next[0], next[1] + 7.62, next[2], 0.011, 'matte:#2d2d2b', 4)
      })
    })
    const entry = beside(main, 9.5, -4.6)
    plate(k, [entry.x, entry.z], entry.yaw - Math.PI / 2, "ST MARGARET'S ROAD", 1.7)
    plate(k, street(43.6, 5.4), Math.PI - 0.616, 'BANDON ROAD', 1.25)
    plate(k, street(102.6, 5.2), Math.PI - 0.616, "PILGRIM'S WAY", 1.3)
  },
}
export default bare
