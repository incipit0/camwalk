import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { foundationLevel } from '../../foundations'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { band, laid, pitch, type Spot } from '../groveJudgeParts'
import { block, face, onSide, punched, rect, ring } from '../judgeParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { alongParts, cycleStand, gardenWall, shrub, type P3 } from '../placeParts'
import { gault, iron, sash, stone } from '../scroopeFront'
import {
  areaEdge,
  areaRails,
  at,
  bridgePosts,
  cars,
  front,
  hoops,
  laneWall,
  leaves,
  nameWall,
  oldWall,
  piers,
  railings,
  ramp,
  sculpture,
  stands,
  turn,
} from './plans/scroopeTerrace'

// Forecourt of Scroope Terrace, the engineers' gateway and lane, and the
// architects' extensions behind the terrace.
// Railings and gravel: Wikimedia Commons photograph of 12 March 2022, Geograph
// 7780771 and 7725422 (2023, ramp), 4141896 (2014). Gateway and Kenneth
// Martin's Construction in Aluminium (1967): Commons photograph of 31 January
// 2018, Geograph 4224675 (2014), 709236 (2008), list entry 1430147. The sizes in
// the entry are read as 1.3 m for the plinth and 3.6 m for the metal above it,
// which fits every photograph. Wilson and Hardy's extension (1959): C20 Society,
// 30 January 2013. Studio and bridge by Mole Architects (2007): e-architect, 11
// March 2008. Heights come from the 1 m survey. The gates, walls and sculpture
// are placed by eye to clear the lane. The ground marks, parked cars, the
// service building and all planting are estimates.
const flags = 'flags:#e2d4be',
  path = 'flags:#d9d0bd',
  gravel = 'aggregate:#cdbb98',
  tarmac = 'asphalt:#c0bbb1',
  soil = 'aggregate:#6f5f49',
  yellow = 'marking:#d0b355',
  dark = 'stock:#b39a86',
  cap = 'portland:#bdb8ab',
  cedar = 'matte:#b07c49',
  steel = 'metal:#8b9196'
const tuck = -0.026 // Tarmac that runs under the ribbons of the mapped lanes, 5 mm higher
const low = -0.034 // Tarmac crossed by paved paths at -0.021

/** Paint in the frame of the terrace: X north from the hotel, +Z to the street. */
const onTerrace = (k: Kit, paint: () => void) => k.at(291.6, 0, 649.6, turn, paint)
/** Ground in that frame. A third number overrides the height. */
const lay = (k: Kit, points: (Vec2 | Spot)[], y: number, finish: string) =>
  laid(
    k,
    points.map(([u, v, own]): Spot => [...at(u, v), own ?? y]),
    finish,
    -turn
  )
const mapped = (points: Vec2[], y: number) => points.map(([x, z]): Spot => [x, z, y])

