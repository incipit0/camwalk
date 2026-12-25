import type { Feature, Vec2 } from '../../../geo'
import { displayCase, glazedEntrance } from '../../blocks/shopDisplays'
import { terrainHeight } from '@camwalk/shared'
import { foundationLevel } from '../../foundations'
import type { Kit } from '../../kit'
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
  rakes,
  roof,
  row,
  shopfront,
  slates,
  step,
  stone,
  towards,
  wall,
  type Quad,
} from '../gwydirShopParts'
import { cresting, fascia, millGables } from '../millGables'
import { shopRoof } from '../millParadeRoof'
import type { Place } from '../placePainters'
import { pave, sheet, stack, type P3 } from '../placeParts'

// South side of Mill Road on both sides of St Barnabas Church: two half-timbered
// shops and the Salvation Army hall, the former bank at St Barnabas Road, then
// Nos 104 to 110 up to Devonshire Road.
// Fronts and colours: Mark Skipper's sketchbook, 27 to 29 June 2021, in Mill Road
// South Side, Capturing Cambridge (CC BY-NC-SA 4.0), pages S67 to S73.
// https://capturingcambridge.org/projects/mill-road-area/mill-road/
// No. 108: photograph on its Capturing Cambridge page, file dated 12 November
// 2026. It shows the shop name, the only one used here.
// https://capturingcambridge.org/mill-road-area/mill-road/108-mill-road/
// Outlines: OpenStreetMap. Eaves and ridges: Environment Agency 1 m lidar.
// Estimated: storey heights, window sizes, most sides, every rear and the goods.

const gault = 'stock:#e6dcc2',
  slate = 'slate:#80838a',
  board = '#eceae2'
const mill = 'w1530338643'

/** Plain back wall with sashes at the given stations and sills. */
const rear = (
  k: Kit,
  site: Feature,
  a: Vec2,
  b: Vec2,
  [low, high]: [number | undefined, number],
  finish: string,
  xs: number[],
  ys: number[]
) =>
  wall(k, site, a, b, (w, foot) =>
    facade(
      k,
      [0, w],
      [low ?? foot, high],
      finish,
      ys.flatMap((y) => row(xs, { y, w: 0.95, h: 1.4, kind: 'flat', cols: 1, sill: stone }))
    )
  )

/** A timber laid over the wall between two points. */
const beam = (k: Kit, [x, y]: Vec2, [u, v]: Vec2, paint: string, h = 0.15) =>
  k.box(
    (x + u) / 2,
    (y + v) / 2,
    0.018,
    Math.hypot(u - x, v - y),
    h,
    0.05,
    paint,
    0,
    0,
    Math.atan2(v - y, u - x)
  )

/** Verge of a street gable: boards, brackets at the feet and a finial. */
function verge(k: Kit, w: number, eaves: number, ridge: number, out: number, paint: string) {
  const fall = (ridge - eaves) / (w / 2)
  rakes(k, w / 2, w / 2 + 0.18, eaves - 0.18 * fall, ridge + 0.03, out, paint, 0.27)
  for (const s of [-1, 1]) {
    const x = w / 2 + s * (w / 2 - 0.12)
    k.box(x, eaves - 0.5, 0.06, 0.13, 0.9, 0.12, paint)
    k.rod(x, eaves - 0.85, 0.08, x, eaves - 0.12, out - 0.06, 0.05, paint, 6)
  }
  k.box(w / 2, ridge + 0.2, out - 0.06, 0.07, 0.7, 0.07, paint)
}

// The brown gable with the carved shopfront.
function brown(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const wood = '#6b4327',
    dark = '#4a2d1b',
    plaster = 'matte:#e9e0cc'
  const eaves = 6.2,
    ridge = 9.3,
    top = 2.7
  wall(k, site, p1, p2, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      span: [0.04, w - 0.04],
      floor,
      foot,
      top,
      board: 0.55,
      paint: wood,
      shade: dark,
      transom: 2.1,
      seed: 2,
      back: '#7c5f47',
      bays: [
        { at: [0.36, 2.2], stock: 'cafe', cols: 3 },
        { at: [2.36, 3.42], solid: '#54301c' },
        { at: [3.58, w - 0.36], stock: 'cafe', cols: 3 },
      ],
    })
    // Carving along the board.
    for (let i = 0; i < 9; i++)
      k.cyl(0.75 + i * 0.54, top + 0.28, 0.13, 0.13, 0.13, 0.05, '#8a5a35', 8, Math.PI / 2)
    facade(k, [0, w], [top, eaves], plaster, [
      { x: 0.85, y: 4.1, w: 0.62, h: 1.35, arch: 0.31, cols: 1, frame: wood, head: wood },
    ])
    sheet(
      k,
      [
        [0, eaves, 0],
        [w, eaves, 0],
        [w / 2, ridge, 0],
      ],
      plaster
    )
    canted(k, 3.25, {
      w: 2.2,
      f: 1.4,
      d: 0.55,
      foot: 3.85,
      top: 6.45,
      storeys: [[4.35, 1.75]],
      wall: wood,
      frame: '#8a5c38',
      trim: dark,
      cols: 3,
      pier: 0.07,
      corbel: 0.45,
      rise: 0.3,
    })
    for (const s of [-1, 1]) {
      beam(k, [w / 2 + s * 0.02, 8.4], [w / 2 + s * 1.5, 6.9], wood)
      beam(k, [w / 2 + s * 0.75, 6.85], [w / 2 + s * 0.75, 8.2], wood, 0.13)
    }
    beam(k, [1.05, 6.95], [w - 1.05, 6.95], wood)
    beam(k, [w / 2, 6.95], [w / 2, 9], wood)
    verge(k, w, eaves, ridge, 0.4, wood)
    // Hanging sign without a name.
    k.rod(w - 0.35, 5.35, 0, w - 0.35, 5.35, 0.85, 0.02, iron, 6)
    k.box(w - 0.35, 4.85, 0.52, 0.05, 0.8, 0.55, '#8f3526')
  })
  wall(k, site, p0, p1, (w) => facade(k, [0, w], [5.6, eaves], 'stock:#ddd2b8'))
  rear(k, site, p3, p0, [undefined, eaves], 'stock:#ddd2b8', [1.5, 4.3], [1.1, 3.9])
  wall(k, site, p2, p3, (w, foot) => facade(k, [0, w], [foot, eaves], 'stock:#ddd2b8'))
  roof(k, [p0, p1, p2, p3], {
    eaves,
    ridge,
    finish: slate,
    wall: 'stock:#ddd2b8',
    ends: ['flush', 'open'],
    over: [0, 0],
  })
  cover(k, p0, p1, p2, p3, eaves, ridge, 0.42)
  k.at(...mid(p0, p2), yawOf(p1, p2), () => stack(k, 1.6, 2.6, 8, 10.3, gault, 4))
}
const mid = ([x, z]: Vec2, [u, v]: Vec2): [number, number, number] => [(x + u) / 2, 0, (z + v) / 2]

