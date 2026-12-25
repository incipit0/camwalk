import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  circle,
  corners,
  course,
  doubleDoor,
  downpipe,
  fill,
  flight,
  fluted,
  gable,
  lead,
  palmette,
  panes,
  pierced,
  plinth,
  prism,
  slates,
  terry,
  weathered,
  type Hole,
} from '../regional/downingNorth'
import { sheet, walls, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Maitland Robinson Library, Downing College, by Quinlan Terry, opened on 22 November 1993.
// https://www.dow.cam.ac.uk/exhibitions/celebrating-30-years-maitland-robinson-library
// Portico, south-east walls, bay, octagon and vane: Cambridge 2000 photo P7151632,
// 15 July 2000, https://www.cambridge2000.com. Heights: Environment Agency 1 m lidar.
// The west and north walls, the doors, the wreaths and the steps are estimated. The carved
// symbols of the portico are only sketched, and the Greek lettering is a plain line.
const stone = terry,
  worn = 'portland:#d4cec2',
  dark = 'portland:#9b978c',
  shade = 'portland:#98938a',
  gold = 'metal:#d8a93c',
  // Grey paint. A metal finish mirrors the ground and turns black here.
  pipe = 'matte:#8d9190'
const floor = 0.3
/** Depth of the wall behind the portico, whose front is 8.68 m wide. The sides run on into it. */
const wall = -4.02,
  deep = -4.6
const tones = { tints: [worn, 'portland:#e4e0d8', 'portland:#dcd4c6'] }

const window = (k: Kit, hole: Hole) => {
  panes(k, hole, 3, 4)
  k.box(hole.x, hole.y - 0.06, 0.03, hole.w + 0.24, 0.12, 0.26, stone)
}
const pair = (xs: number[]): Hole[] =>
  xs.flatMap((x) => [
    { x, y: 1.65, w: 1.1, h: 2.35 },
    { x, y: 6, w: 1.1, h: 2 },
  ])

/** Carved subjects of the frieze, in relief on a 0.6 m panel. */
const subjects: ((k: Kit) => void)[] = [
  // Scales
  (k) => {
    k.box(0, 0, 0.02, 0.05, 0.46, 0.05, worn)
    k.box(0, 0.17, 0.03, 0.46, 0.045, 0.05, worn)
    for (const s of [-1, 1]) k.box(s * 0.2, -0.05, 0.03, 0.17, 0.06, 0.06, worn)
  },
  // Retort
  (k) => {
    prism(k, circle(-0.08, -0.07, 0.17, 10), 0, 0.07, worn)
    k.box(0.09, 0.1, 0.03, 0.4, 0.07, 0.05, worn, 0, 0, -0.5)
  },
  // Open book
  (k) => {
    for (const s of [-1, 1]) k.box(s * 0.13, 0, 0.03, 0.25, 0.32, 0.05, worn, 0, s * 0.25, 0)
  },
  // Wheel
  (k) => {
    prism(k, circle(0, 0, 0.23, 14), 0, 0.03, worn)
    fill(k, circle(0, 0, 0.17, 14), 0.035, shade)
    for (let i = 0; i < 3; i++) k.box(0, 0, 0.045, 0.4, 0.04, 0.03, worn, 0, 0, (i * Math.PI) / 3)
  },
  // Compasses
  (k) => {
    for (const s of [-1, 1]) k.box(s * 0.09, 0, 0.03, 0.05, 0.48, 0.05, worn, 0, 0, s * 0.38)
    k.box(0, -0.06, 0.035, 0.2, 0.04, 0.04, worn)
  },
  // Lamp
  (k) => {
    prism(
      k,
      [
        [-0.2, -0.02],
        [-0.08, -0.16],
        [0.1, -0.16],
        [0.24, 0.06],
        [0.05, 0.03],
      ],
      0,
      0.06,
      worn
    )
    k.box(0, -0.2, 0.03, 0.2, 0.05, 0.06, worn)
  },
]

/** Triglyphs over a run of the frieze, with a subject in each panel between them. */
function frieze(k: Kit, xs: number[], first: number) {
  const mid = 7.51
  xs.forEach((x, i) => {
    k.box(x, mid, 0.02, 0.5, 0.66, 0.08, stone)
    for (const s of [-0.5, 0.5])
      fill(
        k,
        [
          [x + s * 0.32 - 0.03, mid - 0.32],
          [x + s * 0.32 + 0.03, mid - 0.32],
          [x + s * 0.32 + 0.03, mid + 0.27],
          [x + s * 0.32 - 0.03, mid + 0.27],
        ],
        0.064,
        shade
      )
    k.box(x, 7.08, 0.06, 0.5, 0.06, 0.1, stone)
    const next = xs[i + 1]
    if (next !== undefined) k.at((x + next) / 2, mid - 0.02, 0, 0, () => subjects[(first + i) % 6](k))
  })
}

function portico(k: Kit) {
  k.box(0, -0.1, (0.3 + deep) / 2, 9.28, 0.5, 0.3 - deep, worn)
  k.box(0, 0.05, deep / 2, 8.76, 0.5, -deep, stone)
  for (const x of [-3.75, -1.35, 1.35, 3.75]) {
    fluted(k, x, -0.72, [floor, 3.2], [0.52, 0.48], stone)
    fluted(k, x, -0.72, [3.2, 6.06], [0.48, 0.42], stone)
    k.cyl(x, 6.1, -0.72, 0.45, 0.43, 0.08, worn, 20)
    k.cyl(x, 6.2, -0.72, 0.6, 0.45, 0.16, stone, 20)
    k.box(x, 6.39, -0.72, 1.24, 0.22, 1.24, stone)
  }
  // Architrave on three sides, then the frieze across the whole depth, whose foot is the ceiling
  k.box(0, 6.8, -0.72, 8.44, 0.6, 0.94, stone)
  for (const s of [-1, 1]) {
    k.box(s * 3.75, 6.8, (deep - 1.19) / 2, 0.94, 0.6, -1.19 - deep, stone)
    // A length of wall ends in a flat pilaster on each side.
    k.box(s * 3.8, 3.4, (deep - 2.6) / 2, 0.7, 6.2, -2.6 - deep, stone)
    k.box(s * 3.8, 3.3, -2.55, 0.8, 6, 0.8, stone)
    k.box(s * 3.8, 6.4, -2.55, 0.94, 0.2, 0.94, stone)
  }
  k.box(0, 7.48, (deep - 0.27) / 2, 8.4, 0.76, -0.27 - deep, stone)
  k.box(0, 7.13, (deep - 0.2) / 2, 8.54, 0.06, -0.2 - deep, stone)
  k.at(0, 0, -0.27, 0, () => frieze(k, [-3.94, -2.6, -1.35, 0, 1.35, 2.6, 3.94], 0))
  for (const s of [-1, 1])
    k.at(s * 4.2, 0, -2.1, (s * Math.PI) / 2, () =>
      frieze(
        k,
        [-1.55, -0.3, 0.95].map((x) => x * s),
        3
      )
    )
  k.box(0, 7.91, (deep + 0.02) / 2, 8.98, 0.1, 0.02 - deep, stone)
  k.box(0, 8.05, (deep + 0.24) / 2, 9.4, 0.18, 0.24 - deep, stone)
  k.box(0, 8.155, (deep + 0.28) / 2, 9.48, 0.03, 0.28 - deep, weathered)
  gable(k, 4.66, 8.17, 0.82, -0.3, 0.52, stone)
  for (const s of [-1, 1]) {
    const row = (z: number): P3[] => [
      [s * 4.78, 8.2, z],
      [0, 9.05, z],
    ]
    const [[low, high], [eave, top]] = [row(0.2), row(-4.6)]
    sheet(k, s > 0 ? [low, eave, top, high] : [eave, low, high, top], lead)
    palmette(k, s * 4.45, 8.2, 0, 0.7, dark)
  }
  palmette(k, 0, 9.02, 0, 0.74, dark)
  const door: Hole = { x: 0, y: floor, w: 1.7, h: 3.3 }
  k.at(0, 0, wall, 0, () => {
    pierced(k, [-3.6, 3.6], [floor, 7.12], stone, [door], { depth: 0.3, blocks: 6, seed: 8, ...tones })
    doubleDoor(k, door, 'matte:#4a3a2c', [0.8, 1, 0.8])
    for (const s of [-1, 1]) k.box(s * 1.02, 2.02, 0.05, 0.34, 3.5, 0.14, stone)
    k.box(0, 3.75, 0.05, 2.38, 0.34, 0.14, stone)
    k.box(0, 3.98, 0.14, 2.7, 0.12, 0.34, worn)
  })
}

/** Laurel wreath in relief. */
function wreath(k: Kit, x: number, y: number) {
  const ring = circle(x, y, 0.27, 12),
    hole = circle(x, y, 0.17, 12)
  fill(k, ring, 0.05, worn, [hole])
  fill(k, hole, 0.004, shade)
}

/** East bay, like the front of a small temple with a stepped attic. */
function bay(k: Kit, w: number, base: number, face: 'front' | 'left' | 'right') {
  const at = (u: number) => u - w / 2,
    main = face === 'front'
  const door: Hole = { x: at(6.55), y: 0.45, w: 1.15, h: 2.5 },
    lights: Hole[] = main
      ? [
          { x: at(2.42), y: 1.65, w: 0.95, h: 2.35 },
          { x: at(2.42), y: 5.7, w: 0.95, h: 1.45 },
          { x: at(6.55), y: 5.7, w: 0.95, h: 1.45 },
          { x: at(6.55), y: 3.25, w: 0.95, h: 0.75 },
        ]
      : []
  pierced(k, [-w / 2, w / 2], [base, 9.1], stone, main ? [...lights, door] : lights, {
    depth: 0.26,
    seed: main ? 21 : 22,
    blocks: main ? 12 : 8,
    ...tones,
  })
  // The sides run on to the main wall, where they need no returns.
  const ends: Vec2 = main ? [1, 1] : face === 'left' ? [0, 1] : [1, 0]
  course(k, w, [base, 0.45], 0.07, worn, ends)
  course(k, w, [7.45, 7.58], 0.1, stone, ends)
  course(k, w, [8.24, 8.36], 0.1, stone, ends)
  course(k, w, [9.02, 9.14], 0.2, stone, ends)
  course(k, w, [9.14, 9.36], 0.5, stone, ends)
  course(k, w, [9.36, 9.42], 0.54, lead, ends)
  course(k, w, [9.42, 10.15], -0.12, stone, ends, 0.4)
  course(k, w, [10.15, 10.24], -0.06, weathered, ends, 0.46)
  const antae = main ? [0.32, w / 2, w - 0.32] : [face === 'left' ? w - 0.32 : 0.32]
  for (const u of antae) {
    k.box(at(u), 3.95, 0.04, 0.64, 7, 0.12, stone)
    k.box(at(u), 7.36, 0.08, 0.78, 0.18, 0.24, worn)
  }
  if (!main) return
  lights.slice(0, 3).forEach((hole) => window(k, hole))
  panes(k, lights[3], 3, 1, 'fixed')
  doubleDoor(k, door, 'matte:#4a3a2c')
  for (let i = 0; i < 6; i++) wreath(k, at(0.9 + (i * (w - 1.8)) / 5), 8.69)
  k.at(at(6.1), 0, 0, 0, () => flight(k, 0, 2.9, 3, worn, 0.32))
}

function octagon(k: Kit) {
  const flat = 4.35,
    side = 2 * flat * Math.tan(Math.PI / 8)
  const ends: Vec2 = [0.4142, 0.4142]
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () =>
      k.at(0, 0, flat, 0, () => {
        const light: Hole = { x: 0, y: 12.85, w: 1.2, h: 1.2 }
        pierced(k, [-side / 2, side / 2], [10.6, 15.05], stone, [light], {
          blocks: 3,
          seed: 50 + i,
          depth: 0.2,
          ...tones,
        })
        panes(k, light, 3, 2, 'fixed')
        course(k, side, [12.3, 12.42], 0.08, worn, ends)
        // The inscription is a faint line at this height.
        fill(
          k,
          [
            [-1.5, 14.42],
            [1.5, 14.42],
            [1.5, 14.5],
            [-1.5, 14.5],
          ],
          0.004,
          worn
        )
        course(k, side, [14.9, 15.05], 0.16, stone, ends)
        course(k, side, [15.05, 15.3], 0.5, stone, ends)
        course(k, side, [15.3, 15.38], 0.55, weathered, ends)
        const reach = 0.55 * 0.4142 + side / 2
        sheet(
          k,
          [
            [-reach, 15.37, 0.55],
            [reach, 15.37, 0.55],
            [0, 16.2, -flat],
          ],
          lead
        )
      })
    )
  // A stone Corinthian capital carries the gilt griffin.
  k.cyl(0, 16.2, 0, 0.42, 0.52, 0.3, worn, 16)
  fluted(k, 0, 0, [16.34, 16.95], [0.32, 0.5], stone, 8)
  k.cyl(0, 16.62, 0, 0.46, 0.34, 0.12, worn, 8)
  k.box(0, 17.03, 0, 0.92, 0.14, 0.92, dark)
  k.box(0, 17.03, 0, 0.92, 0.14, 0.92, dark, 0, Math.PI / 4)
  k.cyl(0, 17.2, 0, 0.1, 0.24, 0.22, dark, 10)
  k.rod(0, 17.2, 0, 0, 18.05, 0, 0.026, gold, 6)
  for (const a of [0, Math.PI / 2]) k.at(0, 17.5, 0, a, () => k.rod(-0.36, 0, 0, 0.36, 0, 0, 0.016, gold, 5))
  const griffin: Vec2[] = [
    [-0.42, 0.16],
    [-0.3, 0],
    [0.24, 0.02],
    [0.3, 0.2],
    [0.46, 0.34],
    [0.34, 0.46],
    [0.2, 0.34],
    [0.06, 0.52],
    [-0.12, 0.3],
    [-0.3, 0.22],
  ]
  k.at(0, 17.9, 0, 0.6, () => prism(k, griffin, -0.02, 0.02, gold))
  k.at(0, 17.9, 0, 0.6 + Math.PI, () => fill(k, griffin.map(([x, y]): Vec2 => [-x, y]).reverse(), 0.021, gold))
}

