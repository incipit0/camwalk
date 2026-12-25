import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { bar, deck, flat, gutter, iron, rect, soffit, wall, type Opening } from './hillsVillas'
import { sheet, walls } from './placeParts'

// The three-storey ranges round the first court of Highsett. Every long side is
// the same stack: an open or brick ground floor, then tiles, windows, tiles and
// windows under a deep fascia. Levels are estimated from photographs, except
// the roof at 8.2 m. U runs along a side from its left corner, seen from outside.
const tile = 'slate:#a39b9b',
  brick = 'stock:#efe0b8',
  paint = '#ecebe4',
  post = '#dfe3e2',
  pale = '#c3ced2',
  glass = 'glass:#45525a',
  slab = 'matte:#8b8983'
const low = 2.5,
  bands: Vec2[] = [
    [3.4, 4.9],
    [6, 7.3],
  ],
  top = 8.2

/** Shares of one home: width, then what fills the light. */
type Light = 'open' | 'panel' | 'fixed' | 'deep'
const rhythm: [number, Light][] = [
  [0.65, 'panel'],
  [1.25, 'open'],
  [0.65, 'fixed'],
  [1.9, 'deep'],
  [0.6, 'open'],
  [1.25, 'fixed'],
]
const home = 6.3

type Side = {
  /** Lights with full posts, where a walker can come close. */
  near?: boolean
  /** Lengths of the upper floors, without the brick panels between them. */
  upper: Vec2[]
  ground: [from: number, to: number, kind: 'homes' | 'brick' | 'garages' | 'glass'][]
  /** The corners at which the fascia turns outwards. */
  ends?: [boolean, boolean]
  extra?: () => void
}

function tiles(k: Kit, l: number, r: number, b: number, t: number) {
  sheet(
    k,
    [
      [l, b, 0],
      [r, b, 0],
      [r, t, 0],
      [l, t, 0],
    ],
    tile
  )
}

/** A continuous band of white-framed windows. Some living rooms reach down into the tiles. */
function ribbon(k: Kit, l: number, r: number, [b, t]: Vec2, near: boolean, turn: number) {
  const back = -0.08
  flat(k, l, r, b, t, back, glass)
  soffit(k, l, r, back, 0, t, paint)
  k.box((l + r) / 2, b + 0.02, -0.02, r - l, 0.08, 0.16, paint)
  flat(k, l, r, t - 0.09, t, -0.01, paint)
  const n = Math.max(1, Math.round((r - l) / home)),
    scale = (r - l) / n / home
  for (let i = 0; i < n; i++) {
    const flip = (i + turn) % 2 > 0
    let u = l + i * home * scale
    ;(flip ? [...rhythm].reverse() : rhythm).forEach(([share, kind], j) => {
      const w = share * scale,
        U = u + w,
        mix = (i * 5 + j * 3 + turn) % 7
      if (near) bar3(k, u, b, t, back)
      else flat(k, u - 0.045, u + 0.045, b, t, 0, paint)
      if (kind === 'panel') flat(k, u + 0.04, U - 0.04, b + 0.06, t - 0.09, -0.03, mix % 2 ? pale : post)
      if (kind === 'open') flat(k, u, U, t - 0.5, t - 0.43, -0.03, paint)
      if (kind === 'deep') {
        const foot = b - 0.5
        flat(k, u - 0.05, U + 0.05, foot - 0.03, b + 0.07, 0.015, paint)
        flat(k, u + 0.05, U - 0.05, foot + 0.06, b + 0.07, 0.022, glass)
        flat(k, u + w * 0.62, u + w * 0.62 + 0.07, foot, t, 0.028, paint)
      }
      // Curtains and blinds, drawn differently in each home.
      if (kind !== 'panel' && mix < 3)
        flat(
          k,
          u + 0.05,
          mix ? u + 0.05 + w * 0.3 : U - 0.05,
          b + 0.05,
          t - 0.09,
          back + 0.012,
          mix ? '#cfc8b8' : '#9fb0ae'
        )
      u = U
    })
  }
}
/** Front and both sides of a post that stands out from the glass. */
function bar3(k: Kit, u: number, b: number, t: number, back: number) {
  flat(k, u - 0.045, u + 0.045, b, t, 0.005, paint)
  for (const s of [-1, 1])
    k.at(u + s * 0.045, 0, (back + 0.005) / 2, (s * Math.PI) / 2, () => flat(k, -0.043, 0.043, b, t, 0, post))
}