function* paving(k: Kit) {
  lay(
    k,
    [
      [-0.3, 1.9],
      [44.6, 1.9],
      [44.6, 6],
      [-0.3, 6],
    ],
    -0.03,
    gravel
  )
  lay(
    k,
    [
      [-0.2, -0.4],
      [44.7, -0.4],
      [44.7, 1.9],
      [-0.2, 1.9],
    ],
    -0.034,
    'pavement:#918d84'
  )
  yield
  for (const [u, U, from] of [
    [0.85, 2.15, 2.2],
    [9.6, 12.9, 4.5],
    [18.72, 20.02, 2.2],
    [27.65, 28.95, 2.2],
    [44.6, 46.55, 2.2],
  ])
    lay(
      k,
      [
        [u, from],
        [U, from],
        [U, 6.3],
        [u, 6.3],
      ],
      -0.011,
      path
    )
  lay(
    k,
    [
      [46.6, 0],
      [47.8, 0],
      [49.1, 1],
      [49.35, 3],
      [49.2, 5.95],
      [46.6, 5.95],
    ],
    -0.026,
    soil
  )
  yield
  // York flags before the name wall, down from the back of the street paving
  lay(
    k,
    [
      [57.4, 7.82, 0.032],
      [61.1, 7.68, 0.032],
      [61.1, 7.3, 0.004],
      [57.4, 7.42, 0.004],
    ],
    0,
    flags
  )
  // The street paving ends on a slant at the mouth of the lane.
  lay(
    k,
    [
      [54.5, 7.42, 0.002],
      [54.5, 10.9, 0.01],
      [54.75, 10.85, 0.02],
      [57.75, 7.75, 0.026],
      [57.4, 7.42, 0.004],
    ],
    0,
    flags
  )
  lay(
    k,
    [
      [60.95, 4.3],
      [61.3, 4.3],
      [61.3, 5.7],
      [60.95, 5.7],
    ],
    0,
    flags
  )
  lay(
    k,
    [
      [54.95, 7.42],
      [57.4, 7.42],
      [61.1, 7.3],
      [61.1, 5],
      [59.6, 3.1],
      [54.95, 3.1],
    ],
    0.004,
    flags
  )
  yield
  // Bed under the joins at the mouth of the lane, so that no lawn shows between them
  lay(
    k,
    [
      [52.4, 3],
      [55.3, 3],
      [55.3, 10.5],
      [54.7, 11.2],
      [52.4, 11.2],
    ],
    low,
    tarmac
  )
  band(k, [at(54.7, 10.85), at(57.9, 7.55)], 0.35, -0.03, flags)
  yield
  // The lane, from wall to wall
  lay(
    k,
    [
      [49.3, 7.9],
      [54.95, 7.9],
      [54.95, 3],
      [55.3, 3],
      [55.15, -3.3],
      [55.75, -13.7],
      [56.25, -27],
      [56.55, -40.5],
      [56.85, -52.6],
      [55.5, -53.1],
      [52, -53.1],
      [52, -51.2],
      [47, -51.2],
      [46.8, -39.3],
      [46.6, -27.4],
      [47.2, -12.7],
      [47.6, -0.2],
      [49.3, 1],
    ],
    tuck,
    tarmac
  )
  yield
  // Behind the name wall, level with the court to the north
  lay(
    k,
    [
      [55.55, 2.95],
      [59.4, 2.95],
      [59.4, 2.1],
      [55.6, -3.6],
    ],
    tuck,
    'asphalt:#a9a7a2'
  )
  // Car park between the laboratories and the studio
  lay(
    k,
    [
      [52, -60],
      [52, -51.2],
      [23, -51.2],
      [22, -42.8],
      [8.4, -42.8],
      [8.4, -39.5],
      [17.8, -39.5],
      [17.8, -23.7],
      [0.9, -23.7],
      [0.9, -39.5],
      [4.4, -39.5],
      [4.4, -42.8],
      [-4.5, -42.8],
      [-6.3, -45],
      [-10, -45],
      [-10, -60],
    ],
    tuck,
    tarmac
  )
  yield
  const west: Vec2[] = [
    [227, 612.3],
    [222.6, 619.4],
    [217, 619.3],
    [179.8, 628.6],
    [178.6, 623.4],
    [162.9, 627.2],
    [164.3, 632.2],
    [120.3, 642.7],
    [126.9, 667.2],
    [125, 668.6],
    [121.4, 668],
    [114.8, 639.8],
    [158.5, 628.7],
    [161.2, 625.5],
    [181.8, 620.6],
  ]
  laid(k, mapped(west, low), tarmac, -turn)
  const yard: Vec2[] = [
    [213.3, 612.6],
    [226.4, 609.2],
    [227.2, 610.7],
    [213.7, 613.2],
  ]
  laid(k, mapped(yard, tuck), tarmac, -turn)
  yield
  // Court of the Baker Building and the passage south of it
  laid(
    k,
    mapped(
      [
        [184.5, 642.3],
        [209, 637],
        [214.8, 658.3],
        [195.9, 662.9],
        [205.7, 702.2],
        [209.7, 718.6],
        [204.2, 719.9],
      ],
      low
    ),
    tarmac,
    -turn
  )
  // The mapped lane past the Baker Building shares its level with the paths that cross it.
  // One sheet of tarmac covers the crossings.
  band(k, [[189.28, 651], [194.96, 673]], 3.6, -0.015, 'asphalt:#c6c1b7') // prettier-ignore
  yield
  // Double yellow lines at the mouth, bay marks in the car park
  const line = (points: Vec2[], width: number, y: number, finish: string) =>
    band(
      k,
      points.map(([u, v]) => at(u, v)),
      width,
      y,
      finish
    )
  for (const r of [0, 0.13]) {
    line(
      [
        [51.15 + r, 2],
        [50.95 + r, 7.3],
        [50.6 + 0.9 * r, 8.5],
        [49.8 + 0.7 * r, 9.3 + 0.7 * r],
        [48.55, 9.67 + 1.2 * r],
      ],
      0.05,
      -0.002,
      yellow
    )
    line(
      [
        [54.65 - r, 2],
        [54.4 - r, 11.3],
      ],
      0.05,
      -0.002,
      yellow
    )
  }
  for (const u of [-1, 0.6, 3.2, 8.9, 11.45, 13.8])
    line(
      [
        [u, -47.8],
        [u, -43],
      ],
      0.09,
      -0.014,
      'marking:#dedbd0'
    )
  yield
}

/** Cast palmette on a bar, as one outline. */
const leaf: Vec2[] = [
  [0.012, 0],
  [0.016, 0.05],
  [0.048, 0.075],
  [0.045, 0.105],
  [0.022, 0.118],
  [0.05, 0.16],
  [0.034, 0.205],
  [0, 0.228],
]
function* palmettes(k: Kit, a: Vec2, b: Vec2) {
  gardenWall(k, [a, b], 0.4, gault, 'stone:#c3baa8', 0.3)
  const rail = 1.5
  yield* alongParts(k, [a, b], 2.6, (size, i, last) => {
    for (const y of [0.6, rail]) k.box(0, y, 0, size + 0.01, 0.045, 0.045, iron)
    const n = Math.round(size / 0.135),
      y0 = k.ground(-size / 2, 0),
      y1 = k.ground(size / 2, 0)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n,
        x = (t - 0.5) * size
      k.box(x, (rail + 0.44) / 2, 0, 0.026, rail - 0.44, 0.026, iron)
      absolute(k, () =>
        leaf.slice(1).forEach(([w, y], l) => {
          const [q, v] = leaf[l],
            base = y0 + (y1 - y0) * t + rail + 0.02
          const p: P3[] = [
            [x - q, base + v, 0],
            [x + q, base + v, 0],
            [x + w, base + y, 0],
            [x - w, base + y, 0],
          ]
          k.tri(p[0], p[1], p[2], iron)
          if (w) k.tri(p[0], p[2], p[3], iron)
        })
      )
    }
    // Stouter standards at each end of a length
    for (const x of last ? [-size / 2, size / 2] : i ? [] : [-size / 2]) {
      k.box(x, 0.95, 0, 0.06, 1.75, 0.06, iron)
      k.cyl(x, 1.9, 0, 0.02, 0.05, 0.16, iron, 6)
    }
  })
}

/** Plain thin railing between two points on level or rising ground. */
function rail(k: Kit, a: P3, b: P3, high: number, gap: number) {
  k.rod(a[0], a[1] + high, a[2], b[0], b[1] + high, b[2], 0.02, iron, 5)
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / gap))
  for (let i = 0; i <= n; i++) {
    const [x, y, z] = a.map((v, j) => v + ((b[j] - v) * i) / n)
    k.box(x, y + high / 2 - 0.03, z, 0.02, high + 0.06, 0.02, iron)
  }
}

