import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  brick,
  coping,
  felt,
  groupHole,
  jamb,
  light,
  massing,
  onPlan,
  opening,
  orange,
  paintGroup,
  paving,
  pipe,
  plinth,
  slab,
  wall,
  ground,
  coat,
  white,
  type Block,
  type Group,
  type Spot,
} from '../regional/coleridgeSchool'
import { coleridgeFrontage } from '../regional/coleridgeFrontage'
import { middle, posts } from '../regional/coleridgePlan'
import type { Hole } from '../regional/homeFronts'
import type { BuildingDetail } from './types'

// Coleridge Community College, Radegund Road. Reported open on 5 November 1937
// as two schools, boys and girls, which mirror each other about the clock tower.
// https://capturingcambridge.org/coleridge/coleridge-county-school/
// The positions of the windows were measured from these views, using the
// Environment Agency survey flown on 11 December 2019 for the roof heights and
// the depth of the ranges:
// https://www.geograph.org.uk/photo/5130499 (front, 25 September 2016)
// https://www.geograph.org.uk/photo/6026734 (east end, 29 November 2015)
// https://www.geograph.org.uk/photo/5609990 (from the east, 25 November 2017)
// https://cambridge2000.com/cambridge2000/html/0009/P9062426.html (6 September 2000)
// The west half is hidden by trees in all of them and mirrors the east half.
export { middle }
const front = 1.2,
  back = 8.1
const westEnd = 1.3,
  eastEnd = 107.2
/** The range steps down with the ground beside the eastern entrance bay. */
const step = 87.72,
  drop = 0.28
export const rangeTop = 8.11,
  bayTop = 8.95,
  towerTop = 14.05
const both = [-1, 1]

const low: [number, number] = [1.27, 3.42]
const high: [number, number] = [4.83, 7]
type Lights = Group['lights']
const three = (w: number): Lights => [
  [w, 3],
  [w, 3],
  [w, 3],
]
// Outwards from the tower, in metres from its middle. The sills of the
// narrow windows are a few courses higher than those of the classrooms.
const ranks: { e: number; lights: Lights; sill?: number }[] = [
  { e: 8, lights: [[0.8, 2]], sill: 0.32 },
  { e: 13.2, lights: three(1.95) },
  { e: 20.87, lights: three(1.76) },
  {
    e: 28.45,
    lights: [
      [1.9, 3],
      [2.28, 4],
      [1.9, 3],
    ],
  },
  { e: 41.55, lights: [[0.88, 1]], sill: 0.3 },
  { e: 44, lights: [[0.92, 1]], sill: 0.3 },
  { e: 49.1, lights: three(1.92) },
]
/** Middle and half width of the two smaller entrance bays. */
export const entry = { e: 36.73, half: 3.03 }

export function classrooms(side: 1 | -1): Group[] {
  return ranks.flatMap(({ e, lights, sill = 0 }) => {
    const down = side > 0 && e > entry.e ? drop : 0
    // The west end is a little shorter in the survey.
    const at = middle + side * (side < 0 && e > 45 ? e - 0.15 : e)
    return [low, high].map(([a, b]) => ({ at, lights, low: a + sill - down, top: b - down }))
  })
}

const base = (y: number) => (y < 1.1 ? plinth : brick)
const lower = (y: number) => (y < 0.82 ? plinth : brick)

function lamp(k: Kit, x: number, y: number) {
  k.box(x, y, 0.1, 0.3, 0.2, 0.17, '#b9b293')
  k.box(x, y - 0.02, 0.19, 0.24, 0.13, 0.02, '#e4e2d4')
}

