import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import {
  awning,
  canted,
  dormer,
  facade,
  forecourt,
  iron,
  ivory,
  lowRange,
  roof,
  row,
  shopfront,
  slates,
  step,
  stone,
  towards,
  wall,
  type Opening,
} from '../gwydirShopParts'
import type { Place } from '../placePainters'
import { gardenWall, pave, sheet, stack, type P3 } from '../placeParts'
import { gardenLine } from './plans/gwydirShops'

// Nos 83 to 97 Mill Road, north side, up to the Gwydir Street lights.
// Fronts, colours and shopfronts: Mark Skipper's sketchbook, 22 July 2021, in
// Mill Road North Side, Capturing Cambridge (CC BY-NC-SA 4.0), pages N23 to N25.
// https://capturingcambridge.org/projects/mill-road-area/mill-road/
// Outlines: OpenStreetMap. Eaves and ridges: Environment Agency 1 m lidar.
// Garden wall of No. 97: Keith Edkins, 2008, https://www.geograph.org.uk/photo/664222
// Estimated: storey heights, window sizes, all rear and yard walls, the goods
// in the windows. The shop colours are those of 2021, so no tenant is named.

const gault = 'stock:#efe6cf',
  slate = 'slate:#868b93'
const street = 'w1530338643'

/** Stone frame of a Victorian window: a deep head with a small cornice. */
const heads = (k: Kit, xs: [number, number][], y: number) => {
  for (const [x, w] of xs) {
    k.box(x, y + 0.13, 0.02, w + 0.3, 0.26, 0.08, stone)
    k.box(x, y + 0.29, 0.06, w + 0.44, 0.07, 0.18, stone)
  }
}
/** Three sashes under one head. */
const triple = (x: number, y: number, h: number): Opening[] => [
  { x: x - 0.86, y, w: 0.46, h },
  { x, y, w: 0.98, h },
  { x: x + 0.86, y, w: 0.46, h },
]