function* forecourt(k: Kit) {
  for (const [u, U] of railings) yield* palmettes(k, at(u, front), at(U, front))
  terrain(k, () =>
    onTerrace(k, () => {
      for (const [u, U] of areaRails) {
        const n = Math.ceil((U - u) / 3),
          step = (U - u) / n
        for (let i = 0; i < n; i++) {
          k.box(u + (i + 0.5) * step, 0.02, areaEdge, step + 0.01, 0.16, 0.2, 'stone:#bdb5a4')
          k.box(u + (i + 0.5) * step, 0.92, areaEdge, step, 0.035, 0.035, iron)
        }
        const posts = Math.round((U - u) / 0.75)
        for (let i = 0; i <= posts; i++) k.box(u + ((U - u) * i) / posts, 0.5, areaEdge, 0.02, 0.86, 0.02, iron)
      }
    })
  )
  yield
  // Name of the street on the bars, black with white letters
  const plate = at(16.6, front + 0.05)
  rigid(k, terrainHeight(...plate), () =>
    k.at(plate[0], 0, plate[1], turn, () => {
      k.box(0, 1.24, 0, 1.9, 0.17, 0.02, '#17191b')
      k.sign(0, 1.24, 0.013, 1.86, 0.16, 'Trumpington Street', '#17191b', '#eceae3', 0, {
        font: 'Georgia,serif',
        height: 0.78,
        border: false,
        smallCaps: true,
        tracking: 0.05,
      })
    })
  )
  // Ramp to the landing of the second door
  const { from, to, near, far } = ramp
  const level = 4.66,
    low = terrainHeight(...at(from, 3)) - level,
    high = 1.45
  rigid(k, level, () =>
    onTerrace(k, () => {
      face(
        k,
        [
          [from, low, far],
          [to, high, far],
          [to, high, near],
          [from, low, near],
        ],
        'pavement:#b9b2a4'
      )
      for (const z of [near, far]) {
        const side: P3[] = [
          [from, low - 0.2, z],
          [to, low - 0.2, z],
          [to, high, z],
          [from, low, z],
        ]
        face(k, z === far ? side : side.reverse(), gault)
        rail(k, [from, low, z], [to, high, z], 0.95, 0.16)
      }
      rail(k, [to, high, 3.4], [to, high, 0.2], 0.95, 0.2)
    })
  )
  yield
  terrain(k, () =>
    onTerrace(k, () => {
      for (const [a, b] of hoops) for (let u = a; u < b + 0.1; u++) cycleStand(k, u, 3.7, iron)
      for (const [i, u] of [22, 23, 25, 34.2, 35.2, 37.2, 38.2, 39.2].entries())
        k.at(u + 0.2, 0, 3.7, i % 3 ? 0.04 : Math.PI - 0.05, () => lightBike(k, bikes[i % bikes.length]))
    })
  )
  yield
  for (const [u, v, size, tint] of [
    [47.2, 1.2, 1.3, '#4d6b3c'],
    [48.2, 2, 1.7, '#456138'],
    [48.3, 3.4, 1.9, '#4d6b3c'],
    [47.5, 4.6, 1.4, '#5d7f45'],
    [48.6, 4.9, 1.2, '#456138'],
  ] as [number, number, number, string][]) {
    shrub(k, ...at(u, v), size, tint)
    yield
  }
}

const bikes = ['#2c3f63', '#8a2f2b', '#23262a', '#3f6a55', '#a9a49a', '#5b2f4c']
/** Parked bicycle with flat wheels, for a row seen in passing. Length along Z. */
function lightBike(k: Kit, tint: string) {
  const tyre = '#2d2b2d'
  k.at(0, 0, 0, Math.PI / 2, () => {
    for (const x of [-0.53, 0.53]) {
      ring(k, x, 0.35, 0, 0.31, 0.35, tyre, 14)
      for (const a of [0.3, 1.35, 2.4]) {
        const [c, s] = [0.31 * Math.cos(a), 0.31 * Math.sin(a)]
        k.tri([x - c, 0.35 - s, 0], [x + c, 0.35 + s, 0], [x + c + 0.012, 0.35 + s - 0.012, 0], '#9b9d98')
      }
    }
    for (const [x, y, X, Y] of [
      [-0.53, 0.35, -0.2, 0.8],
      [-0.53, 0.35, -0.05, 0.33],
      [-0.05, 0.33, -0.2, 0.86],
      [-0.05, 0.33, 0.38, 0.78],
      [-0.18, 0.76, 0.38, 0.8],
      [0.53, 0.35, 0.36, 0.98],
    ])
      k.rod(x, y, 0, X, Y, 0, 0.016, tint, 4)
    k.rod(0.36, 0.98, -0.26, 0.36, 0.98, 0.26, 0.014, '#a4a698', 4)
    k.box(-0.21, 0.88, 0, 0.24, 0.06, 0.13, '#29272a')
  })
}

function pier(k: Kit, [u, v, w, h]: readonly [number, number, number, number], finish: string, globe: boolean) {
  const [x, z] = at(u, v)
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, turn, () => {
      k.box(0, h / 2 - 0.15, 0, w, h + 0.1, w, finish)
      k.box(0, h - 0.04, 0, w + 0.14, 0.16, w + 0.14, cap)
      if (!globe) return k.cyl(0, h + 0.1, 0, w * 0.35, w * 0.72, 0.14, cap, 4, 0, Math.PI / 4)
      k.cyl(0, h + 0.12, 0, 0.05, 0.1, 0.18, iron, 8)
      k.ball(0, h + 0.36, 0, 0.19, 0.19, 0.19, '#f3f1ea')
    })
  )
}