function ranges(k: Kit, level: number) {
  for (const side of [-1, 1] as const) {
    const groups = classrooms(side)
    const spans: [Spot, Spot][] =
      side < 0
        ? [
            [
              [westEnd, front],
              [middle - entry.e - entry.half, front],
            ],
            [
              [middle - entry.e + entry.half, front],
              [middle - 6.25, front],
            ],
          ]
        : [
            [
              [middle + 6.25, front],
              [step, front],
            ],
            [
              [middle + entry.e + entry.half, front],
              [eastEnd, front],
            ],
          ]
    for (const [p, q] of spans) {
      const down = p[0] > step ? drop : 0
      const mine = groups.filter((g) => g.at > p[0] && g.at < q[0]).map((g) => ({ ...g, at: g.at - p[0] }))
      wall(k, level, p, q, rangeTop - 0.1 - down, {
        paint: down ? lower : base,
        holes: mine.map(groupHole),
        draw: (w) => {
          mine.forEach((g, i) => {
            paintGroup(k, g, i + p[0])
            if (g.lights.length > 1 && g.low < 3) lamp(k, g.at + (i % 4 ? 0.2 : -0.15), g.top + 0.55)
          })
          const west = p[0] < 2,
            east = q[0] > 107
          coping(k, west ? -0.1 : 0, w + (east ? 0.1 : 0), rangeTop - down)
        },
      })
    }
    const foot = (e: number) => ground(k, [middle + side * e, front - 0.2], level) - 0.05
    for (const e of [17.2, 32.86])
      k.at(middle + side * e, 0, -front, 0, () => pipe(k, 0, rangeTop - 0.95, foot(e)))
  }
  // Plain brick ends with one pipe near the front corner.
  for (const [p, q, top, x] of [
    [[eastEnd, front], [eastEnd, back], rangeTop - drop, 0.5],
    [[westEnd, back], [westEnd, front], rangeTop, back - front - 0.5],
  ] as [Spot, Spot, number, number][])
    wall(k, level, p, q, top - 0.1, {
      paint: p[0] > 100 ? lower : base,
      draw: (w) => {
        coping(k, -0.1, w + 0.1, top)
        pipe(k, x, top - 0.75, ground(k, [p[0], front], level) - 0.05)
      },
    })
  // Back walls above the corridor and the edge of the lower roof.
  wall(k, level, [eastEnd, back], [step, back], rangeTop - drop, { base: 6.2 })
  wall(k, level, [step, back], [westEnd, back], rangeTop, { base: 6.2 })
  wall(k, level, [step, front], [step, back], rangeTop, { base: rangeTop - drop - 0.1 })
  slab(k, [westEnd, step, front, back], rangeTop - 0.07, felt)
  slab(k, [step, eastEnd, front, back], rangeTop - drop - 0.07, felt)
}

/** Parapet standing in front of the roofs: `half` metres either side of `at`. */
function parapet(
  k: Kit,
  level: number,
  at: number,
  half: number,
  top: number,
  roof: number,
  z: number,
  holes: Hole[],
  paint: typeof base,
  draw: (w: number) => void
) {
  const [a, b] = [at - half, at + half]
  wall(k, level, [a, z], [b, z], top - 0.1, {
    holes,
    paint,
    draw: (w) => {
      coping(k, -0.1, w + 0.1, top)
      draw(w)
    },
  })
  const deep = front + 0.35
  for (const [p, q] of [
    [
      [b, z],
      [b, front],
    ],
    [
      [a, front],
      [a, z],
    ],
  ] as [Spot, Spot][])
    wall(k, level, p, q, top - 0.1, { paint })
  // Returns and back of the parapet above the roof.
  wall(k, level, [b, front], [b, deep], top - 0.1, { base: roof - 0.4 })
  wall(k, level, [a, deep], [a, front], top - 0.1, { base: roof - 0.4 })
  wall(k, level, [b, deep], [a, deep], top - 0.1, { base: roof - 0.4 })
  slab(k, [a, b, z, deep], top - 0.02, 'metal:#74787a')
  for (const [x, out] of [
    [a, -1],
    [b, 1],
  ])
    k.box(x + out * 0.03, top - 0.1, -(z + deep) / 2, 0.14, 0.2, deep - z, 'stone:#a5a291')
}

