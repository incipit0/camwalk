import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { walkHeight } from '../../walkHeight'
import { vergeHomes } from '../conduitVergeHomes'
import { raisedFootway, roadSection } from '../footways'
import { parkedCar, streetParking } from '../parking'
import type { Place } from '../placePainters'
import { along, gardenWall, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import plan, { beside, byField, cars, domes, road } from './plans/bradrushe'

// Bradrushe Fields, the homes between it and Conduit Head Road, De Stijl
// and Field House.
// Conduit Head Road appraisal, January 2024, page 7: dark tarmac with a low
//   kerb and lawn behind it, faded double yellow lines, oak, small twisted
//   tree, one lamp, clipped domes, brick planter, gravel court and low fence.
//   https://www.greatercambridgeplanning.org/media/hrvfkgtz/conduit-head-road-conservation-area-appraisal.pdf
// Site plan of 20/03250/HFUL, November 2020: turning head, east stub, plots
//   and the pairs of garages.
// Environment Agency 1 m survey, December 2019: trees, crowns and hedges.
// Estimated: drive edges and surfaces away from the photograph, planting
// beds, the private walk, tree species and the parked cars.
const fields = 'w4195878',
  conduit = 'w4195876',
  lane = 'w4195877',
  drive = 'w1283388693'
const ways = new Map(region.roads.map((f) => [f.id, f]))

const tarmac = 'asphalt:#a19f9b',
  oldTarmac = 'asphalt:#b1ada2',
  gravel = 'aggregate:#cdb998',
  lawn = 'grass:#84994d',
  litter = 'grass:#868352',
  kerb = 'stone:#a9acaa'

const planting: Record<string, Parameters<typeof thicket>[4]> = {
  hedge: { core: ['#9dbb66', '#93b05e', '#a6c06e'], rough: 0.07, sprays: 7, size: 0.65 },
  wild: { core: ['#93b562', '#86a855', '#a0ba68'], sprays: 11, size: 0.62 },
  bed: {
    core: ['#a8c574', '#b4ba80', '#9cba6c'],
    tints: ['#c9cf9a', '#e4e2cf', '#a9bb8c', '#c7b48c'],
    rough: 0.22,
    sprays: 16,
    size: 0.5,
  },
}

/** Two level or sloping faces that always show from above. */
function face(k: Kit, a: P3, b: P3, c: P3, d: P3, finish: string) {
  const up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0
  const [p, q] = up ? [b, d] : [d, b]
  k.tri(a, p, c, finish)
  k.tri(a, c, q, finish)
}
// The verge keeps the walking height of a raised footway. Everything that
// crosses it must rise with it, or feet would hover or sink.
const lift = (x: number, z: number) => Math.max(0, walkHeight(x, z) - terrainHeight(x, z))

/**
 * A drive or path across a verge. Each row is an offset from the road axis
 * and the two ends along the segment.
 */
function crossover(
  k: Kit,
  way: string,
  i: number,
  side: number,
  rows: [r: number, from: number, to: number][],
  finish: string,
  base = -0.022
) {
  const f = ways.get(way)!,
    { d, half } = roadSection(f, i),
    [[x, z], [X, Z]] = [f.points[i], f.points[i + 1]],
    c = (X - x) / d,
    t = (Z - z) / d
  const at = (s: number, r: number): Vec2 => [x + s * c - side * r * t, z + s * t + side * r * c]
  const n = Math.max(2, Math.ceil(Math.abs(rows[0][2] - rows[0][1]) / 1.5))
  const grid = rows.map(([r, from, to]) =>
    Array.from({ length: n + 1 }, (_, j): P3 => {
      const s = from + ((to - from) * j) / n,
        [x, z] = at(s, r)
      // Ramp up just inside the kerb, whose face stands at half the width.
      const up = r < half - 0.1 ? 0 : lift(...at(s, Math.max(r, half + 0.03)))
      return [x, up > 0.001 ? up + 0.007 : r < half ? -0.004 : base, z]
    })
  )
  terrain(k, () => {
    for (let r = 1; r < grid.length; r++)
      for (let j = 0; j < n; j++)
        face(k, grid[r - 1][j], grid[r - 1][j + 1], grid[r][j + 1], grid[r][j], finish)
  })
}
/** Rows of a crossover that narrows evenly from the kerb to `out`. */
function mouth(half: number, out: number, near: Vec2, far: Vec2) {
  return [half - 0.26, half - 0.03, half + 1.46, half + 2.9, out].map((r): [number, number, number] => {
    const t = Math.max(0, (r - half) / (out - half))
    return [r, near[0] + (far[0] - near[0]) * t, near[1] + (far[1] - near[1]) * t]
  })
}

/** Kerb along the left of a line. Each point gives the height of its top. */
function edging(k: Kit, line: [at: Vec2, top: number][]) {
  terrain(k, () =>
    line.slice(1).forEach(([b, v], i) => {
      const [a, u] = line[i],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.13
      const x = (b[1] - a[1]) / d,
        z = (a[0] - b[0]) / d
      const p: P3 = [a[0], u, a[1]],
        q: P3 = [b[0], v, b[1]],
        r: P3 = [b[0] + x, v, b[1] + z],
        o: P3 = [a[0] + x, u, a[1] + z]
      const foot = (e: P3): P3 => [e[0], -0.1, e[2]]
      face(k, p, q, r, o, kerb)
      k.groundWall(foot(p), p, q, foot(q), 'stone:#8d908f')
      k.groundWall(foot(r), r, o, foot(o), 'stone:#8d908f')
    })
  )
}

function dome(k: Kit, [x, z]: Vec2, size: number) {
  terrain(k, () =>
    k.at(x, 0, z, x, () => {
      k.ball(0, size * 0.42, 0, size * 0.4, size * 0.5, size * 0.4, 'grass:#46683a')
      k.ball(0.04, size * 0.58, 0.02, size * 0.33, size * 0.43, size * 0.34, 'grass:#4d7040')
    })
  )
}

/** Planting seen from both sides, as two leafy halves that overlap. */
function twoSided(k: Kit, line: Vec2[], depth: number, ...rest: [number, Parameters<typeof thicket>[4]]) {
  for (const way of [line, [...line].reverse()])
    thicket(
      k,
      way.map(([x, z], i): Vec2 => {
        const a = way[Math.max(0, i - 1)],
          b = way[Math.min(way.length - 1, i + 1)],
          d = Math.hypot(b[0] - a[0], b[1] - a[1]) / (depth * 0.2)
        return [x - (b[1] - a[1]) / d, z + (b[0] - a[0]) / d]
      }),
      depth * 0.7,
      ...rest
    )
}

/** Low fence of diagonal boards in two rails. */
function diagonalFence(k: Kit, line: Vec2[]) {
  along(k, line, 1.8, (size, _, last) => {
    for (const y of [0.1, 0.84]) k.box(0, y, 0, size, 0.07, 0.07, 'matte:#6d5c42')
    for (let i = 0; i < 9; i++)
      k.box(((i + 0.5) / 9 - 0.5) * (size - 0.2), 0.47, 0, 0.12, 0.88, 0.03, 'matte:#7c6a4b', 0, 0, -0.5)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, 0.4, 0, 0.09, 1.1, 0.09, 'matte:#6d5c42')
  })
}