// No. 97, on the corner. The dark shopfront turns into Gwydir Street.
function corner(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4] = site.points
  const q = towards(p0, p1, 8.45),
    r = towards(p0, p1, 12.5),
    s = towards(p3, p2, 4.05)
  const high = 10.6,
    top = 3
  const paint = { paint: '#6d6473', shade: '#4b4453', fascia: '#776e7d', dentils: true, top, board: 0.62 }
  const trim = { sill: stone }
  wall(k, site, p4, p0, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      ...paint,
      span: [0.04, w],
      floor,
      foot,
      transom: 2.3,
      seed: 1,
      room: [0.05, w - 0.3],
      bays: [
        { at: [0.36, 1.32], solid: '#3b3440' },
        { at: [1.62, 2.95], stock: 'cafe', cols: 1 },
        { at: [3.02, 4.42], door: 2, recess: 0.5 },
        { at: [4.49, 5.82], stock: 'goods', cols: 1 },
        { at: [6.08, 6.92], door: 1 },
      ],
    })
    const wide = [...triple(4.95, 4.6, 1.75), ...triple(4.95, 7.75, 1.7)]
    facade(k, [0, w], [top, high], gault, [
      ...row([1.85], { y: 4.6, w: 0.9, h: 1.75, ...trim }),
      ...row([1.85], { y: 7.75, w: 0.9, h: 1.7, ...trim }),
      ...wide,
    ])
    for (const [y, h] of [
      [4.6, 1.75],
      [7.75, 1.7],
    ]) {
      heads(
        k,
        [
          [1.85, 0.9],
          [4.95, 2.18],
        ],
        y + h
      )
      k.box(4.95, y - 0.035, 0, 2.4, 0.08, 0.16, stone)
      for (const t of [-1, 1]) panel(k, 4.95 + t * 0.56, y + h / 2, 0.012, 0.14, h, stone)
    }
    k.rod(0.12, 3.75, 0.09, 0.12, high, 0.09, 0.045, iron, 6)
  })
  wall(k, site, p0, q, (w, foot) => {
    const floor = step(k, site, 1.6)
    shopfront(k, {
      ...paint,
      span: [0, 3.5],
      floor,
      foot,
      transom: 2.3,
      room: [0.3, 3.4],
      seed: 4,
      bays: [{ at: [0.36, 3.14], stock: 'cafe', cols: 2 }],
      ends: [true, true],
    })
    facade(k, [0, 3.5], [top, high], gault)
    facade(k, [3.5, w], [foot, high], gault, [
      { x: 5.9, y: 4.6, w: 0.9, h: 1.7, ...trim, head: stone },
      { x: 5.9, y: 7.75, w: 0.9, h: 1.6, ...trim, head: stone },
      { x: 5.9, y: 1.1, w: 0.9, h: 1.5, ...trim, head: stone },
    ])
  })
  wall(k, site, q, p3, (w) =>
    facade(
      k,
      [0, w],
      [5.4, high],
      gault,
      row([1.8, 4.9], { y: 7.6, w: 0.9, h: 1.5, kind: 'flat', cols: 1, ...trim })
    )
  )
  wall(k, site, p3, p4, (w) => facade(k, [0, w], [9.8, high], gault))
  roof(k, [p4, p0, q, p3], {
    eaves: high,
    ridge: 12.1,
    finish: slate,
    wall: gault,
    ends: ['flush', 'gable'],
    verge: 0.1,
    trim: '#d6cebc',
  })
  lowRange(k, site, [q, r, s, p3], 5.7, gault, [3], {
    0: [
      { x: 1, y: 0.05, w: 0.95, h: 2.1, kind: 'door', paint: '#4b4453' },
      { x: 2.8, y: 3.6, w: 1, h: 1.3 },
      { x: 2.8, y: 1.1, w: 1, h: 1.2 },
    ],
  })
  lowRange(k, site, [r, p1, p2, s], 3.6, 'stock:#e0d6bd', [3], {
    0: [
      { x: 2.2, y: 1.1, w: 1.2, h: 1.1, kind: 'light' },
      { x: 5.6, y: 1.1, w: 1.2, h: 1.1, kind: 'light' },
    ],
  })
  const [x, z] = towards(p3, p4, 4)
  k.at(x + 0.4, 0, z + 0.1, yawOf(p4, p3), () => stack(k, 0, 0, 11.3, 13, gault, 4))
}

// The crimson shop, with a stone bay through both upper floors.
function crimson(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points
  const high = 10.2,
    top = 2.85,
    brick = 'stock:#e9e0c8'
  wall(k, site, p3, p0, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      span: [0.03, w - 0.03],
      floor,
      foot,
      top,
      board: 0.6,
      paint: '#9c2740',
      shade: '#6d1a2c',
      fascia: '#a83a55',
      transom: 2.25,
      seed: 3,
      bays: [
        { at: [0.32, 1.26], solid: '#2f8a86' },
        { at: [1.56, 3.3], stock: 'salon', cols: 2 },
        { at: [3.38, 4.34], door: 1, recess: 0.6 },
        { at: [4.42, 6.3], stock: 'goods', cols: 2 },
      ],
    })
    facade(k, [0, w], [top, high], brick, [
      { x: 1.3, y: 4.55, w: 0.9, h: 1.7, sill: stone },
      { x: 1.3, y: 7.5, w: 0.9, h: 1.6, sill: stone },
    ])
    heads(k, [[1.3, 0.9]], 6.25)
    heads(k, [[1.3, 0.9]], 9.1)
    canted(k, 4.3, {
      w: 2.4,
      f: 1.3,
      d: 0.7,
      foot: 3.75,
      top: 9.75,
      storeys: [
        [4.55, 1.7],
        [7.5, 1.6],
      ],
      wall: brick,
      corbel: 0.25,
      rise: 0.4,
    })
  })
  wall(k, site, p2, p3, (w) => facade(k, [0, w], [5, high], 'stock:#ded3b8'))
  wall(k, site, p1, p2, (w, foot) =>
    facade(k, [0, w], [foot, high], 'stock:#ded3b8', [
      ...row([1.7, 4.5], { y: 7.4, w: 0.9, h: 1.5, kind: 'flat', cols: 1, sill: stone }),
      ...row([1.7, 4.5], { y: 4.4, w: 0.9, h: 1.5, kind: 'flat', cols: 1, sill: stone }),
      { x: 4.5, y: 0.05, w: 0.95, h: 2.1, kind: 'door', paint: '#54616b' },
    ])
  )
  roof(k, [p3, p0, p1, p2], {
    eaves: high,
    ridge: 12.1,
    finish: slate,
    wall: 'stock:#ded3b8',
    ends: ['flush', 'open'],
  })
}