/** Slates that run on over the pavement as far as the verge boards. */
function cover(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2, eaves: number, ridge: number, out: number) {
  const l = towards(b, a, -out),
    r = towards(c, d, -out)
  const at = ([x, z]: Vec2, y: number): P3 => [x, y, z],
    tip = (p: Vec2, q: Vec2): P3 => [(p[0] + q[0]) / 2, ridge, (p[1] + q[1]) / 2]
  slates(k, [at(b, eaves), at(l, eaves), tip(l, r), tip(b, c)], slate)
  slates(k, [at(r, eaves), at(c, eaves), tip(b, c), tip(l, r)], slate)
}

// The black and white gable beside it.
function dark(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const timber = '#2c2a29',
    white = 'matte:#ebe8df',
    wood = '#8a6238'
  const eaves = 6.6,
    ridge = 8.3,
    top = 2.75
  wall(k, site, p1, p2, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      span: [0.04, w - 0.04],
      floor,
      foot,
      top,
      board: 0.5,
      paint: wood,
      shade: '#5e4022',
      transom: 2.1,
      seed: 7,
      consoles: false,
      bays: [
        { at: [0.36, 2.35], stock: 'cafe', cols: 2, sill: 0.35 },
        { at: [2.45, 3.45], door: 1, recess: 0.35 },
        { at: [3.55, w - 0.36], stock: 'goods', cols: 2, sill: 0.35 },
      ],
    })
    facade(k, [0, w], [top, eaves], white)
    sheet(
      k,
      [
        [0, eaves, 0],
        [w, eaves, 0],
        [w / 2, ridge, 0],
      ],
      white
    )
    canted(k, w / 2, {
      w: 2,
      f: 1.36,
      d: 0.5,
      foot: 3.8,
      top: 6.35,
      storeys: [[4.15, 1.95]],
      wall: timber,
      frame: timber,
      trim: timber,
      cols: 3,
      pier: 0.06,
      corbel: 0.4,
      rise: 0.25,
    })
    k.at(w / 2, 6.8, 0.01, 0, () => {
      panel(k, 0, 0.35, 0, 0.8, 0.7, timber)
      for (const s of [-1, 1]) panel(k, s * 0.18, 0.35, 0.012, 0.29, 0.56, 'glass:#4c5a66')
    })
    for (const x of [0.1, 1.15, w - 1.15, w - 0.1]) beam(k, [x, 3.4], [x, eaves], timber)
    for (const y of [3.45, 5, eaves]) {
      beam(k, [0.05, y], [w / 2 - 1.02, y], timber)
      beam(k, [w / 2 + 1.02, y], [w - 0.05, y], timber)
    }
    for (const s of [-1, 1]) {
      beam(k, [w / 2 + s * 1.95, 5.05], [w / 2 + s * 2.95, 6.5], timber, 0.13)
      beam(k, [w / 2 + s * 0.55, 6.6], [w / 2 + s * 0.55, 7.75], timber, 0.13)
      beam(k, [w / 2 + s * 1.3, 6.6], [w / 2 + s * 1.3, 7.35], timber, 0.13)
    }
    beam(k, [w / 2 - 2.2, 6.65], [w / 2 + 2.2, 6.65], timber)
    verge(k, w, eaves, ridge, 0.38, timber)
  })
  const brick = 'stock:#dcd1b7'
  wall(k, site, p0, p1, (w, foot) => facade(k, [0, w], [foot, eaves], brick))
  wall(k, site, p2, p3, (w) => facade(k, [0, w], [5.9, eaves], brick))
  rear(k, site, p3, p0, [undefined, eaves], brick, [1.6, 4.6], [1.1, 4])
  roof(k, [p0, p1, p2, p3], {
    eaves,
    ridge,
    finish: slate,
    wall: brick,
    ends: ['flush', 'open'],
    over: [0.15, 0],
  })
  cover(k, p0, p1, p2, p3, eaves, ridge, 0.4)
}

