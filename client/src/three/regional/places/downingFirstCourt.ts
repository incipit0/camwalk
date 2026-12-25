import type { Feature, Vec2 } from '../../../geo'
import { panel } from '../../blocks/botolphMasonry'
import { shallowDisplay } from '../../blocks/shopDisplays'
import { region } from '../../../geo/region'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import {
  block,
  creeper,
  flat,
  framed,
  gravel,
  iron,
  lead,
  lightSash,
  oakEntrance,
  wall,
  type Hole,
} from '../downingEast'
import type { Place } from '../placePainters'
import { along, cycleStand, hedge, pave, sheet, shrub } from '../placeParts'
import { flags, floor, quilt, type Spot } from '../regentRoad'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import plan, { benches, boundary, court, gate, piers, seats, shelter } from './plans/downingFirstCourt'

// First Court of Downing College, the gates on Regent Street, the East Lodge garden
// and the north end of Battcock Lodge, 38 to 62 Regent Street.
// Court floor of Roman concrete, turned up into a seat below a low wall of reclaimed
// brick, oak benches, trees and both oak entrances: Caruso St John, 2016,
//   https://carusostjohn.com/projects/heong-gallery-downing-college/
// Dark pavers and drain by the gallery: March 2016,
//   https://www.cambridge2000.com/cambridge2000/html/2016/P3165270m.html
// Gates, lanterns, climber and the shop end of Battcock Lodge: Tilman2007, 14 June 2025,
//   https://commons.wikimedia.org/wiki/File:1125518_II_DOWNING_COLLEGE,_GATE_LODGE_AND_GATES,_36,_REGENT_STREET_Cambridge_20250614_0002.jpg
// Trees and heights: Environment Agency 1 m lidar.
// Estimated: the lines of the low walls, the new trees and benches, everything south of
// the gallery, and the court side of Battcock Lodge.
const concrete = 'aggregate:#eadcc2',
  tarmac = 'asphalt:#a09c95',
  soil = 'aggregate:#6d5a40',
  reclaimed = 'stock:#f4ead8',
  timber = 'matte:#8d7a62'

/** Draw in the frame of a line on the ground: X along it, +Z to its right. */
const beside = (k: Kit, [a, b]: Vec2[], paint: (w: number) => void) =>
  terrain(k, () => k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b))))

// The gates. Bars stand on a low rail, with a spear on each.
function rails(k: Kit, w: number, height: number, count: number) {
  for (const y of [0.14, 1.12, height - 0.32, height - 0.14]) k.box(w / 2, y, 0, w, 0.05, 0.035, iron)
  for (let i = 0; i <= count; i++) {
    const x = (i / count) * w
    k.box(x, height / 2 + 0.03, 0, 0.026, height - 0.06, 0.026, iron)
    k.cyl(x, height + 0.07, 0, 0.004, 0.032, 0.16, iron, 4)
  }
}
function pier(k: Kit, u: number) {
  k.at(u, 0, 0, 0, () => {
    k.at(0, 0, 0, Math.PI / 4, () => k.cyl(0, 0.4, 0, 0.36, 0.43, 0.9, iron, 4))
    for (const y of [0.9, 1.5, 2.3, 2.9]) k.box(0, y, 0, 0.5, 0.06, 0.5, iron)
    for (const x of [-0.22, -0.075, 0.075, 0.22])
      for (const z of [-0.22, -0.075, 0.075, 0.22])
        if (Math.abs(x) > 0.2 || Math.abs(z) > 0.2) k.box(x, 1.9, z, 0.028, 2.1, 0.028, iron)
    // Lantern: tapered panes under a stepped iron cap
    k.cyl(0, 3.08, 0, 0.035, 0.07, 0.36, iron, 8)
    k.at(0, 0, 0, Math.PI / 4, () => {
      k.cyl(0, 3.3, 0, 0.2, 0.16, 0.06, iron, 4)
      k.cyl(0, 3.6, 0, 0.31, 0.19, 0.54, '#dcdfd6', 4)
      for (let i = 0; i < 4; i++) {
        const [c, s] = [Math.sin((i * Math.PI) / 2), Math.cos((i * Math.PI) / 2)]
        k.rod(c * 0.195, 3.33, s * 0.195, c * 0.315, 3.87, s * 0.315, 0.018, iron, 4)
      }
      k.cyl(0, 3.91, 0, 0.35, 0.35, 0.07, iron, 4)
      k.cyl(0, 4.03, 0, 0.17, 0.33, 0.18, iron, 4)
      k.cyl(0, 4.17, 0, 0.1, 0.13, 0.1, iron, 4)
    })
    k.ball(0, 4.28, 0, 0.05, 0.08, 0.05, iron)
    // College shield towards the street: a gold griffin on blue, only as a shape
    k.box(0, 2.62, 0.27, 0.32, 0.42, 0.03, '#e9e6da')
    k.box(0, 2.62, 0.288, 0.26, 0.36, 0.02, '#2f62a4')
    k.box(0, 2.62, 0.301, 0.11, 0.2, 0.012, '#d6a93a')
  })
}
function gates(k: Kit) {
  beside(k, gate, (w) => {
    const [a, b] = piers
    for (const u of piers) pier(k, u)
    for (const [l, r] of [
      [0.04, a - 0.28],
      [b + 0.28, w - 0.04],
    ])
      k.at(l, 0, 0, 0, () => rails(k, r - l, 2.7, 11))
    // A lock plate marks the wicket beside the lodge.
    k.box(1.2, 1.1, 0, 0.14, 0.26, 0.06, iron)
    // Both leaves stand open towards the court.
    for (const u of [a + 0.25, b - 0.25])
      k.at(u, 0, -0.28, Math.PI / 2, () => {
        rails(k, 1.8, 2.55, 13)
        for (const x of [0, 1.8]) k.box(x, 1.36, 0, 0.055, 2.72, 0.055, iron)
      })
  })
}

