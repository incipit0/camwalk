import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rng } from '../../../art/pixel'
import { rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { flight, gravel, grey, iron } from '../downingNorth'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import { benches, doors, lamps } from './plans/downingQuad'

// The quadrangle of Downing College and the paths round the library.
// Gravel up to the walls, cut lawn edges, lime avenue and flowers in the grass: The wub,
// 14 March 2024, CC BY-SA 4.0. Lamps and the width of the gravel in front of the East
// Range: The wub, 7 September 2013, CC BY-SA 3.0. Both on Wikimedia Commons. Paving at
// the library: Cambridge 2000 photo P7151632, 15 July 2000. Mowing stripes: undated
// aerial view, which also shows gravel on both paths across the lawns and along both ranges. Lawns: OpenStreetMap, 25 December 2026. Trees: Environment Agency 1 m
// lidar, moved 3 to 8 m north to agree with the mapped walls.
// Estimated: species, lamp and bench positions, the narrow paths north of the ranges
// and the gravel between the library and the East Range.
const bed = -0.034,
  lawn = -0.002,
  soil = 'aggregate:#6d5a40',
  light = 'grass:#90bd68',
  dark = 'grass:#6d9b4e',
  flags = 'flags:#cfc6b6',
  teak = 'matte:#8d7a62'

/** The walk round the quadrangle. Its mapped ribbon stays for the route, under the same gravel. */
const walk = region.roads.find((f) => f.id === 'w27558380')
/** Start of the path to the south garden, as far as the edge of the gravel by the Master's Lodge. */
const south: Vec2[] = [
  [492.8, 404.6],
  [502.4, 420.8],
]

const outline = (id: string) => region.grass.find((f) => f.id === id)?.points ?? []
/** Lawns with gravel all round. */
const islands = ['w134800858', 'w134800859', 'w134800860', 'w134800852', 'w134800856', 'w134800847']
const cross = (a: Vec2, b: Vec2, c: Vec2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** The walls and outer lawns that hold the gravel, clockwise on the map from the chapel. */
const quad: Vec2[] = [
  [398.6, 322.6],
  [407.9, 317.2],
  [406.4, 314.8],
  [423.4, 304.6],
  [422, 302.5],
  [441.1, 291.7],
  [455.2, 316],
  [467.3, 308.9],
  [470.9, 309.7],
  [477.1, 306.2],
  [478.6, 308.9],
  [495.7, 299.4],
  [493.8, 295.9],
  [498.6, 293.3],
  [502.1, 292.7],
  [505, 297.2],
  [505.3, 298.7],
  [478.3, 314.4],
  [475.3, 315.9],
  [472.9, 317.5],
  [471.6, 314.9],
  [458.1, 323.1],
  [459.8, 325.8],
  [457.1, 327.2],
  [472.2, 353],
  [473.6, 352.2],
  [475.5, 356.1],
  [474.3, 356.6],
  [483.5, 372.1],
  [485, 371.2],
  [486.9, 374.8],
  [485.5, 375.3],
  [503.5, 406.1],
  [501.8, 406.7],
  [507.9, 417.1],
  [503.4, 419.5],
  [501.1, 423.7],
  [491.8, 407.7],
  [436.3, 441.3],
  [429.2, 450.7],
  [420.9, 436.6],
  [413.4, 423.8],
  [412.4, 424.4],
  [409.7, 420.4],
  [411, 419.7],
  [401.5, 403.5],
  [400.4, 404.1],
  [397.4, 399.4],
  [398.6, 398.7],
  [383, 372],
  [372.3, 378.1],
  [372.3, 368.5],
  [377.5, 365.7],
  [382.6, 363.1],
  [376, 352],
  [374.7, 349.7],
  [372.3, 345.6],
  [372.3, 332],
  [378.59, 328.11],
  [379.58, 330.44],
  [390, 324.29],
  [397.09, 320.22],
]

/** Drape a finish over an outline with holes, a few faces at a time. */
function* spread(k: Kit, ring: Vec2[], holes: Vec2[][], y: number, finish: string) {
  const [shape, ...cuts] = [ring, ...holes].map((r) => r.map(([x, z]) => new Vector2(x, z)))
  const points = [ring, ...holes].flat(),
    faces = ShapeUtils.triangulateShape(shape, cuts)
  for (let i = 0; i < faces.length; i += 6) {
    terrain(k, () => {
      for (const face of faces.slice(i, i + 6)) {
        const [a, b, c] = face.map((n) => points[n]),
          size = cross(a, b, c)
        if (Math.abs(size) < 1e-4) continue
        const at = ([x, z]: Vec2): [number, number, number] => [x, y, z]
        if (size > 0) k.tri(at(a), at(c), at(b), finish)
        else k.tri(at(a), at(b), at(c), finish)
      }
    })
    yield
  }
}

/** The part of an outline between two distances along the direction n. */
function slice(ring: Vec2[], n: Vec2, from: number, to: number) {
  let points = ring
  for (const [limit, side] of [
    [from, 1],
    [to, -1],
  ]) {
    const gap = ([x, z]: Vec2) => (x * n[0] + z * n[1] - limit) * side
    points = points.flatMap((p, i) => {
      const q = points[(i + 1) % points.length],
        [a, b] = [gap(p), gap(q)],
        kept = a >= 0 ? [p] : []
      if (a * b < 0) kept.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)])
      return kept
    })
  }
  return points.filter((p, i) => length(p, points[(i + 1) % points.length]) > 1e-3)
}

