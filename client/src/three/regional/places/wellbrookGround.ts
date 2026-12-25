import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rigid, terrain, type Kit } from '../../kit'
import { nearest, roadWidth } from '../../streetPlan'
import { walkHeight } from '../../walkHeight'
import { raisedFootway } from '../footways'
import { parkedCar, streetParking } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, garageDoor, lampColumn, type P3 } from '../placeParts'
import { sapling, thicket } from '../ruralParts'
import { black, buffDark, roof, tile } from '../wellbrookParts'
import {
  at,
  boards,
  cars,
  divisions,
  garages,
  hedges,
  lamps,
  plate,
  saplings,
  scrub,
  shrubs,
  uprights,
  yaw,
  type Garage,
} from './plans/wellbrookGround'

// Streets, front gardens, garages and planting of Wellbrook Way, Girton, south
// of the crossroads, and the finish of the streets beyond the painted homes.
// Seen on 1 September 2012 (Hugh Venables, CC BY-SA 2.0): reddish asphalt with
// concrete kerbs, a strip of pale granite setts, then flush grey-brown blocks,
// cars nose-in on the drives, low hedges, narrow upright trees and grey lamps.
// https://commons.wikimedia.org/wiki/File:New_housing_near_Cambridge_-_geograph.org.uk_-_3154134.jpg
// Measured from the Environment Agency 1 m survey of 11 December 2019: corner
// hedges, garages, garden trees and the belt behind Thornton Road. Most lie up
// to 3 m from the mapped homes, so they are set out from the homes here.
// Street surfaces: OpenStreetMap contributors, read 25 December 2026.
// Estimated: garden divisions and paving, lamp places, species, garage doors,
// the parking court, and every hedge or shrub below about 60 cm.
const tarmac = 'asphalt:#a89f98',
  walk = 'asphalt:#a39c97',
  patch = 'asphalt:#85807c',
  blocks = 'herringbone:#b6bcbe',
  drive = 'herringbone:#b3a08f',
  channel = 'setts:#9a9b9a',
  granite = 'setts:#d3d8de',
  slabs = 'flags:#cfc8ba',
  bark = 'aggregate:#77604c',
  concrete = 'stone:#b2ada3'
const mown = ['#7ea457', '#86a85c', '#79a055', '#8aa65f', '#809f58'].map((tint) => 'grass:' + tint)

// Clipped privet, darker box and a loose mix. The first shade is the core.
const foliage = [
  { core: ['#9dbf6e', '#93b466', '#a6c878'], tints: ['#c3d0a4', '#a5ba8a', '#d0d69c'] },
  { core: ['#7fa15f', '#89ab67'], tints: ['#93ad7f', '#a5ba8a', '#86a077'] },
  { core: ['#8eb167', '#98bc70'], tints: ['#a9bb86', '#93ad7f', '#b9c495'] },
]
const clipped = { rough: 0.045, sprays: 3.4, size: 0.46 }
const loose = { rough: 0.2, sprays: 5, size: 0.55 }

/** Local X runs along the main street in metres and local Z to its right. */
const estate = (k: Kit, paint: () => void) => {
  const [x, z] = at(0, 0)
  terrain(k, () => k.at(x, 0, z, yaw, paint))
}
const path = (line: Vec2[]) => line.map(([s, r]) => at(s, r))
/** Streets and drives share one paving grid, so that overlaps at junctions agree. */
const grid = ([x, , z]: P3): Vec2 => {
  const [a, b] = at(0, 0)
  return [(x - a) * 0.78379 + (z - b) * 0.62102, (z - b) * 0.78379 - (x - a) * 0.62102]
}

function lay(k: Kit, outline: Vec2[], y: number, finish: string) {
  const ring = outline.map(([s, r]) => new Vector2(s, r))
  estate(k, () => {
    for (const face of ShapeUtils.triangulateShape(ring, [])) {
      const [a, b, c] = face.map((i) => outline[i])
      const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
      const p = down ? [a, c, b] : [a, b, c]
      k.tri([p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], [p[2][0], y, p[2][1]], finish, p)
    }
  })
}
const rect = (s: number, S: number, r: number, R: number): Vec2[] => [
  [s, r],
  [S, r],
  [S, R],
  [s, R],
]

