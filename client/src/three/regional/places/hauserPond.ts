import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import {
  bushes,
  clump,
  dryGrass,
  flags,
  flat,
  pieces,
  reeds,
  scatter,
  steelRail,
  stoneBaskets,
  type Leaves,
} from '../hauserParts'
import type { Place } from '../placePainters'
import { along, pave, sheet } from '../placeParts'
import plan, {
  benches,
  between,
  eastBaskets,
  eastTail,
  lifebuoys,
  ramp,
  rampRails,
  returns,
  shift,
  southLeg,
  spur,
  spurRail,
  treadRails,
  westLeg,
} from './plans/hauserPond'

// Pond, boardwalk and ramp on the south side of the Hauser Forum, 2010.
// Boards, reeds, irises, deck edge and lifebuoy: geograph.org.uk/photo/4124414
// (26 June 2014). Ramp, rails, benches and stone baskets: 3869348 (12 January
// 2014), pictures by WilkinsonEyre (about 2010) and Cambridge Enterprise
// (undated). Rails and timber returns: Live Cambridge (26 September 2013).
// Levels: Environment Agency 1 m laser survey. The survey puts the water at
// 8.8 m and the baskets above it at 2 to 2.3 m. The ground here is a coarse
// slope from 8.9 to 10.2 m, so the ramp and boards lie on it, the water stands
// level in two stone-edged pools a little higher, and the baskets rise in two
// tiers. Rod count, bench size, planting and all tints are estimates.
const slabs = 'flags:#cfbb9e',
  channel = 'metal:#6a7781',
  weathered = 'wood:#7d7366',
  boards = 'pavement:#a89a8b',
  water = 'water:#33483f',
  mud = 'aggregate:#625f49',
  bank = 'grass:#8a9a52',
  ledge = 'stone:#8b877e'
const north = 9.6, // Water beside the baskets
  south = 9.12, // Water in the reed pool
  shelf = 10.32 // Top of the lower tier

/** Boards laid across a line. The joint-free grain of the paving scan is stretched along each board. */
function deck(k: Kit, outline: Vec2[], [from, to]: Vec2[], y = 0, tint = boards) {
  const d = length(from, to),
    [u, v] = [(to[0] - from[0]) / d, (to[1] - from[1]) / d]
  const uv = ([x, z]: Vec2): Vec2 => {
    const [dx, dz] = [x - from[0], z - from[1]]
    return [0.365 + (dx * v - dz * u) * 0.09, ((dx * u + dz * v) * 1.74) / 0.45]
  }
  const ring = outline.map(([x, z]) => new Vector2(x, z))
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(ring, [])) {
      const [a, b, c] = face.map((i) => outline[i])
      const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
      const p = down ? [a, c, b] : [a, b, c]
      k.tri([p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], [p[2][0], y, p[2][1]], tint, p.map(uv))
    }
  })
}

function rampAndRails(k: Kit) {
  const west = between(shift(ramp, 2), -519.72, -483.15),
    east = between(shift(ramp, -2), -519.23, -482.6)
  // Two planar halves meet at the bend.
  pave(k, [west[0], west[1], east[1], east[0]], -0.01, slabs)
  pave(k, [...west.slice(1), ...east.slice(1).reverse()], -0.01, slabs)
  // Edge channels stop at the treads and at Coton Path.
  for (const line of [
    between(shift(ramp, -2), -519.25, -482.95),
    between(shift(ramp, 2), -504.7, -483.45),
    between(shift(ramp, 2), -519.8, -507.5),
  ])
    along(k, line, 3.5, (size) => k.box(0, 0.03, 0, size + 0.02, 0.24, 0.1, channel))
  steelRail(k, rampRails.east)
  steelRail(k, plan.walls.find(([name]) => name === 'ramp-head')![1])
  steelRail(k, rampRails.lower, { plates: -1 })
  steelRail(k, rampRails.upper, { plates: -1 })
  for (const line of treadRails) steelRail(k, line)
  steelRail(k, spurRail, { timber: true })
}

