import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { dress, gault, red, white } from '../brooksideParts'
import { archRing, gabled, handrails, rubbed, street, town, type Town } from '../brooksideFronts'
import { fringe, stream } from '../brooksideGrounds'
import type { Place } from '../placePainters'
import { pave, sheet, shrub, type P3 } from '../placeParts'
import {
  band,
  canted,
  chimney,
  deep,
  door,
  dormer,
  facing,
  flatArch,
  flight,
  iron,
  lead,
  plain,
  railings,
  range,
  ridged,
  row,
  sash,
  slates,
  wall,
  type Hole,
} from '../trumpingtonFronts'
import { beside, brook, east, gate, west } from './plans/brookside'

// Brookside from Bateman Street to Pemberton Terrace: Nos 2 to 19, the strip
// with the brook, and the front areas.
// Forms, bays, doors and materials: New Town and Glisson Road Conservation Area
// Appraisal, Cambridge City Council, draft of February 2012, and photographs on Wikimedia
// Commons of No. 8 (2021), Nos 3 to 6 (2023), No. 2, and the railings and
// planting beside the road. Heights: Environment Agency 1 m
// survey, December 2019, which also shows most fronts standing 1.5 to 3 m behind
// their mapped outlines. They are drawn there, with the front area before them.
// Estimated: the heights of the storeys, all backs, door colours except those of
// Nos 5 and 8, the exact course and width of the brook, and the planting.
const paving = 'flags:#cfc6b5',
  gravel = 'aggregate:#b9ab8d',
  black = '#1f2225',
  blue = '#24467a',
  green = '#2c463c',
  wine = '#6b2a2c',
  turquoise = '#2f8f98'

/** Both ends of a front moved back from the street. */
const behind = ([a, b]: [Vec2, Vec2], by: number): [Vec2, Vec2] => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: Vec2 = [((b[1] - a[1]) / d) * by, (-(b[0] - a[0]) / d) * by]
  return [
    [a[0] + n[0], a[1] + n[1]],
    [b[0] + n[0], b[1] + n[1]],
  ]
}

