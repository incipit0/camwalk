import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  apron,
  black,
  cut,
  deepRed,
  downpipe,
  face,
  frontage,
  hedge,
  leaves,
  onWall,
  pane,
  plane,
  rake,
  red,
  reveal,
  ridgeTile,
  ring,
  slate,
  stack,
  teeth,
  type Hole,
} from './tenisonMasonry'
import {
  bayBand,
  bayFaces,
  bayLight,
  bayRoof,
  gardenWall,
  gutter,
  houseSash,
  path,
  rearHouse,
  rooflight,
  type BayShape,
} from './tenisonTerraces'

// The two middle-class rows on the east side, 27–31 and 33–39. Both have
// two-storey canted bays, red dressings and deep front gardens.
const both = [-1, 1]
const cream = '#f1ede2'

type Gable = { half: number; apex: number; timber?: boolean }
export type Villa = {
  /** Viewer's left edge of the house and its width along the front. */
  x: number
  w: number
  /** 1 has the door on the left and the bay on the right. */
  hand: 1 | -1
  bay: number
  stone: string
  fluted?: boolean
  gable?: Gable
  /** Small iron cresting over the bay. */
  cresting?: boolean
  door: string
  hedge?: number
}
export type VillaRow = {
  brick: string
  eaves: number
  ridge: number
  depth: number
  hooded: boolean
  houses: Villa[]
  stacks: number[]
  lights?: number[]
}

const shape: BayShape = { half: 1.5, front: 0.86, out: 0.84 }

function fullBay(k: Kit, house: Villa, brick: string, base: number, eaves: number) {
  const { bay, stone, fluted, gable } = house
  // Painted stone keeps only a faint line in the flutes and round the panels.
  const shade = gable ? '#c9c3b6' : '#a37d58'
  bayFaces(k, bay, shape, (w, side) => {
    const pier = side ? 0.2 : 0.23
    bayBand(k, w, base, 0.6, 0, brick)
    bayBand(k, w, 0.6, 0.78, 0.07, cream)
    bayLight(k, w, 0.78, 2.55, stone, pier, fluted, shade)
    bayBand(k, w, 2.55, 2.94, 0.01, stone)
    bayBand(k, w, 2.94, 3.03, 0.08, stone)
    // Sunk panels between the storeys: red tiles in brick, or plain stone.
    bayBand(k, w, 3.03, 3.62, 0, fluted ? stone : brick)
    k.box(0, 3.32, 0.004, w * 0.66, 0.36, 0.03, fluted ? shade : deepRed)
    k.box(0, 3.32, 0.014, w * 0.58, 0.27, 0.03, fluted ? stone : '#7e3a2c')
    bayBand(k, w, 3.62, 3.69, 0.05, fluted ? stone : red)
    bayBand(k, w, 3.69, 3.86, 0.1, cream)
    bayLight(k, w, 3.86, 5.56, stone, pier, fluted, shade)
    bayBand(k, w, 5.56, 5.94, 0.01, stone)
    bayBand(k, w, 5.94, 6.08, 0.05, red)
    bayBand(k, w, 6.08, 6.22, 0.09, deepRed)
    if (!gable) bayBand(k, w, 6.22, eaves, 0.05, red)
    k.box(0, (gable ? 6.22 : eaves) + 0.05, 0.12, w + 0.16, 0.1, 0.12, black)
  })
  const top = gable ? 6.3 : eaves + 0.06
  bayRoof(k, bay, shape, top, gable ? 0.42 : 0.62, 'slate:#8f8d90', 0.16)
  if (house.cresting) {
    // A low run of iron scrolls stands on the lead in front of the attic sash.
    const y = top + 0.14,
      z = 0.62
    for (const h of [0.03, 0.2]) k.box(bay, y + h, z, 1.5, 0.018, 0.018, '#3b3b3d')
    for (let i = 0; i <= 10; i++)
      k.box(bay + (i / 10 - 0.5) * 1.5, y + 0.14, z, 0.016, i % 2 ? 0.34 : 0.24, 0.016, '#3b3b3d')
  }
}

