import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { at, band, bearing, frame, iron, laid, pier, spears } from '../groveJudgeParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { gardenWall, hedge as clipped, lampColumn, pave, shrub } from '../placeParts'
import { length, yawOf } from '../../streetPlan'
import { across, cabinets, cars, hedge, lane, parked, phone, street } from './plans/groveLodge'

// Garden and entrance court of Grove Lodge, its edge to Trumpington Street and
// the whole of Grove Lane.
// Geograph 5998553 (9 December 2018): the street wall, its railings and the dark
// evergreens. Geograph 7780783 (16 July 2023): the lane, telephone box and
// cabinets. Cambridge 2000, P31310653 (13 March 2003) and P8242175 (24 August
// 2000): lawn, path, shrubs, clipped hedge and gravel court.
// Outlines: OpenStreetMap. Heights and crowns of the trees: Environment Agency
// 1 m survey. The splay at the corner, the shrubs, the species of the trees and
// the places of the box, cabinets, lamp and cars are estimates.
const tarmac = 'asphalt:#c6c1b7',
  flags = 'flags:#e2d4be',
  gault = 'stock:#dcc7a0',
  coping = 'portland:#cfc6b2',
  gravel = 'aggregate:#cdb78e'
const mouth: Vec2 = [260.4, 518],
  end: Vec2 = [180.3, 560]
// Distance from Trumpington Street, then metres to the right on the way in.
const road = frame(mouth, end),
  course = bearing(mouth, end)

function* ground(k: Kit) {
  // The lane tucks under the core carriageway, and between the garden wall and
  // the terrace opposite. It narrows beside the glasshouses.
  const north = [5, 11.6, 89.6].map((s) => road(s, s < 8 ? 3.75 : 2.95))
  const south = [
    [89.6, 2.2],
    [88, 2.32],
    [60.5, 2.32],
    [57, 2.6],
    [24.6, 2.6],
    [24.2, 3.05],
    [10.4, 3.15],
    [4.6, 3.75],
  ].map(([s, r]) => road(s, -r))
  laid(
    k,
    at(
      [[256.5, 516.95], [255.9, 516.8], [255.15, 516.55], ...north, ...south, [258.7, 522.2], [260.5, 517.9]],
      -0.015
    ),
    tarmac,
    course
  )
  yield
  // Pavement from the back of the core flags to the wall, then round the
  // corner. It drops to the lane where the footway crosses.
  const kerb: Vec2[] = [
    [230.06, 482.12],
    [241.63, 495.64],
    [249.59, 509.91],
    [252.06, 515.52],
  ]
  const wall: Vec2[] = [
    [221.4, 477.9],
    [237.6, 496.6],
    [247.8, 511],
    [248.2, 517],
  ]
  for (let i = 0; i < 3; i++)
    laid(
      k,
      [[...kerb[i], 0.032], [...kerb[i + 1], i < 2 ? 0.032 : 0.028], ...at([wall[i + 1], wall[i]], 0.004)],
      flags,
      bearing(kerb[i], kerb[i + 1])
    )
  yield
  // The lane is walked at road level, so the paving lies below the core flags here
  // and a kerbstone closes the step between them.
  const corner: Vec2 = [255.21, 516.61],
    kerbEnd: Vec2 = [258.27, 523.13],
    backEnd: Vec2 = [257.2, 526.44],
    dropped = 0.015
  const edge = [corner, road(7, 3.45), road(9, 3.25), road(12, 2.95)]
  laid(
    k,
    [[...corner, dropped], ...at(edge.slice(1), 0.004), ...at([wall[3]], 0.004), [...kerb[3], 0.028]],
    flags,
    course
  )
  laid(
    k,
    [
      [...kerbEnd, dropped],
      [...backEnd, 0.028],
      [255.2, 526.6, -0.002],
      [...road(12, -2.75), 0],
    ],
    flags,
    course
  )
  terrain(k, () => {
    // The cut edge of the paving and a flush row of setts between the kerbs
    const [a, ...rest] = edge
    let from: [number, number, number] = [a[0], dropped, a[1]]
    for (const [x, z] of rest) {
      const to: [number, number, number] = [x, 0.004, z]
      k.groundWall(from, [from[0], -0.04, from[2]], [x, -0.04, z], to, coping)
      from = to
    }
    for (const [p, q] of [
      [corner, kerb[3]],
      [kerbEnd, backEnd],
    ])
      k.groundWall([p[0], 0.043, p[1]], [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 0.032, q[1]], coping)
    // A kerbstone closes the end of the open runnel on each side of the lane.
    for (const [p, q] of [
      [
        [255.87, 516.84],
        [255.21, 516.61],
      ],
      [
        [258.5, 522.43],
        kerbEnd,
      ],
    ] as [Vec2, Vec2][])
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
        k.box(0, -0.01, 0, length(p, q), 0.108, 0.12, coping)
      )
  })
  band(
    k,
    [
      [255.75, 516.95],
      [258.45, 522.65],
    ],
    0.5,
    -0.004,
    'setts:#c9c2b6'
  )
  for (const r of [-2.02, -2.16]) band(k, [road(5.2, r), road(17.5, r)], 0.05, -0.008, 'marking:#d0b355')
  // Fallen leaves and a mended trench along the garden side
  band(k, [road(12.5, 2.45), road(38, 2.62)], 0.8, -0.011, 'aggregate:#8b7a5e')
  band(k, [road(21, 0.7), road(33, 0.9)], 0.6, -0.011, 'asphalt:#b1aca2')
  yield
  // Entrance court, open to the lane, and the path round to the portico
  pave(
    k,
    [
      road(61.2, 2.97),
      road(84.5, 2.97),
      [183.9, 553.4],
      [172, 553.4],
      [171.4, 552.9],
      [184.3, 548.3],
      [180.9, 539.7],
      [175.1, 541.5],
      [170, 541],
      [169.7, 540.2],
      [183, 535.4],
      [191.6, 534.8],
      [192.6, 530.2],
      [195.2, 532.6],
      [200.7, 544.6],
    ],
    -0.02,
    gravel
  )
  // Tarmac between the lane, the store and the open leaf of the yard gate
  pave(k, [[178.7, 556.1], [181.6, 556.1], [181.5, 559.6], [179.7, 559]], -0.0212, tarmac) // prettier-ignore
  yield
  band(
    k,
    [
      [193.9, 531.6],
      [197.4, 529.6],
      [198.9, 526.4],
      [198.9, 523.4],
      [194.9, 512.9],
      [192.6, 509.6],
      [188.2, 508.2],
      [184.6, 510],
      [181.6, 513.6],
      [180.8, 516.6],
    ],
    1.5,
    -0.026,
    gravel
  )
  // Bare earth under the evergreens
  const inside = (line: Vec2[], r: number) =>
    line
      .slice(1)
      .flatMap((b, i) => [
        frame(line[i], b)(0, r),
        frame(line[i], b)(Math.hypot(b[0] - line[i][0], b[1] - line[i][1]), r),
      ])
  const belt = inside(street.slice(0, 3), 1.6)
  band(k, [belt[0], belt[1], belt[3]], 3, -0.036, 'aggregate:#7a6a4e')
  band(k, [road(14, 4.6), road(56, 4.6)], 3, -0.036, 'aggregate:#7a6a4e')
}

