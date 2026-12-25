import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { beam, rolls, type Plan } from './conduitShell'
import { lean, on, saddle, shell, step, windows, type Saddle } from './huntingdonShell'
import { garageDoor, houseDoor, sheet, stack, type P3 } from './placeParts'

// Homes at the south end of Thornton Road, the workshop behind the filling
// station and two outbuildings. places/thorntonSouth.ts lists the evidence for
// the homes. The brick and roof of the workshop show behind the pumps on 9 May
// 2010 and 29 June 2013: https://www.geograph.org.uk/photo/1849525 and /3536623
// Its doors, glazing and sign are estimates.
type Home = (k: Kit, site: Feature) => void
const white = '#eeece5'

/** Paint from the middle of one mapped edge. +X runs along it and +Z faces outdoors. */
const facing =
  (edge: number, paint: Home): Home =>
  (k, site) => {
    const a = site.points[edge],
      b = site.points[(edge + 1) % site.points.length]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(k, site))
  }

const front = (k: Kit, site: Feature, plan: Plan, x: number, paint: string, light = true) =>
  on(k, plan, 'front', x, () => houseDoor(k, 0, step(k, site), paint, white, light))
const garage = (k: Kit, site: Feature, plan: Plan, x: number, w: number, paint: string) =>
  on(k, plan, 'front', x, () => garageDoor(k, 0, step(k, site), w, paint, white))

/** Broad outside stack with tiled shoulders, seen on the houses of 2013. */
function breast(k: Kit, shoulder: number, top: number, brick: string, tile: string) {
  k.box(0, (shoulder - 0.6) / 2, 0.26, 1.42, shoulder + 0.6, 0.56, brick)
  for (const s of [-1, 1]) {
    const cheek: P3[] = [
      [s * 0.71, shoulder, 0.54],
      [s * 0.46, shoulder + 0.3, 0.54],
      [s * 0.46, shoulder, 0.54],
    ]
    sheet(k, s > 0 ? cheek : cheek.reverse(), brick)
    k.box(s * 0.612, shoulder + 0.172, 0.26, 0.48, 0.07, 0.62, tile, 0, 0, -s * 0.876)
  }
  k.box(0, (shoulder + top) / 2, 0.2, 0.92, top - shoulder, 0.68, brick)
  k.box(0, top - 0.16, 0.2, 1, 0.16, 0.76, brick)
  for (const s of [-1, 1]) k.cyl(s * 0.2, top + 0.14, 0.2, 0.1, 0.12, 0.3, '#a5644a', 8)
}
/** Rainwater pipes at places along the front of a plan. */
function pipes(k: Kit, plan: Plan, eaves: number, ...at: number[]) {
  for (const x of at) on(k, plan, 'front', x, () => k.box(0, eaves / 2 - 0.2, 0.06, 0.075, eaves, 0.075, white))
}
/** Flat felt roof with a pale edge. */
function lid(k: Kit, [x0, x1, z0, z1]: Plan, y: number, trim = white) {
  k.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0 + 0.24, 0.2, z1 - z0 + 0.24, trim)
  k.box((x0 + x1) / 2, y + 0.09, (z0 + z1) / 2, x1 - x0 + 0.14, 0.05, z1 - z0 + 0.14, 'matte:#74736f')
}

