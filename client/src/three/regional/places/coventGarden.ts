import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import {
  canted,
  facade,
  flat,
  forecourt,
  iron,
  ivory,
  lowRange,
  roof,
  row,
  step,
  stone,
  towards,
  wall,
  type Opening,
  type Quad,
} from '../gwydirShopParts'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, sheet, stack, type P3 } from '../placeParts'
import { gardens, house, pole, railings, troughs } from './plans/coventGarden'

// Covent Garden, west side with Nos 15A and 15B, and the first houses of Mackenzie Road.
// Nos 2 to 16, 1871-76: heritage report by Hicks, 2024, and the photograph of No. 8
// in Ian Bent, A Short History of 8 Covent Garden, 2011.
// No. 2a, 1922 by G. P. Banyard: drawings and photograph on its page, undated.
// https://capturingcambridge.org/petersfield/covent-garden/the-sausage-factory/
// Nos 15A and 15B, 2005-06 by Nicholas Ray Associates: photograph, 12 April 2007.
// http://www.cambridge2000.com/cambridge2000/html/0007/P41219707e.html
// Mackenzie Road: Mill Road Conservation Area Appraisal, 2011.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf
// Outlines: OpenStreetMap. Eaves and ridges: Environment Agency 1 m lidar.
// Estimated: the two pairs at the south end and No. 2 Mackenzie Road, which have no
// photograph, door colours, every rear, and which stacks stand on which party wall.
// The real front gardens are about 1 m deep. The drawn footway is wider than the
// real one and leaves 0.37 m, so only troughs stand below the windows.

const slate = 'slate:#8f949c',
  white = 'portland:#ebe6da',
  gaults = ['stock:#eee4cc', 'stock:#e6dbc2', 'stock:#f1e8d4', 'stock:#eadfca']
const doors = ['#355a4f', '#8a6b3d', '#54707a', '#24282c', '#2f5a43', '#7a2f2c', '#3b4a63', '#e8e4da']
const covent = 'w4235421'

/** Nos 16 to 2 from left to right: eight plain houses under one roof. */
function terraceRow(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const eaves = 6.1
  wall(k, site, p0, p1, (w, foot) => {
    for (let i = 0; i < 8; i++) {
      const u = i * house,
        last = i === 7
      const modern = i === 1 || i === 5
      const kind = modern ? 'light' : 'sash'
      const dress = { sill: white, head: white, splay: 0.15, cols: 2, kind } as const
      const floor = step(k, site, u + 0.95) + 0.12
      const openings: Opening[] = [
        { x: u + 0.95, y: floor, w: 0.98, h: 2.45, kind: 'door', paint: doors[i], head: white, splay: 0.15 },
        { x: u + 3.15, y: 0.85, w: 1.05, h: 1.6, ...dress },
        { x: u + 3.15, y: 3.75, w: 0.92, h: 1.45, ...dress },
        // A bathroom has taken the space over some of the doors.
        i % 3 === 1
          ? { x: u + 0.95, y: 4.35, w: 0.62, h: 0.75, ...dress, kind: 'light', cols: 1, rows: [0.5] }
          : { x: u + 0.95, y: 3.75, w: 0.92, h: 1.45, ...dress },
      ]
      facade(
        k,
        [u, last ? w : u + house],
        [foot, eaves],
        last ? 'matte:#e0dac9' : gaults[(i * 3) % 4],
        openings
      )
      k.box(u + 0.95, floor - 0.07, 0.1, 1.15, 0.16, 0.42, 'portland:#c4bdae')
      if (i % 2) k.rod(u + 0.06, 0.1, 0.06, u + 0.06, eaves, 0.06, 0.04, iron, 6)
    }
  })
  wall(k, site, p1, p2, (w, foot) => facade(k, [0, w], [foot, eaves], gaults[1]))
  wall(k, site, p3, p0, (w, foot) => facade(k, [0, w], [foot, eaves], gaults[1]))
  wall(k, site, p2, p3, (w, foot) => {
    const n = w / 8
    facade(
      k,
      [0, w],
      [foot, eaves],
      gaults[1],
      Array.from({ length: 8 }, (_, i) => i * n).flatMap((u, i): Opening[] => [
        { x: u + 1.3, y: 3.8, w: 0.9, h: 1.35, kind: 'flat', cols: 1, sill: stone },
        { x: u + 1.3, y: 0.95, w: 1, h: 1.4, kind: 'flat', cols: 1, sill: stone },
        { x: u + 3.4, y: 0.05, w: 0.9, h: 2.1, kind: 'door', paint: doors[(i + 3) % 8] },
      ])
    )
  })
  roof(k, [p0, p1, p2, p3], { eaves, ridge: 8, finish: slate, wall: gaults[1], verge: 0.06, trim: '#ddd7ca' })
  k.at(p0[0], 0, p0[1], yawOf(p0, p1), () => {
    for (const i of [1, 3, 5, 7])
      k.at(i * house, 0, -3.67, Math.PI / 2, () => stack(k, 0, 0, 7.7, 9.4, 'stock:#dccfb2', 3))
  })
}

