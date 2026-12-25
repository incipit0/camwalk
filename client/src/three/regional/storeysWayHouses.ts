import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import type { Kit } from '../kit'
import { prism, rolls, type Plan, type Side } from './conduitShell'
import { framed, lean, on, saddle, shell as solid, step } from './huntingdonShell'
import { casement } from './margaretShell'
import { garageDoor, glazed, houseDoor, sheet, stack, type P3 } from './placeParts'
import {
  archRing,
  archedWall,
  dormer,
  joints,
  lapped,
  planes,
  quad,
  quoins,
  sixPane,
  vine,
} from './storeysWayParts'

// Homes on the south side of Storey's Way, Cambridge, from No. 74 at the bend
// to No. 60. places/storeysWayHomes.ts lists the evidence. Each house is drawn
// in its own frame: +X and +Z follow two of its mapped walls, in metres.
type Home = (k: Kit, site: Feature) => void
const home =
  (frame: [Vec2, Vec2], paint: Home): Home =>
  (k, site) =>
    framed(k, frame, () => paint(k, site))
type Window = [at: number, y: number, w: number, h: number, lights: number, rows?: number]

const white = '#eceae3',
  black = '#26231f',
  gutter = 'metal:#3b3b3a',
  coping = 'stone:#d5cbb9'

/** Walls of one part. Painted brick takes a flat face, because boxes stretch the courses of that scan. */
function shell(k: Kit, plan: Plan, h: number, finish: string, sides?: Side[], foot = -0.9) {
  if (!finish.startsWith('paintedStock')) return solid(k, plan, h, finish, sides, foot)
  const [x0, x1, z0, z1] = plan
  for (const which of sides ?? (['front', 'right', 'back', 'left'] as const)) {
    const [l, r] = which === 'front' || which === 'back' ? [x0, x1] : [z0, z1]
    on(k, plan, which, (l + r) / 2, () => {
      k.box(0, (h + foot) / 2, -0.105, r - l, h - foot, 0.2, finish.replace('paintedStock', 'matte'))
      quad(k, (l - r) / 2, (r - l) / 2, foot, h, 0, finish)
    })
  }
}

/** Small-paned casements along one wall. */
function casements(
  k: Kit,
  plan: Plan,
  which: Side,
  { frame = white, sill = '', lintel = '' },
  ...list: Window[]
) {
  for (const [at, y, w, h, lights, rows = 3] of list)
    on(k, plan, which, at, () => {
      casement(k, 0, y, w, h, lights, rows, frame)
      if (sill) k.box(0, y - 0.09, 0.06, w + 0.16, 0.07, 0.14, sill)
      if (lintel) k.box(0, y + h + 0.1, 0.012, w + 0.3, 0.2, 0.04, lintel)
    })
}
/** A plinth on one wall, just proud of it. */
const plinth = (k: Kit, plan: Plan, which: Side, h: number, finish: string, from?: Vec2) => {
  const ends: Vec2 = from ?? (which === 'front' || which === 'back' ? [plan[0], plan[1]] : [plan[2], plan[3]])
  on(k, plan, which, (ends[0] + ends[1]) / 2, () =>
    k.box(0, h / 2 - 0.3, 0.015, ends[1] - ends[0] + 0.03, h + 0.6, 0.05, finish)
  )
}
/** Flat roof with a coping. */
function flat(k: Kit, [x0, x1, z0, z1]: Plan, top: number, edge: string) {
  k.box((x0 + x1) / 2, top + 0.02, (z0 + z1) / 2, x1 - x0 + 0.12, 0.16, z1 - z0 + 0.12, edge)
  k.box((x0 + x1) / 2, top + 0.105, (z0 + z1) / 2, x1 - x0 - 0.3, 0.02, z1 - z0 - 0.3, 'matte:#6d6f6e')
}

// No. 74
const gold = 'stone:#fff1cf',
  rust = 'brick:#b3b7bf'