/** Paving height above the ground, 8 mm over the grass and below the walker's feet. */
const low = -0.022
/** Fall from the back edge of a footway to a drive or path over half a metre. */
function mouth(k: Kit, p: Vec2, q: Vec2, [ds, dr]: Vec2, finish: string) {
  const lift = ([s, r]: Vec2) => {
    const [x, z] = at(s - ds * 0.08, r - dr * 0.08)
    return Math.max(low, walkHeight(x, z) - terrainHeight(x, z) + 0.002)
  }
  const P: Vec2 = [p[0] + ds / 2, p[1] + dr / 2],
    Q: Vec2 = [q[0] + ds / 2, q[1] + dr / 2]
  const corners: P3[] = [
    [p[0], lift(p), p[1]],
    [P[0], low, P[1]],
    [Q[0], low, Q[1]],
    [q[0], lift(q), q[1]],
  ]
  if ((q[0] - p[0]) * dr - (q[1] - p[1]) * ds < 0) corners.reverse()
  const uv = corners.map(([s, , r]): Vec2 => [s, r])
  estate(k, () => {
    k.tri(corners[0], corners[1], corners[2], finish, uv.slice(0, 3))
    k.tri(corners[0], corners[2], corners[3], finish, [uv[0], uv[2], uv[3]])
  })
}

const carriageways = region.roads.filter(
  ({ tags, points: [[x, z]] }) =>
    /^(residential|service|unclassified)$/.test(tags.highway) && Math.hypot(x + 1840, z + 2860) < 320
)
/** Lengths of a channel that no other carriageway crosses, as shares of one segment. */
function clear(f: Feature, spot: (t: number) => number[], d: number) {
  const runs: Vec2[] = [],
    n = Math.max(1, Math.round(d / 0.4))
  for (let i = 0; i < n; i++) {
    const [x, , z] = spot((i + 0.5) / n)
    const crossed = carriageways.some(
      (road) =>
        road !== f &&
        road.points.slice(1).some((p, j) => nearest(x, z, road.points[j], p) < (roadWidth(road) / 2) ** 2)
    )
    if (crossed) continue
    const last = runs.at(-1)
    if (last && Math.abs(last[1] - i / n) < 1e-6) last[1] = (i + 1) / n
    else runs.push([i / n, (i + 1) / n])
  }
  return runs
}

// Where two footways cross, these lie a little higher, so that only one shows.
const upper = new Set([
  'w4076048',
  'w1369947969',
  'w1369947974',
  'w1369947973',
  'w1369947956',
  'w375554318',
  'w1369938891',
  'w1369947972',
  'w1369947968',
  'w1369947967',
  'w220488077',
  'w1369947952',
])