const deepWindow = (x: number, y: number, w: number, h: number, cols: number[] = [0.5]): Opening => ({
  ring: rect(x, y, w, h),
  frame: paint,
  glass,
  cols,
  rows: [0.72],
  bar: 0.07,
  deep: 0.12,
  sill: paint,
})
const doorway = (x: number, base: number, tint: string): Opening => ({
  ring: rect(x, base, 0.95, 2.2),
  frame: paint,
  glass: tint,
  deep: 0.16,
})
const doors = ['#e8e6df', '#3f5d6b', '#e8e6df', '#a43f33', '#d9b54a', '#e8e6df']

function groundFloor(k: Kit, [from, to, kind]: Side['ground'][number], base: number, near: boolean) {
  k.at(0, 0, -0.25, 0, () => {
    if (kind === 'brick') return flat(k, from, to, base, low, 0, brick)
    const n = Math.max(1, Math.round((to - from) / (kind === 'garages' ? 2.6 : home))),
      w = (to - from) / n
    if (kind === 'glass' || !near) {
      // Seen across the court only: one sheet of brick with flat frames.
      flat(k, from, to, base, low, 0, brick)
      for (let i = 0; i < n; i++) {
        const u = from + i * w
        flat(k, u + w * 0.2, u + w * 0.62, 0.7, 2.3, 0.02, paint)
        flat(k, u + w * 0.22, u + w * 0.6, 0.8, 2.2, 0.03, glass)
        flat(k, u + w * 0.74, u + w * 0.9, 0, 2.2, 0.02, paint)
      }
      return
    }
    if (kind === 'garages') {
      flat(k, from, to, base, low, 0, brick)
      for (let i = 0; i < n; i++) {
        const u = from + (i + 0.5) * w
        flat(k, u - 1.17, u + 1.17, base, 2.25, 0.02, paint)
        flat(k, u - 1.09, u + 1.09, base, 2.17, 0.03, i % 3 ? '#8d9b94' : '#7c8b86')
        for (let j = 1; j < 5; j++) flat(k, u - 1.05, u + 1.05, j * 0.42, j * 0.42 + 0.03, 0.036, '#6d7b75')
      }
      return
    }
    wall(
      k,
      [from, to, base, low],
      brick,
      Array.from({ length: n }, (_, i) => {
        const u = from + i * w
        return [
          deepWindow(u + w * 0.36, 0.75, Math.min(2.5, w * 0.4), 1.5, [0.36]),
          doorway(u + w * 0.78, Math.max(0.02, base + 0.4), doors[(i * 2 + Math.round(from)) % 6]),
        ]
      }).flat()
    )
  })
}

/** One side of a range. */
function elevation(k: Kit, w: number, base: number, side: Side, turn: number) {
  const { near = false, upper, ground, ends = [false, false], extra } = side
  k.at(-w / 2, 0, 0, 0, () => {
    for (const [l, r] of upper) {
      tiles(k, l, r, low, bands[0][0])
      tiles(k, l, r, bands[0][1], bands[1][0])
      soffit(k, l, r, -0.3, 0, low, paint)
      bands.forEach((band, i) => ribbon(k, l, r, band, near, turn + i))
    }
    for (const part of ground) groundFloor(k, part, base, near)
    const [a, b] = ends.map((out) => (out ? 0.25 : -0.1))
    k.box((w + b - a) / 2, 7.75, 0.05, w + a + b, 0.9, 0.4, paint)
    k.box((w + b - a) / 2, top + 0.02, 0.07, w + a + b + 0.02, 0.05, 0.42, gutter)
    extra?.()
  })
}

/** Brick end wall, from the ground to the fascia, with the ends of the cross walls. */
function brickEnd(k: Kit, l: number, r: number, base: number, windows: Vec2[] = []) {
  k.at(0, 0, 0.02, 0, () =>
    wall(
      k,
      [l, r, base, 7.35],
      brick,
      windows.map(([x, y]) => ({ ring: rect(x, y, 0.75, 0.5), frame: paint, glass, deep: 0.14 }))
    )
  )
}