function sash(k: Kit, x: number, y: number, w = 1.1, h = 1.65) {
  sixPane(k, x, y, w, h, white)
  k.box(x, y - h / 2 - 0.12, 0.07, w + 0.34, 0.1, 0.17, gold)
}
/** Octagonal stair tower with a lantern and a copper dome. */
function tower(k: Kit, x: number, z: number, wall: number) {
  const half = wall * Math.tan(Math.PI / 8),
    around = (paint: (i: number) => void, radius = wall) => {
      for (let i = 0; i < 8; i++) k.at(x, 0, z, (i * Math.PI) / 4, () => k.at(0, 0, radius, 0, () => paint(i)))
    }
  const slab = (y: number, h: number, r: number, finish: string) =>
    k.at(x, y, z, Math.PI / 8, () =>
      k.cyl(0, 0, 0, r / Math.cos(Math.PI / 8), r / Math.cos(Math.PI / 8), h, finish, 8)
    )
  around((i) => {
    // The other two sides stand inside the house.
    if (i > 4 && i < 7) return quad(k, -half, half, 6, 6.8, 0, rust)
    quad(k, -half, half, -0.9, 6.8, 0, rust)
    quoins(k, -half, 1, [0.1, 6.7], [gold], [0.34, 0.2])
    quoins(k, half, -1, [0.1, 6.7], [gold], [0.34, 0.2])
    if (i !== 2) return
    k.box(0, 3.6, 0.01, 0.98, 3.5, 0.07, gold)
    k.at(0, 0, 0.035, 0, () => {
      glazed(k, 0, 2.05, 0.7, 3.1, { frame: white, lights: 2, sill: '' })
      for (let j = 1; j < 7; j++) k.box(0, 2.05 + j * 0.443, 0.035, 0.66, 0.03, 0.03, white)
    })
  })
  slab(6.9, 0.2, wall + 0.12, gold)
  slab(7.06, 0.12, wall + 0.24, gold)
  slab(7.35, 0.46, wall - 0.1, gold)
  around(() => {
    const w = half - 0.05
    quad(k, -w, w, 7.55, 9.1, 0, gold)
    quad(k, -0.45, 0.45, 7.62, 9, 0.02, 'glass:#5b6a74')
    for (const s of [-1, 0, 1]) k.box(s * 0.42, 8.31, 0.03, 0.06, 1.38, 0.05, white)
    for (const y of [7.65, 8.33, 8.97]) k.box(0, y, 0.032, 0.9, 0.06, 0.05, white)
    for (const s of [-1, 1]) quad(k, s * 0.21 - 0.012, s * 0.21 + 0.012, 7.65, 8.97, 0.035, white)
    for (const y of [7.99, 8.65]) quad(k, -0.42, 0.42, y - 0.012, y + 0.012, 0.034, white)
  }, wall - 0.12)
  slab(9.17, 0.14, wall + 0.04, gold)
  const copper = 'metal:#86bfa9',
    dome = (j: number): [number, number] => {
      const t = (j / 5) * (Math.PI / 2)
      return [(wall - 0.02) * Math.cos(t), 9.24 + 1.65 * Math.sin(t)]
    }
  const rib = Math.tan(Math.PI / 8)
  for (let i = 0; i < 8; i++)
    k.at(x, 0, z, (i * Math.PI) / 4, () => {
      for (let j = 0; j < 5; j++) {
        const [r, y] = dome(j),
          [R, Y] = dome(j + 1)
        sheet(
          k,
          [
            [-r * rib, y, r],
            [r * rib, y, r],
            [R * rib, Y, R],
            [-R * rib, Y, R],
          ],
          copper
        )
      }
      const [r, y] = dome(0)
      for (let j = 0; j < 4; j++) {
        const [a, b] = [dome(j), dome(j + 1)]
        k.rod(a[0] * rib, a[1], a[0], b[0] * rib, b[1], b[0], 0.035, copper, 4)
      }
      k.box(0, y, r, 2 * r * rib + 0.06, 0.1, 0.1, copper)
    })
  k.ball(x, 11, z, 0.13, 0.17, 0.13, copper)
  k.rod(x, 10.9, z, x, 12, z, 0.022, 'metal:#3f5a51', 5)
  k.box(x, 11.62, z, 0.34, 0.05, 0.05, 'metal:#3f5a51')
  k.box(x, 11.8, z, 0.05, 0.2, 0.2, 'metal:#3f5a51', Math.PI / 4)
}
const no74 = home(
  [
    [-875.5, -1089.6],
    [0.408, -0.913],
  ],
  (k, site) => {
    const main: Plan = [0, 12.3, -6.6, 0],
      cross: Plan = [5.7, 12.3, -14.1, 0],
      render = 'matte:#e9e1cb',
      dash = 'matte:#e3d8be',
      tile = 'slate:#c09078',
      top = 6.2
    shell(k, [0, 11.3, -6.6, 0], top, render, ['front', 'left'])
    shell(k, [0, 5.7, -6.6, 0], top, render, ['back'])
    shell(k, [5.7, 12.3, -14.1, -6.6], top, render, ['left', 'back'])
    shell(k, [5.7, 12.3, -14.1, -2.5], top, dash, ['right'])
    plinth(k, main, 'front', 0.48, rust, [0.5, 9.25])
    plinth(k, main, 'left', 0.48, rust)
    plinth(k, cross, 'right', 0.48, rust, [-14.1, -10.4])
    // Low rear range
    const low: Plan = [-0.3, 5.7, -14.1, -10]
    shell(k, low, 2.75, rust, ['left', 'back', 'front'])
    flat(k, low, 2.75, coping)
    on(k, low, 'left', -12, () => glazed(k, 0, 1, 1.6, 1.2, { lights: 3 }))

    // The hipped roofs share one ridge height, so they meet in a valley.
    const o = 0.4,
      e = top - 0.636 * o,
      [w, m, r] = [12.3, -3.3, 8.3]
    const corner: P3 = [9, r, m],
      south: P3 = [3.3, r, m],
      west: P3 = [9, r, -10.8]
    planes(
      k,
      tile,
      white,
      gutter,
      [[-o, e, o], [w + o, e, o], corner, south],
      [[-o, e, -6.6 - o], [-o, e, o], south],
      [[5.7 - o, e, -6.6 - o], [-o, e, -6.6 - o], south, corner],
      [[5.7 - o, e, -14.1 - o], [5.7 - o, e, -6.6 - o], corner, west],
      [[w + o, e, -14.1 - o], [5.7 - o, e, -14.1 - o], west],
      [[w + o, e, o], [w + o, e, -14.1 - o], west, corner]
    )
    const crest = (p: P3, q: P3) => k.rod(p[0], p[1] + 0.02, p[2], q[0], q[1] + 0.02, q[2], 0.08, tile, 6)
    crest(south, corner)
    crest(corner, west)
    crest([-o, e, o], south)
    crest([-o, e, -6.6 - o], south)
    crest([w + o, e, o], corner)
    crest([w + o, e, -14.1 - o], west)
    crest([5.7 - o, e, -14.1 - o], west)
    stack(k, 6, m, 7.8, 9.8, rust, 1)
    k.box(10.4, 8, -13.6, 0.75, 4.4, 0.75, rust)
    k.box(10.4, 10.1, -13.6, 0.9, 0.24, 0.9, rust)

    on(k, main, 'front', 0, () => {
      for (const x of [1.9, 5.3, 8]) sash(k, x, 4.5)
      sash(k, 5.3, 1.8)
      for (const x of [7.36, 8.64]) sash(k, x, 1.8)
      k.box(8, 2.82, 0.03, 2.7, 0.24, 0.05, gold)
      for (const x of [1.9, 5.3]) k.box(x, x < 3 ? 2.42 : 2.82, 0.03, 1.6, 0.24, 0.05, gold)
      k.at(1.9, 0, 0, 0, () => houseDoor(k, 0, step(k, site) + 0.1, '#6e2230', white))
      for (const x of [0.98, 2.82]) k.box(x, 2, 0.12, 0.14, 0.3, 0.16, 'metal:#2c2d2c')
      // The narrow link to the tower
      casement(k, 10.4, 4.6, 0.55, 0.7, 1, 1, white)
      for (const y of [4.44, 5.42]) k.box(10.4, y, 0.02, 0.85, 0.16, 0.05, gold)
      k.cyl(10.4, 1.75, 0.02, 0.42, 0.42, 0.07, gold, 14, Math.PI / 2)
      k.cyl(10.4, 1.75, 0.045, 0.27, 0.27, 0.07, 'glass:#46505a', 14, Math.PI / 2)
      quoins(k, 0, 1, [0.48, 6.05], [rust, gold], [0.46, 0.46])
      quoins(k, 9.75, -1, [0.48, 6.05], [rust, gold], [0.46, 0.46])
      k.box(9.86, 3, 0.07, 0.08, 5.8, 0.08, gutter)
    })
    on(k, main, 'left', 0, () => quoins(k, 0, -1, [0.48, 6.05], [rust, gold], [0.46, 0.46]))
    on(k, main, 'left', -4.4, () => sash(k, 0, 4.5))
    on(k, main, 'left', -4.4, () => sash(k, 0, 1.8, 1.3))
    for (const [which, at] of [
      ['back', 1.6],
      ['back', 4],
    ] as const)
      for (const y of [1.8, 4.5]) on(k, [0, 5.7, -6.6, 0], which, at, () => plainSash(k, 0, y, 0.02, 1.1, 1.6))
    for (const x of [7.5, 10.4])
      for (const y of [1.8, 4.5]) on(k, cross, 'back', x, () => plainSash(k, 0, y, 0.02, 1.1, 1.6))

    // North front: oak door with a balcony over it, then a brick and stone bay.
    on(k, cross, 'right', -4.7, () => {
      k.box(0, 1.25, 0.04, 1.7, 2.7, 0.12, gold)
      k.box(0, 1.1, 0.11, 1, 2.2, 0.04, 'matte:#6b4a2e')
      joints(
        k,
        [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 2.2],
          [-0.5, 2.2],
        ],
        'matte:#3d2a1a',
        0.2,
        0.135
      )
      k.box(0, step(k, site) - 0.02, 0.45, 1.8, 0.16, 0.9, coping)
      k.box(0, 4.3, 0.02, 1.3, 2.6, 0.06, gold)
      k.at(0, 0, 0.04, 0, () => {
        glazed(k, 0, 3.15, 0.95, 2.2, { lights: 2, frame: white, sill: '' })
        for (const y of [3.7, 4.25, 4.8]) k.box(0, y, 0.035, 0.9, 0.03, 0.03, white)
      })
      k.box(0, 3.02, 0.35, 1.9, 0.08, 0.7, coping)
      for (const y of [3.18, 3.95]) k.box(0, y, 0.67, 1.9, 0.035, 0.035, 'metal:#26282a')
      for (let i = 0; i <= 12; i++) k.box(i * 0.155 - 0.93, 3.55, 0.67, 0.018, 0.8, 0.018, 'metal:#26282a')
      for (const s of [-1, 1])
        for (const y of [3.18, 3.95]) k.box(s * 0.93, y, 0.35, 0.03, 0.03, 0.66, 'metal:#26282a')
    })
    on(k, cross, 'right', -8.35, () => {
      k.box(0, 2.55, 0.17, 3.9, 6.9, 0.36, rust)
      k.at(0, 0, 0.35, 0, () => {
        for (const y of [2.85, 3.35, 5.55]) k.box(0, y, 0.01, 3.94, 0.24, 0.05, gold)
        for (const x of [-0.85, 0.85])
          for (const y of [1.8, 4.45]) {
            k.box(x, y, 0.005, 1.5, 1.95, 0.05, gold)
            sash(k, x, y, 1.05, 1.6)
          }
        for (const s of [1, -1] as const) quoins(k, -1.95 * s, s, [0.3, 5.9], [gold], [0.4, 0.26])
      })
      const gable: Vec2[] = [
        [-2.02, 6],
        [2.02, 6],
        [2.02, 6.55],
        [1.6, 6.6],
        [0, 8.05],
        [-1.6, 6.6],
        [-2.02, 6.55],
      ]
      prism(k, gable, 0.08, 0.42, gold)
      for (const s of [-1, 1]) {
        const run: P3[] = [
          [s * 1.6, 6.5, 0.1],
          [s * 1.6, 6.5, -0.5],
          [0, 7.9, -2.7],
          [0, 7.9, 0.1],
        ]
        sheet(k, s > 0 ? run : [run[1], run[0], run[3], run[2]], tile)
      }
      k.box(0, 7, 0.44, 0.5, 0.56, 0.06, coping)
      k.ball(0, 8.22, 0.25, 0.15, 0.17, 0.15, coping)
    })
    tower(k, 12.3, -1.3, 1.6)
  }
)

