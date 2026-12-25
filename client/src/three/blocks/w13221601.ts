import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  course,
  creeper,
  crested,
  doorSteps,
  eared,
  flat,
  flatArch,
  framed,
  gabled,
  gault,
  georgian,
  greyed,
  ketton,
  lead,
  ledge,
  lightSash,
  oakDoors,
  patches,
  slate,
  stack,
  stained,
  wall,
  weathered,
  type Hole,
} from '../regional/downingEast'
import { sheet } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// East Range of Downing College. William Wilkins, 1807 to 1821, with the north block
// by E. M. Barry, 1873 to 1876. Grade I. Ketton stone to the quad and Gault brick behind.
// https://www.british-history.ac.uk/rchme/cambs/pp58-61
// https://britishlistedbuildings.co.uk/101125517-downing-college-east-and-west-range-including-the-hall-and-masters-lodge-cambridge
// Bays, doors, steps, mouldings and creeper: The wub, 7 September 2013,
//   https://commons.wikimedia.org/wiki/File:Downing_College,_Cambridge_-_East_Range.JPG
// Whole front and stacks: https://www.cambridge2000.com/cambridge2000/html/0004/P4050446.html
// Heights and the low yard behind: Environment Agency 1 m lidar.
// Estimated: every window at the back and on the north end, and the yard doors.
const foot = -0.35
const paving = 'flags:#b9b2a4',
  felt = 'matte:#6d6f6e'

/** X of each part along the quad front. */
const barry: Vec2 = [0, 29.89],
  lodge: Vec2 = [34.06, 52.09],
  wilkins: Vec2 = [55.86, 84.3],
  wing: Vec2 = [82.4, 91.55]
const bays = (first: number, pitch: number, n: number) => Array.from({ length: n }, (_, i) => first + i * pitch)

/** Stone courses along a front, and round its corners when it stands forward. */
type Course = [low: number, high: number, out: number, finish: string]
const architrave: Course[] = [
  [7.7, 7.93, 0.03, ketton],
  [7.93, 8.17, 0.05, ketton],
  [8.17, 8.4, 0.07, ketton],
  [8.4, 8.47, 0.13, greyed],
]
const cornice = (top: number): Course[] => [
  [top - 0.38, top - 0.28, 0.13, ketton],
  [top - 0.28, top - 0.08, 0.42, ketton],
  [top - 0.08, top, 0.48, weathered],
]
const courses = (k: Kit, w: number, list: Course[], left: number, right: number) =>
  list.forEach(([low, high, out, finish]) => course(k, w, [low, high], out, finish, [left * out, right * out]))

/** Plinth in rendered stone, left open where the doors reach down through it. */
function plinth(k: Kit, w: number, doors: Hole[], ends: Vec2 = [0.05, 0.05]) {
  let left = -ends[0]
  for (const right of [...doors.map((o) => o.x), w + ends[1]]) {
    const gap = right > w ? 0 : 0.92
    block(k, [left, right - gap], [-0.05, 0.05], [foot, 0.75], stained)
    left = right + gap
  }
}

/** One stone front with a ground and a first floor of six over six sashes. */
function front(
  k: Kit,
  p: Vec2,
  q: Vec2,
  top: number,
  {
    at,
    doors,
    light = 1.15,
    order,
    finish = ketton,
  }: { at: number[]; doors: number[]; light?: number; order: Course[]; finish?: string }
) {
  const lower = at.map(
      (x, i): Hole =>
        doors.includes(i)
          ? { x, w: 1.35, sill: 0.36, head: 3.42, depth: 0.24 }
          : { x, w: light, sill: 0.95, head: 3.4 }
    ),
    upper = at.map((x): Hole => ({ x, w: light, sill: 4.95, head: 7.2 })),
    holes = [...lower, ...upper]
  wall(k, p, q, [foot, top - 0.1], finish, holes, (w) => {
    lower.forEach((o, i) => {
      if (!doors.includes(i)) return georgian(k, o)
      oakDoors(k, o)
      eared(k, o)
      doorSteps(k, o.x, o.sill)
    })
    upper.forEach((o, i) => {
      georgian(k, o)
      ledge(k, o)
      if (doors.includes(i) && order.length > 3) eared(k, o, o.sill, 0.17)
    })
    plinth(
      k,
      w,
      lower.filter((_, i) => doors.includes(i))
    )
    courses(k, w, order, 1, 1)
    patches(k, w, [0.8, 7.6], holes, Math.round(w * 1.5), Math.round(p[0] * 7) + 11)
  })
}

