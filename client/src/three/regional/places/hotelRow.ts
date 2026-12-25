import type { Feature, Vec2 } from '../../../geo'
import { panel } from '../../blocks/botolphMasonry'
import { rigid, type Kit } from '../../kit'
import { flatArch, type Hole } from '../downingEast'
import {
  archRing,
  archTop,
  black,
  downpipe,
  felt,
  foot,
  framed,
  joinery,
  lead,
  light,
  onWall,
  plate,
  shelf,
  stack,
  wall,
  white,
} from '../howardParts'
import type { Place } from '../placePainters'
import { pave, sheet, type P3 } from '../placeParts'
import { phone, phoneTurn } from './plans/hotelRow'

// Nos. 20 to 22 Trumpington Street, between the hotel and the former outpatients'
// hall, and the telephone box beside the hall. The railings of the hotel are drawn
// with its own model.
// No. 21, with the edges of both neighbours, and the south half of No. 20 (left edge of
// a view of No. 18): undated photographs on Wikimedia Commons.
// Telephone box: N Chadwick, 16 July 2023, https://www.geograph.org.uk/photo/7780784
// No. 21, 17th century: https://www.british-history.ac.uk/rchme/cambs/pp58-61
// Heights: Environment Agency 1 m lidar. Outlines: OpenStreetMap, 25 December 2026.
// Estimated: the north gable of No. 20, which repeats the photographed one, the upper
// half of No. 22, every back wall and the yards.
const gault = 'stock:#b6ae9a',
  red = 'brick:#c58d7b',
  dark = 'brick:#a57f74',
  frame = 'matte:#8a4a35',
  tile = 'slate:#8b6f58',
  oldTile = 'slate:#7a6850',
  render = 'matte:#e4dccb',
  stone = 'stone:#d0c4ab',
  cream = '#eae2cf'

/** Low back addition with a plain door and windows. */
function yard(k: Kit, ring: Vec2[], [from, to]: [Vec2, Vec2], high: number, brick: string) {
  const [, b, c] = ring
  wall(k, from, b, [foot, high], brick)
  wall(k, c, to, [foot, high], brick)
  const w = Math.hypot(b[0] - c[0], b[1] - c[1]),
    holes: Hole[] = [
      { x: w * 0.3, w: 0.9, sill: 0.1, head: 2.1 },
      { x: w * 0.7, w: 1, sill: 1, head: 2 },
    ]
  wall(k, b, c, [foot, high], brick, holes, () => {
    k.box(holes[0].x, 1.1, -0.1, 0.9, 2, 0.05, 'matte:#4a5752')
    light(k, holes[1], { across: 2, up: 2 })
    shelf(k, holes[1], stone)
    k.box(w / 2, high + 0.02, -0.08, w, 0.08, 0.26, stone)
  })
  sheet(
    k,
    [
      [from[0], high, from[1]],
      [b[0], high, b[1]],
      [c[0], high, c[1]],
      [to[0], high, to[1]],
    ],
    felt
  )
}

/** Paired lights with a transom in a red-brown frame, dressed in rubbed brick. */
function redWindow(k: Kit, o: Hole, pairs = 2) {
  const half = o.w / pairs,
    split = o.sill + 0.68 * (o.head - o.sill)
  for (let i = 0; i < pairs; i++) {
    const x = o.x + (i - (pairs - 1) / 2) * half
    light(k, { ...o, x, w: half - 0.09, head: split - 0.04 }, { across: 1, up: 1, kind: 'fixed' })
    light(k, { ...o, x, w: half - 0.09, sill: split + 0.04 }, { across: 1, up: 1, kind: 'fixed' })
  }
  for (let i = 0; i <= pairs; i++)
    k.box(o.x + (i - pairs / 2) * half, (o.sill + o.head) / 2, -0.06, 0.1, o.head - o.sill, 0.12, frame)
  for (const y of [o.sill + 0.03, split, o.head - 0.03]) k.box(o.x, y, -0.06, o.w, 0.08, 0.12, frame)
  for (const s of [-1, 1])
    panel(k, o.x + s * (o.w / 2 + 0.12), (o.sill + o.head) / 2, 0.014, 0.24, o.head - o.sill + 0.2, red)
  flatArch(k, o, red, 0.26)
  k.box(o.x, o.sill - 0.07, 0.06, o.w + 0.5, 0.14, 0.24, 'stone:#6d5a4c')
  k.box(o.x, o.sill - 0.3, 0.03, o.w + 0.2, 0.32, 0.1, red)
}