const ribbon: Place['ribbon'] = (k, f, index, section) => {
  const { point, d, half } = section,
    { highway, surface } = f.tags
  function band(t: number, u: number, l: number, r: number, y: number, finish: string) {
    const p = [point(t, l, y), point(t, r, y), point(u, r, y), point(u, l, y)],
      uv = p.map(grid)
    k.tri(p[0], p[1], p[2], finish, uv.slice(0, 3))
    k.tri(p[0], p[2], p[3], finish, [uv[0], uv[2], uv[3]])
  }
  if (/way$/.test(highway)) {
    // The two paths and the end paths of the blocks of four
    const y = highway === 'cycleway' ? -0.017 : -0.021
    band(0, 1, -half, half, y, walk)
    for (const s of [-1, 1]) band(0, 1, s * half - 0.03, s * half + 0.03, y + 0.005, concrete)
    return
  }
  const paved = surface === 'paving_stones'
  // Blocks run over the end of the asphalt.
  const y = paved ? -0.006 : -0.012
  band(0, 1, -half, half, y, paved ? blocks : tarmac)
  if (paved)
    for (const l of [-half, half - 0.22])
      for (const [t, u] of clear(f, (v) => point(v, l + 0.11, 0), d))
        band(t, u, l, l + 0.22, y + 0.003, channel)
  // The standard footway keeps its height for walkers. Change only its finish.
  const finish = paved ? blocks : walk,
    lift = upper.has(f.id) ? 0.003 : 0
  for (const side of [1, -1])
    raisedFootway(f, index, side, section, {
      tri(a, b, c, stone, uv) {
        // The helper winds the left side the other way round.
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
        const p = (up ? [a, b, c] : [a, c, b]).map(([x, y, z]): P3 => [x, y + lift, z])
        if (stone.startsWith('pavement')) k.tri(p[0], p[1], p[2], finish, p.map(grid))
        else k.tri(p[0], p[1], p[2], stone, uv && (up ? uv : [uv[0], uv[2], uv[1]]))
      },
      groundWall: (...wall) => k.groundWall(...wall),
    })
  // The south-west end of this street stops at grass. Edge it like the paths.
  if (f.id === 'w1369947969' && !index) band(-0.12 / d, 0, -half - 1.48, half + 1.48, -0.016, concrete)
  /** Setts across the road beside the blocks, then a repaired joint in the asphalt. */
  const ramp = (end: 0 | 1, from = 0) => {
    const cross = (a: number, b: number, l: number, r: number, h: number, tint: string) =>
      end ? band(1 - b / d, 1 - a / d, l, r, h, tint) : band(a / d, b / d, l, r, h, tint)
    if (from) cross(0, from, -half, half, -0.006, blocks)
    cross(from, from + 1.25, -half, half, -0.001, granite)
    // A paved street ends at the setts, so the joint is in the street beyond.
    const joint = paved ? -0.45 : from + 1.25
    cross(joint, joint + 0.45, 0.3 - half, half - 0.5, -0.006, patch)
  }
  if (f.id === 'w4076045') {
    ramp(0)
    ramp(1)
    for (const [s, u, l, r] of [
      [21, 24.6, -2.2, -1.3],
      [43.2, 44.1, -2.95, 1.1],
      [57.5, 63, 0.9, 1.7],
    ])
      band(s / d, u / d, l, r, -0.0075, patch)
    for (const [s, r] of [
      [19.4, 2.72],
      [19.4, -2.72],
      [54.6, 2.72],
      [54.6, -2.72],
    ])
      band((s - 0.23) / d, (s + 0.23) / d, r - 0.17, r + 0.17, -0.005, 'grate:#5c5e5d')
    for (const s of [33, 70]) band((s - 0.33) / d, (s + 0.33) / d, -0.6, 0.06, -0.006, 'grate:#77797a')
    streetParking(k, f.id, index)
  } else if (f.id === 'w1369947974') ramp(1)
  else if (f.id === 'w1369947969' && index === f.points.length - 2) ramp(1, 4.6)
}

/** Back edges of the footways along w375554328, which runs slightly askew. */
const north = (s: number) => 60.6 - 0.0119 * (s + 1.9) - 4.43,
  south = (s: number) => north(s) + 8.86

/** Dropped kerbs in front of drives: along, then the street's axis and the side. */
const drops: [s: number, S: number, axis: number, side: 1 | -1][] = [
  ...(
    [
      [13.8, 17],
      [17.9, 20.7],
      [23.9, 26.7],
      [28.3, 31.1],
      [36.2, 39.3],
      [40.6, 43.7],
      [48.1, 50.8],
      [51.5, 54.4],
      [59, 61.3],
      [62.2, 65],
    ] as Vec2[]
  ).map(([s, S]): [number, number, number, 1] => [s, S, 0, 1]),
  [9.9, 14.1, north(12) + 4.43, -1],
  [22.3, 25, north(23.6) + 4.43, 1],
]
function droppedKerbs(k: Kit) {
  const lift = (q: number) => 0.034 + (0.036 * q) / 1.48,
    foot = 2.95 - 0.24
  estate(k, () => {
    for (const [from, to, axis, side] of drops) {
      // Swap the ends on the left, so that every face still looks up.
      const [s, S] = side > 0 ? [from, to] : [to, from]
      const r = (q: number) => axis + side * q
      const slab = (a: number, y: number, b: number, Y: number) => {
        k.tri([s, y, r(a)], [s, Y, r(b)], [S, Y, r(b)], concrete)
        k.tri([s, y, r(a)], [S, Y, r(b)], [S, y, r(a)], concrete)
      }
      slab(foot, -0.004, 2.95, lift(0))
      slab(2.95, lift(0), 3.12, lift(0.17))
      for (const [x, a, b] of [
        [s, foot, 2.95],
        [S, 2.95, foot],
      ]) {
        const y = (q: number) => (q === foot ? -0.012 : lift(0))
        k.tri([x, y(a), r(a)], [x, -0.012, r(2.95)], [x, y(b), r(b)], concrete)
      }
    }
  })
}