// Salvation Army Centre: a long painted hall with red joinery and no shopfront.
function hall(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const paint = 'paintedStock:#eeebe3',
    red = '#b5382f'
  const eaves = 6.8
  const grid = { kind: 'light', cols: 3, rows: [0.34, 0.67], frame: red, sill: 'portland:#d8d3c7' } as const
  wall(k, site, p1, p2, (w, foot) => {
    const floor = step(k, site, 2.2)
    facade(k, [0, w], [foot, eaves], paint, [
      { x: 2.2, y: floor, w: 1.9, h: 2.75, kind: 'open', depth: 0.16 },
      { x: 5.4, y: 1.15, w: 1.6, h: 1.5, ...grid },
      { x: 8.1, y: 1.15, w: 1.6, h: 1.5, ...grid },
      ...row([2.2, 5.1, 8], { y: 4.1, w: 1.9, h: 1.7, ...grid }),
    ])
    k.at(2.2, floor, -0.16, 0, () => {
      panel(k, 0, 1.38, 0.01, 1.9, 2.75, red)
      panel(k, 0, 2.45, 0.02, 1.7, 0.42, 'glass:#4a5660')
      for (const s of [-1, 1]) {
        panel(k, s * 0.45, 1.45, 0.02, 0.6, 1.1, 'glass:#4a5660')
        for (const y of [1.2, 1.7]) k.box(s * 0.45, y, 0.03, 0.62, 0.04, 0.03, red)
        k.box(s * 0.45, 0.5, 0.025, 0.62, 0.5, 0.03, '#96291f')
        k.box(s * 0.1, 1.05, 0.06, 0.04, 0.35, 0.05, 'metal:#c1b48c')
      }
      k.box(0, 1.1, 0.03, 0.05, 2.15, 0.04, '#8a241b')
    })
    k.box(2.2, floor + 0.03, 0.12, 2.2, 0.1, 0.5, 'stone:#b2aa9c')
    k.box(w / 2, 3.35, 0.03, w, 0.16, 0.08, 'portland:#dcd6c8')
    for (const x of [0.14, w - 0.14]) k.rod(x, 0.2, 0.08, x, eaves, 0.08, 0.045, iron, 6)
  })
  const side = { kind: 'flat', cols: 2, frame: red, sill: 'portland:#d8d3c7', w: 1.2, h: 1.6 } as const
  for (const [a, b] of [
    [p0, p1],
    [p2, p3],
  ] as [Vec2, Vec2][])
    wall(k, site, a, b, (w, foot) =>
      facade(
        k,
        [0, w],
        [foot, eaves],
        paint,
        [1.1, 4.2].flatMap((y) =>
          row(
            [0.14, 0.38, 0.62, 0.86].map((t) => t * w),
            { y, ...side }
          )
        )
      )
    )
  rear(k, site, p3, p0, [undefined, eaves], paint, [2.4, 7.2], [1.1, 4.2])
  roof(k, [p0, p1, p2, p3], {
    eaves,
    ridge: 8.9,
    finish: slate,
    wall: paint,
    ends: ['gable', 4.2],
    over: [0.25, 0.25],
  })
}

