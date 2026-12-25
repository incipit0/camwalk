import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { spray } from '../XuGarden'
import { along, box, evergreen, hedge, iron, summer } from './emmanuelNewCourt'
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

// John Codrington laid out the herb garden in 1960. The beds radiate over the
// flags. Their number, size and angles are estimates from four photographs.
export function newCourtGround(k: Kit) {
  const outline = courtOutline.map((p) => new Vector2(...p))
  for (const face of ShapeUtils.triangulateShape(outline, [])) {
    const [a, b, c] = face.map((i): [number, number, number] => [courtOutline[i][0], 0.004, courtOutline[i][1]])
    k.tri(a, c, b, flags)
  }
  // Metres along the north range from the kitchen, then out from its wall.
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
        [26.2, 6.5],
        [20.2, 8.4],
      ],
      2
    )
    pebbleBed(k, [
      [11.6, 2.1],
      [18.4, 2.1],
      [18, 2.9],
      [12, 2.9],
    ])
    pebbleBed(
      k,
      [
        [17.4, 12.2],
        [21.5, 9.7],
        [25.4, 12.4],
        [21.2, 15.4],
      ],
      2
    )
    pebbleBed(k, [
      [13.4, 13.4],
      [15.8, 15.6],
      [9.2, 20.2],
    ])
    pebbleBed(
      k,
      [
        [16.9, 16.2],
        [19.4, 16.6],
        [17.8, 23.4],
      ],
      1
    )
    pebbleBed(k, [
      [5.2, 9.7],
      [11.4, 11.4],
      [5.4, 13.2],
    ])
  })
  // Clipped box divides the herb beds along the library.
  k.at(library[0], 0, library[1], yawOf(library, hall), () => {
    herbBed(k, 2.7, 17.2, 1.75, 4.6, 3, 161131163)
    cone(k, 5.75, 0.95, 3, 0.62)
    hedge(k, [8.7, 0.72], [12.3, 0.72], 1.45, 0.74, 19)
    hedge(k, [1.2, 0.8], [4.4, 0.8], 1.05, 0.9, 23)
  })
  k.at(kitchen[0], 0, kitchen[1], yawOf(kitchen, passage), () => {
    herbBed(k, 1.3, 3.4, 7, 15.4, 2, 91, true)
    for (const [s, h, r] of [
      [6.6, 1.35, 0.62],
      [11.1, 0.75, 0.5],
      [17.5, 0.9, 0.55],
      [24.9, 1.45, 0.72],
    ])
      shrub(k, s, 0.72, h, r, s * 10)
  })
}

function herbBed(
  k: Kit,
  l: number,
  r: number,
  back: number,
  front: number,
  parts: number,
  seed: number,
  turned = false
) {
  const h = 0.42,
    d = 0.36
  const at = (t: number, u: number): Vec2 => [l + t * (r - l), back + u * (front - back)]
  k.convexGround([at(0, 0), at(0, 1), at(1, 1), at(1, 0)], 0.022, 'grass:#6d6248')
  const sides: [Vec2, Vec2][] = [
    [at(0, 0), at(1, 0)],
    [at(0, 1), at(1, 1)],
    [at(0, 0), at(0, 1)],
    [at(1, 0), at(1, 1)],
  ]
  for (let i = 1; i < parts; i++) {
    const t = i / parts
    sides.push(turned ? [at(0, t), at(1, t)] : [at(t, 0), at(t, 1)])
  }
  sides.forEach(([a, b], i) => hedge(k, a, b, h, d, seed + i))
  const random = rng(seed)
  const herbs = [['#aab8a8', '#bcc7ba'], summer, ['#a7a1b8', '#9db183'], ['#8da56e', '#b9b777']]
  // Low mounds of lavender and sage under loose sprigs.
  for (let i = 0; i < parts * 13; i++) {
    const [x, z] = at(0.08 + 0.84 * random(), 0.17 + 0.66 * random())
    rigid(k, k.ground(x, z), () => {
      k.cyl(x, 0.1, z, 0.11, 0.23, 0.24, i % 3 ? 'grass:#a9b68f' : 'grass:#b5b7a6', 7, 0, i)
      spray(k, random, [x, 0.13, z], 0.25 + random(0.13), herbs[i % 4], 4)
    })
  }
}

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