/** The steep attic gable over a bay, with its own roof running through the main slope. */
function atticGable(k: Kit, house: Villa, brick: string, eaves: number, depth: number, ridge: number) {
  const { bay, gable } = house
  if (!gable) return
  const { half, apex, timber } = gable
  const low = eaves - 0.4
  const sash: Hole = timber
    ? { x: bay, w: 0.62, sill: eaves + 0.82, head: eaves + 1.7 }
    : { x: bay, w: 0.74, sill: eaves + 0.42, head: eaves + 1.68 }
  const wall: Vec2[] = [
    [bay - half, low],
    [bay + half, low],
    [bay + half, eaves],
    [bay, apex],
    [bay - half, eaves],
  ]
  const z = timber ? 0.12 : 0
  k.at(0, 0, z, 0, () => {
    cut(k, wall, [ring(sash)], timber ? '#e6e0cf' : brick)
    houseSash(k, sash, timber ? '#5f5c56' : brick, cream, timber ? 0 : 0.24)
  })
  if (timber) {
    // Dark struts fan out below the attic light on cream roughcast.
    const beam = '#5a5752',
      out = z + 0.02
    const line = (a: Vec2, b: Vec2, w = 0.11) =>
      rake(k, [bay + a[0], eaves + a[1]], [bay + b[0], eaves + b[1]], out, w, 0.05, beam)
    line([-half, 0.06], [half, 0.06], 0.14)
    line([0, 0.06], [0, 0.78])
    for (const s of both) {
      line([s * 0.38, 0.72], [s * 0.38, 1.76], 0.09)
      line([s * 0.05, 0.1], [s * 0.72, 1.02])
      line([s * 0.62, 0.1], [s * 1.08, 0.72])
      line([0, 0.55], [s * 0.4, 0.92], 0.09)
    }
    line([-0.42, 0.76], [0.42, 0.76], 0.1)
    line([-0.42, 1.76], [0.42, 1.76], 0.1)
    k.box(bay, low + 0.2, z / 2, 2 * half, 0.44, z + 0.02, beam)
  } else {
    // A double course of moulded red brick follows each slope.
    for (const s of both) {
      const foot: Vec2 = [bay + s * half, eaves - 0.02]
      rake(k, [bay, apex], foot, 0.03, 0.24, 0.1, red, -0.14)
      rake(k, [bay, apex], foot, 0.07, 0.1, 0.18, deepRed, -0.05)
    }
    k.box(bay, apex - 0.22, 0.03, 0.2, 0.3, 0.09, red)
  }
  const run = Math.hypot(half, apex - eaves),
    lap = 0.12
  const u = (half * (run + lap)) / run,
    foot = apex + 0.04 - ((apex - eaves) * (run + lap)) / run
  const near = z + (timber ? 0.26 : 0.16),
    // End the high ridge behind the main one, then hip it down.
    far = -depth / 2 - (apex - ridge) * 0.55
  const top = apex + 0.04
  plane(
    k,
    [
      [bay + u, foot, near],
      [bay + u, foot, far - 1.8],
      [bay, top, far],
      [bay, top, near],
    ],
    slate
  )
  plane(
    k,
    [
      [bay - u, foot, far - 1.8],
      [bay - u, foot, near],
      [bay, top, near],
      [bay, top, far],
    ],
    slate
  )
  plane(
    k,
    [
      [bay + u, foot, far - 1.8],
      [bay - u, foot, far - 1.8],
      [bay, top, far],
    ],
    slate
  )
  for (const s of both)
    rake(k, [bay, top], [bay + s * u, foot], near - 0.03, 0.045, 0.05, timber ? '#4b4945' : '#5a3b34', -0.025)
  k.box(bay, top + 0.02, (near + far) / 2, 0.17, 0.09, near - far, ridgeTile)
  if (timber) return
  // Terracotta finial at the front of the ridge.
  k.box(bay, top + 0.1, near - 0.08, 0.16, 0.16, 0.16, '#a24c38')
  k.cyl(bay, top + 0.36, near - 0.08, 0.035, 0.06, 0.4, '#a24c38', 8)
  k.ball(bay, top + 0.47, near - 0.08, 0.085, 0.06, 0.085, '#a24c38')
  k.cyl(bay, top + 0.68, near - 0.08, 0.012, 0.045, 0.26, '#a24c38', 8)
}

