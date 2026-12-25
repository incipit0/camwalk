import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { nearest, yawOf } from '../streetPlan'
import { spray } from '../XuGarden'
import { along, box, evergreen, hedge, inset, iron, summer } from './emmanuelNewCourt'
import { gardenEdge } from './emmanuelWalls'

// Paving, planting and the street garden around New Court. All of these
// surfaces drape over the terrain, so call them inside terrain().
const flags = 'flags:#bdb5a5'
const pebbles = 'cobble:#b3b1aa'
const tile = 'pavers:#d9927a'

// Building corners shared with the mapped outlines of the four ranges.
const kitchen: Vec2 = [409.8, -7.9]
const passage: Vec2 = [437.2, -23.7]
const library: Vec2 = [439.5, -19.5]
const hall: Vec2 = [448.9, -3.7]
export const courtOutline: Vec2[] = [
  kitchen,
  passage,
  library,
  hall,
  [444.2, -0.8],
  [445.7, 1.5],
  [445.1, 1.9],
  [444.2, 1.2],
  [440.6, 3.2],
  [440.8, 4.5],
  [438.9, 5.6],
  [437.4, 4.5],
  [434.2, 6.3],
  [434.5, 8.2],
  [428.3, 11.8],
  [427.7, 10.8],
  [427.1, 11.2],
  [427.7, 12.1],
  [423, 14.9],
]

function strip(k: Kit, a: Vec2, b: Vec2, w: number, y: number, tint: string) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  const dx = ((b[1] - a[1]) * w) / (2 * l),
    dz = ((a[0] - b[0]) * w) / (2 * l)
  k.convexGround(
    [
      [a[0] + dx, a[1] + dz],
      [a[0] - dx, a[1] - dz],
      [b[0] - dx, b[1] - dz],
      [b[0] + dx, b[1] + dz],
    ],
    y,
    tint
  )
}

// A bed of pebbles with a course of red tiles along every edge. Nested
// outlines repeat the edge towards the middle, as in P9042335 and 7018273.
function pebbleBed(k: Kit, points: Vec2[], rings = 0) {
  const area = points.reduce((s, [x, z], i) => {
    const [u, v] = points[(i + 1) % points.length]
    return s + x * v - z * u
  }, 0)
  const ring = area > 0 ? points.slice().reverse() : points
  k.convexGround(ring, 0.012, pebbles)
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length,
    cz = ring.reduce((s, p) => s + p[1], 0) / ring.length
  for (let j = 0; j <= rings; j++) {
    const f = 1 - j / (rings + 1)
    const edge = ring.map(([x, z]): Vec2 => [cx + f * (x - cx), cz + f * (z - cz)])
    edge.forEach((p, i) => strip(k, p, edge[(i + 1) % edge.length], 0.115, 0.019, tile))
  }
}