function* gateway(k: Kit) {
  const points = (line: Vec2[]) => line.map(([u, v]) => at(u, v))
  pier(k, piers.street, gault, false)
  pier(k, piers.stock, gault, false)
  pier(k, piers.south, dark, true)
  pier(k, piers.north, dark, true)
  yield
  gardenWall(k, points(nameWall), 2.4, dark, cap, 0.35)
  gardenWall(k, points(laneWall), 2.2, 'stock:#cc9f8a', cap, 0.3)
  gardenWall(k, points(oldWall), 2.1, gault, cap, 0.32)
  gardenWall(
    k,
    points([
      [59.6, 3.35],
      [60.4, 4.9],
    ]),
    0.55,
    gault,
    cap,
    0.32
  )
  yield
  // Raised letters and the blue plaque
  const [x, z] = at(57.5, 3.2)
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, turn, () => {
      for (const [y, w, h, text] of [
        [2.02, 1.15, 0.13, 'CAMBRIDGE'],
        [1.88, 1.12, 0.13, 'UNIVERSITY'],
        [1.64, 1.6, 0.19, 'DEPARTMENT'],
        [1.45, 0.3, 0.14, 'OF'],
        [1.26, 1.65, 0.19, 'ENGINEERING'],
      ] as const)
        k.sign(0, y, 0.19, w, h, text, 'transparent', '#dcdcd6', 0, {
          font: 'Arial,sans-serif',
          height: 0.8,
          border: false,
          raised: true,
          tracking: 0.06,
          pixelsPerMetre: 260,
        })
      k.cyl(-1.45, 1.85, 0.185, 0.23, 0.23, 0.03, '#e6e8e6', 20, Math.PI / 2)
      k.cyl(-1.45, 1.85, 0.195, 0.21, 0.21, 0.03, 'enamel:#3f8fc4', 20, Math.PI / 2)
      for (const [y, w] of [
        [1.93, 0.16],
        [1.85, 0.26],
        [1.8, 0.24],
        [1.75, 0.18],
      ])
        k.box(-1.45, y, 0.213, w, 0.018, 0.006, '#e6e8e6')
    })
  )
  // Short railing from the wall to the old pier
  terrain(k, () => {
    const [a, b] = points([
      [59.7, 3.5],
      [60.35, 4.8],
    ])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const d = length(a, b)
      for (const y of [0.75, 1.75]) k.box(0, y, 0, d, 0.04, 0.03, iron)
      for (let i = 0; i <= 11; i++) k.box((i / 11 - 0.5) * d, 1.25, 0, 0.024, 1.35, 0.024, iron)
    })
  })
  yield
  // Gate leaves along the lane, and the fixed panel beside the southern pier
  for (const [i, [a, b]] of [
    ...leaves,
    [
      [49.55, 3.8],
      [49.2, 5.7],
    ] as [Vec2, Vec2],
  ].entries()) {
    const [p, q] = [at(...a), at(...b)],
      d = length(p, q)
    rigid(k, terrainHeight(...p), () =>
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
        for (const x of [-d / 2 + 0.03, d / 2 - 0.03]) k.box(x, 1.14, 0, 0.06, 2.2, 0.06, iron)
        for (const y of [0.12, 1.05, 1.75, 2.2]) k.box(0, y, 0, d, 0.05, 0.04, iron)
        const n = Math.round(d / 0.13)
        for (let j = 1; j < n; j++) k.box((j / n - 0.5) * d, 1.16, 0, 0.022, 2.1, 0.022, iron)
        // Close panels fill the upper part of the lane gates.
        if (i < 2)
          for (let j = 0; j < n; j++)
            k.box(((j + 0.5) / n - 0.5) * d, 1.98, 0, 0.05, 0.36, 0.016, iron, 0, 0, 0.5)
      })
    )
  }
  yield
  helix(k)
  yield
}

/** Construction in Aluminium: 51 bars turn about an upright axis in uneven steps. */
function helix(k: Kit) {
  const [x, z] = at(...sculpture),
    bright = 'metal:#d3d6d7',
    ashlar = 'portland:#cfc9ba'
  const saw = (t: number) => t - Math.floor(t)
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, turn, () => {
      for (const u of [-0.42, 0, 0.42]) {
        const r = u ? 0.53 : 0.62
        k.cyl(u, 0.6, 0, r, r, 1.4, ashlar, 20)
      }
      for (const y of [0.42, 0.86])
        for (const u of [-0.42, 0, 0.42])
          k.cyl(u, y, 0, u ? 0.534 : 0.624, u ? 0.534 : 0.624, 0.012, 'portland:#a59f91', 20)
      k.box(-0.62, 1.12, 0.52, 0.2, 0.16, 0.02, 'metal:#a9b3b0', 0, -0.35)
      const n = 51,
        pitch = 3.55 / n
      for (let i = 0; i < n; i++) {
        const t = i / n,
          y = 1.3 + (i + 0.5) * pitch
        // The spine runs from side to side while the two halves fan out and spring back.
        const spine = 0.27 * (Math.abs(4 * saw(t * 1.55 + 0.1) - 2) - 1)
        for (const s of [-1, 1]) {
          const fan = saw(t * 2.75 + (s > 0 ? 0.42 : 0.02)),
            angle = s * (0.62 - fan * 1.05)
          k.at(spine, 0, 0, angle, () => k.box(s * 0.58, y, 0.05, 1.18, pitch * 0.8, 0.1, bright))
        }
      }
      k.cyl(0, 3.05, -0.06, 0.05, 0.05, 3.5, 'metal:#a9adad', 8)
    })
  )
}