type Section = ReturnType<typeof roadSection>
function bradrusheRibbon(k: Kit, f: Feature, i: number, section: Section) {
  const { point, half, d } = section
  const band = (l: number, r: number, y: number, finish: string, t = 0, u = 1) =>
    face(k, point(t, l, y), point(t, r, y), point(u, r, y), point(u, l, y), finish)
  // Conduit Head Road lies on top where the two meet.
  band(-half, half, -0.0105, tarmac)
  for (const side of [-1, 1]) {
    // Lawn runs straight to the low kerb. It covers the raised strip on
    // which people walk, then falls back to the garden.
    band(side * half, side * (half + (i === 2 ? 6.4 : 3.2)), -0.052, lawn)
    band(side * half, side * (half + 0.13), -0.02, kerb)
    raisedFootway(f, i, side, section, undefined, (a, b, c, e) => {
      const mix = (p: P3, q: P3, t: number, y?: number): P3 => [
        p[0] + (q[0] - p[0]) * t,
        y ?? p[1] + (q[1] - p[1]) * t,
        p[2] + (q[2] - p[2]) * t,
      ]
      const innerA = mix(a, b, 0.09),
        innerE = mix(e, c, 0.09)
      face(k, a, innerA, innerE, e, kerb)
      face(k, innerA, b, c, innerE, lawn)
      face(k, b, mix(a, b, 1.95, -0.055), mix(e, c, 1.95, -0.055), c, lawn)
      k.groundWall([a[0], -0.04, a[2]], a, e, [e[0], -0.04, e[2]], 'stone:#8d908f')
    })
    // Faded double yellow lines round both corners, as far as the bend.
    if (i < 2)
      for (const inset of [0.34, 0.48]) {
        const r = side * (half - inset)
        band(r - 0.025, r + 0.025, -0.003, 'marking:#94855d', i ? 0 : 3.4 / d, i ? 0.8 : 1)
      }
  }
  streetParking(k, f.id, i)
}