/** Low brick wall with the concrete floor turned up into a seat along its foot. */
function seat(k: Kit, line: Vec2[]) {
  along(k, line, 3, (w) => {
    k.box(0, 0.42, 0, w + 0.01, 1.04, 0.22, reclaimed)
    k.box(0, 0.965, 0, w + 0.01, 0.07, 0.25, 'stock:#e0d3bc')
    k.box(0, 0.19, 0.36, w + 0.01, 0.52, 0.5, concrete)
  })
}

function bench(k: Kit, u: number, v: number) {
  beside(k, court, () =>
    k.at(u, 0, v, 0, () => {
      for (const x of [-0.8, 0.8]) {
        k.box(x, 0.21, 0.2, 0.08, 0.5, 0.08, timber)
        k.box(x, 0.4, -0.2, 0.08, 0.88, 0.08, timber)
        k.box(x, 0.62, 0, 0.07, 0.05, 0.5, timber)
      }
      for (const z of [-0.14, 0, 0.14]) k.box(0, 0.44, z, 1.8, 0.035, 0.11, timber)
      for (const y of [0.6, 0.72, 0.84]) k.box(0, y, -0.2, 1.7, 0.08, 0.03, timber)
    })
  )
}

/** Slatted cycle shelter under a shallow curved roof. */
function cycles(k: Kit) {
  beside(k, shelter, (w) => {
    for (const x of [0.06, w / 2, w - 0.06])
      for (const z of [-0.9, 0.9]) k.box(x, 1, z, 0.09, 2.2, 0.09, timber)
    for (let i = 0; i < 9; i++) k.box(w / 2, 0.2 + i * 0.2, 0.92, w, 0.11, 0.025, timber)
    for (let i = 1; i < 8; i++) cycleStand(k, (i * w) / 8, -0.05)
    const n = 6,
      arc = (i: number) => [
        1.12 * Math.sin((i / n - 0.5) * 1.9),
        2.02 + 0.5 * Math.cos((i / n - 0.5) * 1.9) - 0.28,
      ]
    for (let i = 0; i < n; i++) {
      const [z, y] = arc(i),
        [Z, Y] = arc(i + 1)
      k.box(
        w / 2,
        (y + Y) / 2,
        (z + Z) / 2,
        w + 0.3,
        0.03,
        Math.hypot(Z - z, Y - y) + 0.01,
        'metal:#dfe3e2',
        -Math.atan2(Y - y, Z - z)
      )
    }
  })
}