function entry(k: Kit, x: number, floor: number, row: VillaRow, house: Villa, base: number): Hole {
  const o: Hole = { x, w: 1.18, sill: Math.max(floor - 0.1, base + 0.02), head: 2.62 }
  const deep = row.hooded ? -0.16 : -0.62
  reveal(k, ring(o), 0, deep, row.brick)
  face(k, ring(o), deep, '#e8e3d6')
  const step = floor + 0.12
  k.box(x, step - 0.08, deep / 2 + 0.12, 1.24, 0.18, 0.5 - deep, 'stone:#b8b0a1')
  leaves(k, x, step, 0.92, 2.06, deep + 0.05, 1, house.door, [
    [0.18, 0.78, false],
    [0.98, 1.88, false],
  ])
  k.box(x, step + 2.12, deep + 0.04, 1.06, 0.07, 0.07, cream)
  k.box(x, (step + 2.155 + 2.58) / 2, deep + 0.02, 0.96, 2.42 - step, 0.03, pane)
  k.box(x, step + 0.88, deep + 0.075, 0.24, 0.05, 0.02, 'metal:#bfa468')
  if (row.hooded) {
    // A lead-topped hood on timber brackets spans the doors of each pair.
    k.box(x, 3.06, 0.3, 2.56, 0.09, 0.62, '#efeadd')
    k.box(x, 3.13, 0.31, 2.6, 0.05, 0.68, 'metal:#83847f')
    for (const s of both) {
      k.box(x + s * 0.86, 2.86, 0.09, 0.09, 0.34, 0.16, deepRed)
      k.box(x + s * 0.86, 2.92, 0.26, 0.08, 0.09, 0.44, '#e7e1d2', 0.5)
    }
    k.box(x, 2.8, 0.012, 1.7, 0.36, 0.03, deepRed)
  } else {
    // The stone band is notched at the corners like the lintels above it.
    k.box(x, 2.82, 0.015, 1.9, 0.38, 0.06, house.stone)
    for (const s of both) k.box(x + s * 0.55, 2.6, 0.015, 0.09, 0.07, 0.06, house.stone)
  }
  return o
}