function clock(k: Kit) {
  const s = 0.385
  k.box(0, 0, 0.02, 2 * s + 0.05, 2 * s + 0.05, 0.05, '#4b4a45')
  k.box(0, 0, 0.032, 2 * s, 2 * s, 0.05, '#ece9d8')
  // Wedge-shaped hours run out to the edges of the square dial.
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6,
      [x, y] = [Math.sin(t), Math.cos(t)]
    const out = (s - 0.03) / Math.max(Math.abs(x), Math.abs(y))
    const long = i % 3 ? 0.13 : 0.1
    k.box(
      x * (out - long / 2),
      y * (out - long / 2),
      0.06,
      i % 3 ? 0.036 : 0.05,
      long,
      0.012,
      '#2c2b2a',
      0,
      0,
      -t
    )
  }
  for (const o of both) {
    k.box(o * 0.14, 0, 0.06, 0.012, 0.292, 0.01, '#6a675c')
    k.box(0, o * 0.14, 0.06, 0.28, 0.012, 0.01, '#6a675c')
  }
  // Ten past two, as in the 2016 photograph.
  for (const [t, long, w] of [
    [(2.18 * Math.PI) / 6, 0.2, 0.045],
    [(11 * Math.PI) / 30, 0.31, 0.03],
  ])
    k.box((Math.sin(t) * long) / 2, (Math.cos(t) * long) / 2, 0.072, w, long, 0.012, '#1f1f1f', 0, 0, -t)
}

/** Corners of the tower, `out` metres beyond the brick, which has a notch at each corner. */
function towerRing(out = 0): Spot[] {
  const half = 2.62 + out,
    notch = 0.22
  const [a, b] = [0.24 - out, 5.34 + out]
  const right: Spot[] = [
    [half - notch, a],
    [half - notch, a + notch],
    [half, a + notch],
    [half, b - notch],
    [half - notch, b - notch],
    [half - notch, b],
  ]
  return [...right, ...right.map(([s, t]): Spot => [-s, t]).reverse()].map(([s, t]) => [middle + s, t])
}
const concrete = coat('render:#c5c3b1')
const roofs = 7.6