const place: Place = {
  at: [-1830, -1150],
  reach: 130,
  ribbon(k, f, i, section) {
    if (f.id === fields) return bradrusheRibbon(k, f, i, section)
    const { point, half, d } = section
    const band = (l: number, r: number, y: number, finish: string, t = 0) =>
      face(k, point(t, l, y), point(t, r, y), point(1, r, y), point(1, l, y), finish)
    if (f.id === drive) {
      band(-half - 0.35, half + 0.35, -0.034, litter, 1 / d)
      band(-half, half, -0.014, oldTarmac)
      return
    }
    // The walk starts at the edge of the service road, not on its axis.
    const start = i ? 0 : 1.7 / d
    band(-half - 0.4, half + 0.4, -0.034, litter, start)
    band(-half, half, -0.02, 'aggregate:#a8926f', start)
  },
  *paint(k) {
    turningHead(k)
    yield
    gardens(k)
    yield
    westHomes(k)
    yield
    deStijlGarden(k)
    yield
    fieldHouseGarden(k)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'fence') diagonalFence(k, line)
      else if (kind === 'planter') gardenWall(k, line, height - 0.06, 'stock:#dcae84', 'stock:#c99b74')
      else if (kind === 'hedge' || name.startsWith('wild-drive'))
        twoSided(k, line, depth, height, planting[kind])
      else thicket(k, line, depth, height, planting[kind])
      yield
    }
    for (const [, at, size] of domes) dome(k, at, size)
    yield
    for (const [, centre, yaw, paint] of cars)
      parkedCar(k, {
        way: fields,
        segment: 0,
        centre,
        yaw,
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: 1,
        panels: [],
      })
  },
  homes: vergeHomes,
}
export default place

function turningHead(k: Kit) {
  // The stub reaches the forecourt of No. 7.
  crossover(
    k,
    fields,
    2,
    1,
    [
      [2.7, 12, 23.4],
      [2.92, 12, 23.4],
      [4.41, 13.2, 21.7],
      [5.85, 14.4, 20.9],
      [9, 15.5, 20.4],
    ],
    tarmac,
    -0.012
  )
  edging(k, [
    [road(12, 2.96), 0.045],
    [road(13.2, 4.42), 0.095],
    [road(14.4, 5.86), 0.03],
    [road(15.5, 9), 0.03],
  ])
  edging(k, [
    [road(20.4, 9), 0.03],
    [road(20.9, 5.86), 0.03],
    [road(21.7, 4.42), 0.095],
    [road(23.4, 2.96), 0.045],
  ])
  pave(
    k,
    [
      road(15.5, 8.9),
      road(20.4, 8.9),
      road(21.6, 11),
      road(25.5, 12.3),
      road(25.5, 16.9),
      road(21, 16.9),
      road(12.6, 15.2),
      road(12.6, 11.5),
    ],
    -0.024,
    oldTarmac
  )
  pave(k, [road(17.2, 15), road(18.6, 15), road(18.6, 18.8), road(17.2, 18.8)], -0.028, 'flags:#cbbfa9')
  // The far end closes with a kerb on both sides of the private drive.
  pave(k, [road(29.3, -2.95), road(29.3, 2.95), road(30, 2.6), road(30, -2.6)], -0.01, tarmac)
  edging(k, [
    [road(30.05, -1.7), 0.04],
    [road(30.05, -2.6), 0.04],
    [road(29.2, -3), 0.04],
  ])
  // The end garage opens on the turning head. A court behind it serves
  // Nos 5 and 6.
  pave(k, [road(26.2, 2.8), road(26.2, 6.2), road(30.9, 6.2), road(30.6, 2.6)], -0.016, oldTarmac)
  pave(
    k,
    [
      road(29.8, 1.4),
      road(30.3, 6.25),
      road(31.3, 6.4),
      road(31.4, 17.6),
      road(27, 17.6),
      road(27, 22.4),
      road(38.6, 22.4),
      road(39.2, 14),
      road(37.6, 6),
      road(34.6, 2),
    ],
    -0.026,
    gravel
  )
  // A narrow made path follows the west side as far as No. 3.
  crossover(
    k,
    fields,
    2,
    -1,
    [
      [3.12, 9.2, 25.4],
      [4.2, 9.2, 25.4],
    ],
    oldTarmac,
    0
  )
  crossover(k, fields, 2, -1, mouth(2.95, 6.4, [24.9, 28.4], [25, 28.2]), oldTarmac, 0.004)
  pave(
    k,
    [
      road(25, -6.3),
      road(28.3, -6.3),
      road(30.4, -11.5),
      road(30.6, -22.6),
      road(31.6, -27),
      road(27.4, -27),
      road(26, -19),
      road(25, -12),
    ],
    -0.024,
    oldTarmac
  )
  pave(
    k,
    [
      road(30.3, -11.4),
      road(39.2, -12),
      road(39.2, -16.6),
      road(38, -16.6),
      road(37.9, -13.2),
      road(30.4, -12.7),
    ],
    -0.028,
    'flags:#cbbfa9'
  )
}

