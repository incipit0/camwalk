import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  alongParts,
  cycleStand,
  gardenWall,
  houseDoor,
  pave,
  pitched,
  shrub,
  stack,
  walls,
  type P3,
} from '../placeParts'
import { thicket } from '../ruralParts'
import { face, glassHouse, iron, pierced, sashes, sloping, spearRailing, type Opening } from '../stPetersFront'
import {
  areas,
  belt,
  bins,
  bollards,
  cabinet,
  cars,
  front,
  gardenWalls,
  gate,
  hedges,
  lantern,
  rails,
  stands,
  tallRail,
  yardGates,
  yardPiers,
  yaw,
} from './plans/stPetersTerrace'

// The ground of St Peter's Terrace, the railings to Trumpington Street, the garden wall on
// the engineers' lane and the small buildings of Peterhouse round the William Stone tower.
// Flags, bollards, area railings, north gate and cycles: Smb1001, 12 March 2022, Wikimedia
//   Commons, "St Peter's Terrace" and "Railing to St Peter's Terrace, Trumpington Street".
// Low wall, spear heads, wicket, parked cars and evergreens on the street: N Chadwick, 16 July
//   2023 and 29 August 2017, https://www.geograph.org.uk/photo/7780777 and 5649746.
// Yard gates, bins and block paving by the tower: Magnus Manske, 8 November 2014, Wikimedia
//   Commons, "William Stone Building, Cambridge (3)".
// Grove Lodge Cottage, the outbuilding of 1852: listing text of Grove Lodge,
//   https://britishlistedbuildings.co.uk/101126053-grove-lodge-and-outbuilding-to-south-cambridge-market-ward
// Outlines: OpenStreetMap. Trees, wall line, heights of the cottage and stores: Environment
// Agency 1 m survey. Estimated: genus of the trees, the garden wall and its height, the
// glasshouses above their brick, the store, row and shelter, the south side of the cottage,
// the wall along Grove Lane, and the depth of the areas, which are half as wide as in life.
const york = 'york:#cfc2a5',
  tarmac = 'asphalt:#a9a7a2',
  kerbstone = 'portland:#b5ae9f',
  granite = 'portland:#918d86',
  gault = 'stock:#c9bb9d',
  aged = 'stock:#b3a48e',
  coping = 'stone:#b4a992',
  blocks = 'pavers:#92806f'
const evergreen = {
  core: ['#4d6d42', '#577a4a', '#46643d'],
  tints: ['#a5bf88', '#94b07b', '#b3c792', '#86a270'],
  rough: 0.2,
  sprays: 4,
  size: 1,
}

/** Paving from the back of the drawn street flags to the wall of the railings. */
function* street(k: Kit) {
  const back: Vec2[] = [
    [283.8, 589.1],
    [281.9, 582.7],
    [276.7, 569.4],
    [268.2, 549.2],
    [266.8, 546.3],
    [257.2, 526.44],
  ]
  const wall = [rails[0][0], rails[0][1], rails[1][1], rails[1][2], rails[1][3], rails[1][4]]
  for (let i = 1; i < back.length; i++) {
    const [a, b, c, d] = [back[i - 1], back[i], wall[i], wall[i - 1]]
    const near = (p: Vec2, q: Vec2): Vec2 => {
      const t = 0.4 / length(p, q)
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    }
    const [e, f] = [near(b, c), near(a, d)]
    sloping(
      k,
      [
        [a[0], 0.031, a[1]],
        [b[0], 0.031, b[1]],
        [e[0], 0.005, e[1]],
        [f[0], 0.005, f[1]],
      ],
      'flags:#e2d4be'
    )
    sloping(
      k,
      [
        [f[0], 0.005, f[1]],
        [e[0], 0.005, e[1]],
        [c[0], 0.005, c[1]],
        [d[0], 0.005, d[1]],
      ],
      'flags:#dccdb5'
    )
    yield
  }
  // The street flags curve away from this line, so a strip runs on just under them.
  for (const [a, b] of [
    [back[3], back[4]],
    [back[4], back[5]],
  ]) {
    const d = length(a, b),
      [x, z] = [((a[1] - b[1]) / d) * 0.4, ((b[0] - a[0]) / d) * 0.4]
    sloping(
      k,
      [
        [a[0], 0.027, a[1]],
        [b[0], 0.027, b[1]],
        [b[0] + x, 0.027, b[1] + z],
        [a[0] + x, 0.027, a[1] + z],
      ],
      'flags:#e2d4be'
    )
  }
}