// Nos 8 to 12: door on the left and a stone bay from the basement to the first floor.
const tall = (from: number, i: number): Town => ({
  line: [from, from + 6.85],
  size: [9.6, 13, 15.4],
  floor: 1.25,
  door: { x: from + 1.2, paint: [green, black, wine, black, blue][i], reach: 2.1, head: 'canopy' },
  bays: [
    {
      x: from + 4.6,
      size: [1.7, 1, 0.85],
      top: 8.95,
      floors: [
        [0.2, 0.85],
        [2.25, 2.15],
        [6, 2.05],
      ],
    },
  ],
  open: [
    { at: [from + 1.2], y: 6, w: 1.05, h: 2 },
    { at: [from + 1.2, from + 4.6], y: 9.75, w: 1.1, h: 1.8 },
  ],
  bands: [[5.25, gault]],
  dormers: { at: [from + 4.4], wide: 1.9, high: 1.25, kind: 'flat' },
  stacks: [[from + 6.85, 4.6, 0.72, 2.3, 17.3]],
  ends: gault,
  rear: [2.4, 6, 9.6],
})
// Nos 13 and 14: a little lower, with a bay for the two lower floors.
const low = (from: number, i: number): Town => ({
  line: [from, from + 6.25],
  size: [9.6, 11.9, 14],
  floor: 1.2,
  door: { x: from + 1.15, paint: [black, wine][i], reach: 2, head: 'canopy' },
  bays: [
    {
      x: from + 4.25,
      size: [1.6, 0.95, 0.8],
      top: 5.2,
      floors: [
        [0.2, 0.85],
        [2.2, 2.05],
      ],
    },
  ],
  open: [
    { at: [from + 1.2, from + 4.25], y: 5.95, w: 1.1, h: 1.9 },
    { at: [from + 1.2, from + 4.25], y: 9, w: 1.05, h: 1.6 },
  ],
  panes: [2, 1],
  stacks: [[from + 6.25, 4.6, 0.72, 2, 16]],
  ends: gault,
  rear: [2.4, 5.8, 8.9],
})
// Nos 15 and 16: broad houses with their doors side by side.
const wide = (from: number, left: boolean): Town => {
  const at = (u: number) => (left ? from + u : from + 10 - u)
  return {
    line: [from, from + 10],
    size: [9.4, 13, 15.6],
    floor: 1.1,
    door: { x: at(1.35), paint: left ? green : black, reach: 1.8, head: 'pediment' },
    bays: [
      {
        x: at(7.2),
        size: [1.85, 1.1, 0.8],
        top: 8.9,
        floors: [
          [0.2, 0.8],
          [2.15, 2.15],
          [5.9, 2.05],
        ],
      },
    ],
    open: [
      { at: [at(3.9)], y: 2.15, w: 1.1, h: 2.1 },
      { at: [at(1.35), at(3.9)], y: 5.9, w: 1.05, h: 2 },
      { at: [at(1.35), at(3.9), at(7.2)], y: 9.7, w: 1.05, h: 1.8 },
    ],
    dormers: { at: [at(3), at(7.2)], wide: 1.5, high: 1.2, kind: 'flat' },
    stacks: [[left ? from + 10 : from, 4.6, 0.72, 2.3, 17.6]],
    ends: gault,
    rear: [2.4, 5.9, 9.5],
  }
}
// No. 17: brown brick of the early twentieth century behind a parapet.
const georgian: Town = {
  line: [0, 12.3],
  size: [9.2, 12.6, 14.8],
  brick: 'stock:#a98f7c',
  floor: 0.6,
  door: { x: 6.15, wide: 1.5, high: 2.9, paint: black, reach: 1.1, head: 'canopy' },
  open: [
    { at: [1.6, 3.9, 8.4, 10.7], y: 1.75, w: 1.2, h: 2.2 },
    { at: [1.6, 3.9, 6.15, 8.4, 10.7], y: 5.6, w: 1.2, h: 2.2 },
    { at: [1.6, 3.9, 6.15, 8.4, 10.7], y: 9, w: 1.15, h: 1.6 },
  ],
  panes: [4, 3],
  arches: dress,
  roof: 'parapet',
  ends: gault,
  rear: [2, 5.6, 9],
}
function terrace(k: Kit) {
  facing(k, [360.8, 808.7], [368.9, 887.5], () => {
    town(k, georgian)
    town(k, wide(12.3, false))
    town(k, wide(22.3, true))
    for (const [i, x] of [32.3, 38.55].entries()) town(k, low(x, i))
    for (let i = 0; i < 5; i++) town(k, tall(44.8 + i * 6.85, i))
    // Free end to the south, and lower rooms of each house up to the mapped back wall
    range(k, [0, 79.05], [0, -9.6], [deep, 13], gault, 'r', '')
    for (const x of [32.3, 38.55, ...[0, 1, 2, 3, 4].map((i) => 44.8 + i * 6.85)]) {
      const back = -9.55 - (x - 0.2) * 0.034
      range(k, [x, x + 3.3], [-9.6, back], [deep, 7.9], gault, 'rbl')
      facing(k, [x + 3.3, back], [x, back], () => [2.4, 5.6].forEach((y) => plain(k, 1.65, y, 1, 1.6)))
    }
  })
}