function gardens(k: Kit) {
  // Gravel court between Nos 1 and 2, entered beside the planter. It keeps
  // clear of the verge that runs round the inside of the bend.
  crossover(k, fields, 2, -1, mouth(2.95, 6, [2.3, 5.5], [2.8, 5.4]), gravel)
  pave(
    k,
    [
      road(2.8, -5.9),
      road(5.4, -5.9),
      road(6.6, -6.8),
      road(8.5, -6.2),
      road(9.2, -16.6),
      road(7.6, -16.4),
      road(-1.2, -17.6),
      road(-1.6, -9),
      road(0.2, -6.8),
    ],
    -0.024,
    gravel
  )
  for (const [s, r, size, tint] of [
    [6.8, -5.5, 0.9, '#8f9a4a'],
    [7.8, -5.2, 0.8, '#7d8f45'],
  ] as const)
    shrub(k, ...road(s, r), size, tint)
  // No. 8: the drive crosses the lawn to its garage.
  crossover(k, fields, 1, 1, mouth(2.95, 5.9, [0.8, 8.6], [2.3, 7.8]), oldTarmac)
  pave(
    k,
    [
      [-1842.1, -1141.8],
      [-1837.5, -1144.9],
      [-1836, -1140.4],
      [-1834.8, -1137.3],
      [-1836.6, -1133.8],
      [-1839.9, -1135.3],
    ],
    -0.024,
    oldTarmac
  )
  terrain(k, () => {
    k.box(-1837.4, 0.25, -1146.2, 0.06, 0.6, 0.06, 'matte:#5a4a36')
    k.sign(-1837.45, 0.5, -1146.24, 0.24, 0.2, '8', '#efe9d8', '#8a4a22', -2.1, { border: false })
  })
  const beds: [number, number, number, string][] = [
    [-1831.5, -1148.6, 1, '#7a8a52'],
    [-1819.6, -1169.6, 1.1, '#7c8b4c'],
    [-1817.2, -1168.4, 1.2, '#6a8047'],
    [-1833.8, -1183.4, 0.9, '#8b9a6a'],
    [-1817, -1150.6, 1.2, '#5f7a43'],
    [-1812.4, -1152.6, 1.1, '#7a8a52'],
  ]
  for (const [x, z, size, tint] of beds) shrub(k, x, z, size, tint)
  const lamp = road(9.6, 4.55)
  lampColumn(k, ...lamp, Math.atan2(-0.885, -0.466), 6, 'metal:#9a9f9f')
  terrain(k, () => k.cyl(lamp[0], 0.65, lamp[1], 0.092, 0.1, 1.5, 'metal:#26282a', 10))
  // No. 4, at the end of the private drive.
  pave(
    k,
    [
      [-1818.7, -1205.6],
      [-1816.2, -1217],
      [-1801, -1216.8],
      [-1804.8, -1208.4],
      [-1808, -1201.2],
      [-1812, -1202.8],
    ],
    -0.026,
    gravel
  )
}