// The former bank: a stone ground floor turning the corner, round-headed sashes
// above it and a hipped tiled roof.
function bank(k: Kit, site: Feature) {
  const [p0, p1, p2, , p4, p5, p6, p7] = site.points
  const ashlar = 'portland:#ddd1b9',
    brick = 'stock:#e9dfc6',
    trim = 'portland:#e6dcc7',
    tile = 'slate:#8d6656'
  const eaves = 8,
    ground = 3.9,
    x = towards(p1, p0, 15.4)
  const arched = (xs: number[]) =>
    row(xs, { y: 4.75, w: 1.1, h: 2.2, arch: 0.55, sill: trim, head: trim, frame: '#e6e1d4' })
  /** Ground floor between pilasters, one wide mullioned window to each bay. */
  const base = (w: number, foot: number, stops: number[]) => {
    const windows = stops.slice(1).map((s, i) => ({
      x: (s + stops[i]) / 2,
      y: 0.95,
      w: s - stops[i] - 0.95,
      h: 2.15,
      kind: 'light' as const,
      cols: 3,
      rows: [0.7],
      frame: '#4c4038',
      depth: 0.2,
      sill: trim,
    }))
    facade(k, [0, w], [foot, ground], ashlar, windows)
    for (const s of stops) {
      const u = Math.min(w - 0.24, Math.max(0.24, s))
      k.box(u, (foot + 3.35) / 2, 0.05, 0.46, 3.35 - foot, 0.12, trim)
      k.box(u, 3.3, 0.07, 0.56, 0.14, 0.2, trim)
      k.box(u, foot + (0.5 - foot) / 2, 0.07, 0.56, 0.5 - foot, 0.18, ashlar)
    }
    k.box(w / 2, 3.55, 0.06, w, 0.34, 0.16, ashlar)
    k.box(w / 2, 3.82, 0.13, w + 0.1, 0.16, 0.34, trim)
  }
  wall(k, site, p1, p2, (w, foot) => {
    base(w, foot, [0.24, w / 2, w - 0.24])
    facade(k, [0, w], [ground, eaves], brick, arched([2.05, 5.6]))
    k.box(w / 2, eaves - 0.17, 0.05, w, 0.26, 0.14, trim)
  })
  wall(k, site, p2, p4, (w, foot) => {
    const floor = step(k, site, w / 2)
    facade(k, [0, w], [foot, ground], ashlar, [
      { x: w / 2, y: floor, w: 1.5, h: 3, arch: 0.75, kind: 'open', depth: 0.35, head: trim },
    ])
    k.at(w / 2, floor, -0.34, 0, () => {
      panel(k, 0, 1.5, 0, 1.5, 3, '#4c3526')
      panel(k, 0, 2.6, 0.012, 1.3, 0.7, 'glass:#4a5660')
      for (const s of [-1, 1]) {
        k.box(s * 0.35, 1.35, 0.02, 0.56, 1.4, 0.04, '#5d4230')
        panel(k, s * 0.35, 1.5, 0.045, 0.42, 0.95, 'glass:#4a5660')
      }
    })
    k.box(w / 2, floor + 0.02, 0, 1.8, 0.12, 0.6, 'stone:#b5ad9d')
    k.box(w / 2, 3.82, 0.13, w + 0.1, 0.16, 0.34, trim)
    facade(k, [0, w], [ground, eaves], brick)
    canted(k, w / 2, {
      w: 2.1,
      f: 1.2,
      d: 0.6,
      foot: 4.35,
      top: 7.35,
      storeys: [[4.95, 1.95]],
      wall: trim,
      frame: '#e6e1d4',
      trim,
      pier: 0.13,
      corbel: 0.45,
      rise: 0.4,
      cols: 2,
    })
  })
  wall(k, site, p4, p5, (w, foot) => {
    base(w, foot, [0.24, 3.9, 7.8, 11.6, w - 0.24])
    facade(k, [0, w], [ground, eaves], brick, arched([2.05, 5.85, 9.7, 13.5]))
    k.box(w / 2, eaves - 0.17, 0.05, w, 0.26, 0.14, trim)
  })
  wall(k, site, x, p1, (w) => facade(k, [0, w], [2.8, eaves], brick))
  // The shop next door ends short of the back of this range.
  wall(k, site, p0, x, (_, foot) => facade(k, [0, 3.3], [foot, 3], 'stock:#d8cdb2'))
  rear(k, site, p5, x, [2.8, eaves], brick, [2.4, 5, 7.6], [4.8])

  const ring = [p1, p2, p4, p5, x],
    corner: Vec2 = [1425.07, 498.48],
    front = mid(p1, corner),
    back = mid(p5, x)
  const eave = outwards(ring, 0.28).map(([u, v]): P3 => [u, eaves - 0.15, v])
  const f: Vec2 = [front[0], front[2]],
    b: Vec2 = [back[0], back[2]]
  const [near, far] = [towards(f, b, 4.9), towards(b, f, 4.4)].map(([u, v]): P3 => [u, 10.45, v])
  const slopes = [[near], [near], [far, near], [far], [near, far]]
  slopes.forEach((tops, i) => {
    const p = eave[i],
      q = eave[(i + 1) % 5]
    slates(k, [p, q, ...tops], tile)
    k.at(p[0], 0, p[2], yawOf([p[0], p[2]], [q[0], q[2]]), () => {
      const w = Math.hypot(q[0] - p[0], q[2] - p[2])
      k.box(w / 2, p[1] - 0.05, -0.015, w, 0.14, 0.03, trim)
      k.box(w / 2, p[1], 0.045, w, 0.09, 0.09, iron)
      sheet(
        k,
        [
          [0, p[1] - 0.1, -0.3],
          [w, p[1] - 0.1, -0.3],
          [w, p[1] - 0.1, 0],
          [0, p[1] - 0.1, 0],
        ],
        trim
      )
    })
    for (const top of tops.slice(0, 1)) k.rod(q[0], q[1], q[2], ...top, 0.07, '#7a5a4b', 6)
  })
  k.rod(...near, ...far, 0.09, '#7a5a4b', 6)
  k.at(p1[0], 0, p1[1], yawOf(p1, p2), () => {
    stack(k, 6.2, -3.4, 8.6, 11.9, brick, 3)
    stack(k, 2.2, -9.5, 9, 12, brick, 4)
  })
  lowRange(k, site, [p5, p6, p7, p0, x], 3, 'stock:#d8cdb2', [3, 4], {
    1: [
      { x: 1.6, y: 1, w: 1.1, h: 1.2, kind: 'flat', sill: stone },
      { x: 4.4, y: 0.05, w: 1, h: 2.1, kind: 'door', paint: '#4f5b57' },
    ],
  })
}

/** Outline moved out from its walls. */
function outwards(ring: Vec2[], d: number): Vec2[] {
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      n = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = (b[0] - a[0]) / n,
      v = (b[1] - a[1]) / n
    return { p: [a[0] - v * d, a[1] + u * d], u, v }
  })
  return lines.map((m, i) => {
    const l = lines.at(i - 1)!
    const t = ((m.p[0] - l.p[0]) * m.v - (m.p[1] - l.p[1]) * m.u) / (l.u * m.v - l.v * m.u)
    return [l.p[0] + l.u * t, l.p[1] + l.v * t]
  })
}

// No. 104 ends the row of oriels at 92A to 102A. Take its bay, bands and roof
// line from the same parts, at the level of that row.
const front: Vec2 = [1467.2, 523.5]
const row104 = millGables({
  front,
  wing: 'grocer',
  bays: [{ timber: '#e9dfc4', plaster: 'plaster:#efe7d3', glass: 'glass:#7f96a4', curtains: true }],
  dormers: [],
  downpipe: '#45484a',
  shop(k, w) {
    const red = '#b2322c'
    fascia(k, w, { body: '#26282a', shade: '#17191a', edge: '#5a5d5f' })
    cresting(k, 10, w / 21, 0.1, 3.46, 3.62, 0.47, '#26282a')
    k.at(-1.45, 0, 0.02, 0, () => displayCase(k, 1.95, 2.7, '#3a3230', 'home', 2))
    k.at(-0.02, 0.05, 0.02, 0, () => glazedEntrance(k, 0.88, 2.65, red, false))
    k.at(1.45, 0, 0.02, 0, () => displayCase(k, 1.95, 2.7, red, 'shelves', 5))
  },
})
function gabled(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5] = site.points
  const brick = 'stock:#ead19b'
  const m3 = towards(p3, p2, 8.46),
    m4 = towards(p4, p5, 8.46)
  k.at(0, k.scope === 'building' ? 0 : terrainHeight(1447.6, 511.1) - foundationLevel(site), 0, 0, () => {
    wall(k, site, p3, p4, (w, foot) => {
      facade(k, [0, w], [foot, 6.36], 'stock:#fffef5')
      k.at(w / 2, 0, 0, 0, () => {
        row104.facade!(k, { a: p3, b: p4, w, h: 6.36, x: 0, z: 0, yaw: 0 })
        // The shared gable turns this slope face down, so it cannot be seen from the east.
        sheet(
          k,
          [
            [-1.334, 8.02, -2.94],
            [-1.334, 8.02, 0.859],
            [0, 9.181, 0.859],
            [0, 9.181, -4.22],
          ],
          'slate:#797c86'
        )
      })
    })
    const pitch = { eaves: 6.36, ridge: 9.34, run: 4.23, slate: 'slate:#848285', radius: 0.094, cap: '#736863' }
    const r = shopRoof(k, site.points, front, pitch)
    if (r) k.tri(r.a, r.b, r.c, brick)
    k.at(p3[0], 0, p3[1], yawOf(p3, p4), () => stack(k, 0.75, -4.23, 8.4, 11, 'stock:#dccb9f', 3))
    rear(k, site, m4, m3, [2.8, 6.36], brick, [1.4, 4], [4.2])
  })
  lowRange(k, site, [p0, p1, p2, m3, m4, p5], 3, 'stock:#d8cdb2', [2, 3, 4], {
    5: [{ x: 1.6, y: 0.05, w: 1, h: 2.1, kind: 'door', paint: '#5b4a3f' }],
  })
}