// John Codrington laid out the herb garden in 1960. Paving and beds radiate
// from the corner beside the Hall. Two views of 13 November 2021 show long
// triangles edged in box, divided by diagonal hedges, with clipped bays on
// clear stems. The tile edge, mulch and thin planting also follow them.
// https://www.geograph.org.uk/photo/7018258 and /photo/7018270 (Robert Lamb)
// Their corners are scaled from those photographs, about a metre uncertain.
// The three trees stand where the 2022 surface shows them.
// Metres along the north range from the kitchen, then out from its wall.
type Bed = { ring: Vec2[]; across: [Vec2, Vec2][]; tree: { at: Vec2; h: number; r: number } }
export const herbBeds: Bed[] = [
  {
    // Along the library, seen from its Hall end in 7018270.
    ring: [
      [20.4, 8.6],
      [28.9, 8.6],
      [28.9, 21.5],
      [28.2, 21.2],
    ],
    across: [
      [
        [26.2, 18],
        [26.6, 8.6],
      ],
      [
        [28.9, 18.9],
        [26.25, 16.9],
      ],
      [
        [22.9, 8.6],
        [26.3, 15.7],
      ],
    ],
    tree: { at: [25.1, 10], h: 4.2, r: 1.45 },
  },
  {
    // Along the Hall, seen from the same corner in 7018258.
    ring: [
      [10.2, 12],
      [24.6, 21.8],
      [24.9, 22.6],
      [10.2, 22.6],
    ],
    across: [
      [
        [21.4, 19.6],
        [10.2, 20.2],
      ],
      [
        [22.3, 22.6],
        [20.3, 19.7],
      ],
      [
        [10.2, 15.2],
        [18.8, 19.7],
      ],
    ],
    tree: { at: [15.3, 16.7], h: 4.6, r: 1.6 },
  },
  {
    // Beside the kitchen range, in the background of 7018258.
    ring: [
      [2.4, 6.6],
      [7.2, 7.2],
      [2.9, 17.4],
      [2.4, 17.4],
    ],
    across: [
      [
        [2.4, 11.6],
        [5.3, 11.7],
      ],
    ],
    tree: { at: [5, 9.7], h: 3, r: 1.15 },
  },
]
export function newCourtGround(k: Kit) {
  const outline = courtOutline.map((p) => new Vector2(...p))
  for (const face of ShapeUtils.triangulateShape(outline, [])) {
    const [a, b, c] = face.map((i): [number, number, number] => [courtOutline[i][0], 0.004, courtOutline[i][1]])
    k.tri(a, c, b, flags)
  }
  k.at(kitchen[0], 0, kitchen[1], yawOf(kitchen, passage), () => {
    k.convexGround(
      [
        [0.2, 0.08],
        [0.2, 0.62],
        [31.2, 0.62],
        [31.2, 0.08],
      ],
      0.012,
      pebbles
    )
    pebbleBed(
      k,
      [
        [12.4, 3.4],
        [16.9, 3.4],
        [15.3, 11.4],
      ],
      1
    )
    pebbleBed(k, [
      [7.2, 3.4],
      [9.8, 3.4],
      [9.7, 8.6],
    ])
    pebbleBed(
      k,
      [
        [19.4, 3.4],
        [23.9, 3.4],
        [25.2, 6.4],
        [20.2, 6.9],
      ],
      2
    )
    pebbleBed(k, [
      [11.6, 2.1],
      [18.4, 2.1],
      [18, 2.9],
      [12, 2.9],
    ])
    // The long wedge between the two clipped beds.
    pebbleBed(
      k,
      [
        [24.3, 19.3],
        [17.2, 14.4],
        [20.9, 11.4],
      ],
      1
    )
    herbBeds.forEach((bed, i) => herbBed(k, bed, 161131163 + 40 * i))
    for (const [s, h, r] of [
      [6.6, 1.35, 0.62],
      [11.1, 0.75, 0.5],
      [17.5, 0.9, 0.55],
      [24.9, 1.45, 0.72],
    ])
      shrub(k, s, 0.72, h, r, s * 10)
  })
  k.at(library[0], 0, library[1], yawOf(library, hall), () => {
    cone(k, 5.75, 0.95, 3, 0.62)
    hedge(k, [8.7, 0.72], [12.3, 0.72], 1.45, 0.74, 19)
    hedge(k, [1.2, 0.8], [4.4, 0.8], 1.05, 0.9, 23)
  })
}

function herbBed(k: Kit, { ring, across, tree }: Bed, seed: number) {
  const h = 0.58,
    d = 0.5
  // These rings run the other way round from a building plan, so grow them.
  const outer = inset(ring, 0.42)
  k.convexGround(outer.slice().reverse(), 0.012, 'grass:#7a6350')
  outer.forEach((p, i) => strip(k, p, outer[(i + 1) % outer.length], 0.115, 0.019, tile))
  const lines = [...ring.map((p, i): [Vec2, Vec2] => [p, ring[(i + 1) % ring.length]]), ...across]
  lines.forEach(([a, b], i) => hedge(k, a, b, h, d, seed + i, 0.26))
  const random = rng(seed)
  const herbs = [['#aab8a8', '#bcc7ba'], summer, ['#a7a1b8', '#9db183'], ['#8da56e', '#b9b777']]
  const [low, high] = [0, 1].map((n) => ring.map((p) => p[n])).map((v) => [Math.min(...v), Math.max(...v)])
  // Scattered mounds of lavender and sage, clear of the hedges.
  for (let i = 0; i < 90; i++) {
    const p: Vec2 = [low[0] + random(low[1] - low[0]), high[0] + random(high[1] - high[0])]
    const inside = ring.every(([x, z], j) => {
      const [u, v] = ring[(j + 1) % ring.length]
      return (u - x) * (p[1] - z) - (v - z) * (p[0] - x) > 0
    })
    if (!inside || lines.some(([a, b]) => nearest(...p, a, b) < 0.52 ** 2)) continue
    rigid(k, k.ground(...p), () => {
      const [x, z] = p
      k.cyl(x, 0.1, z, 0.11, 0.23, 0.24, i % 3 ? 'grass:#a9b68f' : 'grass:#b5b7a6', 7, 0, i)
      spray(k, random, [x, 0.13, z], 0.25 + random(0.13), herbs[i % 4], 4)
    })
  }
  bay(k, ...tree.at, tree.h, tree.r, seed)
}

/** Bay clipped to a round head on a clear stem. */
function bay(k: Kit, x: number, z: number, h: number, r: number, seed: number) {
  const random = rng(seed)
  const mid = h - 1.12 * r
  rigid(k, k.ground(x, z), () => {
    k.rod(x, -0.05, z, x, mid, z, 0.05 + 0.02 * h, '#5b4a3a', 7)
    k.ball(x, mid, z, r * 0.86, r * 0.98, r * 0.86, 'grass:#4f6a3a')
    const n = Math.round(105 * r * r)
    for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n,
        a = i * 2.39996,
        w = Math.sqrt(1 - v * v) * r * 0.86
      const p: [number, number, number] = [x + w * Math.cos(a), mid + v * r * 0.98, z + w * Math.sin(a)]
      spray(k, random, p, 0.2 + random(0.08), evergreens, 3)
    }
  })
}
const evergreens = ['#6f8a55', '#7d9860', '#5f7a4a', '#8aa268']