const no141 = facing(2, (k, site) => {
  const brick = 'stock:#e9cfa6',
    tile = 'slate:#a08e80',
    sill = 'brick:#8f5a48'
  const main: Plan = [-4.5, 2.6, -9.3, -1.3],
    wing: Plan = [2, 8.25, -10.2, 0],
    gable: Plan = [-4.2, 0.2, -5, 0],
    side: Plan = [-8.25, -4.5, -9.6, -0.4]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill, vent: 0.36 }
  shell(k, main, 4.9, brick, ['front', 'back', 'left'])
  // Runs on inside the wing, up to its ridge.
  saddle(k, [-4.5, 5.12, -9.3, -1.3], {
    ...roof,
    ridge: [-5.3, 7.8],
    eaves: 4.9,
    ends: [[4.9, 3.2], 'joined'],
  })
  shell(k, wing, 4.9, brick)
  saddle(k, wing, {
    ...roof,
    axis: 'z',
    ridge: [5.12, 7.8],
    eaves: 4.9,
    ends: [
      [4.9, 2.9],
      [4.9, 2.9],
    ],
  })
  shell(k, gable, 4.9, brick, ['front', 'left', 'right'])
  saddle(k, gable, { ...roof, axis: 'z', ridge: [-2, 6.6], eaves: 4.9, ends: ['gable', 'joined'] })
  shell(k, side, 3, brick, ['front', 'back', 'left'])
  lean(k, side, [3, 4.1], { ...roof, axis: 'z', over: 0.2 })
  windows(k, wing, 'front', style, [5.12, 0.8, 2.7, 1.45, 4], [5.12, 3.38, 2.2, 1.2, 3])
  windows(k, gable, 'front', style, [-2, 0.85, 2.1, 1.35, 3], [-2, 3.4, 1.7, 1.18, 3])
  windows(k, main, 'front', style, [1.1, 3.5, 0.9, 1.05, 1])
  windows(
    k,
    wing,
    'right',
    style,
    [-7.6, 0.9, 1.3, 1.25, 2],
    [-7.8, 3.45, 1.2, 1.1, 2],
    [-2.1, 3.45, 0.7, 1.1, 1]
  )
  windows(k, wing, 'back', style, [5.12, 0.4, 2.6, 1.75, 4], [5.12, 3.4, 2, 1.2, 3])
  windows(k, main, 'back', style, [-2.9, 0.9, 1.7, 1.2, 2], [0.4, 0.9, 1.1, 1.2, 2], [-1.4, 3.4, 1.9, 1.2, 3])
  on(k, wing, 'right', -5.1, () => breast(k, 5.2, 9, brick, tile))
  front(k, site, main, 1.1, '#5f2c2c')
  k.box(1.1, 2.5, -0.62, 1.86, 0.12, 1.4, white)
  garage(k, site, side, -6.4, 2.3, '#e6e3da')
  pipes(k, gable, 4.9, -4.05)
  pipes(k, wing, 4.9, 8.1)
})

const no139 = facing(8, (k, site) => {
  const brick = 'brick:#c9b2a2',
    tile = 'slate:#9c7d6c'
  const main: Plan = [-5.5, 10.15, -9.6, -3],
    wing: Plan = [-5.5, 0.3, -6, 0],
    porch: Plan = [0.3, 5.6, -3, 0],
    rear: Plan = [-3.95, 2.6, -14.4, -9.6]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill: 'stone:#cfc4b2', vent: 0.36 }
  shell(k, main, 5, brick)
  saddle(k, main, {
    ...roof,
    ridge: [-6.3, 7.3],
    eaves: 5,
    ends: [
      [5, 2.9],
      [5, 2.9],
    ],
  })
  shell(k, [-5.5, 0.3, -3, 0], 5, brick, ['front', 'left', 'right'])
  saddle(k, wing, { ...roof, axis: 'z', ridge: [-2.6, 6.75], eaves: 5, ends: [[5, 2.4], 'joined'] })
  shell(k, porch, 3, brick, ['front', 'right'])
  lean(k, porch, [4.2, 3], { ...roof, over: 0.25 })
  shell(k, rear, 2.9, brick, ['back', 'left', 'right'])
  lid(k, rear, 3)
  windows(k, wing, 'front', style, [-2.6, 0.75, 2.9, 1.5, 4], [-2.6, 3.42, 2.3, 1.2, 3])
  windows(k, wing, 'right', style, [-1.5, 3.5, 0.6, 0.9, 1])
  windows(k, main, 'front', style, [7.9, 0.85, 2.2, 1.35, 3], [7.9, 3.45, 1.9, 1.15, 3])
  windows(k, main, 'right', style, [-5, 0.95, 1.2, 1.2, 2], [-7.6, 3.5, 1, 1.1, 2])
  windows(k, main, 'left', style, [-8, 3.5, 1, 1.1, 2])
  windows(k, rear, 'back', style, [-0.7, 0.25, 3.4, 2, 4])
  windows(k, main, 'back', style, [6.4, 0.9, 2, 1.25, 3], [5.2, 3.45, 1.5, 1.15, 2], [-1, 3.45, 1.9, 1.15, 3])
  front(k, site, porch, 1.35, '#2f4b43')
  on(k, porch, 'front', 2.35, () => k.box(0, 1.55, 0.02, 0.4, 1.2, 0.05, 'glass:#5b666c'))
  garage(k, site, porch, 4.15, 2.25, '#d9ddd9')
  stack(k, 3.2, -6.3, 6.6, 8.5, brick, 3)
  pipes(k, wing, 5, -5.35)
  pipes(k, main, 5, 10)
})