// No. 7: five bays with red dressings, tall stacks on both gables and four dormers.
const seven: Town = {
  line: [0, 15.4],
  size: [10.9, 13.3, 17],
  floor: 1.3,
  door: { x: 1.9, wide: 1.6, high: 3.2, paint: black, arch: true, reach: 2.6, head: 'ring' },
  bays: [
    {
      x: 11.6,
      size: [2.3, 1.45, 1],
      top: 5.4,
      floors: [
        [0.2, 0.85],
        [2.3, 2.2],
      ],
    },
  ],
  open: [
    { at: [4.9, 7.7], y: 2.3, w: 1.15, h: 2.2 },
    { at: [1.9, 4.9, 7.7, 10.5, 13.4], y: 6.2, w: 1.15, h: 2.1 },
    { at: [1.9, 4.9, 7.7, 10.5, 13.4], y: 9.8, w: 1.1, h: 1.9 },
  ],
  arches: red,
  bands: [
    [5.5, red],
    [9.1, red],
  ],
  dormers: { at: [2.2, 5.9, 9.6, 13.2], wide: 1.35, high: 1.35, kind: 'gable' },
  stacks: [
    [0.5, 4, 0.9, 3, 19.4],
    [14.9, 4, 0.9, 3, 19.4],
  ],
  ends: gault,
  rear: [2.4, 6.2, 9.8],
}

// No. 6: the tallest house, its bay at the south end, and a low link beside it.
const six: Town = {
  line: [0, 12.7],
  size: [10.2, 14.2, 17.9],
  floor: 1.5,
  door: { x: 2, wide: 1.3, high: 3.1, paint: black, arch: true, reach: 1.7, head: 'ring' },
  bays: [
    {
      x: 10.2,
      size: [1.95, 1.15, 0.9],
      top: 9.7,
      floors: [
        [0.2, 1],
        [2.5, 2.3],
        [6.5, 2.2],
      ],
    },
  ],
  open: [
    { at: [6], y: 2.5, w: 1.25, h: 2.3 },
    { at: [2, 6], y: 6.5, w: 1.2, h: 2.2 },
    { at: [2, 6, 10.2], y: 10.5, w: 1.2, h: 2 },
  ],
  bands: [
    [5.6, dress],
    [13.2, rubbed],
  ],
  dormers: { at: [2.3, 6.3, 10.3], wide: 1.4, high: 1.4, kind: 'gable' },
  stacks: [
    [0.45, 5, 0.8, 2.6, 20],
    [12.25, 2.6, 0.8, 1.7, 20],
    [12.25, 6.6, 0.8, 1.7, 20],
  ],
  ends: rubbed,
  rear: [2.6, 6.6, 10.5],
}
function sixth(k: Kit) {
  facing(
    k,
    ...behind(
      [
        [366.6, 908.2],
        [367.9, 920.9],
      ],
      1.9
    ),
    (w) => {
      town(k, six)
      range(k, [0, w], [0, -10.2], [deep, 14.2], rubbed, 'lr', '')
      k.at(0, 0, -0.9, 0, () => {
        const holes = row([w + 1, w + 2.45], 2.4, 1, 1.7)
        wall(k, [w, w + 3.4], [deep, 5.4], gault, holes)
        for (const o of holes) sash(k, o, { cols: 1, rows: 1, sill: dress })
        band(k, [w, w + 3.4], [5.3, 5.46], 0.06, dress)
        range(k, [w, w + 3.4], [0, -9], [deep, 5.4], gault, 'b')
      })
      // Black spiral stair from the roof of the link
      const [x, z, foot, top] = [w + 1.3, -5, 5.4, 13]
      k.rod(x, foot, z, x, top + 1, z, 0.07, iron, 6)
      for (let i = 0; i < 30; i++) {
        const t = i * 0.42,
          y = foot + 0.25 * (i + 1)
        k.at(x, y, z, t, () => k.box(0.45, 0, 0, 0.9, 0.04, 0.26, iron))
        k.box(x + 0.88 * Math.cos(t), y + 0.5, z - 0.88 * Math.sin(t), 0.025, 1, 0.025, iron)
      }
      k.box(w + 0.7, top, z, 1.5, 0.06, 1.2, iron)
    }
  )
}

