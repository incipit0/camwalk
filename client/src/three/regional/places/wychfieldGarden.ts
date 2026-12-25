import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, hedge, pave, sheet, shrub, type P3 } from '../placeParts'
import { roadSection } from '../roadSection'
import { strip, thicket } from '../ruralParts'
import { bench, climber, quad } from '../wychfieldParts'
import plan, { benches, beside, bollards, wall } from './plans/wychfieldGarden'

// The garden of Wychfield, Trinity Hall, and Wychfield Lane.
// Paths, lane, gates, garden wall and the place of the sculpture:
// OpenStreetMap, 25 December 2026. Trees: Environment Agency 1 m lidar,
// December 2019. Gravel path, bank, box parterre and terrace: 21 April 2005,
//   https://www.cambridge2000.com/cambridge2000/html/2005/P4214895e.html
// Shrubs by Herrick House: 8 April 2000,
//   https://www.cambridge2000.com/cambridge2000/html/0004/P4080655.html
// "Twelve" by Jonathan Clarke, 2006, aluminium, 1.5 m by 6 m: the artist's page,
//   https://jonathanclarke.co.uk/portfolio-item/twelve-trinity-hall-cambridge-2006-aluminium-1-5-x-6-0m/
// It shows dark angular blocks, some upright and some leaning. Their order is estimated.
// The same lidar finds a flat store about 14 m by 5.5 m within the outline
// w103374557, and only bare ground and tall trees within w165746358. The map
// itself doubts the second. Its log and leaf store is an estimate.
// Also estimated: height, brick and ivy of the lane wall, the form of the gates,
// path width, mowing stripes, evergreen masses, benches and the planting in the ring.
const gravel = 'aggregate:#c9b795',
  edging = 'aggregate:#8f8061',
  tarmac = 'asphalt:#a9a59d',
  flags = 'flags:#cbc2ae'
const lawns = ['grass:#76984b', 'grass:#668a42']
const laurel = {
  core: ['#4f6b37', '#486332', '#567340'],
  tints: ['#8fa86f', '#7d9861', '#a0b57c', '#6f8b58'],
}

// Buildings stand up to 0.6 m inside the east edge of the lane, so the tarmac
// narrows to end at their brick. Distance from the south gate, then half width.
const eastEdge = [
  [0, 1.72],
  [18.9, 1.52],
  [19.5, 1.8],
  [21.4, 1.8],
  [22, 1.2],
  [91.2, 1.17],
  [140, 1.73],
  [149, 1.8],
  [184, 1.8],
]
const ribbon: NonNullable<Place['ribbon']> = (k, f, i, s) => {
  if (f.id !== 'w100307859') {
    strip(k, s, -0.8, 0.8, gravel, -0.012)
    for (const side of [-0.84, 0.78]) strip(k, s, side, side + 0.06, edging, -0.01)
    return
  }
  // The lane ends under the edge of the college drive.
  if (i) {
    const y: Vec2 = i > 1 ? [-0.015, -0.015] : [-0.009, -0.015]
    return strip(k, s, -1.8, 1.8, tarmac, [y, y])
  }
  eastEdge.slice(1).forEach(([to, r], j) => {
    const [from, l] = eastEdge[j]
    strip(k, s, -1.8, [l, r], tarmac, -0.009, from / s.d, Math.min(1, to / s.d))
  })
  // Long repairs along the wheel tracks
  for (const [from, to, l] of [
    [31, 46, -1.3],
    [88, 97, -0.2],
    [128, 151, 0.4],
  ])
    strip(k, s, l, l + 0.8, 'asphalt:#8f8c86', -0.0035, from / s.d, to / s.d)
}

