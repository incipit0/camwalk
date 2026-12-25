import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { bicycle } from '../furniture'
import { rigid, terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { span } from './newnhamBoundary'
import { level } from './newnhamFawcett'
import { garrodBrick, type Plan } from './newnhamGarrod'
import {
  bush,
  evergreen,
  gardenWall,
  hedge,
  laurel,
  pathLight,
  plant,
  rail,
  slatBench,
  stands,
  tableSet,
  tuft,
  yewClump,
  type Planting,
} from './newnhamPlanting'

// Courts, walks and gardens between the Newnham College buildings. Each
// function is painted by the building named above it, in the walk only.
// The Garrod court and the garden to its east follow the landscape on the
// architects' ground-floor plan and Dennis Gilbert's photographs of it, both
// fitted to the mapped outlines. The rest is set out from the mapped lawns
// and paths and dated photographs. Our ground is level, so the sunk garden
// south of Sidgwick Hall lies flush with it.
// https://www.archdaily.com/912335/dorothy-garrod-building-walters-and-cohen-architects
// https://commons.wikimedia.org/wiki/File:Old_Hall.JPG (12 April 2008)
// https://commons.wikimedia.org/wiki/File:Sidgwick.JPG (12 April 2008)
// https://commons.wikimedia.org/wiki/File:Newnham_College,_Cambridge_003.jpg (22 July 2014)
// https://www.geograph.org.uk/photo/787408 (14 April 2008)
// https://www.geograph.org.uk/photo/5942767 (16 October 2018, the avenue)
// https://www.geograph.org.uk/photo/6671893 (11 November 2020, Newnham Walk)
const gravel = 'aggregate:#baa382',
  grass = 'grass:#78a556',
  soil = 'aggregate:#6d5441',
  setts = 'setts:#c9c9c6',
  flags = 'flags:#e2d6bb',
  granite = 'portland:#c3c9ce',
  rimstone = 'portland:#cfc6b2'
// Gravel covers the ribbon of any mapped path that crosses it. It runs round
// the lawns and stone and never below them, because thin layers flicker from
// a distance. Beds are heaped a little above the grass.
const onPath = -0.016,
  onGravel = -0.011,
  onLawn = 0.012

type Rect = [u0: number, u1: number, v0: number, v1: number]
const lay = (k: Kit, ring: Vec2[], y: number, tint: string) => level(k, ring, y, tint)
const rect = (u0: number, u1: number, v0: number, v1: number): Vec2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
// Gravel over a rectangle with rectangular gaps, given from north to south.
function around(k: Kit, [u0, u1, v0, v1]: Rect, gaps: Rect[]) {
  let v = v0
  for (const [a, b, c, d] of gaps) {
    if (c > v) lay(k, rect(u0, u1, v, c), onPath, gravel)
    if (a > u0) lay(k, rect(u0, a, c, d), onPath, gravel)
    if (b < u1) lay(k, rect(b, u1, c, d), onPath, gravel)
    v = d
  }
  if (v < v1) lay(k, rect(u0, u1, v, v1), onPath, gravel)
}
function bed(k: Kit, ring: Vec2[], mix: Planting, seed: number, pitch?: number) {
  lay(k, ring, onLawn, soil)
  plant(k, ring, mix, seed, pitch)
}
function grounds(k: Kit, paint: () => void) {
  if (k.scope === 'district') terrain(k, paint)
}

/** Dorothy Garrod Building. Metres east and south of its north-east corner. */
export function garrodGrounds(k: Kit, { x, z, yaw }: Plan) {
  grounds(k, () => {
    avenueGap(k)
    k.at(x, 0, z, yaw, () => {
      court(k)
      eastGarden(k)
      avenueTerrace(k)
    })
    walkFront(k)
    for (const id of ['court-rail-west', 'yard-gate']) {
      const { a, b, height } = span(id)
      rail(k, a, b, height)
    }
    // The gate into the court stands open against the end of the wing.
    const post: Vec2 = [-587.6, 478.02]
    rail(k, post, [-588.9, 475.9], 1.7, false)
    rail(k, [-583.75, 478.15], [-583.7, 475.7], 1.7, false)
    // Rear yard between the library, the entrance and the older range.
    lay(
      k,
      [
        [-618.1, 405.6],
        [-614.3, 405.6],
        [-614.5, 412.9],
        [-618.2, 412.9],
      ],
      onPath,
      gravel
    )
    lay(
      k,
      [
        [-618.4, 412.85],
        [-607.6, 412.9],
        [-606.4, 421],
        [-606.8, 426.5],
        [-618.6, 425.6],
      ],
      onPath,
      gravel
    )
    const planted: Vec2[] = [
      [-615.6, 415.6],
      [-610.3, 415.9],
      [-610.7, 422.4],
      [-616, 422],
    ]
    bed(k, planted, 'shade', 77)
  })
}

function court(k: Kit) {
  const lawn: Rect = [-47.1, -18.6, 34, 51.1]
  around(k, [-51.3, -13.87, 25.8, 57.2], [lawn])
  lay(k, rect(-29.3, -13.87, 57.2, 61.2), onPath, gravel)
  lay(
    k,
    [
      [-69.9, 50.2],
      [-51.3, 50.2],
      [-51.3, 55.6],
      [-70, 55.9],
    ],
    onPath,
    gravel
  )
  lay(k, rect(-58.6, -51.3, 22.4, 50.2), -0.046, grass)
  lay(k, rect(...lawn), onGravel, grass)
  // Lawn between the arch and the south wing, and a stone path past it.
  lay(k, rect(-48, -32.8, 57.2, 66.2), -0.046, grass)
  lay(k, rect(-32.8, -29.3, 57.2, 67.2), onGravel, flags)
  lay(k, rect(-29.3, -11.5, 61.2, 62.3), onGravel, flags)
  lay(k, rect(-48.1, -29.35, 66.2, 70), -0.039, 'pavement:#cbc5b9')

  const beds: [ring: Vec2[], seed: number][] = [
    [rect(-46.5, -44.9, 32, 41), 3],
    [rect(-43.7, -40.2, 32, 41), 4],
    [rect(-29.2, -23.1, 30, 37.2), 5],
    [rect(-37.8, -36.1, 40.9, 44.8), 6],
    [rect(-34.9, -29, 40.9, 44.8), 7],
    [rect(-47, -41.2, 48, 51), 8],
    [rect(-40.3, -36.1, 48, 51), 9],
    [rect(-24.8, -18.7, 45.7, 51), 10],
    [rect(-59.3, -55.3, 27.9, 30.7), 11],
    [rect(-59.3, -55.3, 31.6, 36.7), 12],
    [rect(-65.6, -59.4, 47.4, 50.1), 13],
  ]
  for (const [ring, seed] of beds) bed(k, ring, 'court', seed, 0.72)
  // Shrubs at the foot of Sidgwick Hall, on both sides of its bowed room.
  bed(k, rect(-68.7, -67.6, 23.2, 32.6), 'shade', 14)
  bed(k, rect(-69.4, -68.2, 39.2, 49.4), 'shade', 15)

  const quarter = Math.PI / 2
  slatBench(k, -44.3, 36.4, quarter)
  slatBench(k, -35.5, 42.8, quarter, 3)
  slatBench(k, -30.2, 39.2, 0, 2.2)
  slatBench(k, -26, 44.9, 0, 3)
  slatBench(k, -44, 47.3, 0)
  // The café tables stand clear of the doors and the line along the front.
  for (const [u, v] of [
    [-41.5, 28.7],
    [-38.4, 28.9],
    [-35.3, 28.6],
    [-32.2, 28.8],
    [-38.2, 31.8],
    [-35, 31.7],
    [-31.8, 32],
  ])
    tableSet(k, u, v, Math.sin(u * 7) * 0.12)
  for (const [u, v] of [
    [-51.8, 29.5],
    [-51.8, 39],
    [-51.8, 48.6],
    [-18.1, 36],
    [-18.1, 47],
    [-30, 56.6],
    [-42, 56.6],
  ])
    pathLight(k, u, v)
}

// Between the long east front and the neighbouring building. The mapped
// path along that building and the strip beside it stay open.
function eastGarden(k: Kit) {
  // Setts outside the railings, and grass behind the brick wall.
  lay(k, rect(0.1, 8.8, 67.4, 70.3), -0.031, setts)
  lay(k, rect(8.8, 17.6, 68.95, 70.3), -0.031, setts)
  lay(k, rect(8.8, 16.3, 67.4, 68.95), onGravel, grass)
  const wall: Vec2[] = [
    [6.6, 18.6],
    [24.8, 50.9],
    [57.6, 67.25],
  ]
  wall.forEach(([a, b], i) => bed(k, rect(0.35, 1.5, a, b), 'shade', 30 + i, 0.7))
  // Hedged gardens facing the neighbour. The outer two come further west.
  const plots: Rect[] = [
    [9.5, 15.5, 12.5, 22.8],
    [4, 15.5, 24.8, 35.2],
    [9.5, 15.5, 37.2, 47.5],
    [7.7, 15.5, 49.6, 59.9],
    [4, 15.5, 61.8, 67.2],
  ]
  around(k, [0.1, 16.3, 5.7, 67.4], plots)
  for (const [i, plot] of plots.entries()) {
    const [u0, u1, v0, v1] = plot
    lay(k, rect(...plot), onGravel, grass)
    const d = 0.55,
      e = d / 2
    clipped(k, [u0 + e, v0], [u0 + e, v1], 1.25, d)
    clipped(k, [u0 + d, v0 + e], [u1, v0 + e], 1.25, d)
    clipped(k, [u0 + d, v1 - e], [u1, v1 - e], 1.25, d)
    bed(k, rect(u0 + 0.8, u0 + 2.2, v0 + 0.8, v1 - 0.8), 'rose', 40 + i)
  }
  for (const [i, v] of [13.4, 38.2].entries())
    stands(k, [8.6, v], [8.6, v + 6.4], 7, [[i + 1, (kit) => bicycle(kit, i ? '#30594e' : '#30485f', !i)]])
  // Railings to the avenue, with both leaves of the gate folded back.
  rail(k, [0.15, 5.6], [3.2, 5.6], 1.7)
  rail(k, [6.2, 5.6], [16.1, 5.6], 1.7)
  rail(k, [3.2, 5.7], [3.0, 7.1], 1.7, false)
  rail(k, [6.2, 5.7], [6.4, 7.1], 1.7, false)
}
// Railings, a gate and a brick wall on Newnham Walk.
// https://www.geograph.org.uk/photo/6671893 (11 November 2020)
function walkFront(k: Kit) {
  const rails = [0.07, 0.5, 1.5, 1.88],
    dark = 'enamel:#1f2424'
  for (const id of ['walk-rail', 'walk-rail-east', 'walk-rail-return']) {
    const { a, b, height } = span(id)
    rail(k, a, b, height, true, rails)
  }
  const gate = span('walk-gate')
  k.at(gate.a[0], 0, gate.a[1], yawOf(gate.a, gate.b), () =>
    rigid(k, k.ground(gate.width / 2, 0), () => {
      const h = gate.height,
        l = 0.1,
        r = gate.width - 0.05
      // A box section post with an entry plate, and the arm of the closer.
      k.box(0, h / 2 - 0.04, 0, 0.11, h + 0.12, 0.11, dark)
      k.box(0, 1.24, 0.06, 0.075, 0.09, 0.015, '#d9dad6')
      k.cyl(l + 0.05, 0.68, 0.045, 0.035, 0.035, 0.72, dark, 8)
      for (const x of [l, r]) k.box(x, h / 2 + 0.03, 0, 0.04, h - 0.04, 0.04, dark)
      for (const y of rails) k.box((l + r) / 2, y + 0.02, 0, r - l, 0.045, 0.025, dark)
      for (let x = l + 0.13; x < r - 0.05; x += 0.13) k.box(x, h / 2 + 0.03, 0, 0.016, h - 0.08, 0.016, dark)
      // The lock is boxed in on both sides.
      k.box(0.72, 1.02, 0, 0.3, 1, 0.06, dark)
    })
  )
  const { a, b, height } = span('walk-brick')
  gardenWall(k, a, b, height, 0.23, garrodBrick, garrodBrick)
}

// Hedges use map metres in every other place. Here they share the frame.
const clipped = (k: Kit, a: Vec2, b: Vec2, h: number, d: number) => hedge(k, a, b, h, d)

// Setts run on past the corner to the hedge by the car park. Stone seats
// line the edge of the terrace beneath the planes.
function avenueTerrace(k: Kit) {
  lay(k, rect(0, 10.7, -7.75, 5.7), -0.036, setts)
  for (const u of [-37.5, -32.4, -27.3, -19.8, -14.7, -4])
    rigid(k, k.ground(u, -6.2), () => {
      k.box(u, 0.18, -6.2, 1.25, 0.5, 0.5, granite)
      k.box(u, 0.02, -6.2, 1.19, 0.08, 0.44, '#4b4d4e')
    })
  for (const [a, b] of [
    [-7.3, -3],
    [-1, 5.2],
  ])
    hedge(k, [11.2, a], [11.2, b], 1.05, 0.85, laurel, 'grass:#8fae5e')
  stands(k, [9.5, -6.9], [9.5, 1.2], 9, [
    [0, (kit) => bicycle(kit, '#853f33', false)],
    [2, (kit) => bicycle(kit, '#3f8f95', true)],
    [5, (kit) => bicycle(kit, '#a6a496', false)],
  ])
}

// The avenue changes to a mapped cycleway for 4.4 m at the college. The
// narrow ribbon there leaves a notch in the carriageway and both footways.
function avenueGap(k: Kit) {
  const a: Vec2 = [-593.2, 400.2],
    b: Vec2 = [-588.8, 400.3]
  const w = length(a, b),
    half = 2.95
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    // Behind the cracks where the cycleway meets the road at each end.
    for (const x of [0, w]) lay(k, rect(x - 0.4, x + 0.4, -1.45, 1.45), -0.024, 'asphalt:#c6c1b7')
    for (const s of [-1, 1]) {
      const strip = (r0: number, r1: number, y: number, tint: string) =>
        lay(k, rect(-0.15, w + 0.15, Math.min(s * r0, s * r1), Math.max(s * r0, s * r1)), y, tint)
      strip(1.4, half, -0.01, 'asphalt:#c6c1b7')
      // The raised footways on either side come down flush at this point.
      strip(half + 0.17, half + 1.88, -0.037, 'pavement:#cbc5b9')
      strip(half, half + 0.17, -0.037, 'stone:#b2ada3')
    }
  })
}