// No. 5: three bays under a slated mansard.
const five: Town = {
  line: [0, 10.9],
  size: [8.2, 11.6, 14.3],
  floor: 0.8,
  door: { x: 1.8, wide: 1.25, high: 2.9, paint: turquoise, arch: true, reach: 1.3, head: 'ring' },
  open: [
    { at: [5.45, 8.9], y: 1.9, w: 1.35, h: 1.9 },
    { at: [1.8, 5.45, 8.9], y: 4.95, w: 1.35, h: 2.35, hood: true },
    { at: [1.8, 5.45, 8.9], y: 8.7, w: 1.25, h: 1.65 },
  ],
  panes: [2, 1],
  arches: dress,
  bands: [
    [4.35, dress],
    [8.2, dress],
  ],
  roof: 'none',
}
function fifth(k: Kit) {
  const front: [Vec2, Vec2] = [
    [369.2, 924.1],
    [370.2, 935],
  ]
  facing(k, ...behind(front, 1.5), (w) => {
    town(k, five)
    const back = -8.2
    band(k, [0, w], [11.35, 11.65], 0.32, dress)
    range(k, [0, w], [0, back], [deep, 11.6], gault, 'rbl', '')
    range(k, [0, w], [-0.9, back], [11.6, 14.3], gault, 'rl', '')
    sheet(k, [[0, 11.65, -0.05], [w, 11.65, -0.05], [w, 14.2, -0.95], [0, 14.2, -0.95]], slates) // prettier-ignore
    sheet(k, [[0, 14.2, -0.95], [w, 14.2, -0.95], [w, 14.3, back], [0, 14.3, back]], lead) // prettier-ignore
    range(k, [0, w], [back + 0.05, back], [11.6, 14.3], slates, 'b', '')
    for (const x of [1.8, 5.45, 8.9]) dormer(k, [x, 12.2, -0.2], 1.7, 1.4, 1.1, slates)
    chimney(k, [w - 0.4, -3.9], [0.75, 2.4], [14, 17], gault, 5)
    for (const x of [2.2, 5.5, 8.8])
      facing(k, [w, back], [0, back], () => [2.4, 5.4, 8.7].forEach((y) => plain(k, x, y, 1, 1.6)))
  })
  // Lower rooms along the north side
  facing(k, ...front, () => {
    range(k, [0, 4.9], [-9.7, -16.3], [deep, 6.6], gault, 'rbl')
    range(k, [0, 3], [-16.3, -23.5], [deep, 6.6], gault, 'rbl')
  })
}