const [, , east, near] = plan.bounds
const drive = region.roads.find((f) => f.id === 'w28344533')!
// Regent Street, by distance along its axis from the drive and out from it to the west
const street = (s: number, out: number): Vec2 => [
  534.3 + s * 0.4814 - out * 0.8765,
  271.6 + s * 0.8765 + out * 0.4814,
]
/** Flags from the back of the raised footway to the walls, and setts across the gates. */
function pavement(k: Kit) {
  const [from, to] = [5.75, 41.75],
    steps = 6
  const line = (out: number, y: number) =>
    Array.from({ length: steps + 1 }, (_, i): Spot => [...street(from + ((to - from) * i) / steps, out), y])
  // It falls from the footway to the ground that carries the feet.
  quilt(k, [line(4.4, 0.055), line(5, -0.012)], flags)
  const at = (points: Vec2[], y: number) => points.map(([x, z]): Spot => [x, z, y])
  floor(
    k,
    at(
      [
        street(from, 5),
        street(to, 5),
        [547.5, 312],
        [541.4, 301.2],
        [535.5, 290.9],
        [536.7, 290.5],
        [530, 279.1],
      ],
      -0.012
    ),
    flags
  )
  floor(
    k,
    at(
      [
        street(-5.6, 2.95),
        street(from, 2.95),
        street(from, 5),
        [530, 279.1],
        [525.9, 272.4],
        street(-5.6, 4.4),
      ],
      -0.016
    ),
    'setts:#d2d9e2'
  )
  // Resin gravel covers the mapped drive from the gates to the corner of the court,
  // and lies below its edges where it turns north.
  terrain(k, () => {
    strip(k, roadSection(drive, 0), -1.85, 1.85, gravel, -0.014, 0.233)
    strip(k, roadSection(drive, 1), -2.4, 2.4, gravel, -0.03, 0, 0.64)
  })
}

function* ground(k: Kit) {
  pavement(k)
  yield
  // One floor from the drive to the service yard. The walls and benches stand on it.
  pave(
    k,
    [
      [498.6, 293.3],
      [500.4, 290.9],
      [504.1, 288.4],
      [506.6, 288.9],
      [509.2, 287.45],
      [509.7, 296.7],
      [516.4, 292.8],
      [517.4, 292.7],
      [524, 289.1],
      [527.2, 295.6],
      [523.2, 297.5],
      [529.1, 308.1],
      [533, 315],
      [525.6, 319.2],
      [527.7, 323],
      [534.5, 319.2],
      [547.1, 341],
      [525, 341],
      [520.6, 334],
      [526.3, 330.2],
      [511.7, 308.1],
      [511.4, 307.7],
      [505.3, 298.7],
      [505, 297.2],
      [502.1, 292.7],
    ],
    -0.012,
    concrete
  )
  yield
  // Pavers and a slot drain before the gallery door
  terrain(k, () =>
    k.at(526.3, 0, 330.2, yawOf([526.3, 330.2], [511.7, 308.1]), () => {
      const slab = (l: number, r: number, back: number, front: number, y: number, finish: string) =>
        k.convexGround(
          [
            [l, back],
            [l, front],
            [r, front],
            [r, back],
          ],
          y,
          finish
        )
      slab(20.1, 26.49, 0, 3, -0.006, 'pavers:#6a6c70')
      slab(20.04, 20.14, 0, 3, -0.002, 'matte:#2b2c2d')
      slab(20.04, 26.49, 2.98, 3.08, -0.002, 'matte:#2b2c2d')
      // Broad casting joints in the concrete
      for (const u of [2, 8, 14]) slab(u, u + 0.04, 0, u > 6 ? 5.4 : 10, -0.007, 'matte:#a08c6d')
    })
  )
  yield
  // Service yard, then gravel beside the drive
  pave(
    k,
    [
      [525, 341],
      [547.1, 341],
      [548.8, 343.9],
      [550.7, 342.6],
      [556.1, 351.8],
      [554, 353],
      [east - 1, 358.1],
      [east - 1, 377.6],
      [547.2, 380.9],
      [542.5, 372.8],
      [530.3, 349.3],
    ],
    -0.016,
    tarmac
  )
  yield
  pave(
    k,
    [
      [528.55, 276.71],
      [509.15, 287.36],
      [509.7, 296.7],
      [516.4, 292.8],
      [517.1, 290.7],
      [517.5, 288.6],
      [518.6, 286.5],
      [520.7, 284.3],
      [530, 279.1],
    ],
    -0.02,
    gravel
  )
  pave(
    k,
    [
      [526.75, 273.79],
      [525.9, 272.4],
      [515.2, 278.3],
      [505.3, 275.8],
      [501.6, 270.1],
      [495.6, 270.1],
      [507, 286.1],
    ],
    -0.02,
    gravel
  )
  pave(
    k,
    [
      [500.4, 290.9],
      [504.1, 288.4],
      [492, 270.8],
      [491.1, 270.8],
      [500.5, 287.2],
    ],
    -0.02,
    gravel
  )
  yield
  // Beds: behind the north wall, under the climber and along the yard
  for (const bed of [
    [
      [509.7, 296.4],
      [516, 292.7],
      [515.2, 291],
      [509.6, 293.7],
    ],
    [
      [525.2, 273.2],
      [524.9, 272.95],
      [515.2, 278.3],
      [507, 276.3],
      [508.2, 280.6],
      [515.6, 278.7],
    ],
    [
      [545.2, 341.1],
      [534.5, 322.6],
      [534.5, 319.2],
      [547.1, 341],
    ],
  ] as Vec2[][])
    pave(k, bed, -0.006, soil)
}