function boardwalk(k: Kit) {
  const inner = shift(southLeg, 1.3), // West edge of the leg beside the ramp
    corner: Vec2 = [-1875.54, -505.26],
    [near, far] = [shift(westLeg, -1.3), shift(westLeg, 1.3)]
  const beside = (z: number): Vec2 => between(shift(ramp, 2.05), z, z + 1)[0]
  const start = between(inner, -483.55, -487.4)
  deck(k, [...start, corner, beside(-504.9), beside(-483.1)], [southLeg[1], southLeg[0]])
  deck(k, [corner, near[1], far[1], [-1872.05, far[0][1] + 0.24], beside(-504.9)], westLeg)
  // Four broad treads lead to the ramp. Pale nosings mark their edges.
  terrain(k, () => {
    for (let i = 0; i < 4; i++)
      k.box(-1873.35 + i * 0.36, 0.004, -506.12 + i * 0.04, 0.05, 0.008, 2.5, 'marking:#cfc7b8', 0, -0.11)
  })
  // The raised edge also keeps the level water off the sloping boards.
  along(k, between(inner, -483.95, -505.4), 2.6, (size) =>
    k.box(0, 0.09, 0, size + 0.02, 0.34, 0.15, weathered)
  )
  along(k, [corner, near[1]], 2.6, (size) => k.box(0, 0.04, 0, size + 0.02, 0.24, 0.15, weathered))
  for (const [x, z] of benches)
    rigid(k, terrainHeight(x, z), () =>
      k.at(x, 0, z, yawOf(southLeg[0], southLeg[1]), () => {
        for (let i = -2; i <= 2; i++) k.box(0, 0.42, i * 0.095, 2.4, 0.1, 0.055, weathered)
        for (const s of [-0.85, 0.85]) {
          for (let i = -2; i <= 2; i++) k.box(s, 0.17, i * 0.095, 0.4, 0.42, 0.055, weathered)
          // Looped steel arms.
          for (const e of [-0.2, 0.2]) k.rod(s, 0.42, e, s, 0.66, e, 0.014, 'metal:#a9adaf', 5)
          k.rod(s, 0.66, -0.21, s, 0.66, 0.21, 0.014, 'metal:#a9adaf', 5)
        }
      })
    )
}

// Outlines of the two pools. Each level sheet runs under its sloping north or
// west shore, so the waterline follows the ground there.
const reedPool: Vec2[] = [
  [-1876.95, -493.5],
  [-1894.8, -495.3],
  [-1905.7, -508.55],
  [-1875.75, -505.1],
]
const front: Vec2[] = [
  [-1905.6, -518.5],
  [-1892.95, -513.2],
  [-1876.15, -511.65],
]
const kerb = {
  boards: shift(westLeg, 1.46)[0],
  ramp: between(shift(ramp, 2.16), -511.6, -507.62),
}
const northPool: Vec2[] = [
  [-1872.1, -507.65],
  [-1905.7, -511.56],
  front[0],
  front[1],
  front[2],
  [-1871.55, -511.65],
]

function pools(k: Kit) {
  // Wet ground covers the sloping sheet of the mapped pond.
  pave(
    k,
    [
      [-1895.6, -494.2],
      [-1873.7, -492],
      [-1871.9, -507.4],
      [-1868.4, -507],
      [-1865.2, -519.05],
      [-1907.9, -524.1],
      [-1909.1, -510.4],
    ],
    -0.014,
    mud
  )
  flat(k, reedPool, south, water)
  flat(k, northPool, north, water)
  // Rough stones along the south and west shore, with a low bank behind them.
  const r = rng(733),
    shore = [reedPool[0], reedPool[1], reedPool[2]],
    outer = shift(shore, -1.7)
  pieces(k, shore, 0.85, (size, ground, i) => {
    const top = south + 0.05 + r(0.09)
    k.box(
      0,
      (top + ground - 0.1) / 2,
      0.05,
      size + 0.05,
      top - ground + 0.1,
      0.3 + r(0.14),
      i % 3 ? 'stone:#c9bd9b' : 'stone:#b8ab88',
      0,
      r(0.2) - 0.1
    )
  })
  absolute(k, () => {
    shore.slice(1).forEach((b, j) => {
      const a = shore[j],
        n = 8
      const at = (p: Vec2, q: Vec2, t: number): Vec2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      for (let i = 0; i < n; i++) {
        const [s, t] = [i / n, (i + 1) / n]
        const [p, q] = [at(a, b, s), at(a, b, t)],
          [u, v] = [at(outer[j], outer[j + 1], s), at(outer[j], outer[j + 1], t)]
        const foot = (o: Vec2): [number, number, number] => [o[0], terrainHeight(...o) - 0.03, o[1]]
        sheet(k, [[p[0], south + 0.04, p[1]], foot(u), foot(v), [q[0], south + 0.04, q[1]]], bank)
      }
    })
  })
}