function* lane(k: Kit) {
  terrain(k, () =>
    onTerrace(k, () => {
      const { u, from, to, step } = stands
      for (let v = from, i = 0; v > to; v -= step, i++) {
        k.at(u, 0, v, Math.PI / 2, () => {
          cycleStand(k, 0, 0)
          if (i % 5 !== 3)
            k.at(0.2, 0, i % 2 ? 0.12 : -0.1, i % 2 ? 0.05 : Math.PI, () => lightBike(k, bikes[(i * 2) % 5]))
        })
      }
    })
  )
  yield
  terrain(k, () =>
    onTerrace(k, () => {
      // Two bicycles in full near the gate
      for (const v of [-5.3, -8.6])
        k.at(stands.u, 0, v, Math.PI / 2 + 0.04, () => bicycle(k, v > -6 ? '#31456b' : '#7c2b2b', false))
      // Notice board inside the gate
      k.at(54.72, 0, -3.9, Math.PI / 2 - 0.5, () => {
        for (const s of [-0.5, 0.5]) k.box(s, 0.95, -0.04, 0.06, 2, 0.05, steel)
        k.box(0, 1.55, 0, 1.2, 1, 0.04, '#e9ebea')
        for (const [i, text] of ['University of Cambridge', 'Department of Engineering'].entries())
          k.sign(0, 1.88 - i * 0.17, 0.024, 1.08, 0.13, text, '#e9ebea', '#25405c', 0, {
            font: 'Arial,sans-serif',
            height: 0.72,
            border: false,
          })
        for (let i = 0; i < 4; i++)
          k.box(-0.12, 1.5 - i * 0.11, 0.024, 0.78 - (i % 2) * 0.2, 0.03, 0.006, '#7d8b96')
      })
    })
  )
  yield
  for (const [u, v, nose, paint] of cars) {
    parkedCar(k, {
      way: '',
      segment: 0,
      centre: at(u, v),
      yaw: turn + (nose ? Math.PI : 0),
      paint,
      scale: 0.95,
      height: 1,
    })
    yield
  }
  // Steps down to the basement from the side of the service road, between rails
  const [a, b]: Vec2[] = [
    [193, 659.5],
    [196.1, 658.7],
  ]
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const half = length(a, b) / 2
      k.convexGround(
        [
          [-half, -0.7],
          [-half, 0.7],
          [half, 0.7],
          [half, -0.7],
        ],
        -0.008,
        'matte:#45433f'
      )
      for (let i = 0; i < 8; i++) {
        const x = i * 0.3 - half
        k.convexGround(
          [
            [x, -0.7],
            [x, 0.7],
            [x + 0.08, 0.7],
            [x + 0.08, -0.7],
          ],
          0.002,
          'pavement:#a8a397'
        )
      }
      for (const v of [-0.75, 0.75]) {
        k.box(0, 0.06, v, 2 * half, 0.24, 0.16, brickEdge)
        k.box(0, 0.98, v, 2 * half, 0.04, 0.04, iron)
        for (let i = 0; i <= 20; i++) k.box((i / 10 - 1) * half, 0.56, v, 0.02, 0.84, 0.02, iron)
      }
    })
  )
  yield
}
const brickEdge = 'stock:#dfccc6'

/** Timber bridge at first floor between the 1959 building and the studio. */
function bridge(k: Kit) {
  const [u, U, v, V] = [20.75, 35.7, -42.3, -39.5],
    deck = 3.15
  rigid(k, 4.6, () =>
    onTerrace(k, () => {
      k.box((u + U) / 2, deck - 0.05, (v + V) / 2, U - u, 0.1, V - v, 'matte:#8f7a60')
      for (const z of [v + 0.25, V - 0.25]) k.box((u + U) / 2, deck - 0.24, z, U - u, 0.28, 0.1, steel)
      for (const [x, z] of bridgePosts) k.box(x, (deck - 0.7) / 2, z, 0.12, deck + 0.1, 0.12, steel)
      // Boarded side to the car park and both ends, with dark battens behind the joints
      k.box((u + U) / 2, deck + 0.52, v + 0.03, U - u, 1.06, 0.03, 'matte:#5f3d22')
      for (const x of [u + 0.03, U - 0.03])
        k.box(x, deck + 0.52, (v + V) / 2, 0.03, 1.06, V - v, 'matte:#5f3d22')
      for (let i = 0; i < 6; i++) {
        const y = deck + 0.07 + i * 0.18
        k.box((u + U) / 2, y, v, U - u, 0.165, 0.05, i % 2 ? cedar : 'matte:#a8743f')
        for (const x of [u, U]) k.box(x, y, (v + V) / 2, 0.05, 0.165, V - v, i % 2 ? cedar : 'matte:#a8743f')
      }
      k.box((u + U) / 2, deck + 1.13, v, U - u, 0.05, 0.2, 'matte:#9a8063')
      // Open rail to the garden
      const [a, b] = [22.9, 33.3]
      k.box((a + b) / 2, deck + 1.1, V, b - a, 0.06, 0.14, 'matte:#9a8063')
      for (let i = 0; i <= 8; i++) k.box(a + ((b - a) * i) / 8, deck + 0.5, V, 0.05, 1.15, 0.05, steel)
      for (let i = 1; i < 8; i++) k.box((a + b) / 2, deck + i * 0.13, V, b - a, 0.014, 0.014, steel)
    })
  )
}

const concrete = 'portland:#c6c2b6',
  mottled = 'stock:#f0cbb6'