// Two storeys of white render under a steep slate roof, with blue blinds.
function white(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points
  const high = 6.1,
    top = 2.75,
    plaster = 'matte:#e9e6de'
  wall(k, site, p3, p0, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      span: [0.05, 9.4],
      floor,
      foot,
      top,
      board: 0.45,
      paint: '#e7cfc6',
      shade: '#c9a99f',
      seed: 6,
      consoles: false,
      bays: [
        { at: [0.32, 2.2], stock: 'goods', cols: 2, sill: 0.35 },
        { at: [2.3, 3.25], door: 1, recess: 0.5 },
        { at: [3.35, 4.7], stock: 'goods', cols: 1, sill: 0.35 },
        { at: [5, 7.6], stock: 'goods', cols: 3, sill: 0.35 },
        { at: [7.7, 9.12], stock: 'blind', cols: 1, sill: 0.35 },
      ],
    })
    facade(k, [9.4, w], [foot, high], plaster, [
      { x: 10.45, y: floor, w: 0.95, h: 2.45, kind: 'door', paint: '#3a3d41', frame: '#5b5d5f' },
    ])
    facade(k, [0, 9.4], [top, high], plaster, [
      ...row([2.4, 6.4], {
        y: 3.95,
        w: 1.6,
        h: 1.6,
        arch: 0.24,
        kind: 'light',
        cols: 3,
        rows: [0.62],
        frame: '#34373a',
        sill: 'stone:#d8d2c6',
      }),
    ])
    for (const span of [
      [0.15, 4.6],
      [4.75, 9.2],
    ] as Vec2[])
      awning(k, span, 2.98, 1.2, 0.6, '#2f62a8')
    k.rod(9.5, 0.2, 0.08, 9.5, high, 0.08, 0.045, iron, 6)
    k.box(10.3, 8, -3.1, 1.75, 3.6, 0.95, 'matte:#dedad0')
    k.box(10.3, 9.78, -3.1, 1.87, 0.14, 1.07, 'matte:#cfcabe')
    for (const t of [-0.5, 0, 0.5]) k.cyl(10.3 + t, 10.02, -3.1, 0.11, 0.13, 0.4, '#a5644a', 8)
  })
  wall(k, site, p1, p2, (w, foot) =>
    facade(k, [0, w], [foot, high], 'matte:#dcd8cc', [
      ...row([2, 5.4, 9.2], { y: 3.8, w: 1, h: 1.3, kind: 'flat', sill: stone }),
      ...row([2, 9.2], { y: 1, w: 1.2, h: 1.2, kind: 'flat', sill: stone }),
      { x: 5.4, y: 0.05, w: 0.95, h: 2.1, kind: 'door', paint: '#5b6a62' },
    ])
  )
  roof(k, [p3, p0, p1, p2], {
    eaves: high,
    ridge: 7.9,
    finish: 'slate:#7d7a80',
    wall: plaster,
    ends: ['open', 'open'],
    over: [0.28, 0.2],
  })
}