// No. 106: a plain narrow house with a green canopy over its oriel.
function narrow(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5, p6] = site.points
  const eaves = 6.5,
    top = 2.7,
    green = '#24452f'
  wall(k, site, p3, p4, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      span: [0.03, w - 0.03],
      floor,
      foot,
      top,
      board: 0.6,
      paint: '#3b332c',
      shade: '#241f1b',
      fascia: '#1f2122',
      transom: 2.15,
      riser: '#8d7a64',
      seed: 8,
      back: '#8b6f57',
      bays: [
        { at: [0.36, 1.36], door: 1, recess: 0.5 },
        { at: [1.5, 4.95], stock: 'cafe', cols: 5, sill: 0.8 },
      ],
    })
    awning(k, [0.4, 4.95], 2.98, 1.1, 0.5, green)
    facade(k, [0, w], [top, eaves], gault, [
      { x: 1.35, y: 4.05, w: 0.95, h: 1.6, sill: stone, head: stone, splay: 0.12 },
    ])
    canted(k, 3.75, {
      w: 2,
      f: 1.3,
      d: 0.55,
      foot: 3.8,
      top: 6.05,
      storeys: [[4.2, 1.55]],
      wall: '#7d6a4f',
      frame: '#a08a68',
      trim: '#6a583f',
      cols: 2,
      pier: 0.07,
      corbel: 0.3,
      rise: 0.2,
    })
    // Rounded canvas canopy across the head of the oriel.
    for (const [a, b] of [
      [2.65, 3.72],
      [3.78, 4.85],
    ]) {
      const arc: Vec2[] = [
        [0, 6.45],
        [0.42, 6.38],
        [0.72, 6.12],
        [0.8, 5.78],
      ]
      arc.slice(1).forEach(([z, y], i) => {
        const [v, h] = arc[i]
        const face: P3[] = [
          [a, y, z],
          [b, y, z],
          [b, h, v],
          [a, h, v],
        ]
        sheet(k, face, green)
        sheet(k, face.reverse(), green)
        k.tri([a, 5.78, 0], [a, y, z], [a, h, v], green)
        k.tri([b, y, z], [b, 5.78, 0], [b, h, v], green)
      })
    }
    k.rod(w - 0.1, 3.5, 0.08, w - 0.1, eaves, 0.08, 0.045, iron, 6)
    stack(k, 0.7, -5.3, 8.7, 11, gault, 3)
  })
  rear(k, site, p5, p2, [2.8, eaves], gault, [1.4, 4.6], [4])
  wall(k, site, p4, p5, (w) => {
    facade(k, [0, w], [6.2, eaves], gault)
    // No. 104 is only one storey high behind its main roof.
    facade(k, [8.4, w], [2.8, 6.2], gault)
  })
  roof(k, [p3, p4, p5, p2], { eaves, ridge: 9.5, finish: slate, wall: gault, ends: ['flush', 'flush'] })
  lowRange(k, site, [p0, p1, p2, p5, p6], 3, 'stock:#d8cdb2', [2], {
    4: [{ x: 2.3, y: 0.05, w: 1, h: 2.1, kind: 'door', paint: '#46584e' }],
  })
}