/** A mown lawn in stripes along the avenue, 3 cm above the gravel with a clean cut edge. */
function* mown(k: Kit, ring: Vec2[], width = 2.6) {
  const n: Vec2 = [0.5235, 0.852],
    along = ring.map(([x, z]) => x * n[0] + z * n[1])
  const last = Math.max(...along)
  let i = 0
  for (let from = Math.min(...along); from < last; from += width) {
    const part = slice(ring, n, from, Math.min(last, from + width))
    if (part.length > 2) yield* spread(k, part, [], lawn, i % 2 ? light : dark)
    i++
  }
  terrain(k, () =>
    ring.forEach((p, j) => {
      const q = ring[(j + 1) % ring.length]
      // The outline may run either way. Face the edge away from the lawn.
      const [a, b] = ShapeUtils.area(ring.map(([x, z]) => new Vector2(x, z))) > 0 ? [q, p] : [p, q]
      k.groundWall(
        [a[0], bed - 0.02, a[1]],
        [a[0], lawn, a[1]],
        [b[0], lawn, b[1]],
        [b[0], bed - 0.02, b[1]],
        soil
      )
    })
  )
  yield
}

/** Fluted iron column with a tapering glazed lantern, 3.7 m high. */
function lamp(k: Kit, [x, z]: Vec2) {
  rigid(k, k.ground(x, z) - 0.03, () =>
    k.at(x, 0, z, 0.5, () => {
      k.cyl(0, 0.06, 0, 0.16, 0.19, 0.12, iron, 12)
      k.cyl(0, 0.2, 0, 0.1, 0.15, 0.18, iron, 12)
      k.cyl(0, 1.5, 0, 0.058, 0.082, 2.5, iron, 8)
      for (let i = 0; i < 4; i++) k.box(0, 1.5, 0, 0.142 - i * 0.004, 2.46, 0.03, iron, 0, (i * Math.PI) / 4)
      k.cyl(0, 2.77, 0, 0.1, 0.06, 0.1, iron, 12)
      k.cyl(0, 2.88, 0, 0.05, 0.09, 0.12, iron, 12)
      k.cyl(0, 3.0, 0, 0.12, 0.05, 0.12, iron, 12)
      k.cyl(0, 3.23, 0, 0.19, 0.115, 0.34, 'glass:#c9c8b8', 12)
      k.cyl(0, 3.42, 0, 0.21, 0.205, 0.05, iron, 12)
      k.cyl(0, 3.52, 0, 0.07, 0.19, 0.16, iron, 12)
      k.cyl(0, 3.63, 0, 0.02, 0.055, 0.12, iron, 8)
    })
  )
}

function bench(k: Kit, [x, z]: Vec2, yaw: number) {
  rigid(k, k.ground(x, z) - 0.03, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) {
        k.box(s * 0.84, 0.46, 0.12, 0.07, 0.92, 0.06, teak)
        k.box(s * 0.84, 0.32, 0.6, 0.07, 0.64, 0.06, teak)
        k.box(s * 0.84, 0.64, 0.36, 0.08, 0.04, 0.56, teak)
      }
      for (const d of [0.22, 0.34, 0.46, 0.58]) k.box(0, 0.43, d, 1.7, 0.03, 0.09, teak)
      for (const y of [0.6, 0.88]) k.box(0, y, 0.12, 1.62, 0.08, 0.04, teak)
      for (let i = -4; i <= 4; i++) k.box(i * 0.17, 0.73, 0.12, 0.05, 0.22, 0.025, teak)
    })
  )
}