const model: BuildingDetail = {
  id: 'w13221455',
  name: 'Maitland Robinson Library',
  view: [499.4, 306.6, 484.5, 296.5, 5.5],
  wall: stone,
  eaves: 9.3,
  roofRise: 0,
  mass(k, site) {
    const ring = site.points
    if (ring.length !== 12) return false
    walls(k, site, 9.3, ({ w }, base, i) => {
      if (i >= 1 && i <= 3) return // The portico
      if (i === 6) return bay(k, w, base, 'left')
      if (i === 7) return bay(k, w, base, 'front')
      if (i === 8) return bay(k, w, base, 'right')
      const at = (us: number[]) => us.map((u) => u - w / 2)
      const lights = pair(
        i === 0
          ? at([1.35, 4.1])
          : i === 4
            ? at([1.05, 3.55])
            : i === 5
              ? at([1.6, 4.4])
              : i === 9
                ? at([4.7])
                : at([-2, -1, 0, 1, 2].map((n) => w / 2 + n * 3.7))
      )
      const door: Hole[] = i === 9 ? [{ x: 1.55 - w / 2, y: 0.12, w: 1, h: 2.3 }] : []
      pierced(k, [-w / 2, w / 2], [base, 9.1], stone, [...lights, ...door], {
        depth: 0.24,
        seed: i + 61,
        blocks: Math.round(w * 1.3),
        ...tones,
      })
      for (const hole of lights) window(k, hole)
      const ends = corners(ring, i)
      const gap: Vec2 = door.length ? [door[0].x - 0.5, door[0].x + 0.5] : [w / 2, w / 2]
      plinth(k, w, [base, 0.45], 0.07, worn, gap, ends)
      course(k, w, [9, 9.14], 0.18, stone, ends)
      course(k, w, [9.14, 9.36], 0.5, stone, ends)
      course(k, w, [9.36, 9.46], 0.56, lead, ends)
      if (i === 0) downpipe(k, w / 2 - 0.2, 8.9, pipe)
      if (i === 4) downpipe(k, 0.2 - w / 2, 8.9, pipe)
      if (i === 5) downpipe(k, w / 2 - 0.2, 8.9, pipe)
      for (const hole of door) {
        doubleDoor(k, hole, 'matte:#4a3a2c')
        k.box(hole.x, 2.54, 0.08, 1.5, 0.12, 0.26, worn)
        k.box(hole.x, -0.1, 0.17, 1.3, 0.44, 0.34, worn)
      }
    })
    k.at(485.7, 0, 300.5, 0.505, () => portico(k))
    // The main wall and its eaves carry on over the roof of the portico.
    const [a, b] = [ring[1], ring[4]]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b) + 0.1
      k.box(0, 8.55, -0.1, w, 1.1, 0.2, stone)
      course(k, w, [9, 9.14], 0.18, stone)
      course(k, w, [9.14, 9.36], 0.5, stone)
      course(k, w, [9.36, 9.46], 0.56, lead)
    })
    k.at(477.8, 0, 287.8, 0.52, () => {
      // One slope on each side, up to the octagon. The planes meet out of sight inside it.
      slates(k, [-10.15, 10.15], [-11.35, 11.35], [9.45, 12.62], [10.1, 10.1])
      octagon(k)
    })
    // Attic over the east bay, higher at both ends
    k.at(489.2, 0, 281.4, 2.084, () => {
      k.box(0, 9.85, -2.2, 8.4, 0.5, 4, 'metal:#9ea2a4')
      for (const s of [-1, 1]) {
        k.box(s * 3.4, 10.48, -2.1, 2.1, 0.7, 3.9, stone)
        k.box(s * 3.4, 10.86, -2.1, 2.42, 0.12, 4.2, weathered)
      }
    })
    return true
  },
}
export default model