// No. 108, Cho Mee and the matching unit beside it.
function choMee(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5, p6, p7] = site.points
  const brick = 'stock:#d2c5ab',
    dark = '#5f5443',
    green = '#3f7f5c',
    deep = '#2c5c43',
    red = '#e2533d'
  const eaves = 6.3,
    ridge = 9.7,
    top = 3.3
  const slope = (ridge - eaves) / 5.2
  wall(k, site, p3, p4, (w, foot) => {
    const floor = step(k, site, 3)
    const shop = {
      floor,
      foot,
      top,
      board: 0.65,
      paint: green,
      shade: deep,
      dentils: true,
      riser: '#343331',
      back: '#c3bba8',
    }
    shopfront(k, {
      ...shop,
      span: [0.03, 6.2],
      seed: 1,
      bays: [
        { at: [0.36, 2.3], stock: 'grocery', cols: 1 },
        { at: [2.42, 3.92], door: 2, recess: 0.75 },
        { at: [4.04, 5.86], stock: 'grocery', cols: 1 },
      ],
    })
    shopfront(k, {
      ...shop,
      span: [6.22, w - 0.03],
      seed: 4,
      bays: [
        { at: [6.56, 8.7], stock: 'grocery', cols: 1 },
        { at: [8.82, 9.86], door: 1, recess: 0.75 },
        { at: [9.98, w - 0.36], stock: 'grocery', cols: 1 },
      ],
    })
    // Turned columns beside each entrance.
    for (const x of [2.36, 3.98, 8.76, 9.92]) {
      k.cyl(x, floor + 1.85, 0.07, 0.035, 0.05, 2.5, green, 8)
      for (const y of [0.62, 3.05]) k.cyl(x, floor + y, 0.07, 0.07, 0.07, 0.08, deep, 8)
    }
    const letters = {
      font: 'Arial Black,Arial,sans-serif',
      weight: 900,
      height: 0.72,
      raised: true,
      border: false,
    }
    k.sign(2.45, top + 0.33, 0.128, 2.6, 0.46, 'CHO MEE', 'transparent', red, 0, letters)
    k.sign(4.45, top + 0.33, 0.128, 1.1, 0.26, 'Est. 1989', 'transparent', '#e4d3a4', 0, {
      weight: 600,
      height: 0.8,
      border: false,
    })

    facade(k, [0, w], [top, eaves], brick, [
      ...row([8, 10.9], { y: 4.3, w: 0.95, h: 1.6, sill: stone, head: 'stone:#c9bd9f', splay: 0.12 }),
    ])
    // Sooty headers scattered through the wall.
    for (let i = 0; i < 90; i++) {
      const x = 0.2 + ((i * 7.31) % (w - 0.4)),
        y = 4.12 + (((i * 11) % 27) * 0.075 + 0.02)
      if (x > 7.2 && ((x > 7.4 && x < 8.6) || (x > 10.3 && x < 11.5))) continue
      panel(k, x, y, 0.004, i % 3 ? 0.1 : 0.21, 0.062, i % 4 ? 'stock:#8d7d64' : 'stock:#6d5f4a')
    }
    for (const [x, size] of [
      [1.1, 1.5],
      [4.8, 1.9],
    ])
      canted(k, x, {
        w: size,
        f: size * 0.62,
        d: 0.5,
        foot: 4.2,
        top: 6.28,
        storeys: [[4.36, 1.74]],
        wall: board,
        frame: board,
        trim: board,
        pier: 0.06,
        corbel: 0.12,
        rise: 0.24,
      })
    swissHouse(k, brick)
    // The eaves and the gutter stop at each side of the brick gable.
    const lip = 0.16,
      drop = eaves - lip * slope
    for (const [a, b, end] of [
      [0, 1.45, 1.44],
      [4.55, w, 4.56],
    ]) {
      const c = (a + b) / 2
      slates(
        k,
        [
          [a, drop, lip],
          [b, drop, lip],
          [b, eaves, 0],
          [a, eaves, 0],
        ],
        slate
      )
      sheet(
        k,
        [
          [a, drop - 0.1, 0],
          [b, drop - 0.1, 0],
          [b, drop - 0.1, lip],
          [a, drop - 0.1, lip],
        ],
        dark
      )
      k.box(c, drop - 0.05, lip - 0.015, b - a, 0.13, 0.03, dark)
      k.box(end, drop - 0.05, lip / 2, 0.02, 0.13, lip, dark)
      k.box(c, drop, lip + 0.045, b - a, 0.09, 0.09, iron)
    }
    const attic = {
      w: 1.3,
      eaves,
      slope,
      back: 0.45,
      side: 7.95,
      peak: 8.7,
      face: board,
      slate,
      trim: board,
      cols: 1,
    }
    for (const x of [5.45, 9.5]) {
      dormer(k, x, attic)
      for (const [y, w] of [
        [7.98, 1.2],
        [8.14, 0.9],
        [8.3, 0.6],
      ])
        k.box(x, y, -0.445, w, 0.014, 0.02, '#c3c0b5')
    }
    for (const x of [6.2, w - 0.1]) {
      k.rod(x, 4, 0.09, x, eaves - 0.1, 0.09, 0.05, iron, 6)
      k.box(x, eaves - 0.12, 0.1, 0.2, 0.22, 0.16, iron)
    }
    stack(k, 0.55, -2.4, 7.4, 11.8, 'stock:#c0b292', 2)
    stack(k, w - 0.5, -5.2, 8.8, 11, 'stock:#c0b292', 3)
  })
  rear(k, site, p5, p2, [2.8, eaves], brick, [2.2, 6, 9.8], [4])
  // Ground floor on either side of the low range.
  wall(k, site, p5, p2, (w, foot) => {
    for (const span of [
      [0, 1.65],
      [9.4, w],
    ] as Vec2[])
      facade(k, span, [foot, 2.8], brick)
  })
  roof(k, [p3, p4, p5, p2], {
    eaves,
    ridge,
    finish: slate,
    wall: brick,
    ends: ['open', 'flush'],
    over: [0, 0.2],
    trim: dark,
  })
  lowRange(k, site, [p0, p1, p6, p7], 3, 'stock:#d3c7ab', [1], {
    3: [{ x: 3, y: 0.05, w: 1.1, h: 2.1, kind: 'door', paint: deep }],
  })
}