// No. 72
const no72 = home(
  [
    [-904.5, -1120.2],
    [-0.892, -0.451],
  ],
  (k, site) => {
    const wall = 'paintedStock:#f3f1ea',
      red = 'brick:#cfa79c',
      tile = 'slate:#b89a82',
      sills = { frame: white, sill: 'matte:#2c2a28' }
    const east: Plan = [0, 8, -9, 0],
      middle: Plan = [8, 18.6, -9, -0.9],
      porch: Plan = [8, 13.6, -0.9, 0],
      gable: Plan = [18.6, 23.6, -8.6, 0],
      low: Plan = [23.6, 30.8, -4.6, 0]
    shell(k, east, 5.8, wall, ['front', 'left', 'back'])
    shell(k, [7, 8, -1, 0], 5.8, wall, ['right'])
    shell(k, middle, 5.95, wall, ['front'])
    shell(k, middle, 5.8, wall, ['back'])
    shell(k, porch, 2.95, wall, ['front', 'right'])
    shell(k, gable, 5.6, wall)
    shell(k, low, 3.3, wall, ['front', 'right', 'back'])
    flat(k, low, 3.3, 'matte:#dcd9cf')
    const lobby: Plan = [23.6, 25.35, -8.45, -4.6]
    shell(k, lobby, 3.3, wall, ['right', 'back'])
    flat(k, lobby, 3.3, 'matte:#dcd9cf')
    for (const plan of [east, porch, gable, low]) plinth(k, plan, 'front', 0.42, red)
    plinth(k, [13.6, 18.6, -9, -0.9], 'front', 0.42, red)
    plinth(k, east, 'left', 0.42, red)
    const roof = { finish: tile, wall, trim: black, over: 0.45 }
    saddle(k, east, { ...roof, ridge: [-4.5, 7.8], eaves: 5.8, ends: [[5.8, 4.4], 'gable'], verge: 0.12 })
    saddle(k, [8, 23.6, -9, -0.9], {
      ...roof,
      ridge: [-4.5, 7.78],
      eaves: [5.8, 5.95],
      ends: ['joined', [5.8, 3]],
    })
    saddle(k, [18.6, 23.6, -4.5, 0], {
      ...roof,
      axis: 'z',
      ridge: [21.1, 7.6],
      eaves: 5.6,
      ends: ['gable', 'joined'],
      over: 0.3,
    })
    // The lean-to roof over the porch
    planes(k, tile, black, gutter, [
      [7.95, 2.8, 0.35],
      [13.8, 2.8, 0.35],
      [13.8, 4.1, -0.89],
      [7.95, 4.1, -0.89],
    ])
    on(k, porch, 'right', -0.45, () =>
      sheet(
        k,
        [
          [-0.45, 2.9, 0],
          [0.45, 2.9, 0],
          [0.45, 4.05, 0],
        ],
        wall
      )
    )
    for (const [x, z] of [
      [4.4, -4.5],
      [8.6, -4.7],
      [15.2, -4.5],
      [18.9, -4.6],
    ]) {
      k.box(x, 8.35, z, 0.62, 1.5, 0.62, red)
      k.box(x, 9.02, z, 0.76, 0.2, 0.76, red)
      k.cyl(x, 9.4, z, 0.11, 0.14, 0.6, '#b5674c', 8)
    }
    casements(
      k,
      east,
      'front',
      sills,
      [2.3, 4.15, 1.9, 1.05, 4, 2],
      [5.9, 4.15, 0.95, 1.05, 2],
      [7.1, 4.15, 0.75, 1.05, 1]
    )
    casements(k, east, 'front', sills, [2.3, 0.95, 1.9, 1.35, 4], [6, 0.95, 1.5, 1.35, 3])
    casements(
      k,
      middle,
      'front',
      sills,
      [10.4, 4.35, 1.5, 1, 3, 2],
      [15.1, 2.6, 1.05, 2, 2, 5],
      [17.2, 4.3, 0.8, 1, 1]
    )
    casements(k, porch, 'front', sills, [9.2, 1, 1.1, 1.25, 2])
    on(k, porch, 'front', 11.7, () => houseDoor(k, 0, step(k, site) + 0.1, '#3c4a42', white))
    casements(k, gable, 'front', sills, [21.1, 4.05, 1.7, 1.1, 3], [21.1, 0.95, 1.9, 1.35, 4])
    casements(k, low, 'front', sills, [25.6, 1.15, 1.2, 1.05, 2], [28.8, 1.15, 1.2, 1.05, 2])
    casements(
      k,
      east,
      'left',
      sills,
      [-6.3, 4.15, 1.1, 1.05, 2],
      [-2.6, 4.15, 1.1, 1.05, 2],
      [-4.6, 0.95, 1.5, 1.35, 3]
    )
    casements(
      k,
      east,
      'back',
      sills,
      [1.8, 4.15, 1.5, 1.05, 3],
      [6, 4.15, 1.1, 1.05, 2],
      [3.6, 0.95, 1.9, 1.35, 4]
    )
    casements(
      k,
      middle,
      'back',
      sills,
      [10.6, 4.15, 1.5, 1.05, 3],
      [15.6, 4.15, 1.1, 1.05, 2],
      [10.6, 0.95, 1.5, 1.35, 3]
    )
    on(k, middle, 'back', 15.6, () => casement(k, 0, 0.08, 1.7, 2.1, 2, 4))
    casements(k, gable, 'back', sills, [21.1, 4.05, 1.5, 1.1, 3], [21.1, 0.95, 1.5, 1.35, 3])
  }
)