const shape = (points: Vec2[]) => points.map(([u, v]) => front(u, v))
function* drive(k: Kit) {
  // The forecourt runs on round the south end to the garden wall.
  const forecourt: Vec2[] = [
    [6.8, 3.7],
    [6.8, 8.3],
    [5.3, 20.5],
    [-0.11, 20.2],
    [-5.3, 18.7],
    [-6, 17.6],
    [-9.3, 9],
    [-6.35, -0.95],
    [-3.5, -0.5],
    [-2.9, 3.7],
  ]
  pave(k, shape(forecourt), -0.018, tarmac)
  yield
  for (const [a, b] of [
    [6.8, 36],
    [36, 64.36],
  ]) {
    pave(
      k,
      shape([
        [a, 3.7],
        [b, 3.7],
        [b, 8.3],
        [a, 8.3],
      ]),
      -0.018,
      tarmac
    )
    yield
  }
  // Under the join with Grove Lane
  pave(
    k,
    shape([
      [63.9, 0.05],
      [64.9, 0.05],
      [64.9, 8.9],
      [63.9, 8.9],
    ]),
    -0.0205,
    tarmac
  )
  // Repairs, and loose grit where no wheels run
  for (const [u, v, w, d, tint] of [
    [12, 5.2, 4.5, 1.1, 'asphalt:#94918b'],
    [25, 6.6, 7, 0.7, 'asphalt:#b5b1a8'],
    [38, 4.9, 3, 1.4, 'asphalt:#98958f'],
    [51, 6.9, 6, 0.8, 'asphalt:#b3afa6'],
    [59, 5, 2.4, 1.2, 'asphalt:#93908a'],
    [31, 7.9, 40, 0.5, 'aggregate:#a59a86'],
    [1, 6.5, 3.4, 2, 'asphalt:#97948d'],
    [-4, 13, 2.2, 4, 'asphalt:#b1ada4'],
  ] as [number, number, number, number, string][])
    pave(
      k,
      shape([
        [u - w / 2, v - d / 2],
        [u + w / 2, v - d / 2],
        [u + w / 2, v + d / 2],
        [u - w / 2, v + d / 2],
      ]),
      -0.012,
      tint
    )
  yield
  // Worn York flags, round the corner to the south end and the shelter
  for (const [a, b] of [
    [0, 21],
    [21, 43],
    [43, 64.3],
  ]) {
    const [p, q, r, s] = [front(a, 1.4), front(b, 1.4), front(b, 3.64), front(a, 3.64)]
    sloping(
      k,
      [p, q, r, s].map(([x, z]): P3 => [x, 0.008, z]),
      york
    )
    yield
  }
  pave(
    k,
    shape([
      [0, 3.64],
      [-2.9, 3.64],
      [-3.5, -0.5],
      [-0.9, -10.6],
      [-0.75, -13.4],
      [0.6, -13.7],
      [0, 0],
    ]),
    0.008,
    york
  )
  // Shaded floor of the areas behind their railings
  pave(
    k,
    shape([
      [0, -0.05],
      [64.2, -0.05],
      [64.2, 1.42],
      [0, 1.42],
    ]),
    -0.016,
    'asphalt:#5a564f'
  )
  yield
  for (const [line, wide, top, finish] of [
    [[front(-2.9, 3.71), front(64.2, 3.71)], 0.17, 0.022, kerbstone],
    [[front(5.35, 20.2), front(6.85, 8.24), front(64.1, 8.24)], 0.14, 0.03, kerbstone],
  ] as [Vec2[], number, number, string][])
    yield* alongParts(k, line, 3, (size) => k.box(0, top - 0.09, 0, size + 0.005, 0.18, wide, finish))
  for (const line of [...areas, tallRail])
    yield* alongParts(k, line, 3, (size) => k.box(0, 0.05, 0, size + 0.08, 0.3, 0.17, kerbstone))
  pave(
    k,
    shape([
      [8, 8.3],
      [14.2, 8.3],
      [14.2, 10.2],
      [8, 10.2],
    ]),
    -0.018,
    tarmac
  )
  // Path from the lawn to the back steps
  pave(
    k,
    shape([
      [33, -13.6],
      [34.6, -13.6],
      [34.7, -17.2],
      [33, -17.2],
    ]),
    -0.024,
    york
  )
  yield
  // Iron track where the gate swings
  const [hinge] = gate[0]
  terrain(k, () => {
    for (let i = 0; i < 9; i++) {
      const [a, b] = [i, i + 1].map((n) => yaw + Math.PI + (n * Math.PI) / 18)
      const p = (turn: number, r: number): [number, number] => [
        hinge[0] + r * Math.cos(turn),
        hinge[1] - r * Math.sin(turn),
      ]
      k.convexGround([p(a, 2.02), p(a, 2.1), p(b, 2.1), p(b, 2.02)], -0.008, 'grate:#8a6f58')
    }
  })
}