function* edges(k: Kit) {
  gardenWall(k, street, 0.8, gault, coping, 0.3)
  yield
  gardenWall(k, lane, 0.3, gault, coping, 0.28)
  yield
  spears(k, street, 0.86, 2)
  yield
  spears(k, lane, 0.36, 1.7)
  yield
  pier(k, 200.3, 546.15, across, 0.5, 1.9, 5)
  clipped(k, hedge, 1.2, 0.8, '#547545')
  yield
  // Dark evergreens fill the railings below the crowns.
  const runs: [Vec2[], number][] = [
    [
      [
        [244.6, 509.2],
        [237.2, 498.9],
        [233.2, 494.3],
      ],
      2.5,
    ],
    [
      [
        [231.4, 492.2],
        [223.6, 483.2],
      ],
      2.2,
    ],
    [[road(16.5, 4.5), road(29, 4.5)], 2.3],
    [[road(33, 4.4), road(38.5, 4.4)], 1.8],
    [[road(47, 4.3), road(56.5, 4.3)], 2],
  ]
  for (const [line, size] of runs)
    for (const [i, a] of line.slice(0, -1).entries()) {
      const d = length(a, line[i + 1]),
        on = frame(a, line[i + 1]),
        n = Math.max(1, Math.round(d / (0.78 * size)))
      for (let j = 0; j < n; j++) {
        const vary = (i * 5 + j * 3) % 4
        const [x, z] = on(((j + 0.5) * d) / n, vary % 2 ? 0.2 : -0.1)
        shrub(k, x, z, size * (0.86 + 0.07 * vary), ['#3f5a35', '#4a6640', '#37502f', '#526b3d'][vary])
        yield
      }
    }
}