// No. 70. The street is behind the frame, so its front is the `back` side.
const no70 = home(
  [
    [-953.3, -1133.8],
    [0.893, 0.45],
  ],
  (k, site) => {
    const wall = 'paintedStock:#f1efe8',
      board = 'matte:#37322d',
      tile = 'slate:#c0a085',
      tar = 'matte:#2a2724',
      dark = { frame: black, sill: black }
    const main: Plan = [-3.05, 12.7, -9.1, 0],
      cross: Plan = [-6.1, 0, -9.9, 1.1],
      bay: Plan = [3.4, 5.7, -9.5, -6.8],
      store: Plan = [12.7, 16.3, -10, -6.1]
    shell(k, [0, 12.7, -9.1, 0], 2.62, wall, ['back'])
    shell(k, [0, 12.7, -9.1, 0], 5.5, wall, ['front'])
    shell(k, cross, 4.6, wall, ['left'])
    shell(k, cross, 2.75, wall, ['back', 'front'])
    shell(k, [-6.1, 0, 0, 1.1], 4.6, wall, ['right'])
    shell(k, bay, 5.2, wall, ['left', 'right', 'back'])
    shell(k, store, 2.5, wall, ['back', 'right'])
    // East gable wall, up to the boards
    shell(k, main, 2.7, wall, ['right'])
    for (const [plan, side] of [
      [[0, 12.7, -9.1, 0], 'back'],
      [cross, 'back'],
      [bay, 'back'],
    ] as [Plan, Side][])
      plinth(k, plan, side, 0.42, tar)

    const roof = { finish: tile, wall: board, trim: '#4a4138' }
    saddle(k, main, {
      ...roof,
      ridge: [-4.7, 8.5],
      eaves: [2.6, 5.5],
      ends: ['joined', 'gable'],
      from: 2.6,
      over: 0.34,
    })
    saddle(k, cross, { ...roof, axis: 'z', ridge: [-3.05, 8.45], eaves: 4.6, from: 2.7, over: 0.3 })
    on(k, main, 'right', 0, () =>
      lapped(
        k,
        [
          [0.1, 2.7],
          [9, 2.7],
          [4.7, 8.35],
          [0.1, 5.4],
        ],
        board
      )
    )
    for (const side of ['back', 'front'] as const)
      on(k, cross, side, -3.05, () =>
        lapped(
          k,
          [
            [-3, 2.7],
            [3, 2.7],
            [3, 4.6],
            [0, 8.3],
            [-3, 4.6],
          ],
          board
        )
      )
    // Garage under a lower sweep of the same tiles
    planes(k, tile, '#4a4138', gutter, [
      [16.46, 2.35, -10.3],
      [12.7, 2.35, -10.3],
      [12.7, 4.42, -6.05],
      [16.46, 4.42, -6.05],
    ])
    on(k, store, 'front', 0, () => quad(k, 12.7, 16.3, -0.9, 4.39, 0, wall))
    on(k, store, 'right', 0, () =>
      sheet(
        k,
        [
          [6.1, 2.4, 0],
          [10, 2.4, 0],
          [10, 2.5, 0],
          [6.1, 4.38, 0],
        ],
        wall
      )
    )
    on(k, store, 'back', 14.5, () => {
      k.box(0, 1.12, 0.03, 3.1, 2.24, 0.05, tar)
      joints(
        k,
        [
          [-1.5, 0.05],
          [1.5, 0.05],
          [1.5, 2.2],
          [-1.5, 2.2],
        ],
        '#4b453e',
        0.25,
        0.06
      )
      for (const x of [-1.62, 0, 1.62]) k.box(x, 1.12, 0.06, 0.24, 2.5, 0.12, wall)
    })

    // Tall white stacks, tapered above the roof. The first climbs the gable from the ground.
    for (const [x, z, from] of [
      [12.35, -4.1, -0.9],
      [-0.55, -8.5, 3.2],
    ] as const) {
      k.box(x, (from + 8) / 2, z, 1, 8 - from, 1.15, 'matte:#f1efe8')
      k.cyl(x, 9.2, z, 0.52, 0.7, 2.4, 'matte:#f1efe8', 4, 0, Math.PI / 4)
      k.box(x, 10.42, z, 0.92, 0.14, 0.92, 'matte:#f1efe8')
      k.box(x, 10.6, z, 1.04, 0.2, 1.04, 'matte:#ddd9ce')
      k.cyl(x, 10.95, z, 0.13, 0.16, 0.5, '#a9674c', 8)
    }

    // Two small dormers with tiled hats, and a smaller one over the door
    const pitch = (8.5 - 2.6) / 4.4
    const eyebrow = (x: number, w: number, low: number, lights: number) =>
      on(k, [0, 12.7, -(4.7 + (8.5 - low) / pitch), 0], 'back', x, () =>
        dormer(
          k,
          {
            w: w + 0.24,
            low,
            top: low + 1.02,
            pitch,
            side: 'matte:#cfcabd',
            roof: tile,
            over: 0.3,
            hat: [0.85, 0.75],
            trim: '#4a4138',
          },
          () => casement(k, 0, low + 0.1, w, 0.86, lights, 2, black)
        )
      )
    eyebrow(10, 1.35, 4.2, 4)
    eyebrow(7.1, 1.1, 4.2, 3)
    eyebrow(1.8, 0.75, 4.3, 2)
    saddle(k, [3.4, 5.7, -9.5, -4.8], {
      ...roof,
      wall,
      axis: 'z',
      ridge: [4.55, 6.9],
      eaves: 5.2,
      ends: ['joined', [5.2, 1.2]],
      over: 0.34,
    })

    casements(
      k,
      [0, 12.7, -9.1, 0],
      'back',
      dark,
      [12.1, 0.95, 0.55, 1.25, 1],
      [8, 1.05, 1.9, 1.2, 4],
      [6.25, 1.05, 0.5, 1.2, 1],
      [2.85, 0.95, 0.5, 1.15, 1],
      [0.75, 0.95, 0.5, 1.15, 1]
    )
    on(k, main, 'back', 10.5, () => {
      k.box(0, 1.65, 0.03, 1.6, 1.3, 0.07, tar)
      joints(
        k,
        [
          [-0.8, 1],
          [0.8, 1],
          [0.8, 2.3],
          [-0.8, 2.3],
        ],
        '#4b453e',
        0.2,
        0.07
      )
    })
    casements(k, bay, 'back', dark, [4.55, 3.75, 1.5, 0.95, 3, 2], [4.5, 0.95, 0.75, 0.9, 2, 2])
    on(k, main, 'back', 1.8, () => houseDoor(k, 0, step(k, site) + 0.1, black, black))
    casements(k, cross, 'back', dark, [-3.05, 0.95, 1.9, 1.35, 4], [-3.05, 3.7, 1.3, 1, 3, 2])
    casements(
      k,
      cross,
      'left',
      dark,
      [-7.4, 3.2, 1.1, 0.95, 2],
      [-2.4, 3.2, 1.1, 0.95, 2],
      [-7.4, 0.95, 1.5, 1.25, 3],
      [-2.4, 0.95, 1.5, 1.25, 3]
    )
    casements(k, cross, 'front', dark, [-3.05, 0.95, 1.9, 1.35, 4], [-3.05, 3.7, 1.3, 1, 3, 2])
    casements(
      k,
      main,
      'front',
      dark,
      [2.2, 3.9, 1.5, 1.1, 3],
      [6.2, 3.9, 1.1, 1.1, 2],
      [10.4, 3.9, 1.5, 1.1, 3],
      [2.2, 0.95, 1.9, 1.35, 4],
      [10.4, 0.95, 1.9, 1.35, 4]
    )
    on(k, main, 'front', 6.2, () => casement(k, 0, 0.08, 1.7, 2.1, 2, 4, black))
    on(k, main, 'right', -2.2, () => casement(k, 0, 4.1, 1.1, 1, 2, 2, black))
    // Three vents high on the street slope
    for (const x of [5.2, 5.6, 6]) k.box(x, 7.62, -5.4, 0.24, 0.14, 0.32, 'matte:#b9b2a5', -0.93)
  }
)