/** Wall with openings at one level: x of the middle, width and glass finish. */
function wilson(k: Kit, site: Feature) {
  const S = 33.4,
    N = 46.75,
    W = -39.35,
    E = -27.7
  onTerrace(k, () => {
    const shell = (w: number, openings: { x: number; w: number; y: number; h: number }[]) => {
      let edge = 0
      for (const o of openings) {
        const next = o.x + o.w / 2 + 0.35
        punched(k, [edge, next], [-0.4, 2.75], 0, o.x, [o], mottled, 0.32)
        edge = next
      }
      rect(k, edge, w, -0.4, 2.75, 0, mottled)
      // Raw concrete floor band and deep parapet, a little proud of the brick
      for (const [y, Y] of [
        [2.75, 3.3],
        [7, 7.8],
      ])
        block(k, [-0.03, w + 0.03], [y, Y], [0, 0.03], concrete, 'flrtu')
    }
    const small = [
      [0.95, 1],
      [3.55, 1.1],
      [6.3, 1.2],
      [10.25, 1.3],
    ].map(([x, w]) => ({ x, w, y: 1.45, h: 1.3 }))
    onSide(k, [S, W], [S, E], (w) => {
      shell(w, small)
      for (const o of small) {
        rect(k, o.x - o.w / 2, o.x + o.w / 2, o.y, o.y + o.h, -0.32, 'glass:#2c3338')
        for (const y of [o.y + 0.03, o.y + 0.78]) k.box(o.x, y, -0.27, o.w, 0.07, 0.08, 'matte:#5a3c33')
      }
      punched(k, [0, w], [3.3, 7], 0, 8.45, [{ y: 5.65, w: 5.3, h: 1.35 }], mottled, 0.3)
      rect(k, 5.8, 11.1, 5.65, 7, -0.3, 'glass:#55524a')
      for (const t of [0, 1.325, 2.65, 3.975, 5.3])
        k.box(5.8 + t, 6.32, -0.25, 0.08, 1.35, 0.1, 'matte:#4d3a30')
    })
    onSide(k, [S, E], [N, E], (w) => {
      shell(w, [
        { x: 5.1, w: 0.98, y: 0.12, h: 2.35 },
        { x: 7, w: 1.05, y: 1.45, h: 1 },
      ])
      rect(k, 4.61, 5.59, 0.12, 2.47, -0.28, 'matte:#4a2f26')
      k.box(5.1, 0.02, 0.2, 1.5, 0.2, 0.7, concrete)
      rect(k, 6.47, 7.53, 1.45, 2.45, -0.3, 'glass:#2c3338')
      rect(k, 0, w, 3.3, 7, 0, mottled)
    })
    for (const [a, b] of [
      [
        [N, E],
        [N, W],
      ],
      [
        [N, W],
        [S, W],
      ],
    ] as [Vec2, Vec2][])
      onSide(k, a, b, (w) => {
        shell(w, [])
        rect(k, 0, w, 3.3, 7, 0, mottled)
        if (a[1] === E) return
        // Door to the bridge
        rect(k, w - 1.6, w - 0.6, 3.3, 5.45, 0.02, 'matte:#4a2f26')
      })
    pitch(
      k,
      [
        [S, 7.72, W],
        [N, 7.72, W],
        [N, 7.72, E],
        [S, 7.72, E],
      ],
      'matte:#77766f'
    )
    // Two louvred roof lights
    for (const u of [37, 43])
      k.at(u, 0, -33.5, 0.5, () => {
        k.box(0, 8.1, 0, 2, 0.8, 2, 'metal:#8b8f8d')
        for (const y of [7.9, 8.1, 8.3]) k.box(0, y, 0, 2.1, 0.05, 2.1, 'metal:#b5b8b5')
        k.box(0, 8.54, 0, 2.2, 0.08, 2.2, 'metal:#a3a6a4')
      })
  })
  return site
}

function link(k: Kit) {
  const south: Vec2[] = [
      [41.94, -27.7],
      [41.47, -12.6],
    ],
    north: Vec2[] = [
      [47.2, -12.7],
      [46.62, -27.44],
    ]
  onTerrace(k, () => {
    for (const [i, [a, b]] of [south, north].entries())
      onSide(k, a, b, (w) => {
        const [x, X] = i ? [0, w - 3.5] : [3.5, w],
          [g, G] = i ? [w - 3.5, w] : [0, 3.5]
        const n = 4,
          step = (X - x) / n
        for (let j = 0; j < n; j++) {
          const l = x + j * step,
            c = l + step / 2,
            rows = i ? [4.4] : [1.1, 4.4]
          punched(
            k,
            [l, l + step],
            [-0.4, 7.2],
            0,
            c,
            rows.map((y) => ({ y, w: 1.05, h: 1.7 })),
            gault,
            0.12
          )
          for (const y of rows) {
            sash(k, c, y, 1.05, 1.7, -0.12, j * 3 + i)
            block(k, [c - 0.62, c + 0.62], [y - 0.09, y], [-0.1, 0.07], stone, 'ft')
          }
        }
        // Glazed stair between tall dark mullions
        rect(k, g, G, -0.3, 6.9, -0.12, 'glass:#5b6a70')
        for (let j = 0; j <= 7; j++)
          k.box(g + 0.06 + (j * 3.38) / 7, 3.3, -0.04, 0.07, 7.2, 0.16, 'matte:#3d2f29')
        for (const y of [0.1, 3.2, 5.05]) k.box((g + G) / 2, y, -0.05, 3.5, 0.1, 0.12, 'matte:#3d2f29')
        block(k, [g - 0.1, G + 0.1], [6.9, 7.15], [-0.2, 0.25], concrete, 'flrtu')
        block(k, [x, X], [7.2, 7.32], [-0.2, 0.1], stone, 'flrtu')
      })
    const [a, b, c, d] = [south[1], north[0], north[1], south[0]]
    pitch(
      k,
      [a, b, c, d].map(([u, v]): P3 => [u, 7.16, v]),
      'matte:#82817a'
    )
  })
}