/** No. 2a, "The Sausage Factory", with a false gable to the street. */
function factory(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const brick = 'stock:#e2d6b8',
    lintel = 'stone:#bdb6a6'
  const eaves = 6.5
  const panes = { kind: 'light', cols: 2, rows: [0.25, 0.5, 0.75], sill: lintel, head: lintel } as const
  wall(k, site, p0, p1, (w, foot) => {
    const c = w / 2
    facade(k, [0, w], [foot, 7.2], brick, [
      { x: c, y: 0.45, w: 1.5, h: 2.2, kind: 'light', cols: 2, sill: lintel },
      { x: c, y: 3.75, w: 1.35, h: 2.1, kind: 'light', cols: 2, rows: [0.3], head: lintel },
      { x: c - 1.85, y: 4.1, w: 0.95, h: 1.65, ...panes },
      { x: c + 1.85, y: 4.1, w: 0.95, h: 1.65, ...panes },
    ])
    // Shoulders of the parapet, then the false gable over them.
    sheet(
      k,
      [
        [0.75, 7.2, 0],
        [w - 0.75, 7.2, 0],
        [c, 8.35, 0],
      ],
      brick
    )
    k.at(w, 0, -0.24, Math.PI, () => {
      panel(k, c, 6.8, 0, w, 0.8, brick)
      sheet(
        k,
        [
          [0.75, 7.2, 0],
          [w - 0.75, 7.2, 0],
          [w - c, 8.35, 0],
        ],
        brick
      )
    })
    for (const [x, s] of [
      [0, 1],
      [w, -1],
    ]) {
      k.box(x + s * 0.38, 7.24, -0.12, 0.84, 0.09, 0.34, lintel)
      k.box(x, 6.85, -0.12, 0.02, 0.7, 0.24, brick)
      const run = c - 0.75
      k.box(
        x + s * (0.75 + run / 2),
        7.81,
        -0.12,
        Math.hypot(run, 1.15) + 0.06,
        0.09,
        0.34,
        lintel,
        0,
        0,
        s * Math.atan2(1.15, run)
      )
    }
    // Blank name panel with a half-round head.
    const tint = 'matte:#aaa08e'
    k.box(c, 6.55, 0.02, 4.4, 0.62, 0.05, tint)
    for (let i = 0; i < 8; i++) {
      const at = (t: number): P3 => [c + 0.62 * Math.cos(t), 6.85 + 0.62 * Math.sin(t), 0.045]
      k.tri([c, 6.85, 0.045], at((i * Math.PI) / 8), at(((i + 1) * Math.PI) / 8), tint)
    }
    k.box(c - 0.1, 3.15, 0.02, w - 0.8, 0.3, 0.06, 'metal:#4b5157')
    balcony(k, c)
    k.rod(0.1, 0.1, 0.06, 0.1, eaves, 0.06, 0.04, iron, 6)
  })
  wall(k, site, p1, p2, (w, foot) => {
    const floor = step(k, site, 3.6)
    facade(k, [0, w], [foot, eaves], brick, [
      { x: 1.3, y: 0.75, w: 1, h: 1.9, ...panes },
      { x: 3.6, y: floor, w: 1, h: 2.15, kind: 'door', paint: '#2d3f63', frame: '#dedbd1' },
      ...row([5.7, 8.2, 10.6], { y: 0.95, w: 1.15, h: 1.35, ...panes }),
      ...row([1.2, 3.1, 5.1, 8.2, 10.6], { y: 4.05, w: 1.1, h: 1.6, ...panes }),
    ])
    // Tiled hood on brackets over the side door.
    k.at(3.6, 0, 0, 0, () => {
      const tile = 'slate:#75665c'
      sheet(
        k,
        [
          [-0.85, 2.45, 0],
          [-0.85, 2.45, 0.95],
          [0, 3.05, 0.95],
          [0, 3.05, 0],
        ],
        tile
      )
      sheet(
        k,
        [
          [0.85, 2.45, 0.95],
          [0.85, 2.45, 0],
          [0, 3.05, 0],
          [0, 3.05, 0.95],
        ],
        tile
      )
      k.tri([-0.8, 2.46, 0.9], [0.8, 2.46, 0.9], [0, 3.02, 0.9], ivory)
      sheet(
        k,
        [
          [-0.85, 2.44, 0],
          [0.85, 2.44, 0],
          [0.85, 2.44, 0.95],
          [-0.85, 2.44, 0.95],
        ],
        ivory
      )
      for (const s of [-1, 1]) k.rod(s * 0.7, 1.95, 0.03, s * 0.7, 2.44, 0.8, 0.035, ivory, 5)
    })
  })
  wall(k, site, p2, p3, (w, foot) =>
    facade(
      k,
      [0, w],
      [foot, eaves],
      brick,
      row([1.6, 4], { y: 4.05, w: 1, h: 1.4, kind: 'flat', sill: lintel })
    )
  )
  wall(k, site, p3, p0, (w, foot) =>
    facade(
      k,
      [0, w],
      [foot, eaves],
      brick,
      row([2.5, 6.5, 10], { y: 4.05, w: 1, h: 1.4, kind: 'flat', sill: lintel })
    )
  )
  roof(k, [p1, p2, p3, p0], {
    eaves,
    ridge: 7.7,
    finish: 'slate:#7f848b',
    wall: brick,
    ends: ['open', 2.8],
    trim: '#4d4a47',
  })
  k.at(p1[0], 0, p1[1], yawOf(p1, p2), () => {
    for (const x of [5.4, 10]) stack(k, x, -2.9, 7.2, 8.9, brick, 3)
  })
}