/** An open way under a range, from the outer side to the inner one. */
function passage(k: Kit, a: number, b: number, deep: number, base: number) {
  soffit(k, a, b, -deep, 0, low, paint)
  k.at(a, 0, -deep / 2, Math.PI / 2, () => flat(k, -deep / 2, deep / 2, base, low, 0, brick))
  k.at(b, 0, -deep / 2, -Math.PI / 2, () => flat(k, -deep / 2, deep / 2, base, low, 0, brick))
  for (const z of [-0.3, -deep + 0.3])
    k.cyl((a + b) / 2 - 0.9, low / 2 - 0.2, z, 0.13, 0.13, low + 0.4, post, 12)
}
/** Black gates across an opening, set just inside it. */
function gates(k: Kit, a: number, b: number, z: number, height = 2.3) {
  const n = Math.round((b - a) / 0.14)
  for (let i = 1; i < n; i++) bar(k, a + ((b - a) * i) / n, -0.05, height, z)
  for (const y of [0.12, height - 0.1]) k.box((a + b) / 2, y, z, b - a, 0.05, 0.03, iron)
}

/** The passages on the west and east, as limits along the outer sides. */
export const westWay: Vec2 = [22.6, 26.6],
  eastWay: Vec2 = [23.8, 27.8],
  undercroft = 9.4
const deep = 8.07

/** West, north and east ranges in one outline. */
export function outerRanges(k: Kit, site: Feature) {
  const sides: (Side | undefined)[] = [
    // South end of the west range.
    {
      upper: [],
      ground: [],
      ends: [true, true],
      extra: () =>
        brickEnd(k, 0, 7.5, -0.4, [
          [2, 4],
          [2, 6.4],
        ]),
    },
    // West range towards the court. The south range joins it at 8 to 12.4 m.
    {
      upper: [
        [0, 8.1],
        [12.4, 44.4],
      ],
      ground: [
        [0, 12.4, 'brick'],
        [12.4, 26.2, 'homes'],
        [30.2, 38, 'glass'],
        [38, 44.4, 'brick'],
      ],
    },
    {
      upper: [[0, 32.5]],
      ground: [
        [0, 9, 'brick'],
        [9, 32.5, 'homes'],
      ],
    },
    {
      upper: [[0, 32.3]],
      ground: [
        [0, 17.4, 'homes'],
        [21.4, 32.3, 'homes'],
      ],
    },
    { upper: [], ground: [[0, 3.8, 'brick']] },
    { near: true, upper: [[0, 8.9]], ground: [[0, 8.9, 'homes']], ends: [false, true] },
    {
      upper: [],
      ground: [],
      ends: [true, true],
      extra: () =>
        brickEnd(k, 0, 9, -0.4, [
          [6.8, 4],
          [6.8, 6.4],
        ]),
    },
    {
      near: true,
      upper: [[0.3, 52.8]],
      ground: [
        [0.3, eastWay[0], 'homes'],
        [eastWay[1], 52.8, 'homes'],
      ],
      ends: [true, true],
      extra() {
        passage(k, ...eastWay, 8.9, -0.4)
        gates(k, ...eastWay, -0.5)
        for (const u of [0.15, 52.95]) k.box(u, 3.5, -0.05, 0.3, 7.6, 0.6, brick)
      },
    },
    {
      near: true,
      upper: [[0.3, 43.2]],
      ground: [
        [0.3, 3.2, 'brick'],
        [3.2, 24, 'garages'],
        [24, 43.2, 'homes'],
        [43.2, 45.7, 'brick'],
      ],
      ends: [true, true],
      extra() {
        k.box(0.15, 3.5, -0.05, 0.3, 7.9, 0.6, brick)
        // A deep open landing, then the brick end over the parking under the corner.
        flat(k, 43.2, 45.7, low, 7.3, -1.2, 'matte:#34383a')
        for (const [u, turn] of [
          [43.2, 1],
          [45.7, -1],
        ])
          k.at(u, 0, -0.6, (turn * Math.PI) / 2, () => flat(k, -0.6, 0.6, low, 7.3, 0, brick))
        for (const y of [3, 5.4]) k.box(44.45, y, -0.05, 2.5, 1, 0.12, paint)
        k.at(0, 0, 0.02, 0, () =>
          wall(
            k,
            [45.7, 49.7, 3.5, 7.35],
            brick,
            [4.15, 6.45].map((y) => ({ ring: rect(48.2, y, 0.85, 0.42), frame: paint, glass, deep: 0.14 }))
          )
        )
        k.box(47.75, 3, 0.1, 4.2, 1, 0.45, paint)
        gates(k, 45.8, 49.5, -0.12, 2.35)
      },
    },
    {
      near: true,
      upper: [[0.35, 52.3]],
      ground: [
        [undercroft, westWay[0], 'homes'],
        [westWay[1], 52.3, 'homes'],
      ],
      ends: [true, true],
      extra() {
        passage(k, ...westWay, deep, -0.4)
        gates(k, ...westWay, -deep + 0.6)
        k.box(52.45, 3.5, -0.05, 0.3, 7.6, 0.6, brick)
        k.box(0.17, 5.4, -0.05, 0.34, 3.8, 0.3, paint)
        k.box(0.17, 3, 0.05, 0.36, 1, 0.45, paint)
        // Parking under the north-west corner, open to the road on two sides.
        const inside = 5.6
        soffit(k, 0, undercroft, -inside, 0, low, paint)
        flat(k, 0, undercroft, -0.5, low, -inside, brick)
        k.at(undercroft, 0, -inside / 2, -Math.PI / 2, () =>
          flat(k, -inside / 2, inside / 2, -0.5, low, 0, brick)
        )
        k.at(0.25, 0, -4.8, Math.PI / 2, () => flat(k, -0.8, 0.8, -0.5, low, 0, brick))
        for (const [u, v] of [
          [0.25, -0.3],
          [3.2, -0.3],
          [6.2, -0.3],
          [9.2, -0.3],
          [0.25, -3.9],
        ])
          k.cyl(u, low / 2 - 0.2, v, 0.14, 0.14, low + 0.4, post, 12)
      },
    },
  ]
  range(k, site, sides)
  // Low rooflights and tanks on the felt.
  for (const [x, z] of [
    [904.6, 885],
    [911.5, 906],
    [915, 862],
    [945, 880],
  ])
    k.box(x, top + 0.3, z, 1.6, 0.6, 1.1, 'matte:#a5a49c', 0, 0.49)
}