function tower(k: Kit, level: number, floor: number) {
  const face = 2.4
  const recess = { x: face, w: 2.06, low: 4.62, top: 12.45 }
  const door = { x: face, w: 3.02, low: floor - 0.06, top: 3.1 }
  // Front, with the tall sunk panel and the entrance cut out of it.
  wall(k, level, [middle - face, 0.24], [middle + face, 0.24], 13.25, {
    paint: base,
    holes: [
      opening(recess.x, recess.w, recess.low, recess.top, 0.13),
      opening(door.x, door.w, door.low, door.top, 0.5),
    ],
  })
  // Two stacks of lights joined by a white panel between the floors.
  const stacks = both.map((s) => recess.w / 2 + s * 0.45)
  wall(k, level, [middle - recess.w / 2, 0.37], [middle + recess.w / 2, 0.37], recess.top, {
    base: recess.low,
    holes: stacks.map((x) => opening(x, 0.64, 4.87, 8.62)),
    draw: (w) => {
      for (const x of stacks) {
        light(k, x, 4.87, 0.64, 2.12, -0.09, 1, [2, 3], x)
        light(k, x, 7.43, 0.64, 1.19, -0.09, 1, [0, 3], x + 1)
        k.box(x, 7.21, -0.055, 0.64, 0.45, 0.09, white)
      }
      k.box(w / 2, 4.84, -0.01, w - 0.36, 0.07, 0.13, 'stone:#8d7a69')
      // Soldier course over both.
      for (let i = 0; i < 23; i++)
        k.box(w / 2 - 0.88 + i * 0.08, 8.74, 0.002, 0.066, 0.215, 0.012, i % 3 ? '#7c4c3b' : '#6e4437')
      k.at(w / 2, 11.43, 0, 0, () => clock(k))
    },
  })
  const ring = towerRing()
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    if (i === ring.length - 1) return // the front
    const side = Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) > 2
    const panes = [2.0, 2.75, 3.5].map((t) => (q[1] > p[1] ? 0.24 + t - p[1] : p[1] - 0.24 - t))
    wall(k, level, p, q, 13.25, {
      base: roofs,
      holes: side ? panes.map((x) => opening(x, 0.42, 11.8, 12.24)) : [],
      draw: (w) => {
        if (!side) return
        for (const x of panes) light(k, x, 11.8, 0.42, 0.44, -0.08, 1, [0, 1], x)
        k.box(panes[1], 11.75, 0.02, 2.02, 0.1, 0.14, '#cfcdbf')
        pipe(k, q[1] > p[1] ? w - 0.5 : 0.5, 13, rangeTop - 0.1)
      },
    })
  })
  // Pale capping of moulded blocks with a row of small sunk squares.
  const cap = towerRing(0.03)
  cap.forEach((p, i) => {
    const q = cap[(i + 1) % cap.length]
    wall(k, level, p, q, towerTop, {
      base: 13.25,
      paint: () => concrete,
      draw: (w) => {
        k.box(w / 2, towerTop - 0.09, -0.12, w + 0.05, 0.18, 0.3, '#c9c7b8')
        k.box(w / 2, 13.29, -0.02, w + 0.02, 0.08, 0.07, '#b9b7a8')
        if (w < 1) return
        const n = Math.floor(w / 0.18)
        for (let j = 0; j < n; j++)
          k.box(w / 2 + (j - (n - 1) / 2) * 0.18, 13.71, 0.002, 0.06, 0.09, 0.012, '#77766a')
        for (let x = 0.3; x < w; x += 0.6) k.box(x, 13.47, 0.002, 0.01, 0.3, 0.008, '#9a9888')
        k.box(w / 2, 13.62, 0.002, w, 0.012, 0.008, '#9a9888')
      },
    })
  })
  slab(k, [middle - 2.4, middle + 2.4, 0.4, 5.2], 13.2, felt)
  for (const s of both)
    slab(
      k,
      s < 0 ? [middle - 2.62, middle - 2.4, 0.5, 5.1] : [middle + 2.4, middle + 2.62, 0.5, 5.1],
      13.2,
      felt
    )
  // Flagpole and aerial.
  k.cyl(middle, 15.95, -2.6, 0.035, 0.055, 5.5, '#eceae4', 8)
  k.ball(middle, 18.74, -2.6, 0.07, 0.05, 0.07, '#eceae4')
  k.cyl(middle + 1.72, 15.25, -3, 0.025, 0.025, 4.1, 'metal:#8b8f91', 6)
  for (const [y, long, n] of [
    [17.25, 2.5, 10],
    [16.1, 2.1, 6],
  ]) {
    k.box(middle + 1.72, y, -3, long, 0.028, 0.028, 'metal:#8b8f91')
    for (let i = 0; i < n; i++)
      k.box(
        middle + 1.72 + (i / (n - 1) - 0.5) * (long - 0.1),
        y + 0.02,
        -3,
        0.012,
        0.012,
        0.5,
        'metal:#8b8f91'
      )
  }
  // Splayed concrete jambs from 1937 with the later glazed doors between them.
  k.at(middle, 0, -0.24, 0, () => {
    const h = 3.1 - floor
    for (const s of both) {
      k.at(0, floor, 0, 0, () => jamb(k, s, 0.98, 1.52, h, 0.05, 0.46, '#c3c1b7'))
    }
    k.box(0, 2.98, -0.24, 2.14, 0.24, 0.5, '#a9a79d')
    k.box(0, floor + 0.005, -0.2, 2.2, 0.03, 0.62, 'metal:#5f6263')
    k.box(0, floor + h / 2, -0.48, 2.04, h, 0.04, 'glass:#2a333b')
    for (const x of [-0.98, -0.47, 0, 0.47, 0.98])
      k.box(x, floor + h / 2, -0.43, 0.06, h, 0.07, 'metal:#33373a')
    for (const y of [floor + 0.09, floor + 2.12, 2.84]) k.box(0, y, -0.425, 2.02, 0.08, 0.06, 'metal:#33373a')
    for (const s of both) {
      k.box(s * 0.09, floor + 1.05, -0.36, 0.028, 0.5, 0.035, 'metal:#b7babb')
      k.box(s * 0.24, floor + 1.45, -0.4, 0.21, 0.3, 0.008, '#e6e5df')
    }
  })
}