function balcony(k: Kit, c: number) {
  const [l, r] = [c - 0.85, c + 0.85]
  for (const y of [3.62, 4.72]) {
    k.box(c, y, 0.42, 1.7, 0.04, 0.04, iron)
    for (const x of [l, r]) k.box(x, y, 0.21, 0.04, 0.04, 0.42, iron)
  }
  k.box(c, 3.6, 0.21, 1.7, 0.03, 0.42, iron)
  for (let i = 0; i <= 13; i++) k.box(l + (i * 1.7) / 13, 4.17, 0.42, 0.018, 1.1, 0.018, iron)
  for (const x of [l, r]) for (const z of [0.1, 0.25]) k.box(x, 4.17, z, 0.018, 1.1, 0.018, iron)
}

type Front = { doors: number[]; low: number[]; high: number[]; paints: string[] }
/** Plain two-storey pair in gault brick. */
function plainFront(k: Kit, site: Feature, a: Vec2, b: Vec2, eaves: number, brick: string, front: Front) {
  wall(k, site, a, b, (w, foot) => {
    const dress = { sill: white, head: white, splay: 0.13, cols: 2 }
    const floor = step(k, site, front.doors[0]) + 0.08
    facade(k, [0, w], [foot, eaves], brick, [
      ...front.doors.map(
        (x, i): Opening => ({
          x,
          y: floor,
          w: 0.96,
          h: 2.4,
          kind: 'door',
          paint: front.paints[i],
          head: white,
          splay: 0.13,
        })
      ),
      ...row(front.low, { y: 0.9, w: 1.05, h: 1.55, ...dress }),
      ...row(front.high, { y: 3.8, w: 0.95, h: 1.45, ...dress }),
    ])
    for (const x of front.doors) k.box(x, floor - 0.06, 0.1, 1.12, 0.14, 0.4, 'portland:#c4bdae')
    k.rod(w - 0.1, 0.1, 0.06, w - 0.1, eaves, 0.06, 0.04, iron, 6)
  })
}