function* ironwork(k: Kit) {
  for (const line of rails) {
    gardenWall(k, line, 0.62, aged, coping, 0.35)
    yield
    yield* spearRailing(k, line, 0.66, 2.15, { gap: 0.165, bay: 3 })
  }
  // Narrow gate beside the first evergreens
  yield* spearRailing(k, [rails[0][2], rails[1][0]], 0.06, 2.05, { gap: 0.13, bay: 1 })
  for (const line of areas) yield* spearRailing(k, line, 0.18, 1.25)
  yield* spearRailing(k, tallRail, 0.18, 1.95, { bay: 1.4 })
  for (const [post, end] of gate) {
    yield* spearRailing(k, [post, end], 0.12, 2.2, { gap: 0.15, bay: 2.2 })
    // Short spikes between the tall ones, over a panel of rings
    const t = 0.075 / length(post, end),
      shift = (p: Vec2, q: Vec2): Vec2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    yield* spearRailing(k, [shift(post, end), shift(end, post)], 0.12, 1.25, {
      gap: 0.15,
      bay: 2.2,
      post: 0.012,
    })
    terrain(k, () =>
      k.at((post[0] + end[0]) / 2, 0, (post[1] + end[1]) / 2, yawOf(post, end), () => {
        const w = length(post, end)
        for (const y of [0.14, 0.62]) k.box(0, y, 0, w, 0.05, 0.035, iron)
        for (let i = 0; i < 9; i++) k.box(((i + 0.5) / 9 - 0.5) * w, 0.38, 0, 0.13, 0.05, 0.02, iron)
      })
    )
    // Openwork pier with a green copper cap and a pineapple
    terrain(k, () =>
      k.at(post[0], 0, post[1], yaw, () => {
        for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) k.box(x, 1.1, z, 0.05, 2.3, 0.05, iron)
        for (const s of [-1, 1]) {
          for (const x of [-0.06, 0.06]) {
            k.box(x, 1.1, s * 0.17, 0.02, 2.2, 0.02, iron)
            k.box(s * 0.17, 1.1, x, 0.02, 2.2, 0.02, iron)
          }
          for (const y of [0.15, 1.2, 2.2]) {
            k.box(0, y, s * 0.17, 0.36, 0.05, 0.03, iron)
            k.box(s * 0.17, y, 0, 0.03, 0.05, 0.36, iron)
          }
        }
        k.box(0, 2.28, 0, 0.46, 0.06, 0.46, iron)
        k.cyl(0, 2.44, 0, 0.05, 0.3, 0.26, 'metal:#6fa892', 4, 0, Math.PI / 4)
        k.cyl(0, 2.66, 0, 0.075, 0.05, 0.12, 'metal:#6d7f63', 7)
        k.cyl(0, 2.78, 0, 0.015, 0.075, 0.14, 'metal:#6d7f63', 7)
      })
    )
    yield
  }
  // Notice on the corner railing
  const [x, z] = front(62.7, 1.52)
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.62, 0, 0.72, 0.56, 0.02, '#eceae3')
      const style = { border: false, font: 'Arial,sans-serif', height: 0.8 }
      k.sign(0, 0.8, 0.012, 0.66, 0.14, 'FIRE ACCESS', '#eceae3', '#b3221d', 0, style)
      k.sign(0, 0.64, 0.012, 0.6, 0.13, 'NO PARKING', '#eceae3', '#1d1f22', 0, style)
      k.sign(0, 0.47, 0.012, 0.64, 0.1, 'OPPOSITE THESE GATES', '#eceae3', '#1d1f22', 0, style)
    })
  )
  yield
}