/** Dark-edged canopy with a slatted underside on two larch posts. */
function canopy(k: Kit, level: number) {
  const at = middle + 0.05,
    top = 3.84,
    [a, b] = [-0.02, 5.5]
  k.box(at, top - 0.08, (a + b) / 2, 4.94, 0.16, b - a, 'metal:#4a4a47')
  k.box(at, top - 0.012, (a + b) / 2, 5.02, 0.05, b - a + 0.06, 'metal:#5b5b57')
  for (let i = 0; i < 40; i++)
    k.box(
      at - 2.36 + (i * 4.72) / 39,
      top - 0.195,
      (a + b) / 2,
      0.072,
      0.05,
      b - a - 0.1,
      i % 3 ? '#775237' : '#84603f'
    )
  k.cyl(at, top - 0.226, 3.4, 0.24, 0.24, 0.03, '#e9dcbd', 16)
  for (const spot of posts) {
    const foot = ground(k, spot, level) - 0.05
    k.cyl(spot[0], (top - 0.2 + foot) / 2, 5.05, 0.098, 0.098, top - 0.2 - foot, '#a07a4a', 12)
    k.cyl(spot[0], foot + 0.1, 5.05, 0.115, 0.115, 0.14, 'metal:#5b5b57', 12)
  }
}

/** Entrance bay of one school: door under a thin slab between splayed white jambs. */
function entrance(k: Kit, level: number, side: 1 | -1) {
  const at = middle + side * entry.e,
    z = front - 0.3,
    down = side > 0 ? 0 : -drop
  const floor = Math.max(ground(k, [at, z - 0.5], level) + 0.05, 0.12)
  const single = (e: number, w: number, cols: number, low: number, top: number): Group => ({
    at: entry.half + e,
    lights: [[w, cols]],
    low,
    top,
  })
  const windows = [
    ...both.flatMap((s) => [
      single(s * 2.1, 0.56, 1, 1.32 + (side < 0 ? 0.25 : 0), 3.1 - down),
      single(s * 2.1, 0.56, 1, 4.94 - down, 6.73 - down),
    ]),
    single(0, 1.13, 2, 4.94 - down, 6.73 - down),
  ]
  const door = opening(entry.half, 1.02, floor - 0.05, floor + 2.82, 0.32)
  parapet(
    k,
    level,
    at,
    entry.half,
    8.45 - down,
    rangeTop - (side > 0 ? drop : 0),
    z,
    [...windows.map(groupHole), door],
    side > 0 ? lower : base,
    (w) => {
      windows.forEach((g, i) => paintGroup(k, g, i))
      k.at(w / 2, floor, 0, 0, () => {
        for (const s of both) {
          jamb(k, s, 0.49, 1.29, 2.94, 0.2, 0.18, '#e3e2da')
        }
        k.box(0, 2.88, 0, 1.7, 0.13, 0.36, '#dcdbd1')
        k.box(0, 3.0, 0.13, 3.55, 0.13, 0.62, '#dddcd3')
        k.box(0, 3.09, 0.14, 3.62, 0.06, 0.68, 'metal:#8e9294')
        k.box(0, -0.03, 0.12, 1.9, 0.1, 0.62, '#a3a098')
        k.box(0, 1.4, -0.2, 1.02, 2.8, 0.06, '#4b5557')
        for (const [y, h] of [
          [2.42, 0.42],
          [1.5, 0.92],
          [0.6, 0.66],
        ])
          k.box(0, y, -0.165, 0.74, h, 0.02, y > 1.2 ? 'glass:#39454f' : '#414a4c')
        k.box(0.37, 1.08, -0.14, 0.04, 0.2, 0.05, 'metal:#b7babb')
      })
      lamp(k, w - 1.05, 3.95 - down)
    }
  )
}

function centre(k: Kit, level: number) {
  const floor = ground(k, [middle, -0.4], level) + 0.045
  tower(k, level, floor)
  // Wings of the main bay stand a brick length in front of the tower.
  for (const s of both) {
    const [a, b] = s < 0 ? [middle - 6.25, middle - 1.88] : [middle + 1.88, middle + 6.25]
    const at = middle + s * 3.93 - a
    const windows: Group[] = [
      { at, lights: [[1.33, 2]], low: 1.17, top: 3.35 },
      { at, lights: [[1.33, 2]], low: 4.86, top: 7.05 },
    ]
    parapet(k, level, (a + b) / 2, (b - a) / 2, bayTop, 7.7, 0, windows.map(groupHole), base, () => {
      windows.forEach((g, i) => paintGroup(k, g, i + s))
      lamp(k, at + 0.25 * s, 4)
      pipe(k, middle + s * 5.55 - a, 7.25, floor - 0.12)
    })
  }
  canopy(k, level)
}