/** Brick gable over the entrance of No. 108, with its 1883 date stone. */
function swissHouse(k: Kit, brick: string) {
  const x = 3,
    out = 0.05,
    back = -1.9,
    cope = '#6b5c49'
  const outline: Vec2[] = [
    [x - 1.55, 6.05],
    [x + 1.55, 6.05],
    [x + 1.55, 7.75],
    [x + 1.2, 7.8],
    [x + 0.25, 8.65],
    [x - 0.25, 8.65],
    [x - 1.2, 7.8],
    [x - 1.55, 7.75],
  ]
  k.at(0, 0, out, 0, () => {
    for (let i = 2; i < outline.length; i++) {
      const [a, b, c] = [outline[0], outline[i - 1], outline[i]]
      k.tri([a[0], a[1], 0], [b[0], b[1], 0], [c[0], c[1], 0], brick)
    }
    for (let i = 0; i < 26; i++) {
      const y = 6.15 + ((i * 7) % 20) * 0.075,
        u = x - 1.35 + ((i * 1.37) % 2.6)
      if (Math.hypot(u - x, y - 7.45) > 0.62) panel(k, u, y, 0.004, i % 3 ? 0.1 : 0.21, 0.062, 'stock:#6d5f4a')
    }
    k.box(x, 7.42, 0.01, 0.76, 0.76, 0.05, 'portland:#e2d6bb')
    k.cyl(x, 7.42, 0.04, 0.33, 0.33, 0.03, 'portland:#efe6d0', 20, Math.PI / 2)
    const cut = { weight: 700, height: 0.86, border: false, pixelsPerMetre: 400 }
    k.sign(x, 7.51, 0.058, 0.5, 0.15, 'SWISS', 'transparent', '#4a3b26', 0, cut)
    k.sign(x, 7.33, 0.058, 0.5, 0.15, 'HOUSE', 'transparent', '#4a3b26', 0, cut)
    k.sign(x - 0.27, 7.13, 0.038, 0.14, 0.09, '18', 'transparent', '#4a3b26', 0, cut)
    k.sign(x + 0.27, 7.13, 0.038, 0.14, 0.09, '83', 'transparent', '#4a3b26', 0, cut)
  })
  sheet(
    k,
    [
      [x - 1.55, 6.05, back],
      [x - 1.55, 6.05, out],
      [x - 1.55, 7.75, out],
      [x - 1.55, 7.75, back],
    ],
    brick
  )
  sheet(
    k,
    [
      [x + 1.55, 6.05, out],
      [x + 1.55, 6.05, back],
      [x + 1.55, 7.75, back],
      [x + 1.55, 7.75, out],
    ],
    brick
  )
  for (const s of [-1, 1]) {
    k.box(x + s * 1.42, 7.82, -0.12, 0.46, 0.14, 0.46, cope)
    k.box(x + s * 0.73, 8.27, -0.12, 1.32, 0.14, 0.46, cope, 0, 0, -s * Math.atan2(0.85, 0.95))
  }
  k.box(x, 8.7, -0.12, 0.62, 0.14, 0.46, cope)
  // A small cross roof closes the gable against the main slope.
  const at = (u: number, y: number, z: number): P3 => [x + u, y, z]
  const run = (y: number) => -(y - 6.3) / 0.654
  sheet(k, [at(-1.55, 7.68, run(7.68)), at(-1.55, 7.68, 0), at(-0.2, 8.6, 0), at(-0.2, 8.6, run(8.6))], slate)
  sheet(k, [at(1.55, 7.68, 0), at(1.55, 7.68, run(7.68)), at(0.2, 8.6, run(8.6)), at(0.2, 8.6, 0)], slate)
  sheet(k, [at(-0.2, 8.6, 0), at(0.2, 8.6, 0), at(0.2, 8.6, run(8.6)), at(-0.2, 8.6, run(8.6))], slate)
}

// No. 110 at Devonshire Road: three storeys with a splayed corner.
function devonshire(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points
  const brick = 'stock:#ecdcb2',
    band = 'portland:#e0d5bb',
    red = '#9a3a30'
  const a = towards(p1, p0, 1.2),
    b = towards(p1, p2, 1.2)
  const eaves = 9,
    top = 2.85
  const paint = {
    top,
    board: 0.55,
    paint: '#e2dccb',
    shade: '#b9b09b',
    fascia: '#7c2f2a',
    transom: 2.2,
    consoles: false,
    ends: [false, false] as [boolean, boolean],
  }
  const upper = { frame: red, sill: band, head: band }
  const bands = (w: number) => {
    for (const y of [6.15, 8.72]) k.box(w / 2, y, 0.02, w, 0.18, 0.06, band)
  }
  const sashes = (xs: number[]) => [
    ...row(xs, { y: 4.05, w: 0.95, h: 1.6, ...upper }),
    ...row(xs, { y: 6.75, w: 0.95, h: 1.45, ...upper }),
  ]
  wall(k, site, b, p2, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      ...paint,
      span: [0, w - 0.03],
      floor,
      foot,
      seed: 2,
      room: [0.5, w - 0.1],
      bays: [
        { at: [0.2, 3.3], stock: 'cafe', cols: 3 },
        { at: [3.6, 4.6], solid: '#7c2f2a' },
      ],
    })
    facade(k, [0, w], [top, eaves], brick, sashes([1.3, 3.8]))
    bands(w)
    k.rod(w - 0.1, 3.6, 0.08, w - 0.1, eaves, 0.08, 0.045, iron, 6)
  })
  wall(k, site, a, b, (w, foot) => {
    const floor = step(k, site, w / 2)
    shopfront(k, {
      ...paint,
      span: [0, w],
      floor,
      foot,
      room: false,
      bays: [{ at: [w / 2 - 0.55, w / 2 + 0.55], door: 2 }],
    })
    facade(k, [0, w], [top, eaves], brick, [
      { x: w / 2, y: 4.05, w: 0.85, h: 1.6, ...upper },
      { x: w / 2, y: 6.75, w: 0.85, h: 1.45, ...upper },
    ])
    bands(w)
  })
  wall(k, site, p0, a, (w, foot) => {
    const floor = step(k, site, w - 2)
    shopfront(k, {
      ...paint,
      span: [w - 4, w],
      floor,
      foot,
      seed: 6,
      room: [w - 3.9, w - 0.5],
      bays: [{ at: [w - 3.7, w - 0.2], stock: 'cafe', cols: 3 }],
    })
    facade(k, [0, w - 4], [foot, top], brick, [
      { x: 1.2, y: 0.05, w: 1, h: 2.4, kind: 'door', paint: '#7c2f2a' },
      { x: 3.4, y: 1, w: 0.95, h: 1.5, ...upper },
    ])
    facade(k, [0, w], [top, eaves], brick, sashes([2.6, 6.4]))
    bands(w)
  })
  const render = 'matte:#e2dbc8'
  wall(k, site, p2, p3, (w) => {
    facade(k, [0, w], [5.9, eaves], render)
    k.box(w / 2, 7.4, 0.02, w, 0.1, 0.06, render)
  })
  rear(k, site, p3, p0, [undefined, eaves], 'stock:#dccfae', [1.8, 4.8], [1, 4, 6.8])
  roof(k, [p0, p1, p2, p3], {
    eaves,
    ridge: 11.9,
    finish: slate,
    wall: brick,
    ends: [3, 3],
    over: [0.25, 0.25],
    trim: band,
  })
  // Underside of the eaves over the splay.
  k.tri([a[0], eaves, a[1]], [p1[0], eaves, p1[1]], [b[0], eaves, b[1]], band)
  k.at(p2[0], 0, p2[1], yawOf(p2, p3), () => stack(k, 5.4, -0.45, 9, 12.6, brick, 4))
}