// No. 68 and the timber store beside it
const no68 = home(
  [
    [-961.6, -1149.4],
    [-0.891, -0.454],
  ],
  (k, site) => {
    const wall = 'stock:#f6dfb4',
      tile = 'pantile:#ffc4a8',
      trim = '#e6e2d6'
    const body: Plan = [0, 12.3, -7.6, 0],
      garage: Plan = [12.3, 16.4, -4.7, 0]
    shell(k, body, 5.2, wall)
    shell(k, garage, 2.7, wall, ['front', 'right', 'back'])
    flat(k, garage, 2.7, trim)
    const over = 0.22,
      rise = 2.2 / 3.8,
      e = 5.2 - rise * over,
      out = 0.14
    for (const s of [1, -1]) {
      const z = s > 0 ? over : -7.6 - over
      const ring: P3[] =
        s > 0
          ? [
              [-out, e, z],
              [12.3 + out, e, z],
              [12.3 + out, 7.4, -3.8],
              [-out, 7.4, -3.8],
            ]
          : [
              [12.3 + out, e, z],
              [-out, e, z],
              [-out, 7.4, -3.8],
              [12.3 + out, 7.4, -3.8],
            ]
      planes(k, tile, trim, trim, ring)
      // Plain rolls, spaced like the tiles of the scan
      rolls(k, ring, 'matte:#96664d', 3.2 / 11)
    }
    for (const [side, x] of [
      ['left', -out],
      ['right', 12.3 + out],
    ] as const) {
      on(k, body, side, -3.8, () => {
        sheet(
          k,
          [
            [-3.8, 5.2, 0],
            [3.8, 5.2, 0],
            [0, 7.4, 0],
          ],
          wall
        )
      })
      for (const s of [-1, 1])
        k.at(x, 0, -3.8, Math.PI / 2, () =>
          k.box(
            (s * 4.02) / 2,
            (7.4 + e) / 2 - 0.05,
            0,
            Math.hypot(4.02, 7.4 - e),
            0.16,
            0.05,
            trim,
            0,
            0,
            -s * Math.atan(rise)
          )
        )
    }
    k.rod(-out, 7.44, -3.8, 12.3 + out, 7.44, -3.8, 0.1, tile, 6)
    for (const x of [4, 9.4]) {
      k.box(x, 7.8, -3.8, 0.85, 1.7, 0.85, 'stock:#cdb389')
      k.box(x, 8.67, -3.8, 0.55, 0.08, 0.55, 'matte:#5c564d')
    }
    k.box(6.7, 6.75, -2.35, 0.2, 0.7, 0.2, 'matte:#d9d5ca')
    // Upright windows close under the eaves, on one continuous sill
    on(k, body, 'front', 0, () => {
      for (const x of [5.4, 6.8, 8.2, 9.4, 10.8])
        glazed(k, x, 3.62, 0.62, 1.05, { lights: 1, frame: '#f1efe8', sill: '' })
      k.box(8.1, 3.57, 0.04, 6.3, 0.09, 0.12, coping)
      for (const x of [5.4, 7.4]) glazed(k, x, 1.05, 0.75, 1.1, { lights: 1, frame: '#f1efe8' })
      glazed(k, 2, 0.95, 1.7, 1.3, { lights: 2, frame: '#f1efe8' })
      k.at(10.6, 0, 0, 0, () => {
        houseDoor(k, 0, step(k, site) + 0.1, '#e4e2da', '#f1efe8')
        k.box(0, 2.42, 0.4, 1.5, 0.1, 0.8, trim)
      })
      for (const x of [0.2, 12.1]) k.box(x, 2.5, 0.06, 0.08, 5, 0.08, trim)
    })
    on(k, garage, 'front', 14.35, () => garageDoor(k, 0, step(k, site), 2.5, '#e6e4dc', '#d3cfc3'))
    for (const at of [-5.4, -2.2])
      on(k, body, 'left', at, () => glazed(k, 0, 3.55, 0.8, 1.1, { lights: 1, frame: '#f1efe8' }))
    on(k, body, 'left', -5.4, () => glazed(k, 0, 1.05, 0.8, 1.1, { lights: 1, frame: '#f1efe8' }))
    for (const x of [2.2, 6.2, 10.2]) {
      on(k, body, 'back', x, () => glazed(k, 0, 3.5, 1.7, 1.2, { lights: 2, frame: '#f1efe8' }))
      on(k, body, 'back', x, () =>
        x === 6.2
          ? glazed(k, 0, 0.1, 1.9, 2.1, { lights: 2, frame: '#f1efe8', sill: '' })
          : glazed(k, 0, 0.9, 1.7, 1.35, { lights: 2, frame: '#f1efe8' })
      )
    }
  }
)
const store68 = home(
  [
    [-957.4, -1146.5],
    [-0.887, -0.462],
  ],
  (k) => {
    const plan: Plan = [0, 2.8, -8.7, 0],
      wood = 'matte:#85705a'
    shell(k, plan, 2.05, wood, undefined, -0.3)
    for (const side of ['front', 'right', 'back', 'left'] as const) {
      const long = side === 'left' || side === 'right',
        r = long ? 4.35 : 1.4
      on(k, plan, side, long ? -4.35 : 1.4, () =>
        joints(
          k,
          [
            [-r, 0],
            [r, 0],
            [r, 2.05],
            [-r, 2.05],
          ],
          'matte:#5d4d3c',
          long ? 0.29 : 0.2,
          0.004
        )
      )
    }
    on(k, plan, 'front', 1.4, () => {
      k.box(0, 1, 0.02, 1.5, 1.95, 0.05, 'matte:#6f5c48')
      k.box(0, 1, 0.05, 0.03, 1.9, 0.02, 'matte:#4a3d30')
    })
    k.box(1.4, 2.12, -4.35, 3.1, 0.12, 9, 'matte:#4c4b48')
  }
)