// Scholars House, 1996-97: yellow brick around a court, with a blind stair tower.
function scholars(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5, p6, p7, p8] = site.points
  const brick = 'stock:#f2e2b4',
    tile = 'slate:#7b8087',
    frame = '#2f3437'
  const slit = { w: 0.7, h: 1.7, kind: 'light', cols: 1, rows: [0.72], frame, depth: 0.12 } as const
  const pairs = (xs: number[], y: number) =>
    row(
      xs.flatMap((x) => [x - 0.5, x + 0.5]),
      { y, ...slit }
    )
  const plain = (xs: number[], ys: number[]) =>
    ys.flatMap((y) => row(xs, { y, w: 1, h: 1.35, kind: 'flat', cols: 2, frame }))
  const u = towards(p8, p0, 1),
    d: Vec2 = [u[0] - p8[0], u[1] - p8[1]]
  const at = (s: number, t: number): Vec2 => [p8[0] + s * d[0] + t * d[1], p8[1] + s * d[1] - t * d[0]]
  const split = 9.3,
    front = at(split, 0),
    back = at(split, 11.16)
  const low = 8.8,
    high = 9.6
  wall(k, site, p8, p0, (w, foot) => {
    const floor = step(k, site, 12)
    facade(k, [0, 8.05], [foot, low], brick, [
      { x: 1.9, y: 0.75, w: 2.4, h: 1.65, kind: 'light', cols: 3, frame },
      ...pairs([4.5, 6.6], 0.85),
      ...pairs([1.7, 4.2, 6.6], 3.7),
      ...pairs([1.7, 4.2, 6.6], 6.5),
    ])
    facade(k, [10.45, w], [foot, high], brick, [
      { x: 12, y: floor, w: 1.15, h: 2.5, kind: 'door', paint: '#5c4a36', frame },
      ...pairs([14.5, 17], 0.95),
      ...pairs([12.4, 15.3], 4.1),
      ...pairs([12.4, 15.3], 7.05),
      ...row([18.7], { y: 4.95, ...slit, h: 0.75, rows: [] }),
      ...row([18.7], { y: 7.9, ...slit, h: 0.75, rows: [] }),
      ...row([19.2], { y: 1.5, ...slit, h: 0.75, rows: [] }),
    ])
    for (const [a, b, y] of [
      [0, 8.05, 3.1],
      [10.45, w, 3.35],
    ])
      panel(k, (a + b) / 2, y, 0.008, b - a, 0.16, 'stock:#d6c08c')
    k.box(12, floor + 2.72, 0.42, 1.9, 0.13, 0.84, 'metal:#5c6165')
    k.box(12, floor + 0.02, 0.15, 1.4, 0.1, 0.3, 'stone:#b2aa9b')
    tower(k, 8, foot, brick, frame)
    k.rod(0.14, 0.3, 0.07, 0.14, low, 0.07, 0.045, iron, 6)
    k.rod(w - 0.14, 0.3, 0.07, w - 0.14, high, 0.07, 0.045, iron, 6)
  })
  wall(k, site, p0, p1, (w, foot) => facade(k, [0, w], [foot, high], brick))
  wall(k, site, p1, back, (w, foot) =>
    facade(k, [0, w], [foot, high], brick, plain([1.8, 5.2], [1, 4.1, 7.05]))
  )
  wall(k, site, back, front, (w) => facade(k, [0, w], [8.6, high], brick))
  const right = {
    eaves: high,
    ridge: 12.2,
    finish: tile,
    wall: brick,
    ends: ['flush', 'gable'] as ['flush', 'gable'],
  }
  roof(k, [front, p0, p1, back], right)

  // The west half is shallower where it meets No. 83 and the link behind it.
  const up = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  const ridge: [P3, P3] = [up(at(-0.13, 4.6), 11.2), up(at(split, 4.6), 11.2)]
  const drop = low - 0.13
  slates(k, [up(at(0, -0.24), drop), up(at(split, -0.24), drop), ridge[1], ridge[0]], tile)
  slates(k, [up(back, low), up(p2, low), up(p7, 9.79), ridge[0], ridge[1]], tile)
  k.at(p8[0], 0, p8[1], yawOf(p8, p0), () => {
    k.box(split / 2, drop - 0.05, 0.2, split, 0.14, 0.04, frame)
    k.box(split / 2, drop, 0.27, split, 0.09, 0.09, iron)
    k.box(split / 2, drop - 0.1, 0.1, split, 0.03, 0.2, ivory)
  })
  wall(k, site, p7, p8, (w, foot) => {
    facade(k, [0, w], [foot, low], brick)
    sheet(
      k,
      [
        [0, low, 0],
        [w, low, 0],
        [w - 4.6, 11.2, 0],
        [0, 9.79, 0],
      ],
      brick
    )
  })
  wall(k, site, back, p2, (w, foot) => facade(k, [0, w], [foot, low], brick, plain([1.2, 3.6], [1, 3.8, 6.5])))
  k.at(p2[0], 0, p2[1], yawOf(p2, p7), () => {
    const w = Math.hypot(p7[0] - p2[0], p7[1] - p2[1])
    sheet(
      k,
      [
        [0, 8.2, 0],
        [w, 8.2, 0],
        [w, 9.79, 0],
        [0, low, 0],
      ],
      brick
    )
  })

  // Link and rear block. The court between them is open to the east.
  const west = towards(p6, p7, 10.6)
  wall(k, site, p2, p3, (w, foot) =>
    facade(k, [0, w], [foot, 8.5], brick, plain([2.2, 5.6, 9, 12.6], [1, 3.8, 6.4]))
  )
  wall(k, site, west, p7, (w, foot) =>
    facade(k, [0, w], [foot, 8.5], brick, [...plain([2.4, 5.6, 8.8, 12, 15], [4, 6.6])])
  )
  roof(k, [p2, p3, west, p7], { eaves: 8.5, ridge: 9.4, finish: tile, wall: brick, ends: ['open', 'open'] })
  for (const [a, b, xs] of [
    [p3, p4, [2, 4.6, 7.2]],
    [p4, p5, [2.6, 5.3, 8]],
    [p5, p6, [2, 5.2, 8.6, 11.8]],
    [p6, west, [2.6, 5.3, 8]],
  ] as [Vec2, Vec2, number[]][])
    wall(k, site, a, b, (w, foot) => facade(k, [0, w], [foot, 9.5], brick, plain(xs, [1.1, 4.1, 7])))
  wall(k, site, west, p3, (w) => facade(k, [0, w], [8.2, 9.5], brick))
  roof(k, [west, p4, p5, p6], { eaves: 9.5, ridge: 12.3, finish: tile, wall: brick })
}