export function villas(
  k: Kit,
  site: Feature,
  edges: { front: number; back: number; sides: number[] },
  row: VillaRow
) {
  const { brick, eaves, ridge, depth, houses } = row
  onWall(k, site, edges.front, (w, base, ground) => {
    const outdoors = k.scope === 'district'
    const { reach } = frontage(site, edges.front)
    const line = (x: number) => reach(x) - 0.23
    const l = houses[0].x,
      r = houses.at(-1)!.x + houses.at(-1)!.w
    if (outdoors) front(k, row, w, reach, line)
    for (const [i, house] of houses.entries()) {
      const mid = house.x + house.w / 2
      const door = house.hand > 0 ? house.x + 1.28 : house.x + house.w - 1.28
      const floor = ground(door) + 0.03
      const o = entry(k, door, floor, row, house, base)
      const sash: Hole = { x: door, w: 0.98, sill: 3.76, head: 5.5 }
      cut(
        k,
        [
          [house.x, base],
          [house.x + house.w, base],
          [house.x + house.w, eaves],
          [house.x, eaves],
        ],
        [ring(o), ring(sash)],
        brick
      )
      houseSash(k, sash, brick, row.hooded ? cream : house.stone, 0.3, false, i % 2 ? '#d5d0c4' : undefined)
      if (!row.hooded) k.box(sash.x, 3.715, 0.045, 1.2, 0.1, 0.2, cream)
      // Red dentils and a string run between the bays below the gutter.
      const from = house.hand > 0 ? house.x : house.bay + shape.half,
        to = house.hand > 0 ? house.bay - shape.half : house.x + house.w
      k.box((from + to) / 2, eaves - 0.16, 0.05, to - from, 0.12, 0.14, deepRed)
      k.box((from + to) / 2, eaves - 0.42, 0.025, to - from, 0.1, 0.08, red)
      const n = Math.round((to - from) / 0.17)
      for (let j = 0; j < n; j++)
        k.box(from + ((to - from) * (j + 0.5)) / n, eaves - 0.29, 0.03, 0.08, 0.15, 0.1, red)
      if (row.hooded) {
        const inner = house.bay - house.hand * (house.gable!.half - 0.02)
        k.box(inner + house.hand * 0.15, (base + eaves) / 2, 0.012, 0.32, eaves - base, 0.06, red)
        teeth(k, house.bay + house.hand * (house.gable!.half - 0.02), -house.hand, base, eaves - 0.45, 0.2, red)
      }
      fullBay(k, house, brick, base, eaves)
      atticGable(k, house, brick, eaves, depth, ridge)
      const start = house.gable ? (house.hand > 0 ? house.x : house.bay + house.gable.half) : house.x,
        stop = house.gable
          ? house.hand > 0
            ? house.bay - house.gable.half
            : house.x + house.w
          : house.x + house.w
      const foot = eaves - 0.04
      gutter(k, start, stop, eaves + 0.01, 0.2)
      const pipe = house.hand > 0 ? stop - 0.12 : start + 0.12
      downpipe(
        k,
        house.gable ? pipe : house.bay - shape.half - 0.14,
        eaves - 0.05,
        ground(mid) + 0.03,
        !i && !row.hooded ? '#3b6a9a' : black
      )
      // The eaves oversail between the gables. Under a gable the main slope
      // starts at the wall face, out of sight behind its brickwork.
      const a = i ? start : Math.min(start, l - 0.08),
        b = i < houses.length - 1 ? stop : Math.max(stop, start === house.x ? stop : r + 0.08)
      plane(
        k,
        [
          [a, foot, 0.24],
          [b, foot, 0.24],
          [b, ridge, -depth / 2],
          [a, ridge, -depth / 2],
        ],
        slate
      )
      if (house.gable) {
        const [c, d] = house.hand > 0 ? [stop, house.x + house.w] : [house.x, start]
        const rise = (ridge - foot) / (depth / 2 + 0.24)
        plane(
          k,
          [
            [c, foot + 0.26 * rise, -0.02],
            [d, foot + 0.26 * rise, -0.02],
            [d, ridge, -depth / 2],
            [c, ridge, -depth / 2],
          ],
          slate
        )
      }
    }
    const rear = -depth - 0.2
    plane(
      k,
      [
        [r + 0.08, eaves - 0.04, rear],
        [l - 0.08, eaves - 0.04, rear],
        [l - 0.08, ridge, -depth / 2],
        [r + 0.08, ridge, -depth / 2],
      ],
      slate
    )
    k.box((l + r) / 2, ridge + 0.03, -depth / 2, r - l + 0.16, 0.11, 0.18, ridgeTile)
    gutter(k, l, r, eaves - 0.02, rear + 0.02)
    for (const x of row.stacks)
      stack(k, x, -depth / 2 + 0.3, ridge - 0.9, ridge + 1.45, 0.62, 1.5, brick, 5, '#a5503d', deepRed)
    const slope = Math.atan2(ridge - eaves + 0.04, depth / 2 + 0.24)
    for (const x of row.lights ?? []) rooflight(k, x, eaves - 0.04 + 2.3 * Math.tan(slope) + 0.03, -2.06, slope)
  })
  onWall(k, site, edges.back, (w, base, ground) => {
    cut(
      k,
      [
        [-w / 2, base],
        [w / 2, base],
        [w / 2, eaves],
        [-w / 2, eaves],
      ],
      [],
      brick
    )
    for (const [i, house] of houses.entries()) {
      const x = -(house.x + house.w / 2)
      rearHouse(k, x, house.w, ground(x), eaves - 0.4, i)
    }
  })
  for (const edge of edges.sides)
    onWall(k, site, edge, (w, base) => {
      cut(
        k,
        [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [0, ridge - 0.02],
          [-w / 2, eaves],
        ],
        [],
        brick
      )
      for (const s of both)
        rake(k, [0, ridge], [s * (w / 2 + 0.22), eaves - 0.04], 0.05, 0.05, 0.1, '#47444a', -0.03)
    })
}

// Gardens seven to nine metres deep, behind walls of pale gault brick.
function front(k: Kit, row: VillaRow, w: number, reach: (x: number) => number, line: (x: number) => number) {
  apron(k, -w / 2, w / 2, 0, reach, 'grass:#a5b27a', -0.05)
  const wall = 'stock:#e2d8bf',
    coping = 'stock:#b5a88f'
  for (const [i, house] of row.houses.entries()) {
    const l = house.x + (i ? 0.02 : 0.05),
      r = house.x + house.w - 0.02
    const door = house.hand > 0 ? house.x + 1.28 : house.x + house.w - 1.28
    path(k, door, 0, line(door) + 0.3, 1.16, i % 2 ? 'flags:#c5baa8' : 'herringbone:#c9a78f')
    const h = 0.86
    gardenWall(k, l, door - 0.6, line, h, wall, coping, door - 0.6 - l > 1 ? [door - 0.78] : [])
    gardenWall(k, door + 0.6, r, line, h, wall, coping, r - door - 0.6 > 1 ? [door + 0.78] : [])
    if (!house.hedge) continue
    // Shrubs fill the garden behind the wall but keep off the path.
    const [a, b] = house.hand > 0 ? [door + 0.95, r - 0.1] : [l + 0.1, door - 0.95]
    const z = line((a + b) / 2) - 0.75
    hedge(k, a, b, z, house.hedge, 0.85, i * 13 + 5)
  }
}