type Paving = [finish: string, outline: Vec2[], ...mouths: [p: Vec2, q: Vec2, out: Vec2][]]
const right: Vec2 = [0, 1],
  left: Vec2 = [0, -1],
  on: Vec2 = [1, 0],
  back: Vec2 = [-1, 0]
/** A long edge in short lengths, because the footway beside it rises and falls. */
const slope = ([s, r]: Vec2, [S, R]: Vec2, out: Vec2, n: number): [Vec2, Vec2, Vec2][] =>
  Array.from({ length: n }, (_, i) => {
    const along = (t: number): Vec2 => [s + ((S - s) * t) / n, r + ((R - r) * t) / n]
    return [along(i), along(i + 1), out]
  })
/** Path straight from a footway to a door: along, then right from the footway to the wall. */
const across = (s: number, from: number, to: number, w = 1.2): Paving => {
  const out = to > from ? right : left
  return [
    slabs,
    rect(s - w / 2, s + w / 2, from + out[1] * 0.48, to),
    [[s - w / 2, from], [s + w / 2, from], out],
  ]
}
const beside = (r: number, from: number, to: number, w = 1.2): Paving => {
  const out = to > from ? on : back
  return [
    slabs,
    rect(from + out[0] * 0.48, to, r - w / 2, r + w / 2),
    [[from, r - w / 2], [from, r + w / 2], out],
  ]
}
const paving: Paving[] = [
  // Drives of 206 to 224, open from house to house
  [drive, rect(11, 67.7, 4.9, 15.3), [[11, 4.43], [67.7, 4.43], right]],
  // Shared paths of the three bent pairs
  [
    slabs,
    [
      [76.5, 4.9],
      [77.9, 4.9],
      [77.9, 11.9],
      [83.1, 15.2],
      [82.4, 16.3],
      [78, 13.6],
      [72.6, 13.8],
      [72.6, 12.3],
      [76.5, 12.1],
    ],
    [[76.5, 4.43], [77.9, 4.43], right],
  ],
  [
    slabs,
    [
      [76.2, -4.9],
      [77.6, -4.9],
      [77.6, -6.4],
      [82.7, -9.6],
      [82, -10.8],
      [77.3, -8],
      [71.5, -7.4],
      [71.5, -6],
      [76.2, -6.5],
    ],
    [[76.2, -4.43], [77.6, -4.43], left],
  ],
  [
    slabs,
    [
      [102.3, 4.9],
      [103.7, 4.9],
      [103.7, 11.5],
      [109.4, 11.7],
      [109.4, 13],
      [103.1, 12.9],
      [98.7, 16.7],
      [97.8, 15.7],
      [102.3, 11.8],
    ],
    [[102.3, 4.43], [103.7, 4.43], right],
  ],
  across(57.4, -4.43, -7.2),
  across(64, -4.43, -7.2),
  ...[52, 44.45, 41.9, 34.45].map((r) => beside(r, 95.73, 99.2)),
  // The street paving runs into the corners inside the hedges.
  [
    blocks,
    [
      [79, 4.3],
      [86.8, 4.3],
      [86.8, 14],
      [86.1, 14],
      [85.8, 10.9],
      [83.6, 7.3],
      [80.9, 5.15],
      [79, 5],
    ],
    ...slope([79, 4.43], [86.5, 4.43], right, 5),
    ...slope([86.6, 4.6], [86.67, 14], back, 7),
  ],
  [
    blocks,
    [
      [79, -4.3],
      [86.6, -4.3],
      [86.6, -10],
      [86, -10],
      [84.7, -7.3],
      [81.8, -4.95],
      [79, -4.75],
    ],
    ...slope([79, -4.43], [86.5, -4.43], left, 5),
    ...slope([86.6, -4.6], [86.6, -10], back, 4),
  ],
  [
    blocks,
    [
      [95.4, 4.3],
      [101, 4.3],
      [100.2, 5.1],
      [97.7, 6.9],
      [96, 10.3],
      [95.9, 14],
      [95.4, 14],
    ],
    ...slope([95.8, 4.43], [100.6, 4.43], right, 4),
    ...slope([95.46, 4.6], [95.5, 10], on, 4),
  ],
  // South-west streets
  across(19.5, north(19.5), 52.7),
  across(31.4, north(31.4), 52.9),
  beside(52.9, -16.03, -18.3),
  beside(48.05, -7.17, -5),
  beside(32.75, -7.17, -2.7),
  [drive, rect(-6.7, -2.4, 38.1, 42.1), [[-7.17, 38.1], [-7.17, 42.1], on]],
  // Behind the fence that ends the drive of No. 204
  [drive, rect(1, 3, 23.5, 27.2)],
  [drive, rect(9.7, 14.3, 50.9, 55.6), [[9.7, north(9.7)], [14.3, north(14.3)], left]],
  across(-10.6, 64, 68.8, 1.2),
  across(6.05, south(6.05), 66.9),
  across(16.15, south(16.15), 66.3),
  [drive, rect(-5.5, -0.4, 64.9, 76.6), [[-5.5, 64.45], [-0.4, south(-0.4)], right]],
  [drive, rect(22.2, 25.1, 64.9, 68.7), [[22.2, south(22.2)], [25.1, south(25.1)], right]],
  [slabs, rect(32.9, 35.6, 70.3, 71.5)],
  // Paths along the rows that face the gardens
  [slabs, rect(46.9, 49.4, 33.2, 55.1), [[46.9, north(46.9)], [49.4, north(49.4)], left]],
  [slabs, rect(44.7, 46.5, 64.9, 84.1), [[44.7, south(44.7)], [46.5, south(46.5)], right]],
  [
    tarmac,
    [
      [35.6, 78.2],
      [39.3, 78.2],
      [39.3, 79.4],
      [43.8, 79.4],
      [43.8, 88.4],
      [34.7, 88.4],
      [34.7, 79.4],
      [35.6, 79.4],
    ],
  ],
  [slabs, rect(102.4, 103.7, 58.2, 79)],
  // From these paths to the side doors of the blocks of four
  [slabs, rect(69.25, 70.1, 79.3, 80.3)],
  [slabs, rect(83.25, 84.3, 78.4, 79.6)],
  [slabs, rect(85.9, 87.7, 78.5, 79.6)],
  [slabs, rect(100.8, 102.4, 77.5, 78.7)],
  [slabs, rect(101.6, 102.4, 70.6, 71.9)],
  [slabs, rect(111.8, 114.6, 57.6, 81.4)],
  [
    slabs,
    [
      [120.8, 54.4],
      [122.6, 54.4],
      [122.6, 53.6],
      [130.1, 53.4],
      [130.1, 54],
      [131.5, 54],
      [131.5, 52.2],
      [120.8, 52.3],
    ],
  ],
  [
    slabs,
    [
      [150.2, 59],
      [151.6, 59],
      [151.6, 69.7],
      [144.5, 70.4],
      [144.4, 69.2],
      [150.2, 68.6],
    ],
  ],
]