/** Pfeiffer Arch. Both ends of the passage, and the walk to Sidgwick Hall. */
export function archGrounds(k: Kit) {
  grounds(k, () => {
    // Tarmac in front of the gates, up to the Coach House.
    lay(
      k,
      [
        [-588.4, 489.2],
        [-588.4, 497.2],
        [-603.6, 496.3],
        [-602.4, 488.4],
      ],
      -0.041,
      'asphalt:#c6c1b7'
    )
    // Gravel court between the arch, Old Hall and the lawns.
    lay(
      k,
      [
        [-623.5, 465.4],
        [-614, 465.4],
        [-614.7, 470.1],
        [-623.5, 470.1],
      ],
      onPath,
      gravel
    )
    lay(
      k,
      [
        [-622, 470.1],
        [-614.7, 470.1],
        [-615.2, 492],
        [-623.6, 492],
      ],
      onPath,
      gravel
    )
    lay(
      k,
      [
        [-623.65, 492],
        [-615.2, 492],
        [-616.1, 507.4],
        [-623.8, 506.9],
      ],
      onPath,
      gravel
    )
    lay(
      k,
      [
        [-625.9, 503],
        [-623.75, 503],
        [-623.8, 506.9],
        [-626, 506.8],
      ],
      onPath,
      gravel
    )
    // Border at the edge of the lawn, and plants along the later range.
    bed(
      k,
      [
        [-625.1, 472.4],
        [-623.2, 472.3],
        [-624.2, 489.6],
        [-626.1, 489.7],
      ],
      'border',
      51,
      0.7
    )
    bed(
      k,
      [
        [-615.35, 467.2],
        [-614.45, 467.2],
        [-615.3, 478.4],
        [-616.2, 478.4],
      ],
      'shade',
      52,
      0.62
    )
    const r = rng(1893)
    // Agapanthus at the feet of both turrets on the court.
    for (const [a, b] of [
      [
        [-617.5, 482.3],
        [-616.2, 483.9],
      ],
      [
        [-617.9, 489.1],
        [-617.95, 490.9],
      ],
      [
        [-617.4, 491.6],
        [-616.4, 492.7],
      ],
    ] as [Vec2, Vec2][])
      for (let i = 0; i < 5; i++) {
        const t = i / 4
        tuft(k, r, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.62, 0.3, '#5c8040', '#7f86c4', 18)
      }
    // Low evergreens beside the gates on the drive.
    for (const [x, z, w, h] of [
      [-600.2, 492.6, 1.2, 0.9],
      [-599.4, 479, 1.3, 1],
      [-600.3, 477.6, 1.4, 1.3],
    ])
      bush(k, r, x, z, w, h, evergreen)
  })
}