/** Leaves of daffodils in loose drifts along a line. They are over by summer. */
function drift(k: Kit, a: Vec2, b: Vec2, count: number) {
  const rand = rng(Math.round(a[0] * 31 + a[1] * 17))
  terrain(k, () => {
    for (let i = 0; i < count; i++) {
      const t = rand(),
        x = a[0] + (b[0] - a[0]) * t + rand(1.6) - 0.8,
        z = a[1] + (b[1] - a[1]) * t + rand(1.6) - 0.8
      rigid(k, k.ground(x, z), () =>
        clump(k, [x, 0, z], 0.2 + rand(0.12), 0.2 + rand(0.14), i % 3 ? '#7f9f5c' : '#8ea561', {
          seed: rand(6),
          cards: 7,
        })
      )
    }
  })
}

const place: Place = {
  ribbon(k, f, i, section) {
    // The long west end of the avenue path crosses the ground of Kenny Court. The rest is below.
    if (f.id === 'w28344638' && !i) strip(k, section, -1.3, 1.3, gravel, -0.03)
  },
  *paint(k) {
    yield* spread(k, quad, islands.map(outline), bed, gravel)
    if (walk)
      for (let i = 0; i < walk.points.length - 1; i++) {
        terrain(k, () => strip(k, roadSection(walk, i), -0.95, 0.95, gravel, -0.015))
        yield
      }
    terrain(k, () =>
      strip(k, roadSection({ id: 'south', tags: {}, points: south }, 0), -0.95, 0.95, gravel, -0.014)
    )
    for (const id of islands) yield* mown(k, outline(id))
    yield* mown(k, outline('w134800850'))
    // The lawn north of the library runs on to the drive without a cut edge.
    pave(
      k,
      [
        [489.9, 268.9],
        [484.9, 264.7],
        [481, 263.2],
        [478.8, 262.7],
        [477, 263.2],
        [454.5, 275.7],
        [453.2, 278],
        [450.87, 273.02],
        [471.72, 260.96],
        [477.36, 259.23],
        [482.4, 259.83],
        [486.39, 262.86],
        [490.9, 269.3],
      ],
      lawn - 0.002,
      'grass:#7fac5b'
    )
    // Stone in front of the library
    pave(
      k,
      [
        [475, 302],
        [477.1, 306.2],
        [478.6, 308.9],
        [495.7, 299.4],
        [493.8, 295.9],
        [491.7, 292.3],
        [487.3, 294.7],
        [489.5, 298.4],
        [481.9, 302.6],
        [479.9, 299.3],
      ],
      bed,
      flags
    )
    yield
    // The mapped steps along the east wall of the library, laid flat so that they stay open.
    // Their real rise is unknown.
    const treads: [Vec2, Vec2] = [
      [483.9, 279],
      [480.75, 273.5],
    ]
    for (let i = 0; i < 6; i++) {
      const at = (t: number, out: number): Vec2 => [
        treads[0][0] + (treads[1][0] - treads[0][0]) * t + 0.868 * out,
        treads[0][1] + (treads[1][1] - treads[0][1]) * t - 0.497 * out,
      ]
      const [t, u] = [i / 6, (i + 1) / 6]
      pave(k, [at(t, 0.05), at(t, 1.5), at(u, 1.5), at(u, 0.05)], 0, i % 2 ? 'flags:#cfc6b6' : 'flags:#beb4a3')
    }
    yield
    // Path between the corner range and the library lawn, and the one through the corner
    pave(
      k,
      [
        [467.3, 308.9],
        [470.9, 309.7],
        [453.9, 281],
        [453.2, 278],
        [450.2, 271.6],
        [446.9, 273.3],
        [453.2, 284.4],
      ],
      bed,
      gravel
    )
    pave(
      k,
      [
        [436.3, 283.9],
        [441.1, 291.7],
        [442.8, 290.7],
        [440.7, 287.2],
        [436.9, 279.6],
        [434.4, 280.9],
      ],
      bed,
      gravel
    )
    pave(
      k,
      [
        [416.9, 277.4],
        [418.5, 276.3],
        [425.4, 286],
        [423.8, 287.2],
      ],
      bed,
      gravel
    )
    yield
    for (const [[x, z], yaw] of doors) {
      rigid(k, k.ground(x, z) - 0.03, () => k.at(x, 0, z, yaw, () => flight(k, 0, 2.1, 2, grey)))
    }
    for (const p of lamps) lamp(k, p)
    for (const [p, yaw] of benches) bench(k, p, yaw)
    yield
    for (const [a, b, count] of [
      [[472.6, 361], [455, 332.5], 22],
      [[491, 394.5], [480, 376.5], 26],
      [[392, 364], [446, 331.2], 34],
      [[386, 359], [411, 343.6], 16],
    ] as [Vec2, Vec2, number][]) {
      drift(k, a, b, count)
      yield
    }
  },
}
export default place