function* objects(k: Kit) {
  terrain(k, () => {
    for (const [i, [x, z]] of bollards.entries())
      k.at(x, 0, z, yaw + i * 1.7, () => {
        const h = 0.7 + ((i * 7) % 5) * 0.025
        k.cyl(0, h / 2 - 0.05, 0, 0.105, 0.13, h + 0.1, i % 3 ? granite : 'portland:#7f7a72', 7)
        k.cyl(0.005, h + 0.012, 0, 0.07, 0.105, 0.035, granite, 7)
      })
  })
  yield
  terrain(k, () => {
    for (const [x, z] of stands) k.at(x, 0, z, yaw, () => cycleStand(k, 0, 0, 'metal:#5b5f61'))
  })
  yield
  for (const [i, paint] of [
    [1, '#a63a32'],
    [4, '#3f5f4c'],
  ] as const) {
    const [x, z] = stands[i]
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, yaw, () => k.at(0.17, 0, 0, i > 2 ? Math.PI : 0, () => bicycle(k, paint, false)))
    )
    yield
  }
  for (const [[x, z], turn, paint] of cars) {
    parkedCar(k, {
      way: '',
      segment: 0,
      centre: [x, z],
      yaw: turn,
      paint,
      scale: 0.94,
      height: 0.98,
    })
    yield
  }
  terrain(k, () => {
    k.at(cabinet[0], 0, cabinet[1], yaw, () => {
      k.box(0, 0.55, 0, 0.95, 1.2, 0.44, 'enamel:#50685a')
      k.box(0, 1.17, 0, 1.02, 0.07, 0.5, 'enamel:#5c7466')
      for (const s of [-1, 1]) k.box(s * 0.23, 0.58, 0.225, 0.42, 0.98, 0.014, 'enamel:#5a7265')
    })
    for (const [x, z] of bins)
      k.at(x, 0, z, 0.1, () => {
        k.box(0, 0.68, 0, 0.98, 0.98, 1.1, 'enamel:#2f6fae')
        k.box(0, 1.23, 0, 1.06, 0.14, 1.2, 'enamel:#3a7cbb', 0, 0, 0.05)
        for (const s of [-1, 1])
          for (const t of [-1, 1])
            k.cyl(s * 0.38, 0.09, t * 0.42, 0.09, 0.09, 0.06, '#26282a', 8, 0, 0, Math.PI / 2)
      })
  })
  yield
  const [x, z] = lantern
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.35, 0, 0.07, 0.12, 0.9, iron, 8)
      k.cyl(0, 1.75, 0, 0.04, 0.06, 2.1, iron, 8)
      k.box(0, 2.72, 0, 0.5, 0.035, 0.035, iron)
      k.cyl(0, 3.03, 0, 0.2, 0.12, 0.42, 'plateGlass:#d8d9c8', 6)
      k.cyl(0, 3.33, 0, 0.05, 0.25, 0.2, iron, 6)
      k.cyl(0, 3.48, 0, 0.015, 0.03, 0.12, iron, 6)
    })
  )
  yield
}

function* planting(k: Kit) {
  for (const line of hedges) {
    thicket(k, line, 1.3, 2, evergreen)
    yield
  }
  thicket(k, belt, 1.9, 2.1, { ...evergreen, rough: 0.32, sprays: 3, size: 1.25 })
  yield
  for (const [u, v, size, tint] of [
    [10.5, 17.6, 1.4, '#4d6b3c'],
    [15.6, 18.9, 1.1, '#5d7f45'],
    [19.4, 19.6, 1.6, '#587a42'],
    [24.2, 19.4, 1.2, '#6b7f4a'],
    [29.6, 20.3, 1.5, '#4d6b3c'],
    [34, 20.1, 1.1, '#5d7f45'],
    [38.6, 21, 1.5, '#587a42'],
    [44.5, 20.7, 1.3, '#4d6b3c'],
    [52.4, 20.6, 1.6, '#5d7f45'],
    [58.6, 19.8, 1.4, '#4d6b3c'],
    [61.8, 13.4, 1.5, '#587a42'],
    [15.9, 9.5, 1.2, '#5d7f45'],
  ] as [number, number, number, string][]) {
    shrub(k, ...front(u, v), size, tint)
    yield
  }
  // Low clipped shrubs at the foot of the tower
  for (const [x, z, size] of [
    [156.5, 571, 0.8],
    [156.4, 574.4, 0.9],
    [158, 578.6, 0.8],
    [159.7, 582, 0.9],
    [161.4, 585.6, 0.8],
  ]) {
    shrub(k, x, z, size, '#4d6b3c')
    yield
  }
}