/** Old Hall. The clipped yew south of the lawns and two clumps beside it. */
export function oldHallGrounds(k: Kit) {
  grounds(k, () => {
    for (const [id, depth] of [
      ['yew-west', 1.1],
      ['yew-east', 1.1],
      ['yew-block', 1.2],
    ] as const) {
      const { a, b, height } = span(id)
      hedge(k, a, b, height, depth)
    }
    // Two groups of old yews that have grown together. They hide most of the
    // two lower floors of the south part.
    // https://newn.cam.ac.uk/about/architecture/the-champneys-buildings
    yewClump(k, [
      [-643.1, 503.3, 5.9, 2],
      [-643.5, 505.9, 6.7, 2.3],
      [-643.2, 508.6, 6, 2],
    ])
    yewClump(k, [
      [-643.4, 512.2, 5.8, 1.9],
      [-643.1, 514.5, 6.8, 2.1],
      [-643.5, 517.2, 6.2, 2.2],
    ])
  })
}

/** Principal’s Lodge. Garden walls on Newnham Walk. */
export function lodgeGrounds(k: Kit) {
  grounds(k, () => {
    const old = 'brick:#c9a28e',
      cap = 'brick:#a98676'
    for (const id of ['walk-wall-east', 'walk-wall', 'walk-wall-return']) {
      const { a, b, height } = span(id)
      gardenWall(k, a, b, height, 0.3, old, cap)
    }
    lodgeWall(k)
    // Shrubs over the wall towards the arch.
    const r = rng(1956)
    for (const [x, z, w, h] of [
      [-573.8, 494.4, 2.2, 2.7],
      [-578.1, 494.2, 2.4, 2.5],
      [-581.2, 493.9, 2, 2.9],
      [-586.6, 493.6, 2.1, 2.6],
      [-586.9, 495.9, 1.9, 2.4],
    ])
      bush(k, r, x, z, w, h, laurel)
  })
}