/** The south range, with an open way under the link at each end. */
export function southRange(k: Kit, site: Feature) {
  const link = (w: number, near: boolean): Side => ({ near, upper: [[0, w]], ground: [] })
  const end = (w: number, ends: [boolean, boolean] = [true, true]): Side => ({
    upper: [],
    ground: [],
    ends,
    extra: () => brickEnd(k, 0, w, -0.4),
  })
  range(k, site, [
    link(5.8, true),
    end(2.5, [false, true]),
    {
      near: true,
      upper: [[0.3, 21.5]],
      ground: [[0, 21.8, 'homes']],
      ends: [true, true],
      extra: () => {
        for (const u of [0.15, 21.65]) k.box(u, 3.5, -0.05, 0.3, 7.6, 0.6, brick)
      },
    },
    end(2.6, [true, false]),
    link(5.5, true),
    undefined,
    link(5.7, false),
    end(2.4, [false, true]),
    { upper: [[0, 21]], ground: [[0, 21, 'homes']], ends: [true, true] },
    end(1.9, [true, false]),
    link(6.1, false),
    undefined,
  ])
  // Ceilings and inner walls of the two ways.
  const p = site.points
  deck(k, [p[11], p[10], p[1], p[0]], low, paint, true)
  deck(k, [p[7], p[6], p[5], p[4]], low, paint, true)
  for (const [a, b] of [
    [p[10], p[1]],
    [p[4], p[7]],
  ]) {
    const half = length(a, b) / 2
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => flat(k, -half, half, -0.4, low, 0, brick))
  }
}

function range(k: Kit, site: Feature, sides: (Side | undefined)[]) {
  walls(k, site, top, ({ w }, base, i) => {
    const side = sides[i]
    if (side) elevation(k, w, base - 0.1, side, i)
  })
  deck(k, site.points, top + 0.02, slab)
}