/** Pair south of No. 16, with a lower rear part. */
function southPair(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5, p6, p7] = site.points
  const brick = 'stock:#eadfc6',
    eaves = 6.4
  plainFront(k, site, p2, p3, eaves, brick, {
    doors: [3.85, 5.36],
    low: [1.75, 7.45],
    high: [1.75, 3.7, 5.5, 7.45],
    paints: ['#4b3a5c', '#2f4d3f'],
  })
  for (const [a, b] of [
    [p1, p2],
    [p3, p4],
  ])
    wall(k, site, a, b, (w, foot) => facade(k, [0, w], [foot, eaves], brick))
  wall(k, site, p4, p1, (w) =>
    facade(k, [0, w], [4.3, eaves], brick, row([2, 7.2], { y: 4.6, w: 0.9, h: 1.1, kind: 'flat', cols: 1 }))
  )
  roof(k, [p2, p3, p4, p1], { eaves, ridge: 8.3, finish: slate, wall: brick, verge: 0.08 })
  k.at(p2[0], 0, p2[1], yawOf(p2, p3), () =>
    k.at(4.6, 0, -3.7, Math.PI / 2, () => stack(k, 0, 0, 7.9, 9.8, brick, 6))
  )
  lowRange(k, site, [p0, p1, p4, p5, p6, p7], 4.4, brick, [1], {
    4: row([1.6, 5], { y: 0.95, w: 1.2, h: 1.3, kind: 'flat', sill: stone }),
  })
}

/** Two stepped blocks on the corner of Mill Street. */
function cornerPair(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4, p5, p6, p7] = site.points
  const [light, warm] = ['stock:#eee3c9', 'stock:#e4d7ba'],
    eaves = 5.9
  plainFront(k, site, p4, p5, eaves, light, { doors: [1.3], low: [4.9], high: [1.5, 5.2], paints: ['#7a2f2c'] })
  plainFront(k, site, p6, p7, eaves, warm, { doors: [6.6], low: [2.9], high: [2.4, 6], paints: ['#2f4558'] })
  const side = { kind: 'flat', sill: stone, w: 0.95, h: 1.35 } as const
  wall(k, site, p7, p0, (w, foot) =>
    facade(k, [0, w], [foot, eaves], warm, [
      { x: 5.8, y: 4, w: 0.7, h: 1.1, cols: 1, sill: stone, head: white, splay: 0.1 },
    ])
  )
  wall(k, site, p0, p1, (w, foot) => facade(k, [0, w], [foot, eaves], warm, row([2, 5.6], { y: 3.8, ...side })))
  wall(k, site, p1, p6, (w, foot) => facade(k, [0, w], [foot, eaves], warm))
  wall(k, site, p2, p3, (w, foot) =>
    facade(k, [0, w], [foot, eaves], light, row([2, 5.6], { y: 3.8, ...side }))
  )
  wall(k, site, p3, p4, (w, foot) => facade(k, [0, w], [foot, eaves], light))
  wall(k, site, p5, p2, (w, foot) => facade(k, [0, w], [foot, eaves], light))
  roof(k, [p4, p5, p2, p3] as Quad, { eaves, ridge: 8.2, finish: slate, wall: light, verge: 0.08 })
  roof(k, [p6, p7, p0, p1] as Quad, { eaves, ridge: 7.45, finish: 'slate:#878b91', wall: warm, verge: 0.08 })
  k.at(p4[0], 0, p4[1], yawOf(p4, p5), () =>
    k.at(0.55, 0, -4.7, Math.PI / 2, () => stack(k, 0, 0, 7.4, 9.7, light, 4))
  )
  k.at(p6[0], 0, p6[1], yawOf(p6, p7), () =>
    k.at(7.5, 0, -4.2, Math.PI / 2, () => stack(k, 0, 0, 6.7, 9, warm, 4))
  )
}