function tiers(k: Kit) {
  const edge = (line: Vec2[], top: number, depth: number) => {
    stoneBaskets(k, line, top - 0.09, depth)
    pieces(
      k,
      line,
      4,
      (size, _ground, _i, side) =>
        k.box(0, top - 0.045 + (side % 2) * 0.005, 0, size, 0.09, depth + 0.08, weathered),
      depth / 2 + 0.04
    )
  }
  // A level kerb with a timber cap holds the upper pool above the boards.
  edge(
    [
      [-1871.95, -507.63],
      [-1905.75, -511.57],
      [-1905.75, -518.6],
    ],
    north + 0.07,
    0.24
  )
  edge(kerb.ramp, north + 0.07, 0.2)
  stoneBaskets(k, [front[2], [-1871.6, -511.7]], north + 0.12, 0.3)

  // Lower tier at the waterline, with the dark ledge at its foot.
  stoneBaskets(k, front, shelf, 0.4)
  pieces(
    k,
    front,
    4,
    (size, _ground, _i, side) => k.box(0, north + 0.02 + (side % 2) * 0.005, 0.36, size, 0.16, 0.34, ledge),
    0.53
  )
  stoneBaskets(k, [[-1905.6, -523.6], front[0]], shelf, 0.36)
  stoneBaskets(k, [front[2], [-1875.1, -520.15]], shelf, 0.26)
  flat(
    k,
    [front[0], front[1], front[2], [-1875.1, -520.15], [-1892.1, -522.1], [-1905.6, -523.6]],
    shelf - 0.03,
    'aggregate:#8d877b'
  )
  // Upper tier, close in front of the walls that carry the wing and the hall.
  stoneBaskets(
    k,
    [
      [-1906.05, -537.4],
      [-1907.6, -524.15],
      [-1892.25, -522.45],
    ],
    11.28,
    0.25
  )
  stoneBaskets(
    k,
    [
      [-1892.25, -522.45],
      [-1891.82, -514.05],
      [-1876.94, -512.72],
      [-1875.24, -520.25],
    ],
    11.09,
    0.25
  )
  stoneBaskets(k, eastBaskets, 11.2, 0.5)
  stoneBaskets(k, eastTail, 10.6, 0.5)
}

// Planted areas: outline, number of clumps, leaves and level if not the ground.
const sedge: Leaves = { ...flags, height: 0.42, width: 0.7 }
const plants: [Vec2[], number, Leaves, number?][] = [
  // Tall reeds on the west and south banks, lower where the pond opens to the path.
  [
    [
      [-1894.9, -494.5],
      [-1905.6, -507.9],
      [-1908.1, -507.6],
      [-1896.8, -493.1],
    ],
    125,
    reeds,
  ],
  [
    [
      [-1883.5, -491.7],
      [-1883.5, -494.9],
      [-1895.2, -496.3],
      [-1896.2, -493],
    ],
    74,
    reeds,
  ],
  [
    [
      [-1878.3, -491.4],
      [-1878.1, -493.6],
      [-1883.5, -494.2],
      [-1883.5, -491.8],
    ],
    26,
    { ...reeds, height: 0.8 },
  ],
  // Irises in the shallows beside the boards, with a stand of reeds behind them.
  [
    [
      [-1876.6, -505.1],
      [-1876.9, -502.4],
      [-1893, -504.4],
      [-1904.8, -507.2],
      [-1904.8, -508.4],
    ],
    220,
    flags,
  ],
  [
    [
      [-1877.4, -494],
      [-1878.4, -494],
      [-1878.4, -502.4],
      [-1876.9, -503],
    ],
    32,
    flags,
  ],
  [
    [
      [-1886, -500.8],
      [-1880, -500.4],
      [-1879, -503.8],
      [-1889, -504.8],
    ],
    46,
    { ...reeds, height: 1.2 },
  ],
  // Wet ground beside the ramp, and sedge on the lower tier in front of the wing.
  [
    [
      [-1874.6, -512.4],
      [-1872.3, -512.3],
      [-1871.6, -518.9],
      [-1874.2, -519.3],
    ],
    34,
    flags,
  ],
  [
    [
      [-1905.1, -519.2],
      [-1894.6, -514.8],
      [-1893.6, -521.2],
      [-1905.1, -522.8],
    ],
    90,
    sedge,
    shelf,
  ],
  [
    [
      [-1867, -512.6],
      [-1866, -518.6],
      [-1865.8, -518.6],
      [-1866.9, -512.4],
    ],
    10,
    flags,
  ],
  // The marsh east of the ramp, drier towards the old laboratory.
  [
    [
      [-1867.4, -508.8],
      [-1847.8, -504.2],
      [-1845.4, -495.9],
      [-1845.4, -488.6],
      [-1868.7, -488.6],
    ],
    330,
    dryGrass,
  ],
  [
    [
      [-1867.7, -503],
      [-1869.2, -489.4],
      [-1864.6, -489.2],
      [-1863, -503],
    ],
    84,
    reeds,
  ],
  // Beside the shrubs at the west end of the upper pool.
  [
    [
      [-1906.3, -512.6],
      [-1906.3, -522.8],
      [-1907, -522.8],
      [-1907, -512.6],
    ],
    14,
    flags,
  ],
]