// Nos 3 and 4: a pair with a steep gable over a bay at each end and pointed heads.
function gothic(k: Kit) {
  facing(k, [374.2, 935.4], [376.3, 957.5], (w) => {
    const back = -13.2,
      eaves = 8.7,
      top = 13.3,
      slope = (top - eaves) / (-back / 2),
      mid = w / 2
    const lancets = (x: number, y: number, h: number): Hole[] =>
      row([x - 0.52, x + 0.52], y, 0.8, h, { arch: true, d: 0.14 })
    const doors = row([mid - 1.5, mid + 1.5], street + 1.1, 1.15, 2.7, { d: 0.35, arch: true }),
      ends = [4.1, w - 4.1],
      pairs = [
        ...ends.flatMap((x) => lancets(x, 6, 1.95)),
        ...row([mid - 1.5, mid + 1.5], 6, 0.85, 1.7, { arch: true }),
      ],
      low = row([7.7, w - 7.7], 2.1, 1.1, 1.9)
    for (const [a, b] of [
      [0, 2.3],
      [5.9, w - 5.9],
      [w - 2.3, w],
    ])
      wall(k, [a, b], [deep, 5.4], gault, [...doors, ...low].filter((o) => o.x > a && o.x < b)) // prettier-ignore
    wall(k, [0, w], [5.4, eaves], gault, pairs)
    for (const o of pairs) {
      sash(k, o, { cols: 1, rows: 1, sill: dress })
      archRing(k, o, 0.16, dress)
    }
    for (const o of low) {
      sash(k, o, { cols: 1, rows: 1, sill: dress })
      flatArch(k, o, red)
    }
    for (const [i, o] of doors.entries()) {
      door(k, o, [wine, green][i], { over: 0.5, panels: 2 })
      archRing(k, o, 0.24, dress)
      k.at(0, street, 0, 0, () => {
        flight(k, o.x, 1.6, 1.9, 1.1, 6)
        handrails(k, o.x, 0.78, 1.1, 1.9)
      })
    }
    for (const y of [5.42, 8.3]) band(k, [0, w], [y, y + 0.16], 0.05, red)
    band(k, [0, w], [eaves - 0.12, eaves + 0.04], 0.24, dress)
    ridged(k, [0, w], [0.2, back], [eaves, top], slates, gault, back / 2)
    range(k, [0, w], [0, back], [deep, eaves], gault, 'rbl', '')
    for (const x of ends) {
      canted(k, x, [1.8, 1.05, 0.9], [deep, 5.4], dress, [[0.2, 0.8], [2.1, 2]], dress, { cols: 1, rows: 1 }) // prettier-ignore
      const half = 3.1,
        peak = 13.2,
        deepest = -(peak - eaves) / slope
      k.tri([x - half, eaves, 0.06], [x + half, eaves, 0.06], [x, peak, 0.06], gault)
      k.at(0, 0, 0.08, 0, () => {
        for (const o of lancets(x, 9.3, 1.3)) {
          plain(k, o.x, o.y, 0.62, 1.05)
          archRing(k, { ...o, w: 0.66, h: 1.3 }, 0.13, dress)
        }
      })
      sheet(k, [[x - half - 0.2, eaves - 0.2, 0.3], [x, peak + 0.1, 0.3], [x, peak + 0.1, deepest], [x - half - 0.2, eaves - 0.2, 0]], slates) // prettier-ignore
      sheet(k, [[x, peak + 0.1, 0.3], [x + half + 0.2, eaves - 0.2, 0.3], [x + half + 0.2, eaves - 0.2, 0], [x, peak + 0.1, deepest]], slates) // prettier-ignore
      for (const s of [-1, 1])
        k.rod(x + s * (half + 0.2), eaves - 0.24, 0.3, x, peak + 0.08, 0.3, 0.09, dress, 4)
    }
    for (const x of [mid - 1.5, mid + 1.5]) gabled(k, [x, eaves + 0.5, -0.5], 1.2, 1.2, 1.7, 0.9)
    for (const [x, z] of [
      [0.45, -5],
      [7.7, -4.6],
      [mid, -6.6],
      [w - 7.7, -4.6],
      [w - 0.45, -5],
    ])
      chimney(k, [x, z], [0.8, 1.9], [eaves, 15.9], gault, 4)
    facing(k, [w, back], [0, back], () => {
      for (const y of [2.2, 5.6]) for (const x of [2.5, 6.5, 10, 13, 16.5, 20]) plain(k, x, y, 1, 1.6)
    })
  })
}