/** Shallow bay on corbels at first floor, under a lead roof. */
function oriel(k: Kit, x: number, half: number, [low, high]: Vec2) {
  const out = 0.42,
    face = half - 0.3
  const plan: Vec2[] = [
    [x - half, 0],
    [x - face, out],
    [x + face, out],
    [x + half, 0],
  ]
  plan.slice(1).forEach((q, i) =>
    onWall(k, plan[i], q, (w) => {
      panel(k, w / 2, (low + high) / 2, 0, w, high - low + 0.3, frame)
      const lights = i === 1 ? 2 : 1,
        each = (w - 0.12) / lights
      for (let j = 0; j < lights; j++)
        for (const [a, b] of [
          [low + 0.05, low + 0.66 * (high - low)],
          [low + 0.71 * (high - low), high - 0.04],
        ])
          light(
            k,
            { x: 0.06 + (j + 0.5) * each, w: each - 0.09, sill: a, head: b, depth: -0.012 },
            { across: 1, up: 1, kind: 'fixed' }
          )
    })
  )
  const tier = (y: number, h: number, share: number, finish: string) => {
    const ring = plan.map(([u, z]): Vec2 => [x + (u - x) * share, z * share + (z ? 0.03 : 0)])
    ring.slice(1).forEach((q, i) => onWall(k, ring[i], q, (w) => panel(k, w / 2, y + h / 2, 0, w, h, finish)))
    for (const [level, up] of [
      [y + h, true],
      [y, false],
    ] as const) {
      const points = ring.map(([u, z]): P3 => [u, level, z])
      sheet(k, up ? points : [...points].reverse(), finish)
    }
  }
  tier(low - 0.24, 0.12, 1.06, 'stone:#6d5a4c')
  tier(low - 0.48, 0.24, 0.8, red)
  tier(low - 0.7, 0.22, 0.52, red)
  // Hipped lead roof with a scalloped edge
  const [y, top] = [high + 0.14, high + 0.5],
    lip = plan.map(([u, z]): P3 => [x + (u - x) * 1.12, y, z ? z + 0.1 : 0]),
    [l, r]: P3[] = [
      [x - face * 0.72, top, 0],
      [x + face * 0.72, top, 0],
    ]
  sheet(k, [lip[1], lip[2], r, l], lead)
  sheet(k, [lip[0], lip[1], l], lead)
  sheet(k, [lip[2], lip[3], r], lead)
  sheet(k, [...lip].reverse(), 'stone:#6d5a4c')
}