/** Low steel hoops for bicycles beneath the eastern classrooms. */
function cycleStands(k: Kit, level: number) {
  const steel = 'metal:#c3c7c8'
  for (let i = 0; i < 17; i++) {
    const s = 72.6 + i * 0.8
    const foot = ground(k, [s, -0.1], level) - 0.04,
      top = foot + 0.8
    for (const z of [-0.12, -0.72])
      k.cyl(s, (foot + top - 0.12) / 2, z, 0.024, 0.024, top - 0.12 - foot, steel, 6)
    k.rod(s, top - 0.13, -0.12, s, top, -0.25, 0.024, steel, 6)
    k.rod(s, top, -0.25, s, top, -0.59, 0.024, steel, 6)
    k.rod(s, top, -0.59, s, top - 0.13, -0.72, 0.024, steel, 6)
  }
}

/** Glazed corridor behind the range, open to view at its east end. */
function corridorEnd(k: Kit, level: number) {
  wall(k, level, [eastEnd, back], [eastEnd, 9.8], 6.3, {
    paint: () => coat('render:#e6e5dc'),
    draw: (w) => {
      k.box(w / 2, 6.2, 0.04, w + 0.2, 0.26, 0.42, 'metal:#5e6566')
      light(k, w / 2, 4.75, w - 0.24, 1.2, 0.02, 3, [1, 2], 0)
      k.box(w / 2, 3.58, 0.03, w, 0.3, 0.16, 'metal:#3f4547')
      const foot = ground(k, [eastEnd + 0.3, 9], level)
      for (const s of both) light(k, w / 2 + s * 0.36, foot + 0.95, 0.7, 2.3 - foot, 0.02, 1, [0, 4], 5)
      k.box(w / 2, foot + 0.5, 0.05, 1.42, 0.86, 0.05, '#dedcd2')
      k.box(w / 2, foot + 1.6, 0.05, 0.05, 3.1 - foot, 0.09, white)
    },
  })
}

// Everything behind the front, from the survey: west, east, south and north
// edges and the height of the roof. The openings are estimates by type.
const day = (from: number, to: number, low: number, top: number, each?: number) => ({
  from,
  to,
  low,
  top,
  each,
})
const two = (from: number, to: number) => [day(from, to, 1.1, 3.1), day(from, to, 4.4, 5.85)]
export const rear: Block[] = [
  {
    at: [3.7, eastEnd, back, 9.8],
    top: 6.3,
    own: ['s', 'e'],
    glazed: {
      n: [...two(4.6, 12.4), ...two(26, 47), ...two(63, 83.6), day(97.4, 106.4, 4.4, 5.85)],
    },
  },
  // Large hall and kitchens of the west side.
  {
    at: [-8.6, 3.7, 6.5, 33],
    top: 7.8,
    glazed: {
      // Three high lights towards the road, like those of the long side.
      s: [-7.2, -4.4, -1.6].map((s) => ({ ...day(s, s + 1.9, 3.5, 6.7, 1.9), cols: 3, rows: 5 })),
      w: [9, 13.8, 18.6, 23.4, 28.2].map((t) => ({ ...day(t, t + 2.9, 3.5, 6.7, 1.45), rows: 5 })),
    },
  },
  {
    at: [-11, 11.3, 33, 43.7],
    top: 7.8,
    glazed: { w: two(35, 42), n: [day(-9.6, 3, 4.4, 5.85)], s: [day(5.2, 10.2, 4.4, 5.85)] },
  },
  { at: [13.2, 22.2, 9.8, 44.3], top: 6.6, glazed: { w: two(12, 31.6), e: [day(11.5, 42.8, 4.4, 5.85)] } },
  { at: [19.4, 21.2, 12.5, 15.3], top: 8.1 },
  { at: [22.2, 25, 9.8, 44.3], top: 3.1, glazed: { e: [day(11.5, 42.8, 1, 2.75)] } },
  { at: [84.4, 86.7, 9.8, 44.3], top: 3, glazed: { w: [day(11.5, 42.8, 1, 2.7)] } },
  { at: [86.7, 96.2, 9.8, 44.3], top: 6.05, glazed: { w: [day(11.5, 42.8, 3.9, 5.5)], e: two(29, 40.5) } },
  { at: [87.4, 90.4, 12, 15.4], top: 7.4 },
  // Later wing in brighter brick beside the car park.
  { at: [96.2, 104.8, 9.8, 27], top: 4.1, wall: orange, own: ['e'], trim: 'metal:#454c4c' },
  { at: [4.5, 21.7, 44.3, 53.2], top: 3.65, glazed: { n: [day(6, 20, 1.3, 2.9)] } },
  { at: [21.7, 37.6, 44.3, 52.6], top: 8.25, glazed: { n: two(23, 36.4), s: [day(26, 36.4, 4.4, 5.85)] } },
  { at: [37.6, 50, 44.3, 53.2], top: 4.65, glazed: { s: [day(38.6, 49, 1.1, 3.1)] } },
  { at: [50, 58.5, 44.3, 53.2], top: 3.75 },
  { at: [58.5, 71, 44.3, 53.2], top: 4.35, glazed: { s: [day(63, 70, 1.1, 3.1)] } },
  { at: [71, 87, 44.3, 52.6], top: 7.95, glazed: { n: two(72.4, 85.6), s: [day(72.4, 83.4, 4.4, 5.85)] } },
  {
    at: [87, 102.7, 42, 53.2],
    top: 4.45,
    wall: orange,
    glazed: { e: [day(43.4, 45.6, 1.1, 2.7, 1.1)], n: [day(89, 100, 1.1, 2.9)] },
    trim: 'metal:#454c4c',
  },
  // Radegund Hall, by Haysom Ward Miller, 2013.
  { at: [50.6, 61.9, 9.8, 44.3], top: 7.45, own: ['w'], roof: '#9b9d9c', trim: 'metal:#555b5d' },
]