// No. 2: a plain square house of four bays under a low hipped roof.
const two: Town = {
  line: [0, 16.65],
  size: [13.3, 12, 13.6],
  floor: 1.3,
  door: { x: 6.2, wide: 1.2, high: 2.9, paint: black, reach: 1.9 },
  open: [
    { at: [2.2, 10.4, 14.5], y: 2.3, w: 1.3, h: 2 },
    { at: [2.2, 6.2, 10.4, 14.5], y: 6, w: 1.25, h: 1.9 },
    { at: [2.2, 6.2, 10.4, 14.5], y: 9.3, w: 1.25, h: 1.7, arch: true },
  ],
  panes: [2, 1],
  bands: [
    [5.2, dress],
    [8.7, dress],
  ],
  roof: 'none',
}
function second(k: Kit) {
  facing(k, [374.6, 961.3], [376.2, 977.9], (w) => {
    town(k, two)
    const back = -13.3,
      [low, top] = [12, 13.6],
      over = 0.35
    range(k, [0, w], [0, back], [deep, low], gault, 'rbl', '')
    for (const [a, b] of [
      [
        [w, back],
        [0, back],
      ],
      [
        [0, back],
        [0, 0],
      ],
      [
        [w, 0],
        [w, back],
      ],
    ] as [Vec2, Vec2][])
      facing(k, a, b, (d) => {
        for (const y of [2.3, 6, 9.3]) for (const t of [0.2, 0.5, 0.8]) plain(k, t * d, y, 1.1, 1.75)
      })
    for (const x of [2.2, 10.4, 14.5]) plain(k, x, 0.2, 1.2, 0.8)
    band(k, [-over, w + over], [low - 0.14, low + 0.04], over, white)
    const [l, r, n, f]: number[] = [-over, w + over, over, back - over],
      [a, b]: P3[] = [
        [6.6, top, back / 2],
        [w - 6.6, top, back / 2],
      ]
    sheet(k, [[l, low, n], [r, low, n], b, a], slates) // prettier-ignore
    sheet(k, [[r, low, n], [r, low, f], b], slates)
    sheet(k, [[r, low, f], [l, low, f], a, b], slates) // prettier-ignore
    sheet(k, [[l, low, f], [l, low, n], a], slates)
    for (const [x, z, high] of [
      [1.6, -10.5, 16],
      [w - 4.4, -3.4, 15.4],
      [w - 4.4, -10, 15.4],
    ])
      chimney(k, [x, z], [1.9, 0.75], [low, high], gault, 4)
    // Arched metal canopy on wrought iron
    const x = 6.2,
      [y, out] = [4.75, 1.7]
    for (const s of [-1, 1]) {
      k.rod(x + s * 0.98, street + 0.2, out, x + s * 0.98, y, out, 0.035, iron, 5)
      k.rod(x + s * 0.98, y, 0, x + s * 0.98, y, out, 0.03, iron, 4)
    }
    for (let i = 0; i < 6; i++) {
      const [p, q] = [i, i + 1].map((n): Vec2 => {
        const t = (Math.PI * n) / 6
        return [x - 1.05 * Math.cos(t), y + 0.62 * Math.sin(t)]
      })
      sheet(k, [[...p, out], [...q, out], [...q, 0], [...p, 0]], 'metal:#4a5054') // prettier-ignore
      sheet(k, [[...p, 0], [...q, 0], [...q, out], [...p, out]].map(([a, b, c]): P3 => [a, b - 0.03, c]), '#55595a') // prettier-ignore
    }
  })
}