/** Small steep gable that rises from the front wall, with carved black bargeboards. */
function gablet(k: Kit, x: number, [low, apex]: Vec2, half: number) {
  const rise = apex - low,
    over = 0.3,
    back = -2.6,
    turn = Math.atan2(rise, half),
    run = Math.hypot(rise, half) + 0.42
  const o: Hole = { x, w: 0.84, sill: low - 0.42, head: low + 0.78 }
  plate(
    k,
    [
      [x - half, low],
      [x + half, low],
      [x, apex],
    ],
    0.03,
    gault
  )
  k.at(0, 0, 0.05, 0, () => {
    panel(k, x, (o.sill + o.head) / 2 + 0.02, 0, 1.16, o.head - o.sill + 0.24, red)
    for (const s of [-1, 1]) {
      const u = x + s * 0.21
      light(k, { x: u, w: 0.33, sill: o.sill, head: o.head - 0.12, depth: -0.012 }, { across: 1, up: 2 })
      k.cyl(u, o.head - 0.12, 0.012, 0.15, 0.15, 0.02, 'glass:#354153', 8, Math.PI / 2)
    }
    // Small balcony on a row of brackets
    k.box(x, o.sill - 0.1, 0.12, 1.2, 0.12, 0.3, 'stone:#6d5a4c')
    for (let i = 0; i < 6; i++) k.box(x + (i - 2.5) * 0.2, o.sill - 0.25, 0.09, 0.09, 0.2, 0.2, red)
  })
  for (const s of [-1, 1]) {
    const eave: P3[] = [
        [x + s * (half + 0.2), low - 0.2 * (rise / half), back],
        [x + s * (half + 0.2), low - 0.2 * (rise / half), over],
      ],
      ridge: P3[] = [
        [x, apex + 0.03, over],
        [x, apex + 0.03, back],
      ]
    const top = s < 0 ? [...eave, ...ridge] : [...eave.reverse(), ...ridge.reverse()]
    sheet(k, top, tile)
    // The boards under it, seen from the street
    sheet(k, top.map(([u, y, z]): P3 => [u, y - 0.05, z]).reverse(), joinery)
    const mid: Vec2 = [x + (s * half) / 2 + s * 0.07, (low + apex) / 2 - 0.22]
    k.box(mid[0], mid[1], over - 0.02, run, 0.07, 0.05, joinery, 0, 0, -s * turn)
    k.box(mid[0] - s * 0.13, mid[1] - 0.2, over - 0.02, run - 0.3, 0.07, 0.05, joinery, 0, 0, -s * turn)
    // Pierced pattern between the two boards
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.7) / 7.4
      k.box(
        x + s * (half + 0.12) * t - s * 0.06,
        apex - 0.16 - (rise + 0.16) * t,
        over - 0.02,
        0.05,
        0.26,
        0.04,
        joinery,
        0,
        0,
        s * (0.5 + (i % 2) * 0.6)
      )
    }
    k.box(x + s * (half + 0.14), low - 0.34, over - 0.02, 0.1, 0.34, 0.1, joinery)
  }
  k.rod(x, apex - 0.1, over, x, apex + 0.55, over, 0.035, joinery, 6)
  k.rod(x, apex + 0.06, back, x, apex + 0.06, over, 0.07, tile, 6)
}