/** Recessed bay with a door between two blocks. */
function link(k: Kit, p: Vec2, q: Vec2) {
  const mid = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2,
    door: Hole = { x: mid, w: 1.25, sill: 0.51, head: 3.35, depth: 0.24 },
    light: Hole = { x: mid, w: 1, sill: 5.45, head: 7 }
  wall(k, p, q, [foot, 8.2], ketton, [door, light], (w) => {
    oakDoors(k, door)
    eared(k, door)
    doorSteps(k, door.x, door.sill, 3, 1.7)
    georgian(k, light)
    ledge(k, light)
    eared(k, light, light.sill, 0.15)
    plinth(k, w, [door], [0, 0])
    courses(k, w, cornice(8.3), 0, 0)
    patches(k, w, [0.8, 7.7], [door, light], 7, Math.round(p[0]))
    // Parapet before the low roof
    block(k, [0, w], [-0.4, -0.03], [7.1, 8.26], greyed)
  })
}

/** Short stone side of a block that stands forward of its neighbour. */
function side(k: Kit, p: Vec2, q: Vec2, top: number, order: Course[]) {
  wall(k, p, q, [foot, top - 0.1], ketton, [], (w) => {
    block(k, [0, w], [-0.05, 0.05], [foot, 0.75], stained)
    courses(k, w, order, 0, 0)
  })
}

/** Brick wall with sashes in flat arches, and a gutter along its top. */
function back(
  k: Kit,
  p: Vec2,
  q: Vec2,
  top: number,
  at: number[],
  { low = foot, ground = true, upper = true, doors = [] as number[], light = 1.05 } = {}
) {
  const holes: Hole[] = at.flatMap((x, i) => [
    ...(ground
      ? [
          doors.includes(i)
            ? { x, w: 1.15, sill: 0.17, head: 2.85, depth: 0.2 }
            : { x, w: light, sill: 1, head: 2.9 },
        ]
      : []),
    ...(upper ? [{ x, w: light, sill: 4.95, head: 6.85 }] : []),
  ])
  wall(k, p, q, [low, top], gault, holes, (w) => {
    for (const o of holes) {
      flatArch(k, o)
      if (o.sill > 0.5) {
        lightSash(k, o)
        ledge(k, o, greyed)
        continue
      }
      oakDoors(k, o, 'matte:#46554d')
      k.box(o.x, 0.07, 0.12, 1.5, 0.18, 0.36, greyed)
    }
    k.box(w / 2, top - 0.05, 0.07, w, 0.12, 0.16, 'metal:#4b4e4e')
  })
}

function quadFront(k: Kit, ring: Vec2[]) {
  const full = [...architrave, ...cornice(9.2)],
    plain: Course[] = [
      [8.5, 8.62, 0.12, ketton],
      [8.62, 8.9, 0.4, greyed],
      [8.9, 9, 0.46, weathered],
    ]
  front(k, ring[32], ring[0], 9.2, { at: bays(1.75, 3.66, 8), doors: [2, 5], order: full })
  link(k, ring[1], ring[2])
  front(k, ring[3], ring[4], 9, {
    at: bays(2.4, 3.3, 5),
    doors: [2],
    light: 1.05,
    order: plain,
    finish: greyed,
  })
  link(k, ring[5], ring[6])
  const end: Vec2 = [wilkins[1], -0.2]
  front(k, ring[7], end, 9.2, { at: bays(2.1, 3.46, 8), doors: [2, 5], order: full })

  for (const [a, b, top, order] of [
    [31, 32, 9.2, full],
    [0, 1, 9.2, full],
    [2, 3, 9, plain],
    [4, 5, 9, plain],
    [6, 7, 9.2, full],
  ] as [number, number, number, Course[]][])
    side(k, ring[a], ring[b], top, order)

  // Wisteria on the two southern bays of the East Lodge
  const [x, z] = ring[3]
  k.at(x, 0, z, 0, () =>
    creeper(k, [10.9, 17.2], [0.1, 4.7], '#93a93e', 260, 77, [
      { x: 12.3, w: 1.05, sill: 0.95, head: 3.4 },
      { x: 15.6, w: 1.05, sill: 0.95, head: 3.4 },
    ])
  )

  // Screen to the Master's Lodge: a tall sash above steps, and a blind panel
  const sash: Hole = { x: 2.7, w: 1.15, sill: 0.51, head: 3.6 },
    blind: Hole = { x: 2.7, w: 1.1, sill: 4.95, head: 7.1, depth: 0.09 }
  wall(k, end, ring[8], [foot, 8.5], ketton, [sash, blind], (w) => {
    georgian(k, sash)
    eared(k, sash, sash.sill, 0.17)
    doorSteps(k, sash.x, 0.46, 3, 1.7)
    k.box(blind.x, 6.025, -0.1, 1.1, 2.15, 0.04, greyed)
    ledge(k, blind)
    plinth(k, w, [sash], [0, 0])
    courses(k, w, cornice(8.6), 0, 0)
    patches(k, w, [0.8, 8], [sash, blind], 12, 5)
    block(k, [0, w], [-0.4, -0.03], [4.9, 8.56], greyed)
  })
}