/** Nos 15A and 15B: a buff box with corner windows under a zinc roof that rises to the back. */
function zincPair(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const brick = 'stock:#ecdcb4',
    grey = 'metal:#6d767b',
    zinc = 'metal:#9aa2a6',
    seam = 'metal:#858d91'
  const top = 5.8,
    high = 8
  const bright = { kind: 'light', frame: '#f0eee7', depth: 0.08 } as const
  wall(k, site, p3, p0, (w, foot) => {
    const floor = step(k, site, 2.6)
    const both = (list: Opening[]) => [...list, ...list.map((o) => ({ ...o, x: w - o.x }))]
    const [left, right] = ['#3f8f93', '#a63a33']
    facade(k, [0, w], [foot, top], brick, [
      ...both([
        { x: 0.8, y: 3.3, w: 1.1, h: 2.2, cols: 1, ...bright },
        { x: 2.75, y: 4.05, w: 2.1, h: 1.45, cols: 3, ...bright },
        { x: 1.65, y: 0.85, w: 0.55, h: 1.5, cols: 1, ...bright },
        { x: 4.15, y: 1, w: 0.75, h: 1.25, cols: 1, ...bright },
      ]),
      { x: 2.6, y: floor, w: 1, h: 2.35, kind: 'door', paint: left, frame: '#f0eee7' },
      { x: w - 2.6, y: floor, w: 1, h: 2.35, kind: 'door', paint: right, frame: '#f0eee7' },
    ])
    for (const x of [2.75, w - 2.75]) {
      k.box(x, 3.65, 0.01, 2.1, 0.72, 0.05, 'glass:#b9cccb')
      for (let i = 1; i < 10; i++) panel(k, x - 1.05 + i * 0.21, 3.65, 0.037, 0.02, 0.72, '#e4e9e6')
      for (const y of [3.47, 3.65, 3.83]) panel(k, x, y, 0.037, 2.1, 0.02, '#e4e9e6')
    }
    for (const x of [0.12, w - 0.12]) k.box(x, 4.4, 0.02, 0.2, 2.35, 0.1, '#f0eee7')
    k.box(w / 2, 3.12, 0.03, w, 0.2, 0.1, grey)
    k.box(w / 2, top + 0.02, 0.06, w + 0.16, 0.24, 0.26, '#e4e2da')
    for (const x of [-0.12, 0.12]) k.rod(w / 2 + x, 0.1, 0.08, w / 2 + x, top, 0.08, 0.05, grey, 8)
  })
  const sideWall = (a: Vec2, b: Vec2, front: 'left' | 'right') =>
    wall(k, site, a, b, (w, foot) => {
      const f = (u: number) => (front === 'right' ? u : w - u)
      facade(k, [0, w], [foot, top], brick, [
        { x: f(w - 0.8), y: 3.3, w: 1.1, h: 2.2, cols: 1, ...bright },
        { x: f(2.4), y: 1, w: 1.1, h: 1.3, cols: 2, ...bright },
      ])
      // Boards on the rear half of the upper floor.
      k.box(f(1.7), 4.5, 0.02, 3.4, 2.6, 0.05, '#9b7650')
      for (let i = 1; i < 13; i++) panel(k, f(1.7), 3.2 + i * 0.2, 0.048, 3.4, 0.025, '#7b5a3b')
      k.box(f(w - 0.12), 4.4, 0.02, 0.2, 2.35, 0.1, '#f0eee7')
      k.box(w / 2, 3.12, 0.03, w, 0.2, 0.1, grey)
      const rise = (u: number) => top + ((high - top) * (w - u)) / w
      const p: P3[] =
        front === 'right'
          ? [
              [0, top, 0],
              [w, top, 0],
              [0, high, 0],
            ]
          : [
              [0, top, 0],
              [w, top, 0],
              [w, high, 0],
            ]
      sheet(k, p, zinc)
      for (let u = 0.55; u < w - 0.5; u += 0.55)
        k.box(f(u), (top + rise(u)) / 2, 0.012, 0.035, rise(u) - top, 0.03, seam)
      k.box(w / 2, top + 0.02, 0.05, w, 0.16, 0.12, grey)
    })
  sideWall(p2, p3, 'right')
  sideWall(p0, p1, 'left')
  wall(k, site, p1, p2, (w, foot) => {
    facade(
      k,
      [0, w],
      [foot, top],
      brick,
      row([2, 5, 8], { y: 3.7, w: 1.1, h: 1.3, kind: 'flat', frame: '#f0eee7' })
    )
    panel(k, w / 2, (top + high) / 2, 0, w, high - top, zinc)
  })
  const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  sheet(k, [at(p3, top + 0.1), at(p0, top + 0.1), at(p1, high + 0.02), at(p2, high + 0.02)], zinc)
  const slope = Math.hypot(high - top, 8)
  k.at(p3[0], 0, p3[1], yawOf(p3, p0), () => {
    for (let x = 0.5; x < 9.8; x += 0.62)
      k.box(x, (top + high) / 2 + 0.09, -4, 0.035, 0.05, slope, seam, Math.atan2(high - top, 8))
    // Two roof lights stand up at the back.
    for (const x of [2.4, 7.5]) k.box(x, 8.1, -6.6, 1.7, 1, 1.5, zinc)
  })
}