/** No. 20: three storeys and an attic in grey brick with red dressings. */
function no20(k: Kit, site: Feature) {
  framed(k, site, 4, (ring, grade) => {
    const [bend, south, far, north, start] = ring
    const eaves = 10.95,
      ridge = 13.55,
      rear = 9.5,
      deep = -9.6
    const side = (z: number, a: Vec2, b: Vec2): Vec2 => {
      const t = (z - a[1]) / (b[1] - a[1])
      return [a[0] + (b[0] - a[0]) * t, z]
    }
    const nBack = side(deep, start, north),
      sBack = side(deep, south, far)
    const left = 1.62,
      right = 3.75
    const low = grade(4.2) + 0.05
    // The south half has two pointed doorways, one with the door and one with a passage.
    const lights: Hole[] = [
        { x: left, w: 1.5, sill: 1.05, head: 2.95 },
        { x: left, w: 1.35, sill: 7.75, head: 9.6 },
        { x: right, w: 1.35, sill: 7.75, head: 9.6 },
      ],
      arches: Hole[] = [3.3, 4.2].map((x): Hole => ({ x, w: 0.78, sill: low, head: 2.75, depth: 0.22 }))
    wall(k, start, bend, [foot, eaves], gault, [...lights, ...arches], (w) => {
      for (const o of lights) redWindow(k, o)
      for (const o of arches) {
        archTop(k, o, 0.42, red)
        archRing(k, o.x, 0.39, o.head - 0.42, 0.42, 0.2, red)
        k.box(o.x, 1.3, -0.2, 0.78, 2.6, 0.05, 'matte:#24282b')
        for (let i = -2; i < 3; i++) panel(k, o.x + i * 0.15, 1.25, -0.17, 0.012, 2.3, 'matte:#0f1112')
        for (const s of [-1, 1]) panel(k, o.x + s * 0.45, (low + 2.33) / 2, 0.014, 0.12, 2.33 - low, red)
      }
      k.box(3.75, low - 0.02, 0.1, 1.9, 0.12, 0.3, stone)
      oriel(k, left, 0.86, [4.45, 6.45])
      oriel(k, right, 0.86, [4.45, 6.45])
      for (const x of [left, right]) gablet(k, x, [11.35, ridge], 1.02)
      // Blue plinth with a red course, and red blocks at the corner
      k.box(1.32, (foot + 0.5) / 2, 0.03, 2.64, 0.5 - foot, 0.1, 'brick:#4c4a50')
      k.box(1.32, 0.54, 0.03, 2.64, 0.09, 0.12, red)
      for (let i = 0; i < 26; i++) {
        const wide = i % 2 ? 0.34 : 0.2
        panel(k, wide / 2, 0.8 + i * 0.4, 0.012, wide, 0.38, red)
      }
      downpipe(k, 0.42, [0, eaves - 0.1])
      k.box(w / 2, eaves, 0.09, w, 0.13, 0.18, joinery)
    })
    wall(k, bend, south, [foot, eaves], gault, [], (w) => {
      for (let i = 0; i < 26; i++)
        panel(k, w - (i % 2 ? 0.17 : 0.1), 0.3 + i * 0.4, 0.012, i % 2 ? 0.34 : 0.2, 0.38, red)
      k.box(w / 2, eaves, 0.09, w, 0.13, 0.18, joinery)
    })
    // Both flanks stand above the neighbours. Each follows the two roof slopes.
    const crown = -3.3
    const flank = (front: Vec2, back: Vec2, out: number) => {
      const mid = side(crown, front, back)
      onWall(k, out > 0 ? front : back, out > 0 ? back : front, (w) => {
        const m = Math.hypot(mid[0] - front[0], mid[1] - front[1]),
          at = (u: number, y: number): Vec2 => [out > 0 ? u : w - u, y]
        const face = [at(0, foot), at(w, foot), at(w, rear), at(m, ridge), at(0, eaves)]
        plate(k, out > 0 ? face : face.reverse(), 0, out > 0 ? 'stock:#c4b07c' : gault)
        for (const [p, q] of [
          [at(0, eaves), at(m, ridge)],
          [at(m, ridge), at(w, rear)],
        ])
          k.rod(p[0], p[1] + 0.04, -0.12, q[0], q[1] + 0.04, -0.12, 0.13, stone, 4)
      })
    }
    flank(south, sBack, 1)
    flank(start, nBack, -1)
    const p = (v: Vec2, y: number): P3 => [v[0], y, v[1]]
    sheet(
      k,
      [
        p(start, eaves),
        p(bend, eaves),
        p(south, eaves),
        p(side(crown, south, far), ridge),
        p(side(crown, start, north), ridge),
      ],
      tile
    )
    sheet(
      k,
      [p(sBack, rear), p(nBack, rear), p(side(crown, start, north), ridge), p(side(crown, south, far), ridge)],
      tile
    )
    const upper: Hole[] = [4.4, 7.4].flatMap((sill) =>
      [1.6, 4.7].map((x): Hole => ({ x, w: 1, sill, head: sill + 1.7 }))
    )
    wall(k, sBack, nBack, [2.9, rear], gault, upper, (w) => {
      for (const o of upper) {
        light(k, o, { across: 2, up: 2 })
        shelf(k, o, stone)
        flatArch(k, o, red)
      }
      k.box(w / 2, rear - 0.04, 0.08, w, 0.12, 0.16, joinery)
    })
    yard(k, [bend, far, north], [sBack, nBack], 3.1, gault)
    // The large stack on the wall towards the hotel
    const [sx] = side(-2.9, south, far)
    stack(k, [sx - 0.45, -2.9], [10.6, 14.5], [0.95, 2.1], 'stock:#c4b07c', { pots: 4 })
    stack(k, [side(-7, start, north)[0] + 0.4, -7], [10, 13], [0.7, 1.3], gault, { pots: 2 })
  })
}