/** Saw-tooth studio on posts. Its north lights face the garden and the lane. */
function studio(k: Kit) {
  const [S, N, W, E] = [0.8, 22.8, -39.6, -23.5],
    tooth = (N - S) / 5,
    [low, high] = [6.85, 8.35]
  const board = 'matte:#4d5257',
    timber = 'matte:#c3955c',
    zinc = 'metal:#9ba1a3',
    under = 2.85
  onTerrace(k, () => {
    // Floor, dark beneath, on posts. A workshop fills the north end.
    pitch(
      k,
      [
        [S, under, W],
        [N, under, W],
        [N, under, E],
        [S, under, E],
      ],
      'matte:#3b3c3c'
    )
    const shop = N - 5
    for (const u of [S + 0.2, S + tooth, S + 2 * tooth, S + 3 * tooth - 0.2])
      for (const v of [W + 0.2, W + 5.4, W + 10.7, E - 0.2]) k.box(u, 1.35, v, 0.2, 3, 0.2, steel)
    for (const [a, b, finish] of [
      [[N, E], [N, W], cedar],
      [[N, W], [shop, W], cedar],
      [[shop, W], [shop, E], 'stock:#d8b49c'],
      [[shop, E], [N, E], cedar],
    ] as [Vec2, Vec2, string][])
      onSide(k, a, b, (w) => {
        rect(k, 0, w, -0.3, under, 0, finish)
        if (finish !== cedar) return
        for (let y = 0.3; y < under; y += 0.3) rect(k, 0, w, y - 0.012, y + 0.012, 0.012, 'matte:#7d5531')
        const at = w > 8 ? [2.6, 6.2, 12.4] : [w / 2]
        for (const x of at) {
          rect(k, x - 0.8, x + 0.8, 1.05, 2.35, 0.02, 'glass:#4c565a')
          for (const t of [-0.8, 0, 0.8]) rect(k, x + t - 0.03, x + t + 0.03, 1.02, 2.38, 0.032, '#e4e0d4')
        }
      })
    // North front: a full grid of glass with the timber frame behind it
    onSide(k, [N, E], [N, W], (w) => {
      block(k, [0, w], [under, 3.3], [0, 0.04], 'matte:#5b3026', 'flru')
      rect(k, 0, w, 3.3, 7.95, 0, 'glass:#7c8483')
      rect(k, 0, w, 3.3, 4.2, 0.012, 'matte:#b9b6aa')
      const n = 10,
        pane = w / n
      for (let i = 0; i < n; i++) {
        const [x, X] = i % 2 ? [i * pane, (i + 1) * pane] : [(i + 1) * pane, i * pane]
        const t = 0.09
        face(
          k,
          [
            [x - t, 4.5, 0.02],
            [x + t, 4.5, 0.02],
            [X + t, 7.9, 0.02],
            [X - t, 7.9, 0.02],
          ],
          timber
        )
        // Every other upper light opens in a dark frame.
        if (i % 2 === 0)
          for (const [l, r, y, Y] of [
            [0.05, pane - 0.05, 6.42, 6.5],
            [0.05, pane - 0.05, 7.84, 7.92],
            [0.05, 0.13, 6.5, 7.84],
            [pane - 0.13, pane - 0.05, 6.5, 7.84],
          ])
            rect(k, i * pane + l, i * pane + r, y, Y, 0.05, '#3c3f41')
      }
      for (let i = 0; i <= n; i++) k.box(i * pane, 5.62, 0.04, 0.07, 4.66, 0.1, i % 2 ? '#cfd2cf' : timber)
      for (const y of [3.32, 4.86, 6.4, 7.95]) k.box(w / 2, y, 0.045, w, 0.06, 0.09, '#cfd2cf')
    })
    const roofEdge = 0.8
    for (const [a, b, east] of [
      [[N, W], [S, W], false],
      [[S, E], [N, E], true],
    ] as [Vec2, Vec2, boolean][])
      onSide(k, a, b, (w) => {
        rect(k, 0, w, under, 6.5, 0, board)
        for (let y = 3.25; y < 6.5; y += 0.36) rect(k, 0, w, y - 0.014, y + 0.014, 0.014, '#2f3336')
        for (let i = 0; i <= 10; i++) k.box((i * w) / 10, 4.7, 0.05, 0.1, 3.7, 0.1, timber)
        for (const i of [2, 5, 7]) {
          rect(k, ((i + 0.5) * w) / 10 - 0.7, ((i + 0.5) * w) / 10 + 0.7, 4.1, 5.9, 0.03, 'glass:#5b676c')
          k.box(((i + 0.5) * w) / 10, 5, 0.04, 0.05, 1.8, 0.05, '#cfd2cf')
        }
        // A clear strip under each slope
        for (let j = 0; j < 5; j++) {
          const [l, r] = [j * tooth, (j + 1) * tooth],
            [q, Q] = east ? [low, high] : [high, low]
          face(
            k,
            [
              [l, 6.5, 0.01],
              [r, 6.5, 0.01],
              [r, Q, 0.01],
              [l, q, 0.01],
            ],
            'glass:#79858a'
          )
          k.tri([l, q - 0.02, 0.03], [r, Q - 0.02, 0.03], [r, Q + 0.2, 0.03], zinc)
          k.tri([l, q - 0.02, 0.03], [r, Q + 0.2, 0.03], [l, q + 0.2, 0.03], zinc)
        }
      })
    onSide(k, [S, W], [S, E], (w) => {
      rect(k, 0, w, under, low + 0.1, 0, board)
      for (let y = 3.25; y < low; y += 0.36) rect(k, 0, w, y - 0.014, y + 0.014, 0.014, '#2f3336')
      for (const x of [3, 8, 13]) {
        rect(k, x - 1.1, x + 1.1, 4.1, 5.7, 0.03, 'glass:#5b676c')
        for (const t of [-1.1, 0, 1.1]) k.box(x + t, 4.9, 0.04, 0.06, 1.66, 0.05, '#cfd2cf')
      }
    })
    for (let j = 0; j < 5; j++) {
      const n = N - j * tooth,
        s = n - tooth,
        over = j ? 0.15 : roofEdge,
        rise = ((high - low) * over) / tooth
      const roof: P3[] = [
        [s, low + 0.2, W - 0.35],
        [n + over, high + 0.2 + rise, W - 0.35],
        [n + over, high + 0.2 + rise, E + 0.35],
        [s, low + 0.2, E + 0.35],
      ]
      pitch(k, roof, zinc)
      onSide(k, [n + over, E + 0.35], [n + over, W - 0.35], (w) =>
        rect(k, 0, w, high + rise - 0.04, high + 0.2 + rise, 0, zinc)
      )
      if (!j) {
        // Soffit over the north front
        pitch(
          k,
          roof.map(([u, y, v]): P3 => [u === s ? N - 0.05 : u, u === s ? high - 0.1 : y - 0.24, v]),
          'metal:#b7bbb9'
        )
        continue
      }
      onSide(k, [n, E], [n, W], (w) => {
        rect(k, 0, w, low + 0.15, high, 0, 'glass:#93a2a8')
        for (let i = 0; i <= 10; i++)
          rect(k, (i * w) / 10 - 0.03, (i * w) / 10 + 0.03, low + 0.15, high, 0.03, '#cfd2cf')
      })
    }
    // Links to the terrace: a wide one of brick and zinc, and a narrow passage
    for (const [ring, top] of [
      [
        [
          [18.6, -17.7],
          [21.4, -17.7],
          [21.4, -23.6],
          [18.6, -23.6],
        ],
        5.4,
      ],
      [
        [
          [2.35, -17.9],
          [3.5, -17.9],
          [5.3, -23.6],
          [4, -23.6],
        ],
        3.1,
      ],
    ] as [Vec2[], number][]) {
      ring.forEach((a, i) => {
        if (i % 2 === 0) return
        onSide(k, a, ring[(i + 1) % 4], (w) => {
          rect(k, 0, w, -0.3, top, 0, i === 1 ? cedar : gault)
          rect(k, w / 2 - 0.5, w / 2 + 0.5, 0.05, 2.15, 0.02, 'matte:#4d5257')
          if (top > 5) rect(k, w / 2 - 1.2, w / 2 + 1.2, 3.4, 4.7, 0.02, 'glass:#5b676c')
        })
      })
      pitch(
        k,
        ring.map(([u, v]): P3 => [u, top, v]),
        zinc
      )
    }
  })
}