function* planting(k: Kit) {
  hedge(k, boundary, 1.9, 1, '#4d6a3c')
  yield
  const shrubs: [x: number, z: number, size: number, tint: string][] = [
    [510.6, 295, 0.7, '#5d7f45'],
    [512.9, 293.4, 0.6, '#7c9a55'],
    [513.4, 292.5, 0.5, '#8b86b5'],
    [515.4, 291.9, 0.7, '#5d7f45'],
    [523.2, 274.3, 0.6, '#8b86b5'],
    [521.4, 275.3, 0.7, '#5d7f45'],
    [519.4, 276.4, 0.5, '#a99bb8'],
    [517.2, 277.7, 0.8, '#54703c'],
    [514, 278.6, 1.1, '#4d6a3c'],
    [511.4, 278.6, 1.3, '#5d7f45'],
    [508.8, 278.4, 1, '#7c9a55'],
    [535.6, 322.6, 0.8, '#5d7f45'],
    [537.4, 325.9, 0.9, '#7c9a55'],
    [539.6, 329.7, 0.8, '#54703c'],
    [541.9, 333.6, 1, '#5d7f45'],
    [544.2, 337.6, 0.8, '#7c9a55'],
    // Along the garden front of the East Lodge and the rear wings
    [495.8, 362.2, 0.9, '#54703c'],
    [494.6, 359.9, 0.7, '#7c9a55'],
    [491.9, 355.2, 0.7, '#7c9a55'],
    [490.7, 353.2, 1, '#5d7f45'],
    [488.4, 349.2, 1.1, '#54703c'],
    [490.9, 338.8, 1.2, '#4d6a3c'],
    [488.9, 335.4, 0.8, '#7c9a55'],
    [484.6, 336.6, 1, '#5d7f45'],
    [480.8, 330.2, 0.9, '#54703c'],
    [479.9, 320.6, 0.9, '#5d7f45'],
    [477.4, 317, 0.7, '#7c9a55'],
    [508, 366.2, 1, '#54703c'],
    [510.7, 370.8, 0.8, '#7c9a55'],
    [514.6, 377.4, 1.1, '#5d7f45'],
    [517.4, 382, 1, '#54703c'],
  ]
  for (const [i, s] of shrubs.entries()) {
    if (s[1] < near) shrub(k, ...s)
    if (i % 4 === 3) yield
  }
  // Climber on the flank of the shop beside the gates
  const wallLine: Vec2[] = [
    [515.2, 278.3],
    [525.9, 272.4],
  ]
  const mid = k.ground(520.5, 275.3)
  rigid(k, mid, () =>
    k.at(515.2, 0, 278.3, yawOf(wallLine[0], wallLine[1]), () => {
      creeper(k, [5.2, 12], [0, 2.7], '#8ea647', 230, 31)
      creeper(k, [1, 6.4], [0, 1.9], '#6f8f3f', 120, 53)
    })
  )
}

/** Gravel on the garden paths. The court and the yard already cover the service road. */
const ribbon: Place['ribbon'] = (k, f, _i, s) => {
  if (f.id === 'w134800837') strip(k, s, -0.95, 0.95, gravel, -0.012)
  else if (f.id === 'w134800813' || f.id === 'w134800831') strip(k, s, -0.75, 0.75, gravel, -0.014)
}