// East of the Lodge. The curve has a tall stone plinth and matches the brick
// of the house. The older wall beyond the pier is yellow stock brick.
// https://www.geograph.org.uk/photo/4055311 (28 May 2014)
// https://www.geograph.org.uk/photo/5943037 (16 October 2018)
function lodgeWall(k: Kit) {
  const brick = 'stock:#d3a08a',
    old = 'stock:#cfbf98',
    stone = 'portland:#d5d1c6',
    worn = 'portland:#aeaa9d'
  const back = span('lodge-curve-back'),
    front = span('lodge-curve-front')
  const h = back.height,
    n = 7
  // A quarter circle that starts level with the wall behind the columns.
  const [p, q] = [back.a, front.b]
  const frame = yawOf([-568.4, 493], [-548.7, 494.1])
  const turn = ([x, z]: Vec2): Vec2 => [
    x * Math.cos(frame) + z * Math.sin(frame),
    -x * Math.sin(frame) + z * Math.cos(frame),
  ]
  const radius = 1.6
  const centre: Vec2 = [p[0] - turn([0, radius])[0], p[1] - turn([0, radius])[1]]
  const arc = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const t = (i / n) * (Math.PI / 2),
      [x, z] = turn([radius * Math.sin(t), radius * Math.cos(t)])
    return [centre[0] + x, centre[1] + z]
  })
  k.at(0, 0, 0, 0, () =>
    rigid(k, k.ground(p[0], p[1]), () => {
      for (let i = 1; i <= n; i++) {
        const a = arc[i - 1],
          b = arc[i],
          w = length(a, b)
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
          k.box(0, 0.2, 0, w + 0.05, 0.64, 0.36, stone)
          k.box(0, (h + 0.5) / 2, 0, w + 0.045, h - 0.5, 0.3, brick)
          k.box(0, h + 0.035, 0, w + 0.06, 0.08, 0.4, stone)
        })
      }
    })
  )
  const wall = span('lodge-wall'),
    end = span('lodge-return')
  k.at((q[0] + wall.a[0]) / 2, 0, (q[1] + wall.a[1]) / 2, yawOf(wall.a, wall.b), () =>
    rigid(k, k.ground(0, 0), () => {
      k.box(0, 0.2, 0, 0.5, 0.64, 0.42, stone)
      k.box(0, (h + 0.5) / 2, 0, 0.46, h - 0.5, 0.38, brick)
      k.box(0, h + 0.035, 0, 0.54, 0.08, 0.46, stone)
    })
  )
  for (const { a, b, height } of [wall, end]) gardenWall(k, a, b, height, 0.33, old, worn)
  // The footway runs up to the walls.
  const paving = 'pavement:#cbc5b9'
  lay(k, [[-548.55, 491.78], [-538.5, 492.23], wall.b, wall.a, q, [-548.7, 494.1]], -0.036, paving)
  lay(k, [[-548.72, 494.1], q, ...arc.slice(0, n).reverse()], -0.036, paving)
}