function* grounds(k: Kit) {
  for (const line of gardenWalls) {
    gardenWall(k, line, 2.34, aged, coping, 0.33)
    yield
  }
  // Block paving from Grove Lane round the lift tower
  pave(
    k,
    [
      [180.71, 558.99],
      [182.06, 561.56],
      [181.2, 562.3],
      [183.3, 566.1],
      [183.4, 571],
      [179.4, 571.9],
      [174.9, 572.8],
      [174.8, 583.3],
      [170.05, 583.3],
      [170.05, 572.6],
      [169.15, 572.6],
      [169.15, 566.9],
      [164.4, 566.9],
      [164.3, 565.2],
      [159, 565.2],
      [159, 561.6],
      [164.1, 561.6],
      [164.1, 559.6],
      [177.2, 559.7],
      [179.7, 558.8],
    ],
    -0.015,
    blocks
  )
  yield
  terrain(k, () => {
    for (const [a, b] of yardGates)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const w = length(a, b)
        for (const y of [0.18, 2.2]) k.box(0, y, 0, w, 0.07, 0.05, iron)
        for (const s of [-1, 1]) k.box((s * (w - 0.06)) / 2, 1.17, 0, 0.07, 2.1, 0.06, iron)
        const n = Math.round(w / 0.15)
        for (let i = 1; i < n; i++) k.box((i / n - 0.5) * w, 1.19, 0, 0.02, 2, 0.02, iron)
      })
    for (const [x, z] of yardPiers) k.box(x, 1.15, z, 0.46, 2.5, 0.46, gault)
  })
  yield
}

/** Flat roof over a simple outline. */
function lid(k: Kit, ring: Vec2[], y: number, finish: string, deep = 0.14) {
  const outline = ring.map(([x, z]) => new Vector2(x, z))
  for (const [a, b, c] of ShapeUtils.triangulateShape(outline, [])) {
    const down =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
        (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]) >
      0
    const [p, q, r] = (down ? [a, c, b] : [a, b, c]).map((i) => ring[i])
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], finish)
    k.tri([p[0], y - deep, p[1]], [r[0], y - deep, r[1]], [q[0], y - deep, q[1]], 'matte:#6e6152')
  }
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
      k.box(0, y - deep / 2 + 0.01, 0.02, length(a, b) + 0.08, deep + 0.04, 0.06, 'matte:#5a5148')
    )
  })
}

