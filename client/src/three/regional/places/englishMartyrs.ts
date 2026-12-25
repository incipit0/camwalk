import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, gardenWall, pave, shrub } from '../placeParts'
import { railing } from '../trumpingtonRowParts'
import { like } from '../unionRoadParts'
import {
  bed,
  cars,
  court,
  churchWalls,
  drive,
  front,
  gate,
  harvey,
  hills,
  lensfield,
  offices,
  old,
  railed,
  south,
  tables,
} from './plans/englishMartyrs'

// Grounds along Hills Road from Gonville Place to Union Road: the walls, lawn and car park of Our Lady
// and the English Martyrs, the beds before the old examination offices and the front of Wanstead House.
// Court of Nine Hills Road: pictures with the report cited in streets/w1551594091.ts.
// Church side: geograph.org.uk/photo/5322017 (26 October 2016), 5503417 (29 April 2017), 7061644 and
// 7061643 (5 June 2021). Offices: 8179671 and 8179673 (25 October 2025). Junction: 4007896 (20 April
// 2014).
// Estimated: the lines of all walls within about a metre, the paving before the west door, the shrubs,
// the parked cars, the yard behind the rectory and the ground round the tower.
const red = like('gault:#94614f'),
  gault = like('gault:#a89a78'),
  coping = 'stone:#c9c0a8',
  concrete = 'pavement:#c4bfb3',
  flags = 'flags:#cfc6b4',
  tarmac = 'asphalt:#8d8d8b',
  lawn = 'grass:#7d9c52',
  soil = 'aggregate:#7a6552',
  yellow = 'matte:#c9a94a',
  white = 'matte:#dedcd2'
const level = { paving: -0.034, lawn: -0.038, paint: -0.004 }
const greens = ['#4d6b3a', '#5d7f45', '#6f8a3f']

/** Points beside Hills Road, with one at each bend of the map. */
const row = (from: number, to: number, v: number): Vec2[] =>
  [from, ...[48.03, 87.26].filter((s) => s > from && s < to), to].map((s) => hills(s, v))

type Spot = [x: number, z: number, y: number]
const high = 0.066, // Back of a raised footway
  low = -0.037 // The same where it drops at a side street
const kerbside: { foot: Spot[]; side: 1 | -1 }[] = [
  {
    side: 1,
    foot: [
      [674.35, 534.75, high],
      [691.57, 565.78, high],
      [711, 599.93, high],
      [712.42, 602.36, high],
      [713.17, 603.65, low],
    ],
  },
  {
    side: 1,
    foot: [
      [716.04, 608.58, low],
      [716.8, 609.88, high],
      [723.25, 620.95, high],
      [724.01, 622.24, low],
    ],
  },
  {
    side: -1,
    foot: [
      [674.35, 534.75, high],
      [673.27, 537.77, high],
      [663.18, 553.33, high],
      [651.27, 568.36, high],
      [650.3, 569.58, low],
    ],
  },
  {
    side: -1,
    foot: [
      [680.77, 522.07, low],
      [681.5, 523.38, high],
      [701.83, 560.02, high],
      [721.2, 594.07, high],
      [732.26, 613.06, high],
      [733.02, 614.35, low],
    ],
  },
]
/** Slope from the back of a raised footway down to the paving behind it. */
function fall(k: Kit, { foot, side }: (typeof kerbside)[number]) {
  const inner = foot.map(([x, z], i): Spot => {
    const [a, b] = [foot[Math.max(0, i - 1)], foot[Math.min(foot.length - 1, i + 1)]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) * side * 2
    return [x - (b[1] - a[1]) / d, z + (b[0] - a[0]) / d, level.paving]
  })
  const corner = ([x, z, y]: Spot): [number, number, number] => [x, y, z]
  terrain(k, () => {
    for (let i = 1; i < foot.length; i++) {
      const [a, b, c, d] = [foot[i - 1], foot[i], inner[i], inner[i - 1]].map(corner)
      for (const [p, q, r] of [
        [a, b, c],
        [a, c, d],
      ])
        if (side > 0) k.tri(p, r, q, concrete)
        else k.tri(p, q, r, concrete)
    }
  })
}

/** Painted line on the tarmac. */
function stripe(k: Kit, a: Vec2, b: Vec2, finish: string, w = 0.1) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [((b[1] - a[1]) / d) * (w / 2), (-(b[0] - a[0]) / d) * (w / 2)]
  pave(
    k,
    [
      [a[0] + u, a[1] + v],
      [b[0] + u, b[1] + v],
      [b[0] - u, b[1] - v],
      [a[0] - u, a[1] - v],
    ],
    level.paint,
    finish
  )
}