/** The part of a convex outline between two lines of the house frame. */
function band(ring: Vec2[], x: number, X: number) {
  const across = ([a, b]: Vec2) => (a + 873.5) * 0.9991 + (b + 1336.75) * 0.0416
  for (const [limit, side] of [
    [x, 1],
    [X, -1],
  ])
    ring = ring.flatMap((p, i) => {
      const q = ring[(i + 1) % ring.length],
        a = (across(p) - limit) * side,
        b = (across(q) - limit) * side,
        t = a / (a - b)
      const cut: Vec2[] = a * b < 0 ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : []
      return a >= 0 ? [p, ...cut] : cut
    })
  return ring
}
const lawn: Vec2[] = [
  [-850.6, -1323.6],
  [-850.7, -1316.4],
  [-854.4, -1305.8],
  [-860.6, -1300.4],
  [-878, -1304.5],
  [-892.8, -1304.6],
  [-901, -1307.8],
  [-911, -1313.2],
  [-902, -1323.4],
  [-899.4, -1325],
]

function* grounds(k: Kit) {
  // Mown stripes run up to the house.
  for (let i = 0; i < 41; i++) {
    const x = -38.5 + i * 1.5,
      piece = band(lawn, x, x + 1.5)
    if (piece.length > 2) pave(k, piece, -0.038, lawns[i % 2])
    if (i % 8 === 7) yield
  }
  // Longer grass on the bank below the gravel path
  const bank: Vec2[] = [
    [-850.7, -1325.1],
    [-850.7, -1323.6],
    [-899.2, -1325],
    [-899.6, -1326.5],
  ]
  pave(k, bank, -0.034, 'grass:#8ea05c')
  yield
  // Terrace and gravel walk along the house
  const area = (x: number, X: number, d: number, D: number, y: number, finish: string) =>
    pave(k, [beside(x, d), beside(X, d), beside(X, D), beside(x, D)], y, finish)
  area(-6, 8.2, -0.7, 2.1, -0.018, flags)
  area(8.2, 16.6, -0.7, 6.1, -0.022, flags)
  area(-6, 21, -2.7, -0.7, -0.018, gravel)
  area(-4.6, 20.4, -7.5, -3.7, -0.03, 'aggregate:#b7a684')
  area(-13.4, -6, -8, -4.3, -0.018, flags)
  // Door steps, and gravel at the north porch
  area(4, 6.8, 14.9, 17.4, -0.02, gravel)
}

/** Clipped box in front of the house, with lower rows inside each bed. */
function parterre(k: Kit) {
  for (const [name, line, depth, height] of plan.walls)
    if (name.startsWith('box')) hedge(k, line, height, depth, '#6f9440')
  for (let i = 0; i < 5; i++) {
    const x = -4.6 + i * 5
    for (const d of [-4.9, -6.2]) hedge(k, [beside(x + 0.9, d), beside(x + 4.1, d)], 0.34, 0.4, '#7ba048')
  }
}

/** Twelve cast pieces in one row, each a bar about its own foot. */
function twelve(k: Kit) {
  const cast = 'matte:#4b4f52',
    edge = 'matte:#63686a'
  // Station, height, width, depth, then lean along the row and across it
  const pieces = [
    [-2.85, 0.55, 0.34, 0.3, 0.55, 0],
    [-2.35, 0.95, 0.24, 0.34, 0, 0],
    [-1.95, 0.6, 0.3, 0.26, -0.35, 0.2],
    [-1.4, 0.48, 0.5, 0.4, 0, 0],
    [-0.95, 1.35, 0.3, 0.26, 0.72, 0],
    [-0.35, 1.5, 0.26, 0.26, 0.6, -0.15],
    [0.3, 1.2, 0.42, 0.34, 0, 0],
    [0.8, 0.5, 0.4, 0.44, 0.12, 0],
    [1.25, 0.72, 0.3, 0.3, 0, 0.2],
    [1.7, 1.25, 0.24, 0.36, 0, 0],
    [2.1, 0.55, 0.44, 0.3, -0.2, 0],
    [2.45, 1.45, 0.3, 0.26, 0.85, 0],
  ]
  const [x, z] = [-897.6, -1268.8]
  pave(
    k,
    [
      [x - 0.75, z - 3.4],
      [x + 0.75, z - 3.4],
      [x + 0.75, z + 3.5],
      [x - 0.75, z + 3.5],
    ],
    -0.03,
    'aggregate:#a89f8e'
  )
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, Math.PI / 2, () => {
      for (const [u, h, w, d, lean, tilt] of pieces) {
        const [a, b] = [u + (Math.sin(lean) * h) / 2, (Math.cos(lean) * h) / 2]
        k.box(a, b - 0.06, 0, w, h + 0.12, d, cast, tilt, 0, -lean)
        // A thinner bar crosses the head of the taller pieces.
        if (h > 1.2 && !lean === h < 1.3)
          k.box(
            u + Math.sin(lean) * h + 0.1,
            Math.cos(lean) * h,
            0.02,
            0.52,
            0.12,
            d + 0.04,
            edge,
            0,
            0,
            -lean / 2
          )
      }
    })
  )
}