// Flats in the yard behind 98A to 102A, under one shallow metal slope.
function flats(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const render = 'plaster:#e3ddd0',
    grey = '#6b7276',
    low = 2.9,
    high = 4.8
  const lights = { w: 1.2, h: 1.1, kind: 'flat', frame: grey } as const
  wall(k, site, p0, p1, (w, foot) => {
    facade(k, [0, w], [foot, low], render, [
      { x: 2.2, y: 0.05, w: 1, h: 2.1, kind: 'door', paint: '#5c6a6e', frame: grey },
      { x: 5.2, y: 1.05, ...lights },
    ])
    sheet(
      k,
      [
        [0, low, 0],
        [w, low, 0],
        [w, high, 0],
      ],
      render
    )
  })
  wall(k, site, p2, p3, (w, foot) => {
    facade(k, [0, w], [foot, low], render, row([2.4, 5.8], { y: 1.05, ...lights }))
    sheet(
      k,
      [
        [0, low, 0],
        [w, low, 0],
        [0, high, 0],
      ],
      render
    )
  })
  wall(k, site, p1, p2, (w, foot) =>
    facade(
      k,
      [0, w],
      [foot, high],
      render,
      row([2, 6, 10], { y: 2.9, w: 1.4, h: 0.8, kind: 'flat', frame: grey })
    )
  )
  wall(k, site, p3, p0, (w, foot) =>
    facade(k, [0, w], [foot, low], render, row([2.4, 5.8, 9.2], { y: 1.05, ...lights }))
  )
  const at = ([x, z]: Vec2, y: number): P3 => [x, y + 0.06, z]
  sheet(k, [at(p3, low), at(p0, low), at(p1, high), at(p2, high)], 'metal:#7f8588')
  for (const [a, b, y] of [
    [p3, p0, low],
    [p1, p2, high],
  ] as [Vec2, Vec2, number][])
    wall(k, site, a, b, (w) => k.box(w / 2, y, 0.05, w, 0.16, 0.12, grey))
}

const place: Place = {
  *paint(k) {
    // Private paving between the shop walls and the backs of the mapped footways.
    yield* forecourt(
      k,
      mill,
      [
        [1361.8, 453.9],
        [1356.6, 450.5],
        [1351.8, 447.2],
        [1346.4, 443.7],
        [1341.3, 440.6],
      ],
      4.83
    )
    yield* forecourt(
      k,
      mill,
      [
        [1369.4, 460.2],
        [1361.2, 454.7],
      ],
      4.83
    )
    yield* forecourt(
      k,
      mill,
      [
        [1487.8, 535.7],
        [1482.4, 532.6],
        [1471.7, 526.4],
        [1467.2, 523.5],
        [1462.6, 520.6],
      ],
      4.83
    )
    yield* forecourt(
      k,
      'w3217814',
      [
        [1485.2, 545.3],
        [1487.8, 535.7],
      ],
      4.43
    )
    // Under the splayed corner of No. 110.
    pave(
      k,
      [
        [1487.5, 536.9],
        [1486.8, 535.1],
        [1488.8, 534],
        [1489.7, 537.4],
      ],
      -0.036,
      'pavement:#cbc5b9'
    )
    // The bank stands back from both roads.
    yield* forecourt(
      k,
      mill,
      [
        [1433.8, 503.3],
        [1427.1, 499.6],
        [1424.3, 500.5],
      ],
      4.83
    )
    pave(
      k,
      [
        [1427.1, 499.6],
        [1424.3, 500.5],
        [1424, 499],
        [1425.9, 495.6],
        [1425.4, 491.8],
        [1429.4, 494.6],
      ],
      -0.036,
      'pavement:#cbc5b9'
    )
    yield
    pave(
      k,
      [
        [1424.3, 500.5],
        [1418.7, 515.1],
        [1417.1, 514.4],
        [1422.6, 500.6],
        [1424.2, 496.4],
      ],
      -0.036,
      'pavement:#cbc5b9'
    )
    // The low rear wing stands further back.
    yield* forecourt(
      k,
      'w3987074',
      [
        [1418.7, 515.1],
        [1419.2, 515.9],
        [1416.7, 522],
      ],
      4.6
    )
  },
  homes: {
    w134751984: flats,
    w134949677: bank,
    w134951124: hall,
    w134995423: choMee,
    w134995425: devonshire,
    w134995427: gabled,
    w134995428: narrow,
    w135028954: brown,
    w135028996: dark,
  },
}
export default place