// Battcock Lodge, by the bays of its street front.
const buff = 'stock:#e4cfca',
  pale = 'stock:#ecdad9',
  bronze = 'metal:#3a3633',
  sill = 'portland:#c2beb8',
  sheetMetal = 'metal:#54585a',
  tint = 'glass:#43505a'

/** Street front of shops below ribbed brick piers. `lift` is the pavement above the floor. */
function shops(k: Kit, w: number, lift: number, floors: Vec2[], eaves: number) {
  const n = 3,
    bay = w / n,
    up = (h: number) => h + lift
  const windows = floors.flatMap(([low, head]) =>
    Array.from(
      { length: n },
      (_, i): Hole => ({ x: (i + 0.5) * bay, w: bay - 1, sill: up(low), head: up(head), depth: 0.3 })
    )
  )
  wall(k, [0, 0], [w, 0], [up(3.8), eaves], buff, windows, () => {
    for (const o of windows) lightSash(k, o, { across: 3, up: 1, rail: false, frame: bronze, tint })
  })
  // Shopfronts: glass on a low riser in dark bronze frames, with a door in the middle bay
  panel(k, w / 2, up(1.55), -0.3, w, 3.6, 'matte:#2b2826')
  k.box(w / 2, up(3.5), -0.06, w, 0.82, 0.5, bronze)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay,
      wide = bay - 0.36
    if (i === 1) {
      for (const s of [-1, 1])
        k.at(x + s * (wide / 4 + 0.27), up(0.4), -0.28, 0, () =>
          shallowDisplay(k, wide / 2 - 0.62, 2.55, i + floors.length)
        )
      panel(k, x, up(1.25), -0.2, 0.92, 2.4, tint)
      for (const s of [-1, 1]) k.box(x + s * 0.5, up(1.45), -0.16, 0.08, 2.9, 0.12, bronze)
      k.box(x, up(2.5), -0.16, 1, 0.08, 0.12, bronze)
      k.box(x - 0.36, up(1.1), -0.12, 0.03, 0.5, 0.05, 'metal:#a9adad')
      for (const s of [-1, 1])
        k.box(x + s * (wide / 4 + 0.27), up(0.12), -0.14, wide / 2 - 0.5, 0.62, 0.3, bronze)
      continue
    }
    k.at(x, up(0.4), -0.28, 0, () => shallowDisplay(k, wide - 0.1, 2.65, i + floors.length))
    k.box(x, up(0.12), -0.14, wide, 0.62, 0.3, bronze)
    k.box(x, up(1.7), -0.12, 0.06, 2.7, 0.08, bronze)
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(w - 0.24, Math.max(0.24, i * bay)),
      half = i % n ? 0.42 : 0.24
    k.box(x, up(1.4), -0.1, half * 1.2, 3.4, 0.4, bronze)
    // Pale corbel below narrow ribs of brick
    k.box(x, up(3.74), 0.16, half * 2 + 0.06, 0.92, 0.36, sill)
    for (let j = 0; j < (i % n ? 4 : 2); j++)
      k.box(
        x + (j - (i % n ? 1.5 : 0.5)) * 0.22,
        (up(4.2) + eaves) / 2,
        0.08,
        0.13,
        eaves - up(4.2),
        0.2,
        j % 2 ? pale : buff
      )
  }
  // Metal sill bands, then the deep eaves
  for (const o of windows) k.box(o.x, o.sill - 0.1, 0.03, o.w, 0.2, 0.14, bronze)
  k.box(w / 2, eaves + 0.14, 0.2, w, 0.42, 0.62, bronze)
}

/** Court and side walls with single windows in dark frames. */
function regular(k: Kit, p: Vec2, q: Vec2, eaves: number, sills: number[], low = -0.5, entrance?: number) {
  const w = length(p, q),
    n = Math.max(0, Math.round((w - 1) / 3)),
    pitch = n ? w / n : 0
  const door: Hole = { x: entrance ?? 0, w: 2.6, sill: 0, head: 2.45, depth: 0.5 }
  const holes = sills.flatMap((y, floor) =>
    Array.from(
      { length: n },
      (_, i): Hole => ({ x: (i + 0.5) * pitch, w: 1.2, sill: y, head: y + 1.6, depth: 0.12 })
    ).filter((o) => floor || entrance === undefined || Math.abs(o.x - door.x) > 2.2)
  )
  wall(k, p, q, [low, eaves], buff, entrance === undefined ? holes : [...holes, door], () => {
    for (const o of holes) {
      lightSash(k, o, { across: 2, up: 1, rail: false, frame: bronze, tint })
      k.box(o.x, o.sill - 0.05, 0.03, o.w + 0.1, 0.08, 0.12, sill)
    }
    if (entrance !== undefined) oakEntrance(k, door)
    k.box(w / 2, eaves + 0.12, 0.12, w, 0.34, 0.36, bronze)
  })
}