/** Stone pier of the gate: a gabled head with a sunk arch on each side. */
function gatePier(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.55, 0, 0.86, 1.4, 0.86, red)
      k.box(0, 1.28, 0, 0.98, 0.12, 0.98, coping)
      k.box(0, 1.75, 0, 0.8, 0.85, 0.8, coping)
      for (const s of [-1, 1]) {
        k.box(0, 1.72, s * 0.405, 0.4, 0.6, 0.02, 'matte:#6d6655')
        k.tri([-0.5, 2.15, s * 0.5], [0.5, 2.15, s * 0.5], [0, 2.75, s * 0.5], coping)
        k.tri([0.5, 2.15, s * 0.5], [-0.5, 2.15, s * 0.5], [0, 2.75, s * 0.5], coping)
        k.box(s * 0.25, 2.45, 0, 0.8, 0.07, 1.06, coping, 0, 0, -s * 0.876)
      }
    })
  )
}

function* church(k: Kit) {
  // Pavement back to the walls, with the wide corner at the junction
  pave(
    k,
    [...row(9, 125, -5.9), ...row(20, 125, -8.7).reverse(), lensfield(19.5, 6.4), lensfield(11, 5.9)],
    level.paving,
    concrete
  )
  for (const line of kerbside) fall(k, line)
  pave(
    k,
    [
      lensfield(52, 5.9),
      lensfield(34, 5.9),
      lensfield(19.5, 5.9),
      hills(20, -8.7),
      hills(41.5, -8.7),
      [684.9, 565],
      [681, 566],
      [656, 573],
      [653.9, 569.6],
    ],
    level.paving - 0.002,
    flags
  )
  yield
  pave(
    k,
    [
      ...row(41.5, 92, -8.7),
      [702, 609.2],
      [694.5, 610.4],
      [687.5, 612],
      [684.4, 608],
      [684, 600],
      [688, 575],
      [684.9, 565],
    ],
    level.lawn,
    lawn
  )
  pave(
    k,
    [
      hills(98.6, -8.7),
      hills(125, -8.7),
      [723.9, 640.3],
      [716.9, 644.1],
      [706.6, 629.8],
      [703.2, 623.6],
      [710.5, 618.5],
    ],
    level.lawn,
    lawn
  )
  yield
  // Drive and car park up to the rectory
  pave(
    k,
    [
      hills(92, -8.7),
      hills(98.6, -8.7),
      [710.5, 618.5],
      [703.2, 623.6],
      [703, 628],
      [688, 636],
      [672, 614],
      [673.5, 607],
      [684.4, 608],
      [687.5, 612],
      [694.5, 610.4],
      [702, 609.2],
    ],
    level.paving,
    tarmac
  )
  pave(
    k,
    [
      [706.6, 629.8],
      [715, 640.8],
      [709.4, 643.9],
      [712.7, 649.9],
      [708.9, 653.8],
      [699.3, 659.1],
      [695.3, 651.9],
      [688.6, 655.5],
      [681.2, 644.2],
    ],
    level.paving,
    tarmac
  )
  yield
  // Yellow hatching inside the gate, then white bays along the wing
  const box: Vec2[] = [drive(12, -2.6), drive(23, -2.6), drive(23, 5.5), drive(12, 5.5)]
  box.forEach((p, i) => stripe(k, p, box[(i + 1) % 4], yellow))
  for (let i = 0; i < 6; i++)
    stripe(k, drive(12 + i * 1.9, -2.6), drive(Math.min(23, 13.5 + i * 1.9), 5.5), yellow)
  for (let i = 0; i <= 5; i++) stripe(k, front(18.2, 3.7 + i * 2.5), front(23, 3.7 + i * 2.5), white)
  for (const s of [0.6, 5, 7.6]) stripe(k, front(s, 3.4), front(s, 8.2), white)
  yield
  for (const [i, { at, to }] of cars.entries())
    parkedCar(k, {
      centre: at,
      yaw: Math.atan2(to[0] - at[0], to[1] - at[1]),
      scale: 1,
      height: 1,
      paint: [2, 0, 5][i],
    })
  yield
  for (const line of churchWalls) {
    gardenWall(k, line, 0.9, red, coping, 0.34)
    yield
  }
  for (const p of gate) gatePier(k, p, yawOf(gate[0], gate[1]))
  yield
  // Stone edge of the lawn along the drive
  along(k, [drive(9.8, -2.4), [702, 609.2], [694.5, 610.4], [687.5, 612]], 3, (size) =>
    k.box(0, 0, 0, size, 0.14, 0.12, coping)
  )
  yield
  // Broad conifer on its own bed before the door
  shrub(k, ...front(16, 9.6), 3.4, '#48604f')
  yield
  const bushes: [Vec2, number][] = [
    [hills(89.5, -10.4), 1.5],
    [hills(87, -10.6), 1.2],
    [hills(72, -10.4), 1.1],
    [hills(58, -10.6), 1.3],
    [hills(50, -10.4), 1],
    [[697.2, 599], 1.3],
    [[695.6, 602.5], 1],
    [front(1.4, 1), 1],
    [front(3.2, 1), 0.9],
    [front(11.2, 1), 0.9],
    [front(13.4, 1), 1.1],
    [front(15.6, 1), 1.2],
    [front(18.4, 1), 1.1],
    ...[4.6, 6.8, 9, 11.4, 13.8, 16.4, 18.8].map((v, i): [Vec2, number] => [
      front(24.4, v),
      1.2 + (i % 3) * 0.15,
    ]),
    [hills(101, -10.4), 1.4],
    [hills(105, -10.6), 1.6],
  ]
  for (const [i, [[x, z], size]] of bushes.entries()) {
    shrub(k, x, z, size, greens[i % 3])
    yield
  }
}