/** Grove Lodge Cottage: a clay-tiled house of two storeys and a slated one of a single storey. */
function cottage(k: Kit, site: Feature) {
  const [a, b] = site.points
  const wall = (x: number, X: number, z: number, y: number, rows: Opening[], away: boolean) =>
    k.at((x + X) / 2, 0, z, away ? Math.PI : 0, () => {
      const w = X - x
      const lower = rows.filter((o) => o.y < 3),
        upper = rows.filter((o) => o.y >= 3),
        split = upper.length ? 3 : y
      pierced(k, -w / 2, w / 2, -0.4, split, lower, gault, { depth: 0.12 })
      if (upper.length) pierced(k, -w / 2, w / 2, split, y, upper, gault, { depth: 0.12 })
      for (const o of rows) {
        sashes(k, o, 0.12, { columns: o.w > 1.5 ? 4 : 2, rows: 2, blind: o.y > 3 ? 0.25 : 0 })
        k.box(o.x, o.y - 0.05, 0.04, o.w + 0.2, 0.1, 0.14, 'stone:#d5cbb9')
        if (o.w > 1.5)
          for (const s of [-1, 1]) k.box(o.x + s * o.w * 0.26, o.y + o.h / 2, -0.06, 0.1, o.h, 0.08, '#f1eee6')
      }
      // Dentils under the eaves
      k.box(0, y - 0.12, 0.05, w, 0.12, 0.12, gault)
      for (let u = -w / 2 + 0.2; u < w / 2; u += 0.42) k.box(u, y - 0.24, 0.04, 0.14, 0.12, 0.09, gault)
    })
  const end = (x: number, z: number, Z: number, y: number, rows: Opening[], right: boolean) =>
    k.at(x, 0, (z + Z) / 2, right ? Math.PI / 2 : -Math.PI / 2, () => {
      const w = Z - z
      pierced(
        k,
        -w / 2,
        w / 2,
        -0.4,
        3,
        rows.filter((o) => o.y < 3),
        gault,
        { depth: 0.12 }
      )
      if (y > 3)
        pierced(
          k,
          -w / 2,
          w / 2,
          3,
          y,
          rows.filter((o) => o.y >= 3),
          gault,
          { depth: 0.12 }
        )
      for (const o of rows) {
        sashes(k, o, 0.12, { columns: 2, rows: 2 })
        k.box(o.x, o.y - 0.05, 0.04, o.w + 0.2, 0.1, 0.14, 'stone:#d5cbb9')
      }
      k.box(0, y - 0.12, 0.05, w, 0.12, 0.12, gault)
    })
  const sash = (x: number, y: number, w = 1.05, h = 1.6): Opening => ({ x, y, w, h, rise: 0.12 })
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const [west, middle, east] = [-0.05, 7.45, 13.7],
      [near, far] = [-8.65, -9.4]
    wall(west, middle, 0, 3.6, [sash(-1.9, 0.9), sash(1.7, 0.9)], false)
    wall(west, middle, near, 3.6, [sash(-2.2, 0.9), sash(2.5, 0.9, 1.6)], true)
    end(west, near, 0, 3.6, [sash(0.6, 0.9)], false)
    wall(
      middle,
      east,
      0,
      5.6,
      [sash(-1.5, 0.95), sash(1.5, 0.95), sash(-1.5, 3.5, 1, 1.35), sash(1.5, 3.5, 1, 1.35)],
      false
    )
    wall(
      middle,
      east,
      far,
      5.6,
      [sash(-1.4, 0.85, 1.7, 1.75), sash(-1.4, 3.5, 1, 1.4), sash(1.5, 3.5, 1, 1.4)],
      true
    )
    end(
      east,
      far,
      0,
      5.6,
      [sash(-2.2, 0.9), sash(2.2, 0.9), sash(-2.2, 3.5, 1, 1.35), sash(2.2, 3.5, 1, 1.35)],
      true
    )
    end(middle, far, 0, 5.6, [], false)
    k.at((middle + east) / 2, 0, far, Math.PI, () => {
      // White case with pilasters and a small cornice round the east door
      houseDoor(k, 1.5, 0.1, '#2b3a33')
      for (const s of [-1, 1]) k.box(1.5 + s * 0.68, 1.2, 0.06, 0.2, 2.5, 0.14, '#f1eee6')
      k.box(1.5, 2.55, 0.08, 1.7, 0.26, 0.2, '#f1eee6')
      k.box(1.5, 2.74, 0.14, 1.9, 0.1, 0.34, '#f1eee6')
    })
    k.at((west + middle) / 2, 0, near, Math.PI, () => {
      houseDoor(k, 0.3, 0.1, '#2b3a33')
      k.box(0.3, 2.5, 0.4, 1.6, 0.12, 0.85, '#f1eee6')
      for (const s of [-1, 1]) k.box(0.3 + s * 0.62, 2.28, 0.22, 0.08, 0.34, 0.4, '#f1eee6')
    })
    const clay = 'slate:#a8644a'
    for (const z of [far * 0.25, far * 0.75])
      k.at((middle + east) / 2, 0, z, 0, () =>
        pitched(k, {
          w: 3.13,
          d: 2.35,
          eaves: 5.6,
          ridge: 7.75,
          finish: clay,
          wall: gault,
          hips: [1.9, 1.9],
          over: 0.22,
        })
      )
    k.at((west + middle) / 2, 0, near / 2, 0, () =>
      pitched(k, {
        w: 3.75,
        d: 4.33,
        eaves: 3.6,
        ridge: 5,
        finish: 'slate:#7f868d',
        wall: gault,
        hips: [2.7, 0],
        over: 0.22,
        verge: 0.02,
      })
    )
    stack(k, 7.9, -4.7, 5, 8.7, gault, 3)
    stack(k, 1.9, -4.3, 4, 6.2, gault, 2)
  })
}