const no137 = facing(4, (k, site) => {
  const brick = 'stock:#f0deba',
    tile = 'slate:#949190'
  const main: Plan = [-5.1, 5.1, -6.3, 0],
    side: Plan = [-9.55, -5.1, -6.2, 2.9]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white, trim: '#f1f0eb' },
    style = { frame: white, sill: 'slate:#6b4a3e', vent: 0.36 }
  shell(k, main, 4.9, brick)
  saddle(k, main, { ...roof, ridge: [-3.15, 7.1], eaves: 4.9 })
  // The garage reaches forward under one long slope.
  shell(k, side, 2.9, brick)
  saddle(k, side, { ...roof, ridge: [-2.3, 5.6], eaves: [2.9, 3.2], ends: ['gable', 'joined'], over: 0.22 })
  // Cheek and barge board of the garage roof, in front of the house
  sheet(
    k,
    [
      [-5.1, 2.88, 2.9],
      [-5.1, 2.88, 0],
      [-5.1, 4.38, 0],
    ],
    brick
  )
  beam(k, [-5.08, 2.72, 3.12], [-5.08, 4.33, 0], 0.18, 0.05, roof.trim)
  windows(k, main, 'front', style, [3.05, 0.6, 2.7, 1.65, 4], [-3, 0.9, 1.9, 1.35, 3])
  windows(k, main, 'front', style, [3.05, 3.4, 2.3, 1.2, 3], [0.4, 3.5, 0.9, 1.05, 1], [-3, 3.4, 1.9, 1.2, 3])
  windows(k, main, 'back', style, [2.7, 0.3, 2.7, 1.9, 4], [-2.6, 0.9, 1.7, 1.2, 2])
  windows(k, main, 'back', style, [2.7, 3.4, 1.9, 1.2, 3], [-2.6, 3.4, 1.7, 1.2, 2])
  windows(k, main, 'right', style, [-3.1, 3.5, 0.8, 1.05, 1])
  windows(k, side, 'left', style, [-3.6, 1, 1.2, 1.1, 2])
  windows(k, side, 'back', style, [-7.3, 0.9, 1.5, 1.2, 2])
  front(k, site, main, 0.4, '#3a4f6a')
  // Flat canopy on two posts beside the garage
  k.box(-0.15, 2.38, 0.62, 2.9, 0.16, 1.3, white)
  for (const x of [-1.45, 1.2]) k.box(x, 1.05, 1.15, 0.09, 2.6, 0.09, white)
  garage(k, site, side, -7.3, 2.6, '#8b3f35')
  stack(k, 4.6, -3.15, 6.6, 8.3, brick, 2)
  pipes(k, main, 4.9, 4.95)
})