// Nos 18 and 19 at the corner of Pemberton Terrace: a bay on either side of the door.
const corner: Town = {
  line: [0, 13.7],
  size: [9.4, 10.4, 12.2],
  floor: 0.95,
  door: { x: 6.85, wide: 1.4, high: 2.7, paint: blue, reach: 1.7, head: 'canopy' },
  bays: [2.9, 10.8].map((x) => ({
    x,
    size: [1.9, 1.15, 0.85],
    top: 7.6,
    floors: [
      [0.2, 0.7],
      [1.9, 1.95],
      [5.05, 1.7],
    ],
  })),
  open: [
    { at: [6.35, 7.35], y: 5.05, w: 0.8, h: 1.8, arch: true },
    { at: [2.9, 6.85, 10.8], y: 8.05, w: 1.05, h: 1.45 },
  ],
  panes: [1, 1],
  arches: dress,
  roof: 'none',
}
function heritage(k: Kit) {
  const [a, b]: [Vec2, Vec2] = [
    [358.8, 795.2],
    [360.7, 808.8],
  ]
  facing(k, a, b, (w) => {
    town(k, corner)
    const [back, low, top] = [-9.4, 10.4, 12.3]
    range(k, [0, w], [0, back], [deep, low], gault, 'rb', '')
    band(k, [-0.3, w], [low - 0.16, low + 0.04], 0.3, dress)
    for (let i = 0; i < 17; i++) {
      const size = i % 2 ? 0.3 : 0.48
      for (const s of [0, 1]) k.box(s ? w - size / 2 : size / 2, 0.3 + i * 0.6, 0.02, size, 0.5, 0.06, dress)
    }
    sheet(k, [[-0.3, low, 0.3], [w, low, 0.3], [w, top, back / 2], [5, top, back / 2]], slates) // prettier-ignore
    sheet(k, [[w, low, back - 0.3], [-0.3, low, back - 0.3], [5, top, back / 2], [w, top, back / 2]], slates) // prettier-ignore
    sheet(
      k,
      [
        [-0.3, low, back - 0.3],
        [-0.3, low, 0.3],
        [5, top, back / 2],
      ],
      slates
    )
    for (const x of [4.6, w - 0.6]) chimney(k, [x, -5], [0.8, 2], [low, 14.8], gault, 4)
    // Side to Pemberton Terrace, with a door between blind windows
    facing(k, [0, back], [0, 0], (d) => {
      const hall: Hole = { x: 4.5, y: 0.55, w: 1.1, h: 2.6, d: 0.2 },
        blind = [
          ...row([1.7, 7.4], 1.9, 1.1, 1.9, { d: 0.1 }),
          ...row([1.7, 4.5, 7.4], 5.05, 1.05, 1.7, { d: 0.1 }),
          ...row([1.7, 4.5, 7.4], 8.05, 1, 1.4, { d: 0.1 }),
        ]
      wall(k, [0, d], [deep, low], gault, [hall, ...blind])
      door(k, hall, black, { over: 0.4 })
      k.box(hall.x, 0.35, 0.3, 1.6, 0.4, 0.7, dress)
      blind.forEach((o, i) => {
        if (i % 3 === 1) sash(k, o, { cols: 1, rows: 1, sill: dress })
        else {
          k.box(o.x, o.y + o.h / 2, -0.1, o.w, o.h, 0.02, gault)
          k.box(o.x, o.y - 0.05, 0.02, o.w + 0.14, 0.1, 0.16, dress)
        }
        flatArch(k, o, dress)
      })
    })
  })
}

function* grounds(k: Kit) {
  // Front areas from the back of the pavement to the walls, in short pieces
  const areas: [from: number, to: number, wall: Vec2][] = [
    [795.2, 808.7, [358.9, 360.8]],
    [808.7, 887.6, [361, 369]],
    [886.6, 902, [371.9, 373]],
    [908.2, 935, [369.3, 371.8]],
    [935.4, 957.5, [374.3, 376.4]],
    [961.3, 977.9, [374.7, 376.3]],
  ]
  for (const [from, to, [x, X]] of areas) {
    const n = Math.ceil((to - from) / 4)
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n],
        [z, Z] = [from + a * (to - from), from + b * (to - from)]
      pave(k, [beside(z, 4.55), beside(Z, 4.55), [x + b * (X - x), Z], [x + a * (X - x), z]], -0.02, i % 3 ? gravel : paving) // prettier-ignore
      yield
    }
  }
  for (const [a, b] of east) {
    railings(k, [beside(a, gate), beside(b, gate)], { high: 1.05, gap: 0.2 })
    yield
  }
  for (const [i, [a, b]] of east.entries()) {
    for (const t of b - a > 6 ? [0.25, 0.75] : [0.5])
      shrub(k, ...beside(a + (b - a) * t, gate + 0.75), 0.6 + (i % 3) * 0.12, i % 2 ? '#5d7f45' : '#4c6b45')
    yield
  }
  // Dense planting to the north of the footpath, and lawn with a few bushes to the south
  for (const [i, [a, b]] of west.entries()) yield* fringe(k, a, b, i === 1)
  yield* stream(k, brook)
}

export default {
  *paint(k) {
    yield* grounds(k)
  },
  homes: {
    w159706921: terrace,
    w159706925: (k) =>
      facing(k, [371.8, 886.6], [372.9, 902], (w) => {
        town(k, seven)
        range(k, [0, w], [0, -10.9], [deep, 13.3], gault, 'lr', '')
      }),
    w159706922: sixth,
    w159706919: fifth,
    w159706926: gothic,
    w159706918: second,
    w532902196: heritage,
  },
} satisfies Place