/** Tubular gate leaf along a line of the plan, with its post at the first end. */
function gate(k: Kit, [a, b]: Vec2[]) {
  const steel = 'metal:#3d4644'
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b)
      k.box(-w / 2 - 0.12, 0.65, 0, 0.18, 1.7, 0.18, 'matte:#6c5b45')
      for (const y of [0.22, 0.52, 0.82, 1.12]) k.box(0, y, 0, w, 0.05, 0.05, steel)
      for (const s of [-1, 0, 1]) k.box((s * (w - 0.05)) / 2, 0.66, 0, 0.05, 0.96, 0.05, steel)
    })
  )
}

const place: Place = {
  ribbon,
  *paint(k) {
    yield* grounds(k)
    yield
    parterre(k)
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('laurel')) thicket(k, line, depth, height, { ...laurel, sprays: 4.4, size: 1.05 })
      else if (name.startsWith('gate')) gate(k, line)
      else continue
      yield
    }
    gardenWall(k, wall, 1.74, 'brick:#b9a692', 'brick:#a89684', 0.23)
    // Ivy hangs over the wall on the lane side.
    const [, a, b] = wall,
      d = length(a, b),
      at = (s: number): Vec2 => [a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d]
    for (const [from, to, foot, side] of [
      [5, 13, 0.1, 1],
      [21, 25, 0.7, 1],
      [38, 50, 0.3, 1],
      [61, 66, 0, 1],
      [83, 97, 0.5, 1],
      [90, 96, 0.4, -1],
    ]) {
      const [p, q] = side > 0 ? [at(from), at(to)] : [at(to), at(from)]
      rigid(k, terrainHeight(...at((from + to) / 2)), () =>
        k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
          k.at(0, 0, 0.12, 0, () =>
            climber(k, [(from - to) / 2, (to - from) / 2], [foot, 1.98], {
              seed: from,
              thick: 0.06,
              leaves: 7,
              size: 0.42,
              tints: laurel.tints,
              rooted: foot < 0.2,
            })
          )
        )
      )
      yield
    }
    // Mown edges of the drive, and the bollards at its turn
    const drive = region.roads.find((f) => f.id === 'w4938257')!
    terrain(k, () => {
      for (const i of [7, 8]) {
        const s = roadSection(drive, i)
        for (const side of [-1, 1]) strip(k, s, side * 1.72, side * 2.15, 'grass:#6d8b45', -0.02)
      }
      for (const [x, z] of bollards) {
        k.box(x, 0.4, z, 0.15, 1, 0.15, 'matte:#6e5c46', 0, 0.45)
        k.box(x, 0.8, z, 0.156, 0.05, 0.156, '#d9d6cb', 0, 0.45)
      }
    })
    for (const [[x, z], yaw] of benches) terrain(k, () => k.at(x, 0, z, yaw, () => bench(k)))
    yield
    twelve(k)
    // Shrubs by Herrick House, then a planted bed within the ring of path
    for (const [x, z, size, tint] of [
      [-914.6, -1268.4, 1.3, '#8a9a45'],
      [-912.9, -1269.6, 1.05, '#94a24d'],
      [-911.3, -1267.9, 0.8, '#87917f'],
      [-909.8, -1268.6, 0.7, '#87917f'],
      [-914.8, -1286.2, 1.1, '#5f7f42'],
      [-934.8, -1286.6, 1.2, '#55743c'],
      [-900.3, -1299.8, 1.4, '#4f6f3a'],
      [-898, -1298, 1.1, '#6f8a48'],
      [-898.4, -1300.6, 0.9, '#7c8f5a'],
      [-880.4, -1335.2, 0.9, '#7d9150'],
      [-879.1, -1334.6, 0.75, '#8a9b5c'],
      [-866, -1335.2, 0.7, '#7f9488'],
    ] as const)
      shrub(k, x, z, size, tint)
    pave(
      k,
      Array.from({ length: 14 }, (_, i): Vec2 => {
        const a = (i / 14) * Math.PI * 2
        return [-899 + 2.8 * Math.cos(a), -1299.3 + 2.8 * Math.sin(a)]
      }),
      -0.034,
      'aggregate:#7a6751'
    )
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        r = 1.6 + (i % 3) * 0.42,
        [x, z] = [-899 + r * Math.cos(a), -1299.3 + r * Math.sin(a)]
      absolute(k, () =>
        clump(k, [x, terrainHeight(x, z), z], 0.55 + (i % 4) * 0.08, 0.6, i % 2 ? '#9fb36c' : '#8c86b8', {
          seed: i,
          cards: 9,
          spikes: i % 2 === 0,
        })
      )
    }
  },
  homes: {
    // Flat grounds store at the east end of a fenced yard
    w103374557(k, site) {
      const [a, b] = [site.points[3], site.points[0]],
        half = length(a, b) / 2
      const boards = 'matte:#5b4a3b',
        [l, deep, top] = [half - 14, 5.5, 2.45]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const mid = (l + half) / 2
        k.box(mid, 1, -deep / 2, 14, 2.9, deep, boards)
        for (let i = 1; i < 14; i++)
          for (const z of [0.012, -deep - 0.012])
            if (z < 0 || Math.abs(i - 5) > 1) k.box(l + i, 1.2, z, 0.06, 2.4, 0.024, 'matte:#4c3e32')
        k.box(mid, top + 0.03, -deep / 2, 14.4, 0.16, deep + 0.4, 'matte:#6b6d6b')
        k.box(mid, top - 0.02, 0.21, 14.42, 0.2, 0.04, '#cfccc1')
        // Pair of green doors
        k.box(l + 5, 1.06, 0.03, 2.3, 2.16, 0.06, '#3a4a40')
        for (const s of [-1, 1]) {
          k.box(l + 5 + s * 0.55, 1.05, 0.07, 1.04, 2.04, 0.04, 'matte:#3a5042')
          for (const y of [0.35, 1.7]) k.box(l + 5 + s * 0.55, y, 0.1, 0.96, 0.12, 0.03, 'matte:#324639')
        }
        for (const x of [l + 9, l + 11.5]) {
          k.box(x, 1.65, 0.03, 1, 0.55, 0.05, '#d7d4c8')
          k.box(x, 1.65, 0.05, 0.88, 0.43, 0.03, 'glass:#4a555a')
        }
      })
      const [e, f, g] = [site.points[0], site.points[1], site.points[2]],
        t = (half * 2 - 14) / (half * 2)
      const corner: Vec2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        back: Vec2 = [e[0] + (f[0] - e[0]) * 0.72, e[1] + (f[1] - e[1]) * 0.72]
      boardFence(k, [back, f, g, a, corner], 1.8, '#7f6c52')
    },
    // Open log and leaf store on the doubtful outline
    w165746358(k, site) {
      const [a, b] = [site.points[3], site.points[0]],
        half = length(a, b) / 2,
        deep = 8,
        board = 'matte:#5d4b3a',
        under = 'matte:#40352b'
      const level = foundationLevel(site)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        // A roofed back half, then open bays between low boards
        const front = -3.6
        k.box(0, 0.9, -deep + 0.04, 2 * half, 2.3, 0.08, board)
        for (const s of [-1, 1]) {
          k.box(s * (half - 0.04), 0.95, (front - deep) / 2, 0.08, 2.4, deep + front, board)
          k.box(s * (half - 0.04), 0.35, front / 2, 0.08, 1.3, -front, board)
        }
        const n = 4,
          bay = (2 * half) / n
        for (let i = 0; i <= n; i++) k.box(-half + 0.08 + i * (bay - 0.04), 0.95, front, 0.14, 2.6, 0.14, board)
        for (let i = 1; i < n; i++)
          k.box(-half + i * bay, 0.35, front / 2 - 0.1, 0.07, 1.3, -front - 0.2, board)
        const ring: P3[] = [
          [-half - 0.2, 2.42, front + 0.35],
          [half + 0.2, 2.42, front + 0.35],
          [half + 0.2, 2.1, -deep - 0.2],
          [-half - 0.2, 2.1, -deep - 0.2],
        ]
        sheet(k, ring, 'matte:#62645f')
        sheet(k, ring.map(([x, y, z]): P3 => [x, y - 0.1, z]).reverse(), under)
        k.box(0, 2.35, front + 0.36, 2 * half + 0.42, 0.16, 0.04, board)
        // Split logs in two bays, seen by their ends
        for (const s of [0, 1]) {
          const x = -half + (s + 0.5) * bay
          k.box(x, 0.65, -deep + 1, bay - 0.5, 1.3, 1.5, 'matte:#6f5840')
          for (let i = 0; i < 9; i++)
            for (let j = 0; j < 5; j++)
              k.cyl(
                x - bay / 2 + 0.45 + i * 0.35 + (j % 2) * 0.12,
                0.13 + j * 0.25,
                -deep + 1.8,
                0.11 + ((i * 3 + j) % 3) * 0.012,
                0.12,
                0.14,
                (i + j) % 3 ? '#b99a70' : '#a5855d',
                6,
                Math.PI / 2
              )
        }
        quad(k, 0, 2 * bay, 0, 2, -deep + 0.1, under)
      })
      // Heaps of leaves and cut branches in the open bays
      const [ux, uz] = [(b[0] - a[0]) / (2 * half), (b[1] - a[1]) / (2 * half)]
      ;[0.5, 1.5, 2.5, 3.5].forEach((bay, i) => {
        const s = (bay * half) / 2,
          t = i > 1 ? 4.6 : 1.9
        const [x, z] = [a[0] + ux * s + uz * t, a[1] + uz * s - ux * t]
        heap(k, terrainHeight(x, z) - level, x, z, i % 2 ? 1.5 : 1.35, i % 2 ? 0.62 : 0.45)
      })
    },
  } satisfies Record<string, (k: Kit, site: Feature) => void>,
}

/** Low mound of fallen leaves. */
function heap(k: Kit, y: number, x: number, z: number, r: number, h: number) {
  const rings = [
    [1, -0.1],
    [0.78, 0.45],
    [0.4, 0.85],
  ].map(([size, up], j) =>
    Array.from({ length: 10 }, (_, i): P3 => {
      const a = ((i + j * 0.3) / 10) * Math.PI * 2,
        q = r * size * (0.9 + ((i * 7 + j * 3) % 5) * 0.05)
      return [x + q * Math.cos(a), y + up * h, z + q * Math.sin(a)]
    })
  )
  const tints = ['foliage:#8a6a42', 'foliage:#7a5c39', 'foliage:#94754b']
  for (let i = 0; i < 10; i++) {
    const n = (i + 1) % 10
    rings.slice(1).forEach((up, j) => {
      k.tri(rings[j][n], rings[j][i], up[i], tints[(i + j) % 3])
      k.tri(rings[j][n], up[i], up[n], tints[(i + j) % 3])
    })
    k.tri(rings[2][n], rings[2][i], [x, y + h, z], tints[i % 3])
  }
}
export default place