const no135 = facing(4, (k, site) => {
  const brick = 'brick:#d8c3b3',
    tile = 'slate:#90807a',
    render = 'plaster:#e9e2d2'
  const main: Plan = [-5.8, 5.7, -9, -2.2],
    wing: Plan = [1.15, 5.7, -5, 0],
    porch: Plan = [-5.8, -0.25, -2.2, -0.05],
    rear: Plan = [-5.75, 0.25, -13.35, -9]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill: 'stone:#cfc4b2', vent: 0.36 }
  shell(k, main, 5, brick)
  saddle(k, main, { ...roof, ridge: [-5.6, 6.85], eaves: 5, ends: ['gable', 'gable'] })
  // Pale render over the ground floor of the wing
  const projection: Plan = [1.15, 5.7, -2.2, 0],
    cross = { ...roof, wall: render, axis: 'z', ridge: [3.42, 6.35] } satisfies Partial<Saddle>
  shell(k, projection, 2.7, brick, ['front', 'left', 'right'])
  shell(k, projection, 5.35, render, ['front', 'right'], 2.7)
  shell(k, wing, 5.35, render, ['left'], 2.7)
  saddle(k, projection, { ...cross, eaves: 5.35, ends: ['gable', 'joined'] })
  // The rest stops just inside the gable wall of the house, without gutters.
  saddle(k, [0.85, 5.55, -5, -2.2], {
    ...cross,
    trim: tile,
    gutter: tile,
    eaves: [5.218, 5.416],
    ends: ['joined', 'joined'],
    over: 0,
  })
  shell(k, porch, 2.6, brick, ['front', 'left', 'right'])
  lean(k, porch, [4.1, 2.6], { ...roof, over: 0.25 })
  shell(k, rear, 2.7, brick, ['back', 'left', 'right'])
  lean(k, rear, [2.7, 3.5], { ...roof, over: 0.2 })
  windows(k, wing, 'front', style, [3.42, 0.7, 2.7, 1.55, 4], [3.42, 3.5, 2.3, 1.2, 3])
  windows(k, main, 'front', style, [-3.6, 4.02, 1.7, 0.75, 2])
  windows(k, porch, 'front', style, [-1.35, 0.95, 1.1, 1.1, 2])
  windows(k, main, 'right', style, [-7, 0.95, 1.2, 1.2, 2], [-7, 3.5, 1.1, 1.1, 2])
  windows(
    k,
    main,
    'back',
    style,
    [3.2, 0.35, 2.7, 1.85, 4],
    [3.2, 3.45, 1.9, 1.15, 3],
    [-2.8, 3.75, 1.7, 0.95, 2]
  )
  windows(k, rear, 'back', style, [-2.7, 0.3, 3, 1.8, 4])
  front(k, site, main, 0.45, '#4b3527')
  k.box(0.45, 2.42, -1.3, 1.38, 0.12, 1.7, white)
  garage(k, site, porch, -4, 2.3, '#3f5247')
  stack(k, -1, -5.6, 6.3, 7.9, brick, 2)
  pipes(k, wing, 5.35, 5.55)
})

const no142 = facing(0, (k, site) => {
  const brick = 'stock:#e2c391',
    tile = 'slate:#a5836e',
    boards = '#ece7da'
  const main: Plan = [-8.4, 4, -9.95, 0],
    gable: Plan = [-3.7, 0.7, -5, 0.04],
    side: Plan = [4, 8.4, -7.2, 0]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill: 'brick:#8f5a48', vent: 0.36 }
  shell(k, main, 3, brick)
  saddle(k, main, { ...roof, ridge: [-4.97, 7.4], eaves: 3, gaps: [[-3.7, 0.7]] })
  shell(k, gable, 2.75, brick, ['front'])
  shell(k, gable, 4.35, boards, ['front', 'left', 'right'], 2.75)
  saddle(k, gable, {
    ...roof,
    wall: boards,
    axis: 'z',
    ridge: [-1.5, 6.6],
    eaves: 4.35,
    ends: ['gable', 'joined'],
  })
  for (let y = 2.95; y < 6.2; y += 0.2) {
    const w = Math.min(4.36, (6.5 - y) * 1.92)
    k.box(-1.5, y, 0.05, w, 0.022, 0.025, '#cfc9ba')
  }
  // A raised front wall hides most of the garage roof.
  shell(k, [4, 8.4, -7.2, 0.015], 3.9, brick, ['front'])
  shell(k, side, 3, brick, ['back', 'right'])
  lean(k, side, [3, 3.75], { ...roof, over: 0 })
  k.box(6.2, 3.94, -0.08, 4.5, 0.1, 0.34, 'stone:#cfc4b2')
  windows(k, gable, 'front', style, [-1.5, 0.75, 2.8, 1.5, 4], [-1.5, 3.45, 2.1, 1.25, 3])
  windows(k, main, 'front', style, [-6.1, 0.85, 2.3, 1.4, 3])
  windows(
    k,
    main,
    'left',
    style,
    [-3.1, 0.9, 1.2, 1.25, 2],
    [-7.4, 0.9, 1.2, 1.25, 2],
    [-4.97, 3.7, 2, 1.25, 3]
  )
  windows(k, main, 'right', style, [-4.97, 4.5, 1.3, 1.1, 2])
  windows(
    k,
    main,
    'back',
    style,
    [-5.6, 0.35, 2.7, 1.85, 4],
    [-1.6, 0.9, 1.8, 1.25, 3],
    [2.2, 0.95, 1, 1.15, 2]
  )
  front(k, site, main, 2.35, '#7a2f2b')
  k.box(2.35, 2.42, 0.5, 1.9, 0.12, 1.1, white)
  garage(k, site, side, 6.2, 2.4, '#e9e7df')
  on(k, main, 'left', -4.97, () => k.box(0, 5.35, 0.02, 0.55, 0.3, 0.03, 'brick:#7e5c45'))
  stack(k, 1.9, -5.6, 6.5, 8.5, brick, 3)
  pipes(k, main, 3, -8.25)
})