/** Standing seam roof with its ridge along the street. */
function seamed(k: Kit, [l, r]: Vec2, [back, front]: Vec2, [eaves, ridge]: Vec2) {
  const mid = (back + front) / 2
  for (const [z, s] of [
    [front, 1],
    [back, -1],
  ]) {
    const [a, b] = s > 0 ? [l, r] : [r, l]
    sheet(
      k,
      [
        [a, eaves, z],
        [b, eaves, z],
        [b, ridge, mid],
        [a, ridge, mid],
      ],
      sheetMetal
    )
    const n = Math.round((r - l) / 1.2)
    for (let i = 0; i <= n; i++) {
      const x = l + ((r - l) * i) / n
      k.rod(x, eaves + 0.02, z, x, ridge + 0.02, mid, 0.025, sheetMetal, 4)
    }
  }
  k.rod(l, ridge + 0.03, mid, r, ridge + 0.03, mid, 0.07, lead, 6)
}

function northEnd(k: Kit, site: Feature) {
  framed(k, site, 1, (ring) => {
    const w = ring[2][0],
      back = ring[4][1],
      eaves = 8.3
    shops(k, w, 0.27, [[4.3, 7.6]], eaves + 0.27)
    regular(k, ring[3], ring[4], eaves, [1.1, 5])
    regular(k, ring[4], ring[0], eaves, [1.1, 5])
    wall(k, ring[2], ring[3], [6.6, eaves + 0.2], buff)
    seamed(k, [-0.02, w + 0.15], [back - 0.3, 0.5], [eaves + 0.28, 10.2])
    // Gable above the lodge
    sheet(
      k,
      [
        [w + 0.02, eaves + 0.1, 0],
        [w + 0.02, eaves + 0.1, back],
        [w + 0.02, 10.15, (back + 0.2) / 2],
      ],
      buff
    )
  })
}

function parkersHouse(k: Kit, site: Feature) {
  framed(k, site, 1, (ring) => {
    const w = ring[2][0],
      back = ring[3][1],
      eaves = 11.3,
      rear = 9.9,
      sills = [1.1, 4.9, 8.1]
    shops(
      k,
      w,
      0.42,
      [
        [4.3, 7],
        [7.9, 10.4],
      ],
      eaves + 0.2
    )
    regular(k, ring[3], ring[4], eaves, sills, -0.6, 4)
    regular(k, ring[4], ring[5], rear, sills.slice(0, 2), -0.6)
    regular(k, ring[5], ring[0], rear, sills.slice(0, 2), -0.6)
    regular(k, ring[0], [0.05, back], rear, sills.slice(0, 2), -0.6)
    wall(k, [0.05, back], [0, 0], [-0.4, eaves + 0.2], buff)
    wall(k, ring[2], ring[3], [7.6, eaves + 0.2], buff)
    // Main block above its lower wing
    wall(k, [ring[4][0], back], [0, back], [rear, eaves + 0.2], buff)
    flat(k, [0.05, ring[4][0]], [ring[5][1], back], rear + 0.22, sheetMetal)
    const [from, to] = [back - 0.3, 0.5]
    seamed(k, [-0.1, w + 0.15], [from, to], [eaves + 0.28, 13.4])
    for (const [x, a, b] of [
      [0, back, 0],
      [w + 0.02, 0, back],
    ])
      sheet(
        k,
        [
          [x, eaves + 0.1, a],
          [x, eaves + 0.1, b],
          [x, 13.32, (from + to) / 2],
        ],
        buff
      )
    block(k, [3, 5.2], [back + 4.4, back + 6.2], [12.2, 13.9], sheetMetal)
  })
}

const place: Place = {
  ribbon,
  *paint(k) {
    yield* ground(k)
    yield
    gates(k)
    yield
    for (const line of seats) seat(k, line)
    for (const [u, v] of benches) bench(k, u, v)
    yield
    cycles(k)
    yield
    yield* planting(k)
  },
  homes: { w191546267: northEnd, w191546277: parkersHouse },
}
export default place