function tower(k: Kit, x: number, foot: number, brick: string, frame: string) {
  const w = 2.5,
    out = 0.5,
    r = 0.4,
    top = 10.6
  const bend = (cx: number, from: number): Vec2[] =>
    [0, 1, 2, 3, 4].map((i) => {
      const t = from - (i * Math.PI) / 8
      return [cx + r * Math.cos(t), out - r + r * Math.sin(t)]
    })
  const left = bend(x + r, Math.PI),
    right = bend(x + w - r, Math.PI / 2)
  let run = 0
  for (const line of [
    [[x, -2.6] as Vec2, ...left],
    [...right, [x + w, -2.6] as Vec2],
  ])
    line.slice(1).forEach(([a, b], i) => {
      const [u, v] = line[i],
        n = Math.hypot(a - u, b - v)
      const uv: Vec2[] = [
        [run, foot],
        [run + n, foot],
        [run + n, top],
        [run, top],
      ]
      const p: P3[] = [
        [u, foot, v],
        [a, foot, b],
        [a, top, b],
        [u, top, v],
      ]
      k.tri(p[0], p[1], p[2], brick, [uv[0], uv[1], uv[2]])
      k.tri(p[0], p[2], p[3], brick, [uv[0], uv[2], uv[3]])
      run += n
    })
  k.at(0, 0, out, 0, () =>
    facade(k, [x + r, x + w - r], [foot, top], brick, [
      {
        x: x + w / 2,
        y: 3.6,
        w: 0.5,
        h: 5.5,
        kind: 'light',
        cols: 1,
        rows: [0.25, 0.5, 0.75],
        frame,
        depth: 0.14,
      },
    ])
  )
  k.at(x + w, 0, -2.6, Math.PI, () => panel(k, w / 2, 9.7, 0, w, 2 * (top - 9.7), brick))
  k.box(x + w / 2, top + 0.1, -1.05, w + 0.36, 0.2, 3.5, 'metal:#565b5f')
}