// No. 66. The street lies behind the frame here too.
const no66 = home(
  [
    [-1003.1, -1157.2],
    [0.896, 0.443],
  ],
  (k, site) => {
    const red = 'brick:#b7aaa6',
      rough = 'matte:#ece7da',
      tile = 'slate:#c98d76',
      navy = '#27324a',
      look = { frame: '#f1efe8', transom: 0.68, sill: '#dedbd1' }
    const main: Plan = [0, 14.7, -7.2, 0],
      east: Plan = [9.3, 14.7, -11.5, -3.6],
      west: Plan = [0, 5.5, -13.3, -3.6],
      porch: Plan = [7.2, 9.3, -8.85, -7.2],
      side: Plan = [14.7, 19.3, -10.8, -7.05],
      range: Plan = [14.7, 19.85, -4.6, 0]
    /** Brick below, roughcast above with a slight drip. */
    const storeys = (plan: Plan, h: number, ...sides: Side[]) => {
      const [a, b, c, d] = plan
      shell(k, plan, 2.9, red, sides)
      shell(k, [a - 0.05, b + 0.05, c - 0.05, d + 0.05], h, rough, sides, 2.85)
    }
    // Windows upstairs sit in the roughcast.
    const upper = (...[x, y, w, h, look]: [number, number, number, number, Parameters<typeof glazed>[5]]) =>
      k.at(0, 0, 0.05, 0, () => glazed(k, x, y, w, h, look))
    storeys(main, 5.8, 'front', 'left', 'right')
    storeys([5.5, 9.3, -7.2, 0], 5.8, 'back')
    storeys(east, 4.95, 'back', 'left', 'right')
    storeys(west, 5.1, 'back', 'left', 'right')
    storeys(range, 4.4, 'front', 'right', 'back')
    shell(k, porch, 2.5, red, ['back'])
    shell(k, side, 2.5, red, ['back', 'right', 'front'])
    const roof = { finish: tile, wall: rough, trim: '#dcd8cc', gutter: 'metal:#2c3036', over: 0.38 }
    saddle(k, main, {
      ...roof,
      ridge: [-3.8, 8.9],
      eaves: 5.8,
      ends: [
        [5.8, 4],
        [5.8, 3.7],
      ],
    })
    saddle(k, east, {
      ...roof,
      axis: 'z',
      ridge: [12, 7.55],
      eaves: 4.95,
      ends: ['joined', 'gable'],
      trim: '#2b2926',
    })
    saddle(k, west, { ...roof, axis: 'z', ridge: [2.75, 7.6], eaves: 5.1, ends: ['joined', [5.1, 2.7]] })
    saddle(k, range, { ...roof, ridge: [-2.3, 6.4], eaves: 4.4, ends: ['joined', 'gable'] })
    lean(k, side, [4.3, 2.5], { ...roof, axis: 'z', wall: red, from: 2.4 })
    lean(k, porch, [2.5, 3.3], { ...roof, wall: red, over: 0.25 })
    stack(k, 12.2, -3.6, 7.8, 10.3, red)
    stack(k, 4.2, -3.8, 8.4, 10.3, red)

    // Half-timbered gable: tie beam, four uprights and white panels
    on(k, east, 'back', 12, () => {
      const oak = 'matte:#24221f'
      k.box(0, 5.05, 0.08, 5.5, 0.24, 0.07, oak)
      for (const x of [-1.35, -0.45, 0.45, 1.35]) {
        const head = 7.35 - Math.abs(x) * 0.963
        k.box(x, (5.1 + head) / 2, 0.075, 0.17, head - 5.1, 0.06, oak)
      }
      for (const s of [-1, 1]) k.box(s * 1.38, 6.13, 0.075, 3.72, 0.2, 0.06, oak, 0, 0, -s * Math.atan(0.963))
      upper(0.1, 3.3, 1.7, 1.5, { ...look, lights: 3 })
      glazed(k, 0.1, 0.75, 1.75, 1.95, { ...look, lights: 3 })
    })
    on(k, west, 'back', 2.75, () => {
      garageDoor(k, 0, step(k, site), 2.5, navy, '#2b2926')
      upper(0, 3.4, 1.5, 1.2, { ...look, lights: 3 })
    })
    for (const at of [-11.6, -8.7]) {
      on(k, west, 'right', at, () => upper(0, 3.7, 1.1, 0.95, { ...look, transom: 0, lights: 2 }))
      on(k, west, 'right', at, () => glazed(k, 0, 1.1, 1.1, 0.95, { ...look, transom: 0, lights: 2 }))
    }
    on(k, [5.5, 9.3, -7.2, 0], 'back', 6.4, () => upper(0, 3.7, 1.1, 1.2, { ...look, lights: 2 }))
    on(k, [5.5, 9.3, -7.2, 0], 'back', 6.35, () => glazed(k, 0, 1, 1, 1.25, { ...look, lights: 2 }))
    on(k, porch, 'back', 8.25, () => houseDoor(k, 0, step(k, site) + 0.1, navy, '#f1efe8'))
    on(k, side, 'back', 17, () => glazed(k, 0, 1, 1.7, 1.2, { ...look, transom: 0, lights: 3 }))
    on(k, range, 'back', 17.3, () => glazed(k, 0, 1, 1.5, 1.2, { ...look, lights: 2 }))
    on(k, range, 'right', -2.3, () => upper(0, 3.1, 1.1, 1.1, { ...look, lights: 2 }))
    for (const x of [2.4, 7.4, 12.2]) {
      on(k, main, 'front', x, () => upper(0, 3.75, 1.6, 1.3, { ...look, lights: 3 }))
      on(k, main, 'front', x, () => glazed(k, 0, 0.85, 1.9, 1.5, { ...look, lights: 3 }))
    }
    on(k, range, 'front', 17.3, () => glazed(k, 0, 0.9, 1.6, 1.4, { ...look, lights: 3 }))
    for (const at of [-2, -10]) on(k, main, 'left', at, () => upper(0, 3.7, 1.1, 1.2, { ...look, lights: 2 }))
  }
)