const conduitMouth = (k: Kit, side: number, near: Vec2, far: Vec2, out: number, finish: string) => {
  const d = roadSection(ways.get(conduit)!, 1).d
  const turn = ([a, b]: Vec2): Vec2 => [d - b, d - a]
  crossover(k, conduit, 1, side, mouth(2.95, out, turn(near), turn(far)), finish)
}

function westHomes(k: Kit) {
  // Nos 24 and 26 share one opening in the verge.
  conduitMouth(k, 1, [4.9, 9.4], [5.4, 8.8], 6, oldTarmac)
  pave(
    k,
    [
      beside(5.4, 5.9),
      beside(8.8, 5.9),
      beside(9.6, 11),
      beside(17.7, 12.2),
      beside(17.7, 18.6),
      beside(12.4, 19.6),
      beside(8.6, 17),
      beside(6.6, 29.4),
      beside(1.4, 29.4),
      beside(4, 17),
    ],
    -0.024,
    gravel
  )
  // No. 22 has the south half of the garages.
  conduitMouth(k, 1, [30.2, 34.4], [30.6, 33.9], 6, oldTarmac)
  pave(
    k,
    [
      beside(30.6, 5.9),
      beside(33.9, 5.9),
      beside(34.6, 12),
      beside(35.6, 20.4),
      beside(33.6, 21.2),
      beside(29.7, 18.4),
      beside(29.7, 12.2),
    ],
    -0.024,
    gravel
  )
  // Flagged paths reach the front doors of Nos 22 and 26.
  pave(
    k,
    [beside(31.1, 19.2), beside(32.4, 20.1), beside(32.4, 28.9), beside(31.1, 28.9)],
    -0.028,
    'flags:#cbbfa9'
  )
  pave(
    k,
    [
      beside(2.6, 26.6),
      beside(1.7, 28.9),
      beside(-0.3, 30.4),
      beside(-0.3, 39.7),
      beside(-1.55, 39.7),
      beside(-1.55, 29.4),
    ],
    -0.03,
    'flags:#cbbfa9'
  )
  for (const [u, r, size, tint] of [
    [10.6, 21.6, 1.2, '#6c8148'],
    [41.4, 27.7, 1.1, '#6a8047'],
    [44.4, 27.9, 0.9, '#7a8a52'],
  ] as const)
    shrub(k, ...beside(u, r), size, tint)
}

function deStijlGarden(k: Kit) {
  // Pale gravel along the east side and up to the low north block.
  conduitMouth(k, -1, [19.4, 23.8], [20, 23.4], 6, gravel)
  pave(
    k,
    [
      beside(20, -5.9),
      beside(23.4, -5.9),
      beside(24.6, -9.6),
      beside(23.4, -13.2),
      beside(7.1, -13.4),
      beside(7.2, -20.2),
      beside(3.8, -20.2),
      beside(4.4, -11.5),
      beside(8, -9),
      beside(17, -8.7),
    ],
    -0.024,
    gravel
  )
  // Stone terrace below the main window.
  pave(
    k,
    [
      [-1886.6, -1123],
      [-1879.3, -1119.7],
      [-1880.5, -1117],
      [-1887.8, -1120.3],
    ],
    -0.016,
    'flags:#bdb5a4'
  )
  shrub(k, ...beside(22.7, -13), 1.4, '#5d7a40')
}

function fieldHouseGarden(k: Kit) {
  // The hedge along the lane stops at the garage door. Porous paving fills
  // the angle of the house behind it. The lane has soft edges 2 m from its
  // axis, inside the line where people step up.
  crossover(
    k,
    lane,
    4,
    1,
    [
      [1.96, 35.6, 41.4],
      [2.93, 35.9, 41],
      [4.41, 36, 40.6],
      [5.85, 36, 40.3],
      [7.9, 35.4, 40.2],
    ],
    gravel
  )
  const paving: Vec2[] = [
    [36, 7.4],
    [35.6, 14],
    [25.2, 14],
    [15.8, 10.6],
    [15.8, 9],
    [25.6, 7.4],
  ]
  pave(
    k,
    paving.map(([s, r]) => byField(s, r)),
    -0.026,
    gravel
  )
}