// https://cambridge2000.com/cambridge2000/html/2014/P41519009.html shows the
// inside: a glazed west wall behind timber posts, closed by brick to the east.
function radegundHall(k: Kit, level: number) {
  const [s, t0, t1] = [50.6, 9.8, 44.3]
  wall(k, level, [s, t1], [s, t0], 8.3, {
    draw: (w) => {
      const n = 10,
        each = (w - 1.2) / n
      k.box(w / 2, 3.95, 0.01, w - 1.1, 7.1, 0.05, 'glass:#34424c')
      for (let i = 0; i <= n; i++) k.box(0.6 + i * each, 3.95, 0.06, 0.1, 7.1, 0.1, 'metal:#3b4144')
      for (let i = 0; i < n; i++) k.box(0.6 + (i + 0.5) * each, 5.2, 0.05, 0.07, 4.6, 0.07, 'metal:#3b4144')
      for (const y of [2.75, 5.1]) k.box(w / 2, y, 0.06, w - 1.1, 0.1, 0.09, 'metal:#3b4144')
      for (let i = 0; i < n; i += 2) k.box(0.6 + (i + 0.5) * each, 1.6, 0.06, each - 0.3, 2.2, 0.08, '#c49b66')
      for (let i = 0; i < n; i += 2)
        for (const o of both)
          k.box(0.6 + (i + 0.5) * each + o * each * 0.22, 1.55, 0.09, each * 0.36, 1.9, 0.05, 'glass:#34424c')
    },
  })
  k.box(s - 1.1, 8.3, -(t0 + t1) / 2 - 0.4, 2.9, 0.3, t1 - t0 - 1.2, 'metal:#5b6163')
  k.box(s - 1.1, 8.12, -(t0 + t1) / 2 - 0.4, 2.7, 0.07, t1 - t0 - 1.4, '#a67c50')
  for (let i = 0; i < 11; i++) {
    const t = t0 + 1.6 + i * 3.1
    const foot = ground(k, [s - 2.1, t], level) - 0.1
    k.box(s - 2.1, (8.1 + foot) / 2, -t, 0.14, 8.1 - foot, 0.22, '#9c8a72')
  }
  wall(k, level, [s + 0.35, t0], [s + 0.35, t1], 8.3, { base: 7.3 })
  slab(k, [s, s + 0.35, t0, t1], 8.3, 'metal:#5b6163')
  // Low rooflights across the hall.
  for (let i = 0; i < 7; i++) {
    const t = 13.5 + i * 4.2
    k.box(56.4, 7.5, -t, 8.4, 0.24, 1.1, 'metal:#c1c5c6')
    k.box(56.4, 7.64, -t, 8, 0.03, 0.8, 'glass:#71828b')
  }
}