// No. 62
const no62 = home(
  [
    [-1026.6, -1180.9],
    [-0.886, -0.464],
  ],
  (k, site) => {
    const wall = 'stock:#cbaa7a',
      tile = 'slate:#bb937a',
      waney = 'matte:#463b32',
      trim = '#4b4036',
      look = { frame: '#efede5', sill: 'brick:#b7aaa6' }
    const body: Plan = [0, 16.1, -8, 0],
      middle: Plan = [4.6, 11.5, -8, -0.45]
    const fronts: Plan[] = [
      [0, 4.6, -4, 0],
      [11.5, 16.1, -4, 0],
    ]
    for (const plan of fronts) shell(k, plan, 5.6, wall, ['front'])
    shell(k, [0, 4.6, -0.45, 0], 5.6, wall, ['right'])
    shell(k, [11.5, 16.1, -0.45, 0], 5.6, wall, ['left'])
    shell(k, middle, 5.7, wall, ['front'])
    shell(k, body, 5.7, wall, ['left', 'right', 'back'])
    const roof = { finish: tile, wall: waney, trim, over: 0.35 }
    saddle(k, [0, 16.1, -8, -0.45], { ...roof, ridge: [-4, 8.6], eaves: 5.7, from: 5.5 })
    for (const plan of fronts) {
      const mid = (plan[0] + plan[1]) / 2
      saddle(k, plan, {
        ...roof,
        axis: 'z',
        ridge: [mid, 7.95],
        eaves: 5.6,
        ends: ['gable', 'joined'],
        from: 5.3,
      })
      on(k, plan, 'front', mid, () => {
        lapped(
          k,
          [
            [-2.32, 5.3],
            [2.32, 5.3],
            [2.32, 5.55],
            [0, 7.8],
            [-2.32, 5.55],
          ],
          waney,
          0.24,
          0.035
        )
        casement(k, 0, 3.72, 2.3, 1.4, 4, 3, look.frame)
        k.box(0, 3.64, 0.06, 2.5, 0.09, 0.16, look.sill)
        casement(k, 0, 0.75, 2.4, 1.85, 4, 4, look.frame)
        k.box(0, 0.67, 0.06, 2.6, 0.09, 0.16, look.sill)
        k.box(0, 2.72, 0.02, 2.7, 0.22, 0.05, 'brick:#b7aaa6')
      })
    }
    for (const side of ['left', 'right'] as const)
      on(k, body, side, -4, () => {
        lapped(
          k,
          [
            [-3.5, 5.75],
            [3.5, 5.75],
            [0, 8.4],
          ],
          waney,
          0.24,
          0.035
        )
        casement(k, 0, 5.95, 1.3, 1.1, 3, 3, look.frame)
      })
    casements(k, body, 'left', look, [-3.4, 1, 1.1, 1.3, 2], [-2, 3.8, 1.1, 1.2, 2])
    casements(k, body, 'right', look, [-5, 1, 1.5, 1.3, 3], [-5, 3.8, 1.1, 1.2, 2])

    // Between the gables: dark posts, herringbone brick and three casements
    on(k, middle, 'front', 8.05, () => {
      quad(k, -3.4, 3.4, 3.35, 5.62, 0.006, 'herringbone:#b08a68')
      for (const x of [-3.35, -2.05, -0.95, 0.75, 1.85, 3.35]) k.box(x, 4.45, 0.03, 0.16, 2.3, 0.07, waney)
      for (const y of [3.34, 5.6]) k.box(0, y, 0.035, 6.9, 0.18, 0.08, waney)
      for (const x of [-2.7, -0.1, 2.6]) casement(k, x, 3.95, 1, 1.4, 2, 3, look.frame)
      casement(k, -2.45, 1.45, 1, 0.8, 2, 2, look.frame)
      for (const x of [-0.7, 1.2]) k.box(x, 1, 0.75, 0.34, 2.7, 0.34, wall)
      k.at(0.25, 0, 0, 0, () => houseDoor(k, 0, step(k, site) + 0.1, '#4a3626', '#4a3626'))
      quad(k, -0.85, 1.35, 2.3, 2.45, 0.93, wall)
      // Hipped porch roof
      const [l, r, y, Y] = [-1.15, 1.65, 2.42, 3.42]
      planes(
        k,
        tile,
        trim,
        gutter,
        [
          [l, y, 1.25],
          [r, y, 1.25],
          [r - 1, Y, 0],
          [l + 1, Y, 0],
        ],
        [
          [l, y, 0],
          [l, y, 1.25],
          [l + 1, Y, 0],
        ],
        [
          [r, y, 1.25],
          [r, y, 0],
          [r - 1, Y, 0],
        ]
      )
    })
    const pitch = 2.9 / 3.55
    on(k, [0, 16.1, 0, -4 + (8.6 - 6.55) / pitch], 'front', 8, () =>
      dormer(
        k,
        { w: 2.1, low: 6.55, top: 7.65, pitch, side: tile, roof: 'metal:#8d9292', trim: '#efede5' },
        () => {
          casement(k, 0, 6.68, 1.9, 0.92, 3, 3, look.frame)
        }
      )
    )
    for (const x of [1, 15.1]) stack(k, x, -4, 7.6, 10.2, 'stock:#b6946b')

    // Garage and rear wings
    const garage: Plan = [-3.3, 0, -14.7, -4.8]
    shell(k, garage, 2.5, wall, ['front', 'left', 'back'])
    lean(k, garage, [2.5, 4.3], { ...roof, axis: 'z', wall, from: 2.4 })
    on(k, garage, 'front', -1.65, () => {
      k.box(0, 1.1, 0.02, 2.5, 2.2, 0.05, '#3b332b')
      joints(
        k,
        [
          [-1.2, 0.05],
          [1.2, 0.05],
          [1.2, 2.15],
          [-1.2, 2.15],
        ],
        '#241f1a',
        0.2,
        0.05
      )
    })
    const wing: Plan = [4.3, 8, -9.5, -4]
    shell(k, wing, 5.7, wall, ['back', 'left', 'right'])
    saddle(k, wing, { ...roof, axis: 'z', ridge: [6.15, 8.1], eaves: 5.7, ends: ['joined', 'gable'] })
    const back: Plan = [11, 16.1, -11.8, -8]
    shell(k, back, 2.9, wall, ['back', 'left', 'right'])
    lean(k, back, [2.9, 4.2], { ...roof, wall, from: 2.8 })
    const lobby: Plan = [8, 11, -9.5, -8]
    shell(k, lobby, 2.6, wall, ['back'])
    lean(k, lobby, [2.6, 3.4], { ...roof, wall, from: 2.5, verge: 0 })
    casements(k, lobby, 'back', look, [9.5, 0.9, 1.5, 1.4, 3])
    const small: Plan = [0, 1.45, -14.7, -8]
    shell(k, small, 2.5, wall, ['back', 'right'])
    flat(k, small, 2.5, trim)
    casements(k, wing, 'back', look, [6.15, 3.8, 1.6, 1.3, 3], [6.15, 0.9, 1.9, 1.5, 4])
    casements(k, back, 'back', look, [13.5, 0.9, 2.3, 1.5, 4])
    casements(
      k,
      body,
      'back',
      look,
      [2.6, 3.8, 1.1, 1.2, 2],
      [9.8, 3.8, 1.1, 1.2, 2],
      [13.6, 4.5, 1.5, 1, 3, 2]
    )
    // Climbing roses in cream and pink
    const roses = {
      tints: ['#a9bd8b', '#93ab76', '#bccb98', '#f0cdbb', '#86a070', '#f4ecd6'],
      size: 0.36,
      leaves: 11,
    }
    on(k, body, 'front', 0, () => {
      vine(k, [3.55, 4.55], [0.1, 3.9], { ...roses, seed: 3 })
      vine(k, [0.15, 4.4], [2.85, 3.6], { ...roses, seed: 5, leaves: 8 })
      vine(k, [11.6, 12.5], [0.1, 4.6], { ...roses, seed: 8 })
      vine(k, [12.3, 15.8], [2.85, 3.6], { ...roses, seed: 11, leaves: 8 })
    })
  }
)