const no140 = facing(0, (k, site) => {
  const brick = 'stock:#e6c78f',
    tile = 'slate:#85776c'
  const main: Plan = [-3.7, 8.05, -7.45, 0],
    bay: Plan = [3.55, 8.05, -4, 2.28],
    wing: Plan = [-3.7, 2.2, -12.3, -3.75],
    rear: Plan = [-3.7, 2.2, -16.25, -12.3]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill: '#e8e5dc', vent: 0.36 }
  shell(k, main, 5.4, brick)
  saddle(k, main, {
    ...roof,
    ridge: [-3.75, 8],
    eaves: 5.4,
    gaps: [[3.55, 8.05]],
    // Steep enough to cover the ends of both wings
    ends: [
      [5.4, 2.9],
      [5.4, 2.9],
    ],
  })
  shell(k, [3.55, 8.05, 0, 2.28], 5.4, brick, ['front', 'left', 'right'])
  saddle(k, bay, { ...roof, axis: 'z', ridge: [5.8, 7.25], eaves: 5.4, ends: [[5.4, 2.1], 'joined'] })
  shell(k, [-3.7, 2.2, -12.3, -7.45], 5.4, brick, ['back', 'left', 'right'])
  saddle(k, wing, { ...roof, axis: 'z', ridge: [-0.75, 7.9], eaves: 5.4, ends: ['joined', [5.4, 2.9]] })
  shell(k, rear, 3.2, brick, ['back', 'left', 'right'])
  lid(k, rear, 3.3)
  windows(k, bay, 'front', style, [5.8, 0.75, 2.6, 1.5, 3], [5.8, 3.7, 2.1, 1.3, 3])
  windows(
    k,
    main,
    'front',
    style,
    [-1.5, 0.85, 2.3, 1.4, 3],
    [-1.5, 3.75, 2, 1.25, 3],
    [2.4, 3.85, 1.1, 1.15, 2]
  )
  windows(k, main, 'right', style, [-5.4, 0.95, 1.1, 1.2, 2], [-5.4, 3.8, 1.1, 1.2, 2])
  windows(
    k,
    wing,
    'left',
    style,
    [-10.4, 0.95, 1.3, 1.2, 2],
    [-10.2, 3.8, 1.2, 1.2, 2],
    [-6.6, 3.8, 1.2, 1.2, 2]
  )
  windows(k, wing, 'back', style, [-0.75, 3.8, 2.1, 1.2, 3])
  windows(k, main, 'back', style, [5.2, 0.35, 2.8, 1.9, 4], [5.2, 3.8, 2, 1.2, 3])
  windows(k, rear, 'left', style, [-14.3, 0.9, 1.8, 1.2, 3])
  windows(k, rear, 'back', style, [-0.75, 0.3, 2.6, 1.9, 3])
  on(k, main, 'left', -3.4, () => breast(k, 5.6, 9.3, brick, tile))
  front(k, site, main, 2.45, '#2d4636')
  k.box(2.5, 2.5, 0.62, 2, 0.13, 1.3, white)
  k.box(1.62, 1.15, 1.14, 0.1, 2.6, 0.1, white)
  pipes(k, main, 5.4, -3.5)
  pipes(k, bay, 5.4, 7.9)
})