/** No. 21: a low plastered cottage under a steep tiled roof. */
function no21(k: Kit, site: Feature) {
  framed(k, site, 4, (ring, grade) => {
    const [south, far, , north, start] = ring
    const eaves = 4.3,
      ridge = 6.9,
      deep = -6.4,
      crown = -3.2,
      w = south[0]
    const step = grade(1.6) + 0.04
    const holes: Hole[] = [
      { x: 1.62, w: 0.84, sill: step, head: step + 2.05, depth: 0.1 },
      { x: 3.42, w: 1.6, sill: 0.78, head: 2.13, depth: 0.08 },
      { x: 1.72, w: 1.05, sill: 2.88, head: 4.03, depth: 0.08 },
    ]
    wall(k, start, south, [foot, eaves], render, holes, () => {
      const [entry, wide, over] = holes
      k.box(entry.x, step + 1.02, -0.08, 0.82, 2.04, 0.05, 'matte:#2f1478')
      for (const s of [-1, 1])
        for (const [y, h] of [
          [0.55, 0.62],
          [1.45, 0.85],
        ])
          k.box(entry.x + s * 0.19, step + y, -0.052, 0.27, h, 0.014, 'matte:#381a8a')
      k.box(entry.x, step + 0.98, -0.045, 0.26, 0.07, 0.02, 'metal:#c2c0b6')
      for (const s of [-1, 1]) k.box(entry.x + s * 0.47, step + 1.05, 0.015, 0.1, 2.12, 0.05, white)
      k.box(entry.x, step + 2.1, 0.015, 1.04, 0.1, 0.05, white)
      k.box(entry.x, step - 0.05, 0.08, 1, 0.1, 0.3, stone)
      for (const s of [-1, 1])
        light(
          k,
          { ...wide, x: wide.x + s * 0.4, w: 0.74 },
          { across: 3, up: 4, kind: s > 0 ? 'sash' : 'fixed' }
        )
      for (const s of [-1, 0, 1]) k.box(wide.x + s * 0.8, 1.455, 0, 0.09, 1.4, 0.07, white)
      k.box(wide.x, 2.16, 0.015, 1.76, 0.08, 0.08, white)
      k.box(wide.x, 0.74, 0.05, 1.84, 0.07, 0.16, white)
      light(k, over, { across: 4, up: 3, kind: 'casement' })
      for (const s of [-1, 1]) k.box(over.x + s * 0.55, 3.455, 0.01, 0.08, 1.2, 0.05, white)
      k.box(over.x, 4.05, 0.01, 1.18, 0.07, 0.05, white)
      k.box(over.x, 2.85, 0.04, 1.24, 0.06, 0.13, white)
      // Brick edge of No. 22 laid bare at the left corner
      k.box(0.31, 1.2, 0.012, 0.62, 2.3, 0.03, dark)
      k.box(0.31, 0.15, 0.02, 0.62, 0.5, 0.05, 'brick:#4c4a50')
      k.box(w / 2, eaves - 0.02, 0.1, w, 0.11, 0.14, white)
      k.rod(0.12, 0, 0.09, 0.12, 4.1, 0.09, 0.045, white, 6)
      panel(k, 0.98, 1.62, 0.014, 0.3, 0.26, 'metal:#8e9698')
    })
    // Roof between the two taller neighbours
    sheet(
      k,
      [
        [0, eaves, 0.16],
        [w, eaves, 0.16],
        [w, ridge, crown],
        [0, ridge, crown],
      ],
      oldTile
    )
    sheet(
      k,
      [
        [w + 0.3, eaves - 0.4, deep],
        [0.3, eaves - 0.4, deep],
        [0, ridge, crown],
        [w, ridge, crown],
      ],
      oldTile
    )
    k.rod(0, ridge + 0.02, crown, w, ridge + 0.02, crown, 0.09, oldTile, 6)
    k.box(w - 0.12, 4.75, -0.3, 0.26, 0.6, 0.7, gault, 0.7)
    // Dormer with a plastered gable
    const [x, sill, head] = [1.6, 4.7, 5.72]
    const z = -0.42
    k.at(x, 0, z, 0, () => {
      k.box(0, 4.52, 0, 1.2, 0.4, 0.05, render)
      plate(
        k,
        [
          [-0.62, head + 0.08],
          [0.62, head + 0.08],
          [0, 6.72],
        ],
        0.02,
        render
      )
      panel(k, 0, (sill + head) / 2, 0, 1.2, head - sill + 0.2, white)
      light(
        k,
        { x: 0, w: 0.94, sill: sill + 0.03, head, depth: -0.015 },
        { across: 4, up: 3, kind: 'casement' }
      )
      k.box(0, sill - 0.05, 0.05, 1.22, 0.09, 0.12, white)
      k.box(0, head + 0.06, 0.03, 1.28, 0.08, 0.08, white)
      for (const s of [-1, 1]) {
        k.at(s * 0.6, 0, 0, (s * Math.PI) / 2, () => {
          const cheek: Vec2[] = [
            [0, 4.4],
            [-1.6, head + 0.1],
            [0, head + 0.1],
          ]
          plate(
            k,
            s > 0
              ? [
                  [0, 4.4],
                  [1.6, head + 0.1],
                  [0, head + 0.1],
                ]
              : cheek.reverse(),
            0,
            render
          )
        })
        const low: P3[] = [
            [s * 0.76, head - 0.12, -1.7],
            [s * 0.76, head - 0.12, 0.14],
          ],
          high: P3[] = [
            [0, 6.8, 0.14],
            [0, 6.8, -2.75],
          ]
        const top = s < 0 ? [...low, ...high] : [...low.reverse(), ...high.reverse()]
        sheet(k, top, oldTile)
        sheet(k, top.map(([u, y, v]): P3 => [u, y - 0.05, v]).reverse(), white)
        k.box(s * 0.38, (head + 6.68) / 2 - 0.06, 0.12, 1.32, 0.05, 0.05, '#b9a88c', 0, 0, -s * 0.93)
      }
    })
    const rear: Hole[] = [{ x: 1.4, w: 1, sill: 2.75, head: 3.7 }]
    wall(k, [w + 0.3, deep], [0.3, deep], [foot, eaves - 0.38], render, rear, () => {
      for (const o of rear) light(k, o, { across: 2, up: 2 })
    })
    yard(
      k,
      [south, far, north],
      [
        [w + 0.3, deep],
        [0.3, deep],
      ],
      2.5,
      'stock:#a08e6e'
    )
    stack(k, [1, crown], [6.6, 8], [0.7, 0.5], dark, { pots: 1 })
  })
}