/** Plain service building north of the lane. */
function workshop(k: Kit, site: Feature) {
  const [a, b] = site.points,
    w = length(a, b),
    deep = 9.7,
    lean = 3,
    eaves = 6,
    top = 7.3,
    brown = 'stock:#c9a48c',
    mid = -(lean + deep) / 2
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    rect(k, 0, w, -0.5, lean, 0, brown)
    for (const x of [2.6, 6.2]) {
      rect(k, x - 1.3, x + 1.3, -0.05, 2.45, 0.02, 'metal:#8d9292')
      for (let y = 0.2; y < 2.4; y += 0.28)
        rect(k, x - 1.3, x + 1.3, y - 0.01, y + 0.01, 0.034, 'metal:#767b7b')
    }
    rect(k, 9.4, 10.4, -0.05, 2.1, 0.02, 'matte:#54616a')
    k.box(w / 2, lean + 0.06, 0.02, w + 0.1, 0.14, 0.12, '#d6d2c6')
    pitch(
      k,
      [
        [0, lean + 0.1, 0],
        [w, lean + 0.1, 0],
        [w, lean + 0.1, -lean],
        [0, lean + 0.1, -lean],
      ],
      'matte:#6b6d6c'
    )
    onSide(k, [0, -lean], [w, -lean], () => {
      rect(k, 0, w, lean, eaves, 0, brown)
      for (const x of [2.2, 6.4, 10.6]) window(k, x, 3.7, 1.5, 1.4)
    })
    onSide(k, [w, -deep], [0, -deep], () => {
      rect(k, 0, w, -0.5, eaves, 0, brown)
      for (const x of [2.2, 6.4, 10.6]) for (const y of [1, 3.8]) window(k, x, y, 1.5, 1.35)
    })
    for (const [p, q, s] of [
      [[w, 0], [w, -deep], 1],
      [[0, -deep], [0, 0], -1],
    ] as [Vec2, Vec2, number][])
      onSide(k, p, q, () => {
        const [l, r] = s > 0 ? [lean, deep] : [0, deep - lean],
          m = (l + r) / 2
        rect(k, 0, deep, -0.5, lean, 0, brown)
        rect(k, l, r, lean, eaves, 0, brown)
        k.tri([l, eaves, 0], [r, eaves, 0], [m, top, 0], brown)
        window(k, m, 3.8, 1.3, 1.35)
      })
    const out = 0.3,
      fall = ((top - eaves) * out) / ((deep - lean) / 2)
    for (const z of [-lean + out, -deep - out])
      pitch(
        k,
        [
          [-0.15, eaves - fall, z],
          [w + 0.15, eaves - fall, z],
          [w + 0.15, top, mid],
          [-0.15, top, mid],
        ],
        'slate:#7f868d'
      )
    for (const z of [-lean + out, -deep - out])
      k.box(w / 2, eaves - fall - 0.04, z, w + 0.3, 0.12, 0.1, '#3a3b3b')
  })
}
function window(k: Kit, x: number, y: number, w: number, h: number) {
  rect(k, x - w / 2 - 0.05, x + w / 2 + 0.05, y - 0.05, y + h + 0.05, 0.012, '#e4e1d6')
  for (const s of [-1, 1])
    rect(k, x + (s * w) / 4 - w / 4 + 0.03, x + (s * w) / 4 + w / 4 - 0.03, y, y + h, 0.026, 'glass:#46525c')
  block(k, [x - w / 2 - 0.1, x + w / 2 + 0.1], [y - 0.13, y - 0.05], [0, 0.08], stone, 'ft')
}

const place: Place = {
  *paint(k) {
    yield* forecourt(k)
    yield* gateway(k)
    yield* paving(k)
    yield* lane(k)
    bridge(k)
  },
  homes: {
    w136211505: workshop,
    w136211515: studio,
    w136211525: wilson,
    w136211529: link,
  },
}
export default place