/** Open store with boarded backs towards the trees. */
function store(k: Kit, site: Feature) {
  walls(k, site, 2.2, ({ w }, base, i) => {
    if (i === 0 || i > 3) {
      face(k, -w / 2, w / 2, base, 2.1, 0, 'matte:#6f5a45')
      face2(k, w, base, 2.1, 'matte:#5f4d3c')
      for (let x = -w / 2 + 0.3; x < w / 2; x += 0.3) face(k, x, x + 0.02, base, 2.1, 0.012, 'matte:#4e3f31')
    } else
      for (const s of [-1, 0, 1])
        k.box((s * (w - 0.14)) / 2, 1.05, -0.08, 0.12, 2.1 - base, 0.12, 'matte:#6b5946')
  })
  lid(k, site.points, 2.35, 'matte:#6d706f')
  // Logs and a pallet stack in the shade
  k.box(155.6, 0.45, 553.2, 2.2, 0.9, 1.1, 'matte:#80664a')
  k.box(154, 0.35, 549.2, 1.2, 0.7, 1.4, 'matte:#77644e')
}
/** Inner side of a thin wall. */
const face2 = (k: Kit, w: number, y: number, Y: number, finish: string) =>
  k.at(0, 0, -0.08, Math.PI, () => face(k, -w / 2, w / 2, y, Y, 0, finish))

/** Gault row by the tower: blank to Grove Lane, with slatted doors to the yard. */
function row(k: Kit, site: Feature) {
  walls(k, site, 2.2, ({ w }, base, i) => {
    face(k, -w / 2, w / 2, base, 2.25, 0, gault)
    if (i) return
    const n = 6,
      bay = w / n
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * bay - w / 2,
        tint = j % 2 ? 'matte:#5c6a5e' : 'matte:#56645a'
      k.box(x, 1.03, 0.03, bay - 0.4, 2.02, 0.05, tint)
      for (let y = 0.2; y < 2; y += 0.22)
        face(k, x - bay / 2 + 0.26, x + bay / 2 - 0.26, y, y + 0.05, 0.062, 'matte:#39443c')
      k.box(x, 1.03, 0.06, 0.03, 2, 0.02, 'matte:#39443c')
    }
  })
  lid(k, site.points, 2.4, 'matte:#72756f')
}

/** Cycle shelter against the garden wall. */
function shelter(k: Kit, site: Feature) {
  const [a, b] = site.points.slice(2)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    const w = length(a, b)
    for (let i = 0; i < 5; i++) k.box((i / 4 - 0.5) * (w - 0.3), 1.05, -0.12, 0.1, 2.3, 0.1, 'matte:#4f5550')
    for (let i = 0; i < 6; i++) cycleStand(k, ((i + 0.5) / 6 - 0.5) * (w - 1), -1.25, 'metal:#8d9292')
    k.box(0, 2.06, -0.12, w, 0.14, 0.08, 'matte:#4f5550')
  })
  lid(k, site.points, 2.3, 'matte:#6d706f')
}

/** Glasshouse centred on a point of the map. */
const house =
  (...parts: [x: number, z: number, turn: number, w: number, d: number, ridge: number, door?: number][]) =>
  (k: Kit) => {
    for (const [x, z, turn, w, d, ridge, door] of parts)
      k.at(x, 0, z, turn, () => glassHouse(k, { w, d, ridge, door }))
  }
const quarter = Math.PI / 2

const place: Place = {
  *paint(k) {
    yield* street(k)
    yield* drive(k)
    yield* grounds(k)
    yield* ironwork(k)
    yield* planting(k)
    yield* objects(k)
  },
  homes: {
    w136336452: store,
    w136336454: cottage,
    w157556175: house([195.4, 557.4, 0.4695, 14.9, 2.3, 2.75, -1]),
    w157556176: house([181.28, 568.2, quarter, 2.85, 1.95, 2.55, -1]),
    w157556177: house([190.7, 569.65, 0, 3.8, 1.42, 2.3, -1], [194.45, 566.9, quarter, 3, 2.45, 2.7, 1]),
    w157556178: house([199.2, 563.4, 0.4695 + quarter, 2.42, 1.5, 2.4, -1]),
    w157556179: row,
    w157556180: shelter,
  },
}
export default place