/** Library. Shrubs in the strip behind the street wall. */
export function libraryGrounds(k: Kit) {
  grounds(k, () => {
    lay(
      k,
      [
        [-665.2, 404.7],
        [-633, 405.3],
        [-633, 409.4],
        [-665.2, 408.2],
      ],
      -0.04,
      soil
    )
    // Setts between the pavement, the old gable and the slab at the door.
    // https://www.geograph.org.uk/photo/6433901 (26 October 2018)
    lay(
      k,
      [
        [-676.45, 403.4],
        [-665.55, 403.6],
        [-665.55, 407.45],
        [-676.6, 406.9],
      ],
      -0.036,
      setts
    )
    const r = rng(2004)
    // In the photograph the crowns stand well above the coping.
    for (const [x, z, w, h] of [
      [-663.6, 406.2, 1.9, 2.5],
      [-660.6, 406.3, 1.7, 2.2],
      [-656.9, 406.1, 1.6, 2.6],
      [-653, 406.2, 1.8, 2.3],
      [-650.4, 405.9, 1.2, 2.1],
      [-643.4, 406.7, 1.8, 2.5],
      [-641.2, 406.5, 1.4, 2.2],
      [-635, 406.9, 1.7, 2.4],
      [-633.6, 407.5, 1.4, 2.2],
    ])
      bush(k, r, x, z, w, h, laurel)
    // Tall grasses keep a clear margin behind the slots in the wall.
    const { a, b } = span('library-wall')
    for (let x = -662.4; x < -634; x += 1.23) {
      const wall = a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0])
      tuft(k, r, x, wall + 0.85 + 0.15 * Math.sin(x * 3), 1.6, 0.26, '#7f9455', undefined, 14)
    }
  })
}