/** No. 22: a narrow brick front with a shaped gable. */
function no22(k: Kit, site: Feature) {
  framed(k, site, 3, (ring, grade) => {
    const [south, far, north, start] = ring
    const w = south[0],
      eaves = 9.3,
      apex = 10.9,
      deep = -8.6
    const step = grade(0.75) + 0.05
    const entry: Hole = { x: 0.78, w: 0.95, sill: step, head: 2.95, depth: 0.18 },
      shop: Hole = { x: 3.02, w: 1.25, sill: 1.05, head: 3.05, depth: 0.1 },
      upper: Hole[] = [1.3, w - 1.3].map((x) => ({ x, w: 0.95, sill: 7.15, head: 8.75 }))
    wall(k, start, south, [foot, eaves], red, [entry, shop, ...upper], () => {
      k.box(entry.x, step + 1.05, -0.15, 0.95, 2.1, 0.05, 'matte:#3b2a24')
      for (const s of [-1, 1]) k.box(entry.x + s * 0.21, step + 1.05, -0.12, 0.28, 1.7, 0.014, 'matte:#4a372f')
      light(k, { ...entry, sill: step + 2.12 }, { across: 2, up: 1, kind: 'fixed' })
      k.box(entry.x, step - 0.05, 0.1, 1.15, 0.12, 0.34, stone)
      light(k, shop, { across: 2, up: 3, kind: 'fixed' })
      for (const s of [-1, 1]) k.box(shop.x + s * 0.67, 2.05, 0.01, 0.1, 2.05, 0.06, white)
      shelf(k, shop, stone, 0.12)
      // Grey fascia between brackets, below a cornice with small teeth
      k.box(w / 2, 3.42, 0.05, w - 0.1, 0.34, 0.1, 'matte:#9c9ca4')
      for (const x of [0.16, w - 0.16]) k.box(x, 3.36, 0.1, 0.22, 0.6, 0.2, cream)
      for (let i = 0; i < 22; i++) k.box(0.2 + (i * (w - 0.4)) / 21, 3.63, 0.13, 0.08, 0.08, 0.1, cream)
      k.box(w / 2, 3.72, 0.14, w + 0.04, 0.11, 0.32, cream)
      k.box(w / 2, 3.8, 0.17, w + 0.04, 0.06, 0.4, cream)
      // White canted bay at first floor
      const plan: Vec2[] = [
        [w / 2 - 1.15, 0],
        [w / 2 - 0.68, 0.45],
        [w / 2 + 0.68, 0.45],
        [w / 2 + 1.15, 0],
      ]
      plan.slice(1).forEach((q, i) =>
        onWall(k, plan[i], q, (d) => {
          panel(k, d / 2, 5.02, 0, d, 2.4, white)
          const n = i === 1 ? 2 : 1
          for (let j = 0; j < n; j++) {
            const x = 0.05 + ((j + 0.5) * (d - 0.1)) / n
            light(
              k,
              { x, w: (d - 0.1) / n - 0.05, sill: 4.1, head: 5.42, depth: -0.012 },
              { across: 1, up: 1, kind: 'fixed' }
            )
            light(
              k,
              { x, w: (d - 0.1) / n - 0.05, sill: 5.48, head: 6.02, depth: -0.012 },
              { across: 1, up: 1, kind: 'fixed' }
            )
          }
        })
      )
      for (const [y, grow, h] of [
        [6.22, 0.04, 0.1],
        [6.32, 0.12, 0.1],
      ]) {
        const lip = plan.map(([u, z]): P3 => [u + Math.sign(u - w / 2) * grow, y + h, z ? z + grow : 0])
        sheet(k, lip, y > 6.3 ? lead : cream)
        sheet(k, lip.map(([u, , z]): P3 => [u, y, z]).reverse(), cream)
        lip
          .slice(1)
          .forEach((q, i) =>
            onWall(k, [lip[i][0], lip[i][2]], [q[0], q[2]], (d) => panel(k, d / 2, y + h / 2, 0, d, h, cream))
          )
      }
      for (const o of upper) {
        light(k, o, { across: 2, up: 4 })
        shelf(k, o, stone)
        flatArch(k, o, 'brick:#dba48e')
      }
      for (const y of [6.75, 9.05]) k.box(w / 2, y, 0.03, w, 0.1, 0.1, 'brick:#dba48e')
      k.box(w / 2, (foot + 0.5) / 2, 0.02, w, 0.5 - foot, 0.07, 'brick:#4c4a50')
      downpipe(k, w - 0.12, [0, 9])
      // Shaped gable: two volutes, a shoulder and a round top
      const half: Vec2[] = [
        [w / 2, 0],
        [w / 2 - 0.02, 0.24],
        [w / 2 - 0.32, 0.34],
        [w / 2 - 0.62, 0.56],
        [w / 2 - 0.76, 0.92],
        [1.06, 1.0],
        [0.98, 1.22],
        [0.72, 1.44],
        [0.38, 1.56],
        [0, 1.6],
      ]
      const line = [
        ...half.map(([u, v]): Vec2 => [w / 2 + u, eaves + v]),
        ...half
          .slice(0, -1)
          .reverse()
          .map(([u, v]): Vec2 => [w / 2 - u, eaves + v]),
      ]
      // Every point sees the middle of the base, so a fan fills the outline.
      line.slice(1).forEach((q, i) => {
        const p = line[i],
          mid: Vec2 = [w / 2, eaves]
        plate(k, [mid, p, q], 0, red)
        const [a, b]: P3[] = [
          [p[0], p[1] + 0.03, -0.12],
          [q[0], q[1] + 0.03, -0.12],
        ]
        k.rod(...a, ...b, 0.15, stone, 4)
      })
      k.ball(w / 2, apex + 0.27, -0.12, 0.15, 0.17, 0.15, stone)
      k.cyl(w / 2, eaves + 0.75, 0.02, 0.3, 0.3, 0.05, 'brick:#dba48e', 14, Math.PI / 2)
      k.cyl(w / 2, eaves + 0.75, 0.035, 0.2, 0.2, 0.05, 'glass:#354153', 14, Math.PI / 2)
    })
    const at = (z: number, a: Vec2, b: Vec2): Vec2 => [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]
    const [n, s] = [at(deep, start, north), at(deep, south, far)]
    // Both flanks stand above lower neighbours.
    wall(k, south, s, [foot, eaves], dark)
    wall(k, n, start, [foot, eaves], dark, [], (d) => {
      for (const x of [2.6, 5.8]) k.box(x, eaves - 0.35, 0.03, 0.5, 0.06, 0.06, stone)
      k.box(d / 2, eaves, 0.06, d, 0.12, 0.14, joinery)
    })
    onWall(k, south, s, (d) => k.box(d / 2, eaves, 0.06, d, 0.12, 0.14, joinery))
    const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
      p = (v: Vec2, y: number): P3 => [v[0], y, v[1]],
      top = 10.75,
      [m, r] = [mid(start, south), mid(n, s)]
    sheet(k, [p(n, eaves), p(start, eaves), p([m[0], -0.2], top), p(r, top)], tile)
    sheet(k, [p(south, eaves), p(s, eaves), p(r, top), p([m[0], -0.2], top)], tile)
    k.rod(m[0], top + 0.02, -0.25, r[0], top + 0.02, r[1], 0.08, tile, 6)
    const back: Hole[] = [
      { x: 1.3, w: 1, sill: 4.4, head: 6.1 },
      { x: 3.3, w: 1, sill: 4.4, head: 6.1 },
      { x: 2.3, w: 1.1, sill: 7.1, head: 8.6 },
    ]
    wall(k, s, n, [2.6, eaves], dark, back, (d) => {
      for (const o of back) {
        light(k, o, { across: 2, up: 4 })
        shelf(k, o, stone)
        flatArch(k, o, red)
      }
      plate(
        k,
        [
          [0, eaves],
          [d, eaves],
          [d / 2, top],
        ],
        0,
        dark
      )
    })
    yard(k, [south, far, north], [s, n], 2.8, dark)
    stack(k, [n[0] + 0.45, -5.6], [9.2, 12], [0.7, 1.5], dark, { pots: 3 })
  })
}