/** Nos 5, 3 and 1 Mackenzie Road from left to right, with stone bays and red dressings. */
function bays(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const brick = 'stock:#eee3ca',
    red = 'brick:#c4907a',
    eaves = 6.2
  wall(k, site, p0, p1, (w, foot) => {
    const n = w / 3
    for (let i = 0; i < 3; i++) {
      const u = i * n,
        floor = step(k, site, u + 4.6) + 0.12
      const dress = { sill: white, head: white }
      facade(k, [u, u + n], [foot, eaves], brick, [
        {
          x: u + 4.6,
          y: floor,
          w: 1.05,
          h: 2.5,
          kind: 'door',
          paint: ['#24303c', '#6b2b2b', '#2f4d3f'][i],
          head: white,
        },
        { x: u + 4.6, y: 3.75, w: 0.95, h: 1.6, ...dress },
      ])
      k.box(u + 4.6, floor - 0.07, 0.14, 1.3, 0.16, 0.5, 'portland:#c4bdae')
      canted(k, u + 2.1, {
        w: 2.3,
        f: 1.4,
        d: 0.7,
        foot,
        top: 5.75,
        storeys: [
          [0.95, 1.75],
          [3.75, 1.6],
        ],
        wall: 'portland:#e3d9c3',
        lead: 'slate:#8f949c',
        rise: 0.62,
        pier: 0.13,
      })
      for (const x of [u + 0.24, u + n - 0.24]) if (x < 1 || x > w - 1) quoins(k, x, foot, eaves, red)
    }
    for (const y of [3.3, 5.98]) {
      const h = y > 5 ? 0.24 : 0.16
      k.box(w / 2, y, 0.012, w, h, 0.05, red)
    }
    for (const x of [n - 0.1, 2 * n - 0.1]) k.rod(x, 0.1, 0.07, x, eaves, 0.07, 0.045, iron, 6)
  })
  for (const [a, b] of [
    [p1, p2],
    [p3, p0],
  ])
    wall(k, site, a, b, (w, foot) => {
      facade(k, [0, w], [foot, eaves], brick)
      k.box(w / 2, 3.3, 0.01, w, 0.16, 0.04, red)
    })
  wall(k, site, p2, p3, (w, foot) =>
    facade(k, [0, w], [foot, eaves], brick, [
      ...row([1.4, 3.9, 6.6, 9.1, 11.8, 14.2], { y: 3.8, w: 0.9, h: 1.45, kind: 'flat', cols: 1, sill: stone }),
      ...row([1.6, 6.8, 12], { y: 1, w: 1.1, h: 1.4, kind: 'flat', sill: stone }),
      ...row([3.9, 9.1, 14.2], { y: 0.05, w: 0.9, h: 2.1, kind: 'door', paint: '#58645f' }),
    ])
  )
  roof(k, [p0, p1, p2, p3], { eaves, ridge: 8.4, finish: slate, wall: brick, verge: 0.1, over: [0.24, 0.2] })
  k.at(p0[0], 0, p0[1], yawOf(p0, p1), () => {
    for (const x of [5.75, 11.75, 16.6]) {
      stack(k, x, -4.2, 7.9, 10, brick, 4)
      k.box(x, 9.35, -4.2, 1.51, 0.12, 0.66, red)
    }
  })
}
function quoins(k: Kit, x: number, foot: number, top: number, red: string) {
  for (let y = foot, i = 0; y < top - 0.4; y += 0.45, i++)
    panel(k, x, y + 0.22, 0.01, i % 2 ? 0.46 : 0.3, 0.44, red)
}