/** Sidgwick Hall. The gravel walk, the pool garden and the front borders. */
export function sidgwickGrounds(k: Kit) {
  grounds(k, () => {
    const a: Vec2 = [-662.2, 457.2],
      b: Vec2 = [-623.2, 459.9]
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      // Lawn margin, then gravel as far as the mapped lawns.
      const w = length(a, b),
        door = w / 2
      lay(k, rect(-10.2, w, -0.95, 3.1), -0.044, grass)
      lay(k, rect(-10.8, w + 0.6, 3.1, 9.6), onPath, gravel)
      lay(k, rect(door - 1.6, door + 1.6, 0.1, 3.2), onPath, gravel)
      // Plants at the foot of the wall, low enough for the sills.
      for (const [i, [u0, u1, front]] of [
        [0.3, 7.1, 0.1],
        [7.5, door - 2.6, -0.8],
        [door + 2.6, w - 7.5, -0.8],
      ].entries())
        bed(k, rect(u0, u1, front, 1.45), i ? 'shade' : 'rose', 60 + i, 0.72)
      // A low hedge in place of the bed below the east gable.
      hedge(k, [w - 7, 1.55], [w - 0.4, 1.55], 0.78, 0.85, laurel)
    })
    poolGarden(k)
  })
}

// Pool and quartered beds south of the front steps. The mapped steps on
// three sides give the size of the garden.
function poolGarden(k: Kit) {
  const o: Vec2 = [-644.9, 482.1]
  k.at(o[0], 0, o[1], yawOf([-662.2, 457.2], [-623.2, 459.9]), () => {
    // A broad stone rim runs round the mapped pool. A ledge of wet stone
    // inside it covers the ground between the rim and the angular outline.
    const rx = 2.32,
      rz = 2.26,
      n = 28
    rigid(k, k.ground(0, 0), () => {
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) * 2 * Math.PI) / n
        k.box(
          (rx + 0.24) * Math.cos(t),
          0.0,
          (rz + 0.24) * Math.sin(t),
          (2 * Math.PI * (rx + 0.5)) / n + 0.03,
          0.22,
          0.62,
          rimstone,
          0,
          Math.PI / 2 - t
        )
        const c = 2.08
        k.box(
          c * Math.cos(t),
          -0.03,
          c * Math.sin(t),
          (2 * Math.PI * 2.34) / n + 0.03,
          0.2,
          0.54,
          'stone:#6f6d61',
          0,
          Math.PI / 2 - t
        )
      }
      // Low jet in the middle.
      k.cyl(0, 0.04, 0, 0.05, 0.07, 0.34, 'metal:#777a74', 8)
      k.cyl(0, 0.24, 0, 0.025, 0.04, 0.12, 'metal:#777a74', 8)
    })
    const west = -5.7,
      east = 5.9
    const cut = 2.3
    const quarters: [ring: Vec2[], mix: Planting][] = [
      [
        [
          [west, -10.2],
          [-1.35, -10.2],
          [-1.35, -4.6],
          [-1.35 - cut, -1.75],
          [west, -1.75],
        ],
        'rose',
      ],
      [
        [
          [2.3, -10.2],
          [east, -10.2],
          [east, -1.75],
          [1.7 + cut, -1.75],
          [2.3, -4.6],
        ],
        'rose',
      ],
      [
        [
          [west, 1.95],
          [-1.35 - cut, 1.95],
          [-1.35, 4.6],
          [-1.35, 8.1],
          [west, 8.1],
        ],
        'lavender',
      ],
      [
        [
          [1.7 + cut, 1.95],
          [east, 1.95],
          [east, 8.1],
          [2.3, 8.1],
          [2.3, 4.6],
        ],
        'lavender',
      ],
    ]
    quarters.forEach(([ring, mix], i) => {
      bed(k, ring, mix, 70 + i, mix === 'lavender' ? 0.66 : 0.74)
      // A narrow stone edging keeps the grass paths apart from the beds.
      ring.forEach((p, j) => {
        const q = ring[(j + 1) % ring.length]
        k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
          k.box(0, 0, 0, length(p, q) + 0.12, 0.1, 0.13, rimstone)
        )
      })
    })
    // Seats look across the pool from both ends of the cross path.
    for (const s of [-1, 1]) slatBench(k, s < 0 ? -8.6 : 8.9, 2.9 * s, Math.PI / 2, 1.8)
  })
}