/** Planted strips beside the drives of 206 to 224. */
const beds: [s: number, S: number, r: number, R: number, finish: number][] = [
  [11.6, 13.4, 5.55, 11.3, 0],
  [21, 21.95, 5.2, 10.8, 1],
  [22.45, 23.6, 5.2, 10.8, 1],
  [31.4, 33.15, 5.55, 11.4, 0],
  [33.65, 35.9, 5.55, 11.4, 0],
  [43.9, 45.9, 5.55, 10.8, 1],
  [46.4, 47.9, 5.2, 10.8, 0],
  [54.7, 56.6, 5.55, 11, 1],
  [57.1, 58.8, 5.55, 11, 0],
  [65.2, 67.2, 5.55, 11.4, 0],
]
type Yard = [s: number, S: number, r: number, R: number, house: 's-' | 's+' | 'r-' | 'r+']
/** Back gardens, each with a small terrace at the house. */
const yards: Yard[] = [
  [12.2, 17.4, 25.4, 32.3, 'r-'],
  ...(
    [
      [17.6, 22.2],
      [22.4, 26.9],
      [27.2, 33.3],
      [33.6, 39.8],
      [40, 46.1],
      [46.3, 51.1],
      [51.4, 56.7],
      [57, 61.8],
      [62.1, 67.1],
    ] as Vec2[]
  ).map(([s, S]): Yard => [s, S, 21.4, 32.3, 'r-']),
  [68.2, 81, 20.8, 29.2, 'r-'],
  ...(
    [
      [33.2, 38.1],
      [38.3, 43.6],
      [43.8, 49.4],
      [49.6, 54.7],
    ] as Vec2[]
  ).map(([r, R]): Yard => [58.7, 68.1, r, R, 's-']),
  ...(
    [
      [32.5, 36.3],
      [36.4, 41.3],
      [41.5, 46.4],
      [46.6, 51.7],
    ] as Vec2[]
  ).map(([r, R]): Yard => [68.3, 77.4, r, R, 's+']),
  [97.3, 105.6, 24.6, 32.5, 'r-'],
  [105.8, 114.7, 20.6, 32.5, 'r-'],
  ...(
    [
      [33, 37.9],
      [38.1, 43],
      [43.2, 48.1],
      [48.2, 53],
    ] as Vec2[]
  ).map(([r, R]): Yard => [108.3, 117.1, r, R, 's-']),
  [120.5, 126.1, 32.7, 42.3, 'r+'],
  [126.2, 131.6, 32.7, 42.3, 'r+'],
  ...(
    [
      [63.6, 68.6],
      [68.8, 73.6],
      [73.8, 78.6],
      [78.8, 84.1],
    ] as Vec2[]
  ).map(([r, R]): Yard => [57.3, 65.3, r, R, 's-']),
  ...(
    [
      [67.2, 71.7],
      [71.9, 76],
      [76.2, 80.9],
    ] as Vec2[]
  ).map(([r, R]): Yard => [123.5, 133.4, r, R, 's-']),
  [10.4, 25.4, 32.5, 46.2, 'r+'],
  [25.6, 38.1, 32.5, 46.2, 'r+'],
  [2.7, 10.2, 27.6, 42.1, 's-'],
  [0, 9.5, 42.4, 48.8, 's-'],
  [-14.8, -3.2, 77.1, 87.5, 'r-'],
  [-3, 11.1, 76, 87.5, 'r-'],
  [11.3, 23.5, 74.6, 87.5, 'r-'],
  [23.7, 34.4, 77.2, 87.5, 'r-'],
  [70.4, 76.4, 80.1, 90.9, 'r-'],
  [76.6, 83, 79.8, 90.9, 'r-'],
  [88, 93.9, 79.2, 90.9, 'r-'],
  [94.1, 100.5, 78.9, 90.9, 'r-'],
  [70.3, 82.7, 63.3, 69, 'r+'],
  [87.5, 99.9, 62.6, 68.2, 'r+'],
  [142.2, 152.4, 78, 86.2, 'r-'],
]
function yard(k: Kit, [s, S, r, R, house]: Yard, i: number) {
  lay(k, rect(s, S, r, R), -0.04, mown[(i * 3) % 5])
  const d = 1.8 + (i % 3) * 0.35,
    inset = Math.min(1.4, (house[0] === 's' ? R - r : S - s) * 0.16)
  const [a, A] = house === 's-' ? [s, s + d] : house === 's+' ? [S - d, S] : [s + inset, S - inset],
    [b, B] = house === 'r-' ? [r, r + d] : house === 'r+' ? [R - d, R] : [r + inset, R - inset]
  lay(k, rect(a, A, b, B), -0.027, i % 4 === 2 ? drive : slabs)
}