const no138 = facing(2, (k, site) => {
  const brick = 'brick:#c4a797',
    tile = 'slate:#a98572',
    hung = 'slate:#c08a73'
  const main: Plan = [-6.15, 6.15, -7.5, 0],
    wing: Plan = [-1.7, 6.15, -11.5, -4],
    porch: Plan = [-3.1, 2.5, 0, 1.05]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill: 'slate:#6b4a3e', vent: 0.36 }
  shell(k, main, 5, brick)
  saddle(k, main, { ...roof, ridge: [-3.75, 7.5], eaves: 5 })
  const outer: Plan = [-1.7, 6.15, -11.5, -7.5],
    cross = { ...roof, axis: 'z', ridge: [2.2, 7.3] } satisfies Partial<Saddle>
  shell(k, outer, 5, brick, ['back', 'left', 'right'])
  saddle(k, outer, { ...cross, eaves: 5, ends: ['joined', 'gable'] })
  // The rest stops just inside the gable wall of the house, without gutters.
  saddle(k, [-1.7, 6, -7.5, -4], {
    ...cross,
    trim: tile,
    gutter: tile,
    eaves: [5, 5.087],
    ends: ['joined', 'joined'],
    over: 0,
  })
  // Tile hanging between the two storeys, over a shared porch and bay
  k.box(-0.3, 3.1, 0.03, 5.6, 0.75, 0.06, hung)
  shell(k, porch, 0.75, brick, ['front', 'left', 'right'])
  shell(k, porch, 2.15, brick, ['right'], 0.7)
  lean(k, porch, [2.75, 2.25], { ...roof, over: 0.18, verge: 0.1 })
  k.box(0.05, 1.45, 0.98, 0.3, 1.5, 0.14, brick)
  on(k, porch, 'left', 0.52, () => k.box(0, 1.45, 0.012, 0.86, 1.4, 0.03, 'glass:#46505a'))
  windows(k, porch, 'front', { ...style, sill: '' }, [-1.6, 0.75, 2.85, 1.4, 4])
  windows(k, main, 'front', style, [-4.7, 0.9, 1.7, 1.3, 2], [4.4, 0.9, 1.9, 1.3, 3])
  windows(k, main, 'front', style, [-4.4, 3.5, 2.1, 1.2, 3], [-0.3, 3.55, 1.2, 1.1, 2], [4.2, 3.5, 2.1, 1.2, 3])
  windows(k, main, 'right', style, [-2, 0.95, 1, 1.2, 2], [-3.75, 3.55, 0.8, 1.1, 1])
  windows(k, main, 'left', style, [-5.6, 0.95, 1.2, 1.2, 2])
  windows(k, wing, 'back', style, [2.2, 0.35, 2.8, 1.85, 4], [2.2, 3.5, 2.1, 1.2, 3])
  windows(k, wing, 'right', style, [-9.4, 0.95, 1.2, 1.2, 2])
  front(k, site, porch, 1.35, '#39556e')
  on(k, main, 'left', -3.2, () => breast(k, 4.9, 8.9, brick, tile))
  pipes(k, main, 5, 6)
})

const no136 = facing(0, (k, site) => {
  const brick = 'stock:#f1e0bd',
    tile = 'slate:#9a8a80'
  const main: Plan = [-5.6, 12.6, -9, -2.5],
    wing: Plan = [-5.6, 5.55, -9, 0]
  const roof = { finish: tile, wall: brick, course: 0.42, gutter: white },
    style = { frame: white, sill: 'stone:#cfc4b2', vent: 0.36 }
  shell(k, [5.55, 12.6, -9, -2.5], 5.4, brick, ['front', 'back', 'right'])
  // Starts below the hipped end of the wing.
  saddle(k, [2.6, 12.6, -9, -2.5], { ...roof, ridge: [-5.75, 7], eaves: 5.4, ends: ['joined', [5.4, 3]] })
  shell(k, wing, 5.4, brick)
  saddle(k, wing, {
    ...roof,
    ridge: [-4.5, 7.75],
    eaves: 5.4,
    ends: [
      [5.4, 4.2],
      [5.4, 4.2],
    ],
  })
  windows(
    k,
    wing,
    'front',
    style,
    [-3.1, 0.8, 2.6, 1.45, 4],
    [-3.1, 3.75, 2.1, 1.25, 3],
    [2.6, 3.75, 2.1, 1.25, 3]
  )
  windows(k, wing, 'front', style, [0.2, 3.85, 0.9, 1.1, 1], [3.5, 0.85, 1.9, 1.4, 3])
  windows(k, main, 'front', style, [9.1, 3.8, 2, 1.2, 3])
  windows(k, main, 'back', style, [-2.8, 0.4, 2.7, 1.9, 4], [3, 0.9, 1.8, 1.25, 3], [9.2, 0.4, 2.6, 1.9, 4])
  windows(k, main, 'back', style, [-2.8, 3.8, 2, 1.2, 3], [3, 3.8, 1.2, 1.2, 2], [9.2, 3.8, 2, 1.2, 3])
  windows(k, wing, 'left', style, [-2.8, 0.95, 1.2, 1.2, 2], [-6.4, 3.8, 1.2, 1.2, 2])
  windows(k, main, 'right', style, [-5.75, 3.8, 1.1, 1.2, 2])
  front(k, site, wing, 0.4, '#6b3a2c')
  k.box(0.4, 2.45, 0.52, 1.7, 0.12, 1.1, white)
  garage(k, site, main, 9.1, 4.2, '#e6e2d6')
  stack(k, -1.6, -4.5, 7, 9, brick, 3)
})