function roofs(k: Kit) {
  // Barry's block: slate slopes round a lead top with two sunk wells
  const [, r] = barry
  const crest = crested(k, [0, r], [-16.55, -0.05], [9.15, 10.2], 3.3)
  const [l, t, f, b] = [crest[0][0], crest[1][0], crest[0][2], crest[2][2]]
  const wells: Vec2[] = [
      [5.2, 12.6],
      [17.2, 24.6],
    ],
    [front, rear] = [-5.4, -11.6]
  flat(k, [l, t], [front, f], 10.2, lead)
  flat(k, [l, t], [b, rear], 10.2, lead)
  for (const [from, to] of [
    [l, wells[0][0]],
    [wells[0][1], wells[1][0]],
    [wells[1][1], t],
  ])
    flat(k, [from, to], [rear, front], 10.2, lead)
  for (const [from, to] of wells) {
    flat(k, [from, to], [rear, front], 8.75, felt)
    // The four sides of a well face inwards.
    const c: Vec2[] = [
      [from, front],
      [to, front],
      [to, rear],
      [from, rear],
    ]
    c.forEach((p, i) => wall(k, c[(i + 1) % 4], p, [8.75, 10.2], slate))
  }
  // Lead over the strip on the north end and between the rear wings
  flat(k, [-3.25, 0], [-18.65, -2.95], 8.88, lead)
  flat(k, [0, 28], [-18.3, -16.5], 8.88, lead)
  wall(k, [0, -16.55], [0, -3], [8.8, 9.16], gault)
  wall(k, [28, -16.55], [0, -16.55], [8.8, 9.16], gault)
  for (const [from, to] of [
    [-0.5, 6.45],
    [21.13, 28.1],
  ]) {
    const mid = (from + to) / 2,
      [e, h, z] = [9, 9.95, -21.8]
    sheet(
      k,
      [
        [from, e, z],
        [from, e, -16.6],
        [mid, h, -14],
        [mid, h, z + 2.6],
      ],
      slate
    )
    sheet(
      k,
      [
        [to, e, -16.6],
        [to, e, z],
        [mid, h, z + 2.6],
        [mid, h, -14],
      ],
      slate
    )
    sheet(
      k,
      [
        [to, e, z],
        [from, e, z],
        [mid, h, z + 2.6],
      ],
      slate
    )
    k.rod(mid, h, z + 2.6, mid, h, -14, 0.07, lead, 5)
  }

  // Low links, with the taller blocks standing above them
  flat(k, [r, lodge[0]], [-16.5, -1.5], 7.6, lead)
  flat(k, [lodge[1], wilkins[0] + 0.05], [-16.4, -1.7], 7.2, lead)
  flat(k, [49.75, 56.15], [-24.1, -16.4], 7.2, felt)
  for (const [p, q, low, high] of [
    [[r, -1.6], [r, -16.55], 7.5, 9.16],
    [[lodge[0], -16.4], [lodge[0], -1.3], 7.5, 9.02],
    [[lodge[1], -1.8], [lodge[1], -16.4], 7.1, 9.02],
    [[wilkins[0], -10.9], [wilkins[0], -1.6], 7.1, 9.16],
  ] as [Vec2, Vec2, number, number][])
    wall(k, p, q, [low, high], gault)
  const top = crested(k, lodge, [-16.4, -0.05], [9, 10.2], 3.5)
  flat(k, [top[0][0], top[1][0]], [top[2][2], top[0][2]], 10.2, lead)

  // Wilkins's block has a gable at each end, coped in stone.
  const [from, to] = wilkins,
    [near, far] = [-0.15, -10.95],
    ridge = 10.8,
    mid = (near + far) / 2
  gabled(k, wilkins, [far, near], [9.15, ridge], slate)
  sheet(
    k,
    [
      [from, 9.15, far],
      [from, 9.15, near],
      [from, ridge, mid],
    ],
    gault
  )
  sheet(
    k,
    [
      [to, 9.15, near],
      [to, 9.15, far],
      [to, ridge, mid],
    ],
    gault
  )
  for (const x of [from + 0.1, to - 0.1])
    for (const z of [near, far]) k.rod(x, 9.2, z, x, ridge + 0.05, mid, 0.13, weathered, 4)
  wall(k, [to, -0.5], [to, -10.9], [4.9, 9.16], gault)
  flat(k, [to, 91.5], [-9, -0.5], 5, lead)

  // The long wing beside the Master's Lodge
  const [w, e] = wing,
    m = (w + e) / 2
  sheet(
    k,
    [
      [w - 0.2, 7.98, -40.25],
      [w - 0.2, 7.98, -9],
      [m, 9, -9],
      [m, 9, -40.25],
    ],
    slate
  )
  sheet(
    k,
    [
      [e, 7.98, -9],
      [e + 0.9, 7.98, -40.25],
      [m, 9, -40.25],
      [m, 9, -9],
    ],
    slate
  )
  k.rod(m, 9.01, -9, m, 9.01, -40.25, 0.08, lead, 6)
  sheet(
    k,
    [
      [w, 8, -9],
      [e, 8, -9],
      [m, 9, -9],
    ],
    gault
  )
  sheet(
    k,
    [
      [e + 0.75, 7.98, -40.15],
      [w, 7.98, -40.15],
      [m, 9, -40.15],
    ],
    gault
  )

  const broad: Vec2 = [1.8, 0.72],
    slim: Vec2 = [1.05, 0.72]
  for (const [x, z, base, head] of [
    [4.3, -12.9, 9.8, 11.7],
    [5.9, -4.1, 10, 11.8],
    [15, -4.1, 10, 11.9],
    [25.2, -4.1, 10, 11.8],
    [31.2, -7, 7.6, 11.3],
    [35.5, -7, 9.4, 11.5],
    [39.4, -6, 10, 11.6],
    [44.6, -6, 10, 11.6],
    [50.7, -7, 9.4, 11.4],
  ])
    stack(k, [x, z], [base, head], broad, ketton, { cap: weathered })
  for (const [x, head] of [
    [56.7, 12],
    [61, 11.9],
    [65.4, 11.9],
    [71.6, 11.9],
    [76.2, 11.8],
  ])
    stack(k, [x, mid], [10.3, head], slim, greyed, { cap: weathered, pots: 2 })
}