// No. 83, a former public house: a short range along the road and a long one behind.
function eightyThree(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5, p6] = site.points
  const front = 'paintedStock:#e8dfc9',
    brick = 'stock:#e6dbc0',
    high = 6.3,
    top = 2.65
  const q = towards(p0, p1, 5),
    s = towards(p6, p5, 5.37)
  const e = 4.95 / Math.hypot(p6[0] - p5[0], p6[1] - p5[1])
  const east: Vec2 = [(p6[1] - p5[1]) * e, -(p6[0] - p5[0]) * e]
  const shift = ([x, z]: Vec2): Vec2 => [x + east[0], z + east[1]]
  wall(k, site, p6, p0, (w, foot) => {
    const floor = step(k, site, w / 2)
    const shop = { floor, foot, top, board: 0.5, shade: '#4c4a48', fascia: '#c4482f', transom: 2.05 }
    shopfront(k, {
      ...shop,
      paint: '#d8d2c4',
      span: [0.1, 4],
      seed: 2,
      bays: [
        { at: [0.36, 2.5], stock: 'grocery', cols: 2 },
        { at: [2.6, 3.72], door: 1, recess: 0.4 },
      ],
    })
    shopfront(k, {
      ...shop,
      paint: '#b9402c',
      shade: '#7d2a1d',
      span: [4.1, w - 0.1],
      seed: 5,
      bays: [
        { at: [4.36, 5.36], door: 1, recess: 0.4 },
        { at: [5.46, w - 0.36], stock: 'grocery', cols: 2 },
      ],
    })
    for (const [a, b] of [
      [0, 0.1],
      [4, 4.1],
      [w - 0.1, w],
    ])
      panel(k, (a + b) / 2, (foot + top) / 2, 0, b - a, top - foot, front)
    facade(
      k,
      [0, w],
      [top, high],
      front,
      row([1.4, 4.05, 6.7], {
        y: 3.75,
        w: 0.95,
        h: 1.65,
        sill: 'stone:#d9d2c2',
        head: 'stone:#ded8ca',
        cols: 2,
      })
    )
    dormer(k, 4.05, {
      w: 1.3,
      eaves: high,
      slope: 1.9 / 2.5,
      back: 0.6,
      side: 7.75,
      peak: 8.45,
      face: '#ddd6c6',
      slate,
    })
    k.at(0.75, 0, -2.5, 0, () => stack(k, 0, 0, 7.6, 9.6, brick, 3))
  })
  wall(k, site, s, p6, (w, foot) =>
    facade(k, [0, w], [foot, high], brick, [{ x: 2.6, y: 3.7, w: 0.8, h: 1.4, sill: stone }])
  )
  wall(k, site, q, s, (w) =>
    facade(
      k,
      [0, w],
      [3, high],
      brick,
      row([1.8], { y: 4, w: 0.9, h: 1.4, kind: 'flat', cols: 1, sill: stone })
    )
  )
  roof(k, [p6, p0, q, s], {
    eaves: high,
    ridge: 8.2,
    finish: slate,
    wall: brick,
    ends: ['gable', 'open'],
    over: [0.2, 0.05],
  })
  wall(k, site, p5, s, (w, foot) =>
    facade(k, [0, w], [foot, 6.2], brick, [
      ...row([3, 8.4, 14.6], { y: 3.8, w: 0.95, h: 1.45, sill: stone, head: 'brick:#b5735a' }),
      ...row([8.4, 17.6], { y: 1.05, w: 0.95, h: 1.45, sill: stone, head: 'brick:#b5735a' }),
    ])
  )
  // The long range meets the back of the front one at a skew, so its east side runs further.
  const [ps, pe, se] = [p5, shift(p5), shift(towards(s, p6, 1.93))]
  wall(k, site, pe, ps, (w, foot) =>
    facade(k, [0, w], [foot, 6.2], brick, row([2.4], { y: 3.8, w: 0.95, h: 1.4, sill: stone }))
  )
  wall(k, site, se, pe, (w) =>
    facade(
      k,
      [0, w],
      [3, 6.2],
      brick,
      row([4, 10, 16], { y: 4, w: 0.9, h: 1.3, kind: 'flat', cols: 1, sill: stone })
    )
  )
  const under = towards(s, p6, 1.2)
  roof(k, [ps, under, shift(towards(s, p6, 3.6)), pe], {
    eaves: 6.2,
    ridge: 7.1,
    finish: slate,
    wall: brick,
    ends: ['gable', 'open'],
    over: [0.18, 0.18],
  })
  lowRange(k, site, [q, p1, p2, p3, p4, pe, se], 3.3, 'stock:#dbd0b5', [0, 1, 5, 6], {
    3: [
      { x: 2, y: 0.05, w: 1, h: 2.1, kind: 'door', paint: '#5f6b64' },
      { x: 5, y: 1.1, w: 1.2, h: 1, kind: 'light' },
    ],
  })
}