/** Flat-roofed double garage at the end of the private drive. */
const flatGarage = facing(3, (k, site) => {
  const brick = 'brick:#c8b0a0'
  const plan: Plan = [-3.4, 3.35, -6.7, 0]
  shell(k, plan, 2.72, brick)
  lid(k, plan, 2.82, '#e4e1d8')
  for (const x of [-1.6, 1.6]) garage(k, site, plan, x, 2.35, x < 0 ? '#e8e6de' : '#dcdcd6')
  windows(k, plan, 'back', { frame: white }, [0, 1.3, 1.2, 0.8, 2])
})

/** Timber-doored store in the garden behind. */
const gardenStore = facing(0, (k, site) => {
  const boards = 'matte:#6c5a48',
    plan: Plan = [-3.4, 3, -9, 0]
  shell(k, plan, 3.05, 'stock:#e4cda6')
  saddle(k, plan, {
    finish: 'slate:#96908b',
    wall: boards,
    axis: 'z',
    ridge: [-0.2, 4.4],
    eaves: 3.05,
    gutter: 'metal:#4a4c4c',
  })
  on(k, plan, 'front', -0.2, () => {
    const y = step(k, site)
    for (const s of [-1, 1]) {
      k.box(s * 0.68, y + 1.08, 0.03, 1.32, 2.16, 0.06, boards)
      for (const v of [0.35, 1.8]) k.box(s * 0.68, y + v, 0.07, 1.2, 0.12, 0.03, 'matte:#5c4c3c')
    }
  })
  windows(k, plan, 'right', { frame: white }, [-4.4, 1.05, 1.3, 1, 2])
  windows(k, plan, 'left', { frame: white }, [-4.4, 1.05, 1.3, 1, 2])
})

/**
 * Motorcycle workshop behind the filling station. Its sides are square to the
 * back wall, while the front towards the forecourt runs 11 degrees off.
 */