function rear(k: Kit, ring: Vec2[]) {
  // North end: stone returns a short way round the corner.
  side(k, ring[30], ring[31], 9, [[8.8, 9, 0.12, weathered]])
  back(k, ring[29], ring[30], 9, [2.6, 6.2, 9.8, 13.4])
  k.box(ring[30][0], 4.3, ring[30][1] - 0.32, 0.1, 9.3, 0.7, ketton)
  back(k, ring[28], ring[29], 9, [])
  back(k, ring[27], ring[28], 9, [])
  back(k, ring[26], ring[27], 9, [1.9, 5.1])
  back(k, ring[25], ring[26], 9, [])
  back(k, ring[24], ring[25], 9, bays(1.9, 3.7, 4), { doors: [3] })
  back(k, ring[23], ring[24], 9, [])
  back(k, ring[22], ring[23], 9, [1.9, 5.1])
  back(k, ring[21], ring[22], 9, [2.6])
  // Garden front of the East Lodge, then the back of the north link
  const [a, b] = [ring[20], ring[21]],
    along = (u: number): Vec2 => [a[0] - u, a[1] + ((b[1] - a[1]) * u) / (a[0] - b[0])],
    bend = along(a[0] - lodge[0]),
    corner = along(a[0] - barry[1])
  back(k, a, bend, 9, bays(1.3, 2.8, 5), { doors: [2] })
  back(k, bend, corner, 7.75, [2.1])
  back(k, corner, b, 9.05, [])
  back(k, ring[19], ring[20], 7.3, [2.2, 5.4])
  back(k, ring[18], ring[19], 7.3, [1.1, 3.9], { doors: [0] })
  back(k, ring[17], ring[18], 7.3, [])
  wall(k, [56.15, -10.9], ring[17], [3, 7.25], gault)

  // Yard behind Wilkins's block: a long shed, a lean-to and a gate
  const shed = 76.5,
    line = -23.2,
    inner = -18.6
  const vents: Hole[] = [3, 7.4, 11.8, 16.2].map((x) => ({ x, w: 0.95, sill: 1.6, head: 2.7 }))
  wall(k, [shed, ring[16][1]], ring[17], [foot, 3.85], gault, vents, (w) => {
    for (const o of vents) {
      flatArch(k, o)
      ledge(k, o, greyed)
      lightSash(k, o, { across: 2, up: 2 })
    }
    k.box(w / 2, 3.86, -0.08, w, 0.1, 0.34, weathered)
  })
  wall(k, [56.2, inner], [shed, inner], [foot, 2.9], gault)
  wall(k, [shed, inner], [shed, line], [foot, 2.9], gault)
  sheet(
    k,
    [
      [56.2, 2.9, inner],
      [shed, 2.9, inner],
      [shed, 3.8, line],
      [56.2, 3.8, line],
    ],
    slate
  )
  sheet(
    k,
    [
      [shed, 2.9, inner],
      [shed, 2.9, line],
      [shed, 3.8, line],
    ],
    gault
  )
  back(k, [wing[0], -10.9], [56.2, -10.9], 9.1, bays(2.4, 3.46, 7), { low: 2.8, ground: false })
  wall(k, [56.2, -14], [wing[0], -14], [foot, 3.2], gault)
  sheet(
    k,
    [
      [56.2, 3.2, -13.9],
      [wing[0], 3.2, -13.9],
      [wing[0], 4.2, -10.95],
      [56.2, 4.2, -10.95],
    ],
    slate
  )
  flat(k, [56.2, wing[0]], [inner, -14], 0.17, paving)
  flat(k, [shed, wing[0]], [line, inner], 0.17, paving)
  wall(k, ring[16], [shed, ring[16][1]], [foot, 2.4], gault, [], (w) => {
    k.box(w / 2, 2.42, -0.1, w, 0.1, 0.34, weathered)
    for (const s of [-1, 1]) {
      k.box(w / 2 + s * 0.76, 1.15, 0.03, 1.48, 2.1, 0.06, 'matte:#3f4a44')
      k.box(w / 2 + s * 0.76, 1.15, 0.065, 0.03, 2.1, 0.02, 'matte:#2f3833')
    }
  })
  wall(k, [shed, line + 0.02], [wing[0], line + 0.02], [foot, 2.4], gault)

  // Long wing, its two ends and the low wall beyond it
  const far = -40.12,
    [x, z] = ring[15]
  back(k, [x - 0.05, far], ring[16], 8, bays(2.2, 3.2, 5))
  wall(k, ring[16], [wing[0], -9], [2.4, 8], gault)
  wall(k, [wing[0], -9], [wing[1], -9], [4.9, 8.02], gault)
  back(k, ring[9], ring[10], 8, bays(2, 3.2, 4))
  back(k, ring[10], [wing[0], far], 8, [1.9, 4.6])
  const low = 2.5
  for (const [p, q] of [
    [ring[15], [x - 0.05, far]],
    [ring[14], ring[15]],
    [ring[13], ring[14]],
    [ring[12], ring[13]],
    [ring[11], ring[12]],
  ] as [Vec2, Vec2][])
    wall(k, p, q, [foot, low], gault, [], (w) => k.box(w / 2, low, -0.12, w + 0.04, 0.12, 0.36, weathered))
  flat(k, [x, 86.29], [z, far], low - 0.2, felt)
  flat(k, [86.29, 91.86], [z, ring[12][1]], low - 0.2, felt)
}

const model: BuildingDetail = {
  id: 'w13221601',
  name: 'East Range, Downing College',
  aliases: ['Downing College East Range', 'East Lodge, Downing College'],
  view: [481.6, 387, 479.3, 365.2, 4.6],
  wall: ketton,
  roof: slate,
  eaves: 9.1,
  roofRise: 0,
  mass(k, site) {
    // A resurvey falls back to the default building.
    if (site.points.length !== 33) return false
    framed(k, site, 32, (ring) => {
      quadFront(k, ring)
      roofs(k)
      rear(k, ring)
    })
    return true
  },
}
export default model