/** No. 2 Mackenzie Road, a painted wedge of the 1920s with a parapet. */
function wedge(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points as Quad
  const paint = 'paintedStock:#e9e5da',
    red = 'brick:#c4907a',
    top = 6.4
  const steel = { kind: 'light', cols: 3, rows: [0.7], frame: '#4a5358', sill: red, head: red } as const
  const sides: [Vec2, Vec2, Opening[]][] = [
    [
      p0,
      p1,
      [
        ...row([1.6, 4.1, 7.3, 9.6, 12.5], { y: 3.95, w: 1.4, h: 1.3, ...steel }),
        ...row([1.8, 5.2, 8.6, 12.3], { y: 1.05, w: 1.4, h: 1.3, ...steel }),
      ],
    ],
    [p1, p2, [{ x: 1.6, y: 3.95, w: 1, h: 1.3, ...steel, cols: 2 }]],
    [
      p2,
      p3,
      [
        ...row([2.4, 7.4, 11.2], { y: 3.95, w: 1.4, h: 1.3, ...steel }),
        ...row([4.6, 11.4], { y: 1.05, w: 1.4, h: 1.3, ...steel }),
      ],
    ],
    [
      p3,
      p0,
      [
        { x: 2, y: 0.02, w: 1.1, h: 2.5, kind: 'door', paint: '#3d5a66', head: red },
        { x: 4.5, y: 1.05, w: 1.4, h: 1.3, ...steel },
        { x: 3.3, y: 3.95, w: 1.4, h: 1.3, ...steel },
      ],
    ],
  ]
  for (const [a, b, openings] of sides)
    wall(k, site, a, b, (w, foot) => {
      facade(k, [0, w], [foot, top], paint, openings)
      k.box(w / 2, 5.75, 0.012, w, 0.14, 0.04, red)
      k.box(w / 2, top + 0.03, -0.09, w + 0.04, 0.08, 0.3, 'stone:#c6bfb0')
      // The plinth stops at each side of the door.
      const entry = openings.find((o) => o.kind === 'door')
      const plinth = entry
        ? [
            [0, entry.x - entry.w / 2],
            [entry.x + entry.w / 2, w],
          ]
        : [[0, w]]
      for (const [l, r] of plinth)
        k.box((l + r) / 2, (foot + 0.4) / 2, 0.008, r - l, 0.4 - foot, 0.04, 'matte:#8d8a83')
      if (entry) k.box(entry.x, -0.06, 0.16, 1.4, 0.14, 0.36, 'portland:#c4bdae')
    })
  flat(k, [p0, p1, p2, p3], top, 'matte:#6b6a68')
}

/** Square iron bars between two rails. */
function* fence(k: Kit, line: Vec2[]) {
  along(k, line, 1.2, (size, _, last) => {
    for (const y of [0.14, 0.92]) k.box(0, y, 0, size, 0.035, 0.035, iron)
    const n = Math.round(size / 0.13)
    for (let i = 0; i < n; i++) k.box((i / n - 0.5) * size, 0.55, 0, 0.018, 1, 0.018, iron)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.5, 0, 0.05, 1.16, 0.05, iron)
  })
  yield
}