// No. 60. The street lies behind the frame.
const no60 = home(
  [
    [-1069.3, -1191.7],
    [0.906, 0.423],
  ],
  (k, site) => {
    const wall = 'matte:#eeebe2',
      red = 'brick:#bfaeab',
      tile = 'slate:#a39890',
      trim = '#3a3531',
      look = { frame: '#f1efe8', sill: red }
    const main: Plan = [0, 21.3, -7.6, 0],
      rear: Plan = [13.2, 21.3, -3.8, 1.9],
      porch: Plan = [5, 9.7, -9.55, -7.6],
      garage: Plan = [18.1, 21, -11.35, -7.2]
    shell(k, main, 6, wall)
    shell(k, rear, 6, wall, ['front', 'left', 'right'])
    shell(k, garage, 2.5, wall, ['back', 'left', 'right'])
    plinth(k, main, 'back', 0.6, red)
    plinth(k, main, 'left', 0.6, red)
    const roof = { finish: tile, wall, trim, over: 0.5, gutter }
    saddle(k, main, {
      ...roof,
      ridge: [-3.8, 8.4],
      eaves: 6,
      ends: [
        [6, 3.9],
        [6, 3.9],
      ],
    })
    saddle(k, rear, { ...roof, axis: 'z', ridge: [17.25, 8.35], eaves: 6, ends: [[6, 3.9], 'joined'] })
    saddle(k, garage, {
      ...roof,
      axis: 'z',
      ridge: [19.55, 3.9],
      eaves: 2.5,
      ends: ['joined', [2.5, 1.4]],
      over: 0.3,
    })
    stack(k, 13.4, -3.8, 7.9, 10.1, red)
    stack(k, 2.6, -3.9, 7.4, 9.8, red)

    // Steep porch gable with a wide brick arch
    shell(k, porch, 3.5, wall, ['left', 'right'])
    const arch = { at: 0, w: 1.75, spring: 1.35, deep: 1.1, floor: 0.12, lining: 'matte:#ddd6c8' }
    on(k, porch, 'back', 7.35, () => {
      archedWall(k, [-2.35, 2.35], [-0.6, 3.5], arch, wall)
      archRing(k, arch, 0, 0.32, 0.07, red)
      for (const s of [-1, 1]) k.box(s * 1.78, 0.1, 0.02, 1.14, 1, 0.05, red)
      k.box(0, 0.02, 0.35, 2.6, 0.12, 0.7, 'brick:#bfaeab')
      k.at(0, 0, -1.08, 0, () => {
        k.box(0, 1.2, 0.02, 1.15, 2.15, 0.06, 'matte:#5a3d25')
        k.box(0, 1.2, 0.055, 0.98, 2.05, 0.03, 'matte:#85572f')
        joints(
          k,
          [
            [-0.48, 0.2],
            [0.48, 0.2],
            [0.48, 2.2],
            [-0.48, 2.2],
          ],
          'matte:#4a3019',
          0.16,
          0.075
        )
        k.box(0, 1.8, 0.075, 0.24, 0.34, 0.02, 'glass:#39434a')
      })
      casement(k, 0, 3.95, 1.7, 0.95, 5, 3, look.frame)
      k.box(0, 5, 0.03, 2, 0.16, 0.06, red)
      k.box(0, 3.85, 0.05, 2, 0.12, 0.12, red)
      for (const s of [-1, 1]) {
        casement(k, s * 1.62, 3, 0.26, 0.95, 1, 3, look.frame)
        for (const y of [2.9, 4.04]) k.box(s * 1.62, y, 0.03, 0.44, 0.14, 0.06, red)
        k.box(s * 2.2, 3.42, 0.03, 0.36, 0.14, 0.08, red)
      }
    })
    saddle(k, [5, 9.7, -9.55, -6.4], {
      ...roof,
      axis: 'z',
      ridge: [7.35, 6.6],
      eaves: 3.5,
      ends: ['joined', 'gable'],
      over: 0.32,
    })

    casements(
      k,
      main,
      'back',
      look,
      [2.6, 4.25, 1.6, 1.15, 3],
      [2.5, 0.95, 2.4, 1.35, 5],
      [11.2, 4.25, 0.5, 1.15, 1],
      [13.6, 4.25, 1.9, 1.15, 4],
      [17.6, 4.25, 1.5, 1.15, 3],
      [11.6, 0.95, 1.5, 1.35, 3],
      [15.2, 0.95, 1.9, 1.35, 4]
    )
    on(k, garage, 'back', 19.55, () => garageDoor(k, 0, step(k, site), 2.3, '#4f3f31', '#e9e6dc'))
    casements(
      k,
      main,
      'left',
      look,
      [-5.4, 4.25, 1.1, 1.15, 2],
      [-2.2, 4.25, 1.1, 1.15, 2],
      [-3.8, 0.95, 1.9, 1.35, 4]
    )
    casements(k, main, 'right', look, [-5.4, 4.25, 1.1, 1.15, 2])
    casements(
      k,
      main,
      'front',
      look,
      [2.2, 4.25, 1.5, 1.15, 3],
      [6.6, 4.25, 1.1, 1.15, 2],
      [10.8, 4.25, 1.5, 1.15, 3],
      [2.2, 0.95, 1.9, 1.35, 4],
      [10.8, 0.95, 1.9, 1.35, 4]
    )
    on(k, main, 'front', 6.6, () => casement(k, 0, 0.08, 1.7, 2.1, 2, 4))
    casements(
      k,
      rear,
      'front',
      look,
      [15.2, 4.25, 1.5, 1.15, 3],
      [19.3, 4.25, 1.5, 1.15, 3],
      [17.25, 0.95, 2.4, 1.35, 5]
    )
  }
)

export const houses: Record<string, Home> = {
  w148247865: no74,
  w139486347: no72,
  w139486341: no70,
  w148247864: no68,
  w148248194: store68,
  w148247863: no66,
  w148247862: no62,
  w148247861: no60,
}