const turn = (quarter: number) => yaw + (quarter * Math.PI) / 2
/** Brick garage. Its ridge runs along the front, as on the seen homes. */
function garage(k: Kit, { s, r, front, ridge, doors, joined }: Garage, i: number) {
  const across = front === 's-' ? r : s,
    deep = front === 's-' ? s : r
  const w = (across[1] - across[0]) / 2,
    d = (deep[1] - deep[0]) / 2,
    angle = turn(front === 'r+' ? 0 : front === 'r-' ? 2 : -1),
    eaves = 2.5
  const [x, z] = at((s[0] + s[1]) / 2, (r[0] + r[1]) / 2)
  const level = terrainHeight(x + Math.sin(angle) * (d + 0.3), z + Math.cos(angle) * (d + 0.3))
  rigid(k, level, () =>
    k.at(x, 0, z, angle, () => {
      k.box(0, (eaves - 0.6) / 2, 0, 2 * w, eaves + 0.6, 2 * d, buffDark)
      roof(k, { w, d, eaves, ridge, finish: tile, brick: buffDark, verges: joined ? [0, 0] : [0.07, 0.07] })
      k.at(0, 0, d, 0, () => {
        const size = Math.min(2.2, (2 * w) / doors - 0.45)
        for (let j = 0; j < doors; j++)
          garageDoor(
            k,
            ((j + 0.5) / doors - 0.5) * 2 * w * 0.97,
            0,
            size,
            ['#eceae3', '#dfe1dd', '#e7e2d6'][i % 3]
          )
      })
    })
  )
}