const workshop: Home = (k, site) => {
  const [, , , c, d, e] = site.points
  const brick = 'brick:#c2a796',
    sheetRoof = 'metal:#a9acab',
    dark = 'metal:#2f3435'
  const X = 23.28,
    back = -11.14,
    step1 = 18.05,
    peak = 13.4,
    foot = -0.7
  /** Roof height, and the front wall line. */
  const top = (x: number) => (x < peak ? 2.4 + (x / peak) * 3.7 : 6.1 - ((x - peak) / (X - peak)) * 3.1),
    line = (x: number) => x * 0.1986
  k.at(e[0], 0, e[1], yawOf(d, c), () => {
    // Front gable
    k.at(0, 0, 0, -0.196, () => {
      const w = 18.38,
        at = (x: number) => x / 0.981
      sheet(
        k,
        [
          [0, foot, 0],
          [w, foot, 0],
          [w, top(step1), 0],
          [at(peak), 6.1, 0],
          [0, 2.4, 0],
        ],
        brick
      )
      const y = k.scope === 'building' ? 0 : 0.12
      k.box(16.9, y + 1.1, 0.03, 1.5, 2.3, 0.08, dark)
      k.box(16.9, y + 1.12, 0.075, 1.3, 2.08, 0.02, 'glass:#46525a')
      k.box(16.9, y + 1.1, 0.09, 0.06, 2.2, 0.03, dark)
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-0.25, at(peak)] : [at(peak), w + 0.1]
        const h = top(b * 0.981) - top(a * 0.981)
        k.box(
          (a + b) / 2,
          (top(a * 0.981) + top(b * 0.981)) / 2 - 0.02,
          0.24,
          Math.hypot(b - a, h),
          0.26,
          0.05,
          '#dfe0dc',
          0,
          0,
          Math.atan2(h, b - a)
        )
      }
    })
    const edge = [line(0) + 0.25, line(peak) + 0.25, line(step1) + 0.25]
    const planes: P3[][] = [
      [
        [-0.25, top(-0.25), back - 0.25],
        [-0.25, top(-0.25), edge[0]],
        [peak, 6.1, edge[1]],
        [peak, 6.1, back - 0.25],
      ],
      [
        [X + 0.25, top(X + 0.25), -0.28],
        [X + 0.25, top(X + 0.25), back - 0.25],
        [peak, 6.1, back - 0.25],
        [peak, 6.1, -0.28],
      ],
      [
        [step1 + 0.12, top(step1 + 0.12), edge[2]],
        [step1 + 0.12, top(step1 + 0.12), -0.28],
        [peak, 6.1, -0.28],
        [peak, 6.1, edge[1]],
      ],
    ]
    planes.forEach((ring, i) => {
      sheet(k, ring, sheetRoof)
      sheet(k, ring.map(([x, y, z]): P3 => [x, y - 0.08, z]).reverse(), '#8f918f')
      if (i < 2) rolls(k, ring, sheetRoof, 0.62, 4)
    })
    k.rod(peak, 6.13, back - 0.25, peak, 6.13, edge[1], 0.12, sheetRoof, 6)
    // Return, lower front, side towards the drive, rear gable and low side
    k.at(step1, 0, (line(step1) - 0.53) / 2, Math.PI / 2, () =>
      k.box(0, (top(step1) + foot) / 2, -0.1, line(step1) + 0.53, top(step1) - foot, 0.2, brick)
    )
    k.at(0, 0, -0.53, 0, () => {
      sheet(
        k,
        [
          [step1, foot, 0],
          [X, foot, 0],
          [X, top(X), 0],
          [step1, top(step1), 0],
        ],
        brick
      )
      k.box(20.8, 1.2, 0.02, 3.5, 2.6, 0.06, '#d9dad5')
      k.box(20.8, 1.16, 0.05, 3.3, 2.46, 0.05, 'metal:#7f94a3')
      for (let i = 1; i < 9; i++) k.box(20.8, i * 0.28 - 0.06, 0.08, 3.3, 0.03, 0.02, 'metal:#6f8492')
      k.box(20.7, 2.93, 0.05, 3.7, 0.46, 0.06, '#24453a')
      k.sign(20.7, 2.93, 0.085, 3.6, 0.4, 'GIRTON GARAGE', '#24453a', '#f0eee4', 0, {
        font: 'Arial,sans-serif',
        weight: 700,
        height: 0.6,
        border: false,
      })
    })
    k.at(X, 0, (back - 0.53) / 2, Math.PI / 2, () => {
      const w = -0.53 - back
      k.box(0, (3 + foot) / 2, -0.1, w, 3 - foot, 0.2, brick)
      // Showroom glazing beside the drive
      for (const x of [-3.3, 0, 3.3]) {
        k.box(x, 1.42, 0.02, 2.7, 2.1, 0.06, dark)
        k.box(x, 1.42, 0.055, 2.54, 1.94, 0.02, 'glass:#4d5c63')
        k.box(x, 1.42, 0.07, 0.06, 1.94, 0.03, dark)
      }
      k.box(0, 2.94, 0.31, w + 0.5, 0.1, 0.12, white)
    })
    k.at(0, 0, back, Math.PI, () => {
      sheet(
        k,
        [
          [-X, foot, 0],
          [0, foot, 0],
          [0, 2.4, 0],
          [-peak, 6.1, 0],
          [-X, 3, 0],
        ],
        brick
      )
      for (const x of [-4, -9, -18])
        windows(k, [x - 1, x + 1, -1, 0], 'front', { frame: '#dcdcd6' }, [x, 1.3, 1.7, 1, 2])
      k.box(-13.6, 1.3, 0.03, 2.9, 2.7, 0.06, 'metal:#7c8588')
    })
    k.at(0, 0, back / 2, -Math.PI / 2, () => {
      k.box(0, (2.4 + foot) / 2, -0.1, -back, 2.4 - foot, 0.2, brick)
      k.box(0, 2.3, 0.31, -back + 0.5, 0.1, 0.12, white)
    })
  })
}

export const thorntonHomes: Record<string, Home> = {
  w171570888: no141,
  w171570904: no139,
  w171570897: no137,
  w171570891: no135,
  w171753915: no142,
  w171753908: no140,
  w171753916: no138,
  w171753912: no136,
  w171753911: workshop,
  w543032571: flatGarage,
  w543032572: gardenStore,
}