const place: Place = {
  *paint(k) {
    // Private paving fills the depth between the shops and the mapped footways.
    yield* forecourt(
      k,
      street,
      [
        [1377.4, 451.5],
        [1384, 456.2],
        [1392.4, 462],
        [1400.8, 467.8],
        [1410.5, 473.6],
        [1416.6, 476.3],
        [1423.4, 479.2],
      ],
      4.83
    )
    yield* forecourt(
      k,
      'w1426189118',
      [
        [1423.4, 479.2],
        [1426.6, 468.1],
        [1428.2, 462.6],
      ],
      4.43
    )
    yield* forecourt(
      k,
      'w1113762764',
      [
        [1428.2, 462.6],
        [1429.6, 457.7],
        [1429.4, 449.6],
      ],
      4.43
    )
    // The corner between the backs of the two footways.
    pave(
      k,
      [
        [1423.4, 479.2],
        [1421.7, 481.9],
        [1422.6, 482.4],
        [1424.4, 479.5],
      ],
      -0.036,
      'pavement:#cbc5b9'
    )
    pave(
      k,
      [
        [1423.2, 455.9],
        [1429.5, 457.6],
        [1429.35, 450.1],
        [1422, 448.3],
      ],
      -0.03,
      'asphalt:#a9a7a3'
    )
    yield
    // Court of Scholars House, open to the yards on the east.
    pave(
      k,
      [
        [1404, 456.4],
        [1393.9, 449.5],
        [1397.4, 434.4],
        [1406.1, 436.4],
        [1409.6, 434.8],
        [1418.4, 442.3],
        [1421.9, 448.1],
        [1423.2, 455.9],
        [1419.6, 468.4],
        [1413.9, 465.9],
      ],
      -0.032,
      'pavers:#a99c8b'
    )
    yield
    gardenWall(k, gardenLine, 1.74, 'stock:#d9ceb2')
    terrain(k, () => k.box(gardenLine[0][0], 0.92, gardenLine[0][1], 0.34, 1.9, 0.34, 'stock:#d9ceb2'))
  },
  homes: {
    w134913961: eightyThree,
    w134913962: white,
    w134913963: crimson,
    w134913964: corner,
    w134913965: scholars,
  },
}
export default place