/** Narrow upright tree, like a fastigiate hornbeam: a dark uneven core inside a coat of leaf sprays. */
function upright(k: Kit, s: number, r: number, height: number, crown: number, seed: number) {
  const next = rng(Math.round(s * 61 + r * 17 + 5000)),
    { core, tints } = foliage[seed % 2 ? 2 : 0]
  /** Half width of the crown at this share of the height. */
  const wide = (v: number) =>
    (crown / 2) * Math.max(0, Math.sin(Math.PI * Math.min(1, (v - 0.14) / 0.9) ** 0.72)) ** 0.8
  const [x, z] = at(s, r)
  terrain(k, () =>
    k.at(x, 0, z, seed, () => {
      k.cyl(0, height * 0.12, 0, 0.055, 0.075, height * 0.3, '#75695a', 7)
      const stops = [0.17, 0.32, 0.5, 0.68, 0.84, 0.96]
      stops.slice(1).forEach((v, i) => {
        const u = stops[i]
        k.cyl(
          (next() - 0.5) * 0.12,
          (height * (u + v)) / 2,
          (next() - 0.5) * 0.12,
          wide(v) * 0.74,
          wide(u) * 0.74,
          height * (v - u) + 0.05,
          'grass:' + core[i % core.length],
          7
        )
      })
      for (let i = 0; i < 98; i++) {
        const v = 0.16 + 0.84 * next() ** 1.15,
          turn = next(Math.PI * 2),
          size = 0.2 + next(0.16)
        const out = wide(v) * (0.72 + next(0.34))
        k.at(Math.sin(turn) * out, height * v, Math.cos(turn) * out, turn + next(1.2) - 0.6, () => {
          // Each spray climbs and leans away from the stem.
          const tint = 'xuLeaves:' + tints[i % tints.length],
            a: P3 = [-size * 0.7, -size, 0],
            b: P3 = [size * 0.7, -size, 0],
            c: P3 = [size * 0.7, size, size * 0.6],
            d: P3 = [-size * 0.7, size, size * 0.6]
          k.tri(a, b, c, tint, [
            [0.13, 0.05],
            [0.875, 0.05],
            [0.875, 0.98],
          ])
          k.tri(a, c, d, tint, [
            [0.13, 0.05],
            [0.875, 0.98],
            [0.13, 0.98],
          ])
        })
      }
    })
  )
}