/** Open porch and the end of the later east wing, seen from the service road. */
function eastWing(k: Kit, level: number) {
  const s = 104.8,
    top = 4.1
  const parts: [number, number, number][] = [
    [9.8, 15.4, 0],
    [22.4, 27, 0],
  ]
  for (const [a, b] of parts)
    wall(k, level, [s, a], [s, b], top - 0.1, {
      paint: () => orange,
      holes: a > 20 ? [opening(1.5, 1.5, 1.2, 2.95)] : [],
      draw: () => {
        if (a > 20) paintGroup(k, { at: 1.5, lights: [[1.5, 3]], low: 1.2, top: 2.95 }, 3)
      },
    })
  // Recess with dark brick at the back.
  wall(k, level, [s, 15.4], [s - 3, 15.4], top - 0.4, { paint: () => orange })
  wall(k, level, [s - 3, 22.4], [s, 22.4], top - 0.4, { paint: () => orange })
  wall(k, level, [s - 3, 15.4], [s - 3, 22.4], top - 0.4, {
    paint: () => plinth,
    draw: (w) => {
      const foot = ground(k, [s - 2.6, 19], level)
      k.box(w / 2, foot + 1.1, 0.03, 1.8, 2.2, 0.08, white)
      for (const o of both) k.box(w / 2 + o * 0.43, foot + 1.12, 0.06, 0.7, 2, 0.05, 'glass:#39454f')
    },
  })
  k.box(s - 1.5, top - 0.46, -18.9, 3, 0.1, 7, '#8f8b80')
  k.box(s - 0.12, top - 0.55, -18.9, 0.26, 0.42, 7, 'metal:#3f4547')
  wall(k, level, [s, 15.4], [s, 22.4], top - 0.1, { base: top - 0.42, paint: () => orange })
  k.box(s - 0.08, top - 0.07, -18.4, 0.3, 0.14, 17.3, 'metal:#454c4c')
}

const model: BuildingDetail = {
  id: 'w44023552',
  name: 'Coleridge Community College',
  aliases: ['Radegund Hall', 'Coleridge College Arts and Music Building'],
  view: [2372.7, 1308.4, 2377.5, 1280.2, 5.2],
  mass(k, site) {
    const level = foundationLevel(site)
    onPlan(k, () => {
      ranges(k, level)
      centre(k, level)
      entrance(k, level, 1)
      entrance(k, level, -1)
      cycleStands(k, level)
      corridorEnd(k, level)
      massing(k, level, rear)
      radegundHall(k, level)
      eastWing(k, level)
      // Tarmac under the canopy and along the foot of the front.
      paving(
        k,
        [
          [middle - 3.4, -6],
          [middle + 3.4, -6],
          [middle + 3.4, 0.5],
          [middle - 3.4, 0.5],
        ],
        'asphalt:#8b8985'
      )
      for (const [a, b] of [
        [1, middle - 3.4],
        [middle + 3.4, 107.6],
      ])
        paving(
          k,
          [
            [a, -1.4],
            [b, -1.4],
            [b, 1.4],
            [a, 1.4],
          ],
          'asphalt:#8b8985'
        )
      // Path inside the bow-topped railings and the yard beside the east wing,
      // up to its porch, in the view of 2015.
      for (const part of [
        [
          [109.5, -17.8],
          [112.8, -17.8],
          [118.8, -11.5],
          [117.1, -9.9],
        ],
        [
          [117.1, -9.9],
          [118.8, -11.5],
          [119.2, -1.4],
          [116.2, -1.4],
        ],
        [
          [107.6, -1.4],
          [119.2, -1.4],
          [119.5, 9.8],
          [107.6, 9.8],
        ],
        [
          [104.8, 9.8],
          [119.5, 9.8],
          [119.7, 27],
          [104.8, 27],
        ],
        [
          [101.8, 15.4],
          [104.8, 15.4],
          [104.8, 22.4],
          [101.8, 22.4],
        ],
      ] satisfies Spot[][])
        paving(k, part, 'asphalt:#8b8985')
    })
    coleridgeFrontage(k, level)
    return true
  },
}
export default model