/** Red K6 with a domed roof and eight rows of glass on three sides. */
function telephoneBox(k: Kit) {
  const paint = 'enamel:#b3221d'
  k.box(0, 0.02, 0, 0.94, 0.24, 0.94, 'stone:#7b7770')
  k.box(0, 1.14, 0, 0.8, 1.98, 0.8, 'plateGlass:#a9bcc0')
  for (const x of [-0.41, 0.41]) for (const z of [-0.41, 0.41]) k.box(x, 1.15, z, 0.1, 2.06, 0.1, paint)
  k.box(0, 2.13, 0, 0.9, 0.24, 0.9, paint)
  k.box(0, 2.27, 0, 0.98, 0.06, 0.98, paint)
  k.cyl(0, 2.36, 0, 0.45, 0.62, 0.13, paint, 4, 0, Math.PI / 4)
  k.cyl(0, 2.46, 0, 0.18, 0.45, 0.08, paint, 4, 0, Math.PI / 4)
  for (let turn = 0; turn < 4; turn++)
    k.at(0, 0, 0, (turn * Math.PI) / 2, () => {
      k.sign(0, 2.13, 0.462, 0.62, 0.12, 'TELEPHONE', '#f2ede2', '#2a2220', 0, {
        font: 'Georgia,serif',
        height: 0.72,
        border: false,
      })
      if (turn === 2) return k.box(0, 1.15, 0.42, 0.74, 1.96, 0.04, paint)
      k.box(0, 0.32, 0.42, 0.74, 0.34, 0.06, paint)
      for (const x of [-0.24, 0.24]) panel(k, x, 1.27, 0.43, 0.024, 1.6, paint)
      for (let i = 0; i <= 8; i++) panel(k, 0, 0.49 + i * 0.195, 0.432, 0.74, 0.026, paint)
    })
  k.box(-0.02, 1.35, -0.3, 0.42, 0.62, 0.14, black)
}

const forecourt: Vec2[] = [
  [290, 558.2],
  [287.7, 559.3],
  [269.3, 521.8],
  [267.6, 520.2],
  [261.6, 507.6],
  [263.9, 506.5],
  [268.1, 515],
  [270.1, 519.2],
  [271.6, 520.6],
]
const place: Place = {
  paint(k) {
    // Stone between the walls and the mapped pavement, which starts up to 2.5 m away
    pave(k, forecourt, -0.03, 'pavement:#d2ccbf')
    rigid(k, k.ground(...phone), () => k.at(phone[0], 0, phone[1], phoneTurn, () => telephoneBox(k)))
  },
  homes: { w166254836: no20, w134053930: no21, w166254835: no22 },
}
export default place