const place: Place = {
  *paint(k) {
    // Double yellow lines on both sides, from the shops to Mill Street.
    const [a, b]: Vec2[] = [
      [1184.2, 332],
      [1153.3, 391.4],
    ]
    const at = (s: number) => towards(a, b, s)
    for (let s = 25; s < 63; s += 6.4) {
      const [p, q] = [at(s), at(s + 6.4)]
      terrain(k, () =>
        k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
          for (const t of [-2.7, -2.55, 2.55, 2.7]) k.box(0, -0.006, t, 6.4, 0.006, 0.05, 'marking:#d8b84a')
        })
      )
      yield
    }
    yield* forecourt(
      k,
      covent,
      [
        [1148.2, 392.2],
        [1154.8, 378.4],
        [1164.1, 359],
        [1164.3, 357.9],
        [1166.8, 352.8],
        [1167.2, 350.9],
        [1167.75, 349.94],
      ],
      4.43
    )
    yield* forecourt(
      k,
      covent,
      [
        [1168.3, 375.8],
        [1165.2, 382.9],
      ],
      4.43
    )
    yield* forecourt(
      k,
      'w3241007',
      [
        [1142.6, 401.1],
        [1146.6, 392.8],
        [1148.2, 392.2],
      ],
      3.48
    )
    yield* forecourt(
      k,
      'w3241037',
      [
        [1158.9, 389.1],
        [1166.7, 392.5],
        [1170.9, 394.4],
        [1179.9, 398.6],
      ],
      4.43
    )
    yield* forecourt(
      k,
      'w3987086',
      [
        [1195, 298.4],
        [1205, 283.4],
      ],
      4.43,
      'flags:#d8cfbf'
    )
    yield* forecourt(
      k,
      'w3987086',
      [
        [1209.8, 299.2],
        [1202, 310.7],
        [1207.4, 314.2],
      ],
      4.43
    )
    // Path from the footway to the door of No. 2 Mackenzie Road.
    pave(
      k,
      [
        [1202, 310.7],
        [1204.3, 312.2],
        [1203.6, 313.2],
        [1200.6, 311.3],
      ],
      -0.03,
      'pavement:#cbc5b9'
    )
    // Up to the lane behind the Mill Road shops.
    pave(
      k,
      [
        [1168.3, 375.8],
        [1166.6, 375],
        [1167.7, 372.9],
        [1171.4, 374.5],
      ],
      -0.036,
      'pavement:#cbc5b9'
    )
    // The passage beside No. 2a and the yard of No. 15A.
    for (const ring of [
      [
        [1166.8, 352.8],
        [1155.4, 347.1],
        [1156.1, 345.6],
        [1161.2, 348],
        [1167.2, 350.9],
        [1168.3, 352.3],
      ],
      [
        [1166.7, 392.5],
        [1169.9, 385.5],
        [1173.5, 387.1],
        [1174.2, 387.2],
        [1170.9, 394.4],
      ],
    ] as Vec2[][])
      pave(k, ring, -0.03, 'pavers:#b7a18c')
    yield
    for (const [i, p, q] of troughs) {
      gardenWall(k, [p, q], 0.42, gaults[i % 4], 'portland:#d3ccbd', 0.24)
      if (i % 3) hedge(k, [p, q], 0.72, 0.2, i % 2 ? '#5b7a42' : '#6a8449')
      yield
    }
    for (const line of gardens) {
      gardenWall(k, line, 0.66, 'stock:#e4d8bd')
      yield
    }
    // One hedge behind the middle garden wall.
    const [p, q] = gardens[2]
    const back = ([x, z]: Vec2): Vec2 => [x - 0.83 * 0.4, z - 0.55 * 0.4]
    hedge(k, [back(p), back(q)], 1.05, 0.45)
    yield
    yield* fence(k, railings)
    // Steel beam over the yard entrance, from Mill Street.
    const [l, r]: Vec2[] = [
      [1166.95, 392.75],
      [1170.65, 394.4],
    ]
    terrain(k, () => {
      k.at((l[0] + r[0]) / 2, 0, (l[1] + r[1]) / 2, yawOf(l, r), () => {
        const w = Math.hypot(r[0] - l[0], r[1] - l[1])
        for (const y of [2.62, 2.9]) k.box(0, y, 0, w, 0.03, 0.18, 'metal:#767f84')
        k.box(0, 2.76, 0, w, 0.26, 0.03, 'metal:#767f84')
        for (const s of [-1, 1]) k.box((s * (w - 0.12)) / 2, 1.3, 0, 0.12, 2.7, 0.12, 'metal:#767f84')
      })
    })
    yield
    telegraph(k)
  },
  homes: {
    w134558508: wedge,
    w134558510: bays,
    w134817976: southPair,
    w134817985: cornerPair,
    w134817987: terraceRow,
    w134817988: factory,
    w134821059: zincPair,
  },
}

/** Telegraph pole against the fronts, with the street lamp of this side on it. */
function telegraph(k: Kit) {
  const [x, z] = pole
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, yawOf([1148.2, 392.2], [1164.1, 359]), () => {
      k.cyl(0, 3.9, 0, 0.09, 0.13, 8.2, '#6a5746', 10)
      k.box(0, 7.6, 0, 0.9, 0.09, 0.09, '#6a5746')
      k.box(0, 2.3, 0.13, 0.16, 0.24, 0.02, '#d9c25a')
      for (const [u, v] of [
        [-7.5, -0.3],
        [-3, -0.3],
        [3.4, -0.3],
        [6.8, -0.3],
      ])
        k.rod(u > 0 ? 0.4 : -0.4, 7.68, 0, u, 6.15, v, 0.008, '#26282a', 4)
      k.rod(0, 5.4, 0.05, 0, 5.75, 1.1, 0.03, iron, 6)
      k.box(0, 5.76, 1.35, 0.2, 0.1, 0.55, iron)
      k.box(0, 5.7, 1.35, 0.15, 0.02, 0.45, '#e8e4d2')
    })
  )
}
export default place