export function shrub(k: Kit, x: number, z: number, h: number, r: number, seed: number, tints = summer) {
  const random = rng(Math.round(seed) + 7)
  rigid(k, k.ground(x, z), () => {
    k.ball(x, h * 0.44, z, r * 0.74, h * 0.47, r * 0.74, 'grass:#64803f')
    const n = Math.round(20 + 24 * r * h)
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n,
        a = i * 2.39996
      const w = Math.sqrt(1 - (1.7 * v - 0.7) ** 2) * r * 0.74
      spray(k, random, [x + w * Math.cos(a), v * h * 0.87, z + w * Math.sin(a)], 0.17 + random(0.13), tints, 5)
    }
  })
}

// Bay clipped to a tall cone between the first two library windows.
function cone(k: Kit, x: number, z: number, h: number, r: number) {
  const random = rng(5)
  rigid(k, k.ground(x, z), () => {
    k.cyl(x, h / 2, z, 0.05, r * 0.92, h, 'grass:#64803f', 12)
    for (let i = 0; i < 130; i++) {
      const v = i / 130,
        a = i * 2.39996
      const w = r * (1 - v) * 0.88
      spray(k, random, [x + w * Math.cos(a), v * h, z + w * Math.sin(a)], 0.13, box, 4)
    }
  })
}

// A strip of garden lies between the street front and a dwarf wall. The wall
// and railings stay on the garden edge, clear of the pavement and shelters.
// https://www.geograph.org.uk/photo/7818082
export function streetGarden(k: Kit) {
  // The footway runs right up to the courtyard gate, garden wall and canted
  // end. Tuck the slabs just under the edge of the mapped pavement.
  for (const slab of [
    [
      [429.3, -44.5],
      [432.3, -48.2],
      [432, -50.45],
      [431.45, -50.9],
      [426.9, -45.4],
    ],
    [
      [429.3, -44.5],
      [426.9, -45.4],
      [424.55, -42.5],
      [426.8, -41.2],
    ],
    [
      [426.8, -41.2],
      [424.55, -42.5],
      [400.96, -19.77],
      [406.4, -21.3],
    ],
    [
      [406.4, -21.3],
      [400.96, -19.77],
      [405.5, -15],
      [409.1, -18.5],
    ],
  ] as Vec2[][])
    k.convexGround(slab, -0.041, 'pavement:#cbc5b9')
  // Carry the flags on to the college railings, past the kitchen block.
  // https://www.geograph.org.uk/photo/6024735 (12 January 2019)
  k.convexGround(
    [
      [400.96, -19.77],
      [392.2, -11.1],
      [395.6, -5.5],
      [405.5, -15],
    ],
    -0.036,
    'pavement:#cbc5b9'
  )
  for (const i of [0, 1]) {
    const a = gardenEdge[i],
      b = gardenEdge[i + 1]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const bays = Math.max(1, Math.round(length / 2.4)),
      w = length / bays
    for (let j = 0; j < bays; j++) {
      const [x, z] = along(a, b, (j + 0.5) / bays)
      k.at(x, 0, z, yawOf(a, b), () => {
        k.box(0, 0.3, -0.18, w + 0.01, 0.84, 0.31, 'stock:#d6bfa0')
        k.box(0, 0.757, -0.18, w + 0.012, 0.088, 0.39, 'stone:#a69a88')
        for (const y of [0.93, 1.86]) k.box(0, y, -0.18, w, 0.036, 0.045, iron)
        const n = Math.round(w / 0.135)
        for (let c = 0; c < n; c++) {
          const u = ((c + 0.5) / n - 0.5) * w
          k.box(u, 1.41, -0.18, 0.019, 1.24, 0.019, iron)
          k.cyl(u, 2.065, -0.18, 0.003, 0.018, 0.075, iron, 4)
        }
        k.box(-w / 2, 1.42, -0.18, 0.045, 1.28, 0.045, iron)
        k.box(-w / 2, 1.3, -0.46, 0.022, 1.12, 0.022, iron, -0.42)
      })
    }
  }
  evergreen(k, 426.3, -37, 14.2, 2.25, 31, false)
  evergreen(k, 416.3, -25.2, 11.3, 1.45, 47, false)
  evergreen(k, 418.4, -28.7, 6.4, 1.6, 59, true)
  for (const [x, z, h, r] of [
    [422.4, -33.6, 2.5, 1.25],
    [420.6, -30.2, 1.7, 1],
    [414, -25.8, 2, 0.95],
    [411.3, -22.6, 2.3, 1.05],
    [409.4, -21.4, 1.4, 0.75],
    [424.2, -31.9, 1.6, 0.85],
  ])
    shrub(k, x, z, h, r, x * 3)
}