/** Plain rear fence, one board face and a post for each bay. */
function division(k: Kit, line: Vec2[], i: number) {
  const tint = 'matte:' + ['#8a7558', '#7f6d53', '#94805f'][i % 3]
  along(k, path(line), 3.6, (size) => {
    k.box(0, 0.88, 0, size, 1.8, 0.035, tint)
    k.box(-size / 2, 0.92, 0, 0.1, 1.96, 0.1, tint)
  })
}

/** White plate with black capitals on two posts, facing the main street. */
function namePlate(k: Kit) {
  const [x, z] = at(...plate)
  terrain(k, () =>
    k.at(x, 0, z, turn(2), () => {
      for (const s of [-0.42, 0.42]) k.box(s, 0.32, -0.03, 0.06, 0.84, 0.05, black)
      k.box(0, 0.6, 0, 1.16, 0.24, 0.025, black)
      k.sign(0, 0.6, 0.016, 1.12, 0.2, 'WELLBROOK WAY', '#f2f1ec', '#1d1e1f', 0, {
        font: 'Arial,sans-serif',
        weight: 700,
        height: 0.56,
        border: false,
      })
    })
  )
}

const place: Place = {
  at: [-1815, -2790],
  reach: 105,
  ribbon,
  *paint(k) {
    yards.forEach((plot, i) => yard(k, plot, i))
    yield
    for (const [finish, outline, ...mouths] of paving) {
      lay(k, outline, low, finish)
      for (const [p, q, out] of mouths) mouth(k, p, q, out, finish)
    }
    yield
    droppedKerbs(k)
    for (const [i, [s, S, r, R, soil]] of beds.entries())
      lay(k, rect(s, S, r, R), -0.012, soil ? bark : mown[i % 5])
    namePlate(k)
    yield
    for (const [i, [height, depth, leaf, ...line]] of hedges.entries()) {
      thicket(k, path(line), depth, height, { ...foliage[leaf], ...clipped, ...(height > 2 && { size: 0.7 }) })
      if (i % 12 === 11) yield
    }
    yield
    for (const [s, r, size, height, leaf] of shrubs)
      thicket(
        k,
        path([
          [s - size * 0.3, r],
          [s + size * 0.3, r],
        ]),
        Math.min(1.1, size),
        height,
        {
          ...foliage[leaf],
          ...loose,
        }
      )
    yield
    for (const [i, line] of boards.entries()) {
      boardFence(k, path(line), 1.8, ['#8a7558', '#96835f', '#7f6d53'][i % 3])
      if (i % 8 === 7) yield
    }
    yield
    divisions.forEach((line, i) => division(k, line, i))
    yield
    garages.forEach((g, i) => garage(k, g, i))
    for (const [s, r, quarter] of lamps) lampColumn(k, ...at(s, r), turn(quarter), 7)
    yield
    for (const [i, tree] of uprights.entries()) upright(k, ...tree, i)
    for (const [i, [s, r, height, crown]] of saplings.entries())
      sapling(k, ...at(s, r), height, crown, foliage[i % 3].tints)
    yield
    for (const [height, depth, ...line] of scrub)
      thicket(k, path(line), depth, height, { ...foliage[2], rough: 0.3, sprays: 1.6, size: 1.3 })
    yield
    for (const [s, r, side, paint] of cars)
      parkedCar(k, {
        way: 'w4076045',
        segment: 0,
        centre: at(s, r),
        yaw: turn(side > 0 ? 0 : 2),
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: paint % 2 ? 1.05 : 0.982,
        panels: [],
      })
  },
}
export default place