/** Red K6 with a domed roof. Each side has eight rows of glass. */
function telephoneBox(k: Kit) {
  const red = 'enamel:#b3221d',
    s = 0.44
  terrain(k, () =>
    k.at(phone[0], 0, phone[1], across, () => {
      k.box(0, 0.04, 0, 0.94, 0.2, 0.94, 'stone:#7b7770')
      k.box(0, 1.1, 0, 0.8, 1.9, 0.8, 'plateGlass:#a9bcc0')
      for (const u of [-s, s]) for (const v of [-s, s]) k.box(u, 1.15, v, 0.09, 2.1, 0.09, red)
      k.box(0, 2.24, 0, 0.97, 0.06, 0.97, red)
      k.box(0, 2.13, 0, 0.9, 0.2, 0.9, red)
      k.cyl(0, 2.33, 0, 0.44, 0.62, 0.14, red, 4, 0, Math.PI / 4)
      k.cyl(0, 2.43, 0, 0.2, 0.44, 0.07, red, 4, 0, Math.PI / 4)
      for (const turn of [0, 1, 2, 3])
        k.at(0, 0, 0, (turn * Math.PI) / 2, () => {
          k.box(0, 2.13, 0.452, 0.66, 0.14, 0.012, '#f2ede2')
          k.sign(0, 2.13, 0.46, 0.62, 0.11, 'TELEPHONE', '#f2ede2', '#2a2220', 0, {
            font: 'Georgia,serif',
            height: 0.75,
            border: false,
          })
          if (turn === 2) {
            k.box(0, 1.1, 0.42, 0.8, 1.9, 0.03, red)
            return
          }
          k.box(0, 0.26, 0.42, 0.8, 0.3, 0.05, red)
          for (const u of [-0.24, 0.24]) k.box(u, 1.2, 0.42, 0.022, 1.7, 0.035, red)
          for (let i = 1; i < 8; i++) k.box(0, 0.41 + i * 0.205, 0.42, 0.8, 0.02, 0.03, red)
        })
      k.box(-0.05, 1.3, -0.3, 0.4, 0.6, 0.14, '#3a3f42')
    })
  )
}

const place: Place = {
  *paint(k) {
    yield* ground(k)
    yield
    yield* edges(k)
    telephoneBox(k)
    yield
    terrain(k, () => {
      for (const [x, z] of cabinets)
        k.at(x, 0, z, across, () => {
          k.box(0, 0.55, 0, 0.8, 1.2, 0.46, 'enamel:#6f7a6d')
          k.box(0, 1.17, 0, 0.86, 0.07, 0.52, 'enamel:#7d877a')
          for (const s of [-1, 1]) k.box(s * 0.2, 0.6, 0.235, 0.36, 0.98, 0.014, 'enamel:#778274')
          k.box(0.05, 0.7, 0.246, 0.03, 0.12, 0.02, iron)
        })
    })
    // Rust red columns stand along the kerb of this street.
    lampColumn(k, 225.3, 474.4, -0.84 + Math.PI, 8, 'metal:#8d5a46')
    yield
    for (const [i, [x, z]] of cars.entries()) {
      parkedCar(k, {
        way: '',
        segment: 0,
        centre: [x, z],
        yaw: parked + (i ? Math.PI : 0),
        paint: i ? 5 : 2,
        scale: 0.94,
        height: 0.98,
      })
      yield
    }
    // Low planting at the foot of the apses and before the museum wall
    for (const [x, z, size, tint] of [
      [198.1, 526.6, 0.9, '#4d6b3c'],
      [197.2, 529.4, 1.2, '#5d7f45'],
      [194.6, 531.4, 1, '#4d6b3c'],
      [193.2, 512.4, 1.1, '#4d6b3c'],
      [191.7, 510.6, 1.5, '#587a42'],
      [195.9, 514.6, 0.9, '#5d7f45'],
      [216, 507, 1.1, '#6b7f4a'],
      [196.6, 501.6, 1.9, '#4d6b3c'],
      [199.4, 499, 2.1, '#587a42'],
      [202.3, 496.2, 1.8, '#4d6b3c'],
      [205, 493.4, 2, '#5d7f45'],
      [208, 490.8, 1.7, '#4d6b3c'],
    ] as [number, number, number, string][]) {
      shrub(k, x, z, size, tint)
      yield
    }
  },
}
export default place