function* planting(k: Kit) {
  // Rough grass between the hedges, the rails and the water.
  pave(
    k,
    [
      [-1893.9, -488.9],
      [-1880.9, -485],
      [-1878.4, -484.5],
      [-1877.9, -492.4],
      [-1896.4, -494.4],
      [-1909.2, -509.2],
      [-1910.2, -508.9],
    ],
    -0.03,
    bank
  )
  pave(
    k,
    [
      [-1867.7, -510.2],
      [-1847.2, -504.9],
      [-1844.5, -496],
      [-1844.5, -489.5],
      [-1846.9, -486.4],
      [-1870.4, -486.2],
      [-1868.1, -507.1],
    ],
    -0.03,
    'grass:#a39f5e'
  )
  pave(
    k,
    [
      [-1906, -512],
      [-1906, -523.6],
      [-1909.6, -523.9],
      [-1910.3, -512.4],
    ],
    0,
    bank
  )
  yield
  const r = rng(4021)
  for (const [outline, n, leaves, level] of plants) {
    for (const p of scatter(outline, n, r)) clump(k, p, leaves, r, level)
    yield
  }
  // Shrubs close the west end of the upper pool.
  bushes(k, plan.walls.find(([name]) => name === 'shrubs')![1], 1.4, 1.15)
}

function fittings(k: Kit) {
  for (const line of returns)
    along(k, line, 1.7, (size, _, last) => {
      for (const y of [0.35, 0.7, 1.05]) k.box(0, y, 0.03, size, 0.13, 0.04, 'wood:#766b5a')
      for (const x of last ? [-size / 2, size / 2] : [-size / 2])
        k.box(x, 0.52, 0, 0.12, 1.3, 0.12, 'wood:#766b5a')
    })
  // Red lifebuoy housings on posts.
  terrain(k, () => {
    for (const [x, z] of lifebuoys)
      k.at(x, 0, z, x < -1900 ? 0.1 : Math.PI / 2, () => {
        k.box(0, 0.75, 0, 0.09, 1.7, 0.09, 'matte:#8e2f27')
        k.box(0, 1.42, 0.09, 0.62, 0.68, 0.14, 'enamel:#c9201c')
        k.cyl(0, 1.42, 0.165, 0.15, 0.15, 0.02, 'matte:#5b1512', 14, Math.PI / 2)
      })
  })
  // Paving between the mapped width of the spur and its rail.
  pave(
    k,
    [...shift(spur, -1.35), [-1893.9, -488.7], [-1908.7, -507.7], [-1909.6, -509.2]],
    -0.024,
    'flags:#e3dacc'
  )
  // The same paving meets the whole width of the boards.
  const [near, far] = [shift(westLeg, -1.3)[1], shift(westLeg, 1.3)[1]]
  pave(k, [near, far, [-1914.9, -512.5], [-1912.3, -508.6]], -0.0145, 'flags:#e3dacc')
}

const place: Place = {
  at: [-1884, -503],
  reach: 48,
  *paint(k) {
    rampAndRails(k)
    yield
    boardwalk(k)
    yield
    pools(k)
    yield
    tiers(k)
    yield
    yield* planting(k)
    fittings(k)
  },
}
export default place