function* examinationOffices(k: Kit) {
  pave(
    k,
    [
      hills(2, 5.4),
      ...row(10, 112, 5.9),
      offices(79.8, -0.6),
      offices(78, -2),
      offices(9, -2),
      offices(-0.7, 2.2),
      offices(-13, 1),
      [688.4, 517.5],
      [690.2, 506.5],
      [686.6, 504.3],
      [680.8, 515.7],
    ],
    level.paving,
    concrete
  )
  pave(
    k,
    [harvey(8, 7.3), harvey(58, 7.3), harvey(58, 8.7), harvey(16, 8.7), offices(79.8, -0.6)],
    level.paving,
    concrete
  )
  yield
  // Beds behind the walls
  pave(
    k,
    [
      offices(9, -2),
      offices(78, -2),
      offices(79.8, -0.6),
      harvey(16, 8.7),
      harvey(58, 8.7),
      harvey(58, 11.6),
      offices(77, 3),
      offices(9, 3),
    ],
    level.lawn,
    soil
  )
  pave(
    k,
    [offices(9, -2), offices(9, 3), offices(8, 14), offices(-2, 14), offices(-0.7, 2.2)],
    level.paving,
    flags
  )
  pave(
    k,
    [
      offices(-0.7, 2.2),
      offices(-2, 14),
      offices(-12, 15),
      offices(-12, 30),
      [712, 506],
      [690.2, 506.5],
      [688.4, 517.5],
      offices(-13, 1),
    ],
    level.lawn,
    lawn
  )
  yield
  gardenWall(k, bed, 0.62, gault, concrete, 0.34)
  yield
  gardenWall(k, old, 1.75, gault, coping, 0.34)
  yield
  for (let i = 0; i < 27; i++) {
    const [x, z] = offices(10.6 + i * 2.5, 0.2 + ((i * 7) % 5) * 0.28)
    shrub(k, x, z, 0.8 + ((i * 5) % 4) * 0.24, greens[(i * 2) % 3])
    yield
  }
  for (let i = 0; i < 12; i++) {
    const [x, z] = harvey(19 + i * 3.2, 10)
    shrub(k, x, z, 0.8 + ((i * 3) % 4) * 0.16, greens[i % 3])
    yield
  }
  for (const [u, v] of [
    [-3, 4.6],
    [-6, 4],
    [-9.4, 4.4],
    [-12.5, 5.4],
  ]) {
    const [x, z] = offices(u, v)
    shrub(k, x, z, 1.9, greens[0])
    yield
  }
}

function* wanstead(k: Kit) {
  pave(
    k,
    [
      south(0, -5.9),
      south(2.6, -7.7),
      south(2.6, -9.7),
      south(14, -9.7),
      south(16.6, -11),
      [730.3, 652],
      [723.9, 640.3],
      hills(125, -8.7),
    ],
    level.paving,
    flags
  )
  for (const line of railed) {
    gardenWall(k, line, 0.55, gault, coping, 0.26)
    yield
    for (const [i, b] of line.slice(1).entries()) {
      const a = line[i],
        w = Math.hypot(b[0] - a[0], b[1] - a[1])
      terrain(k, () =>
        k.at((a[0] + b[0]) / 2, 0.58, (a[1] + b[1]) / 2, yawOf(a, b), () =>
          railing(k, [-w / 2, w / 2], 0, 0.8, 0.16)
        )
      )
      yield
    }
  }
}

/** Paved court of Nine Hills Road with its grey picnic tables. */
function* nine(k: Kit) {
  pave(
    k,
    [court(-13.5, 3), court(0, 3), court(0, 15.1), court(10.2, 15), court(10.2, 19.3), court(-13.5, 19.3)],
    level.paving,
    'pavement:#cdb79c'
  )
  yield
  for (const [x, z] of tables) {
    terrain(k, () =>
      k.at(x, 0, z, 0.52, () => {
        k.box(0, 0.74, 0, 1.5, 0.05, 0.75, '#8e979b')
        for (const s of [-1, 1]) {
          k.box(0, 0.44, s * 0.66, 1.5, 0.05, 0.27, '#8e979b')
          k.box(s * 0.55, 0.37, 0, 0.08, 0.72, 0.1, '#7d868a')
          k.box(s * 0.55, 0.4, 0, 0.08, 0.06, 1.4, '#7d868a')
        }
      })
    )
    yield
  }
}

export default {
  *paint(k) {
    yield* church(k)
    yield
    yield* examinationOffices(k)
    yield
    yield* wanstead(k)
    yield
    yield* nine(k)
  },
} satisfies Place
