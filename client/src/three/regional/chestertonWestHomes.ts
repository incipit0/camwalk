import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { battens, face, from, on } from './chestertonWestParts'
import { beam } from './conduitShell'
import { step } from './huntingdonShell'
import { glazed, houseDoor, sheet, stack, type P3 } from './placeParts'

// The house beside Jesus Lock, the modern pair at the foot of Carlyle Road and the
// low house behind the villas at the south end of Albert Street.
// Walls follow OpenStreetMap.
//
// Lock house, 1836, listed Grade II (list entry 1111846): grey gault, one window
// each side of a canted centre under a deep eave on brackets. Photographs:
// https://www.geograph.org.uk/photo/5106058 (8 April 2016)
// https://www.geograph.org.uk/photo/8298283 (9 April 2026)
// Its heights are read from the photographs, because trees cover it in the
// Environment Agency height survey of 11 December 2019. The rear is an estimate.
//
// Pair in Carlyle Road, built in 2000:
// https://www.geograph.org.uk/photo/6867596 (14 June 2021). The survey gives a
// body 4 m deep along the road and an open yard on the rest of the outline.
// The yard fence and the yard side are estimates.
//
// Low house in Albert Street: outline and heights only, from the map and the
// survey. Its brick and every opening are estimates.
const white = '#ecebe5'

/** Semicircular arch of brick over a blind panel. */
function blindArch(k: Kit, y: number, r: number, finish: string) {
  const n = 9
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * (i + 0.5)) / n
    k.box(Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 0.015, 0.24, (Math.PI * r) / n, 0.06, finish, 0, 0, a)
  }
}

const sash = (k: Kit, x: number, y: number, w: number, h: number) => {
  glazed(k, x, y, w, h, { frame: white, lights: 3, transom: 0.5, sill: '#e4e2da' })
  for (const v of [0.25, 0.75]) k.box(x, y + h * v, 0.034, w - 0.06, 0.03, 0.04, white)
}

/** Seen from the river, +X runs from the left corner of the front to the right one. */
export function lockHouse(k: Kit, site: Feature) {
  const brick = 'stock:#c9bda6',
    pale = 'stock:#ddd0b6',
    slate = 'slate:#777a7d',
    lead = 'metal:#4b4e50',
    green = '#24523f',
    eaves = 5.3
  // Corners from the left end of the front, round the canted centre and the back.
  const ring: Vec2[] = [
    [0, 0],
    [3.6, 0],
    [3.56, 1.82],
    [4.54, 2.75],
    [6.69, 2.75],
    [7.72, 1.8],
    [7.73, 0],
    [11.67, 0],
    [11.67, -4.68],
    [8, -4.68],
    [8.05, -5.76],
    [3.84, -5.76],
    [3.88, -4.72],
    [0, -4.68],
  ]
  from(k, site.points[6], site.points[13], () => {
    ring.forEach((a, i) => face(k, a, ring[(i + 1) % ring.length], -0.6, [eaves, eaves], brick))
    // Hipped roof over the range.
    const [l, r, f, b] = [-0.4, 12.07, 0.4, -5.08],
      y = eaves - 0.02,
      top = 6.9,
      z = -2.34
    const slopes: P3[][] = [
      [
        [l, y, f],
        [r, y, f],
        [r - 2.9, top, z],
        [l + 2.9, top, z],
      ],
      [
        [r, y, b],
        [l, y, b],
        [l + 2.9, top, z],
        [r - 2.9, top, z],
      ],
      [
        [r, y, f],
        [r, y, b],
        [r - 2.9, top, z],
      ],
      [
        [l, y, b],
        [l, y, f],
        [l + 2.9, top, z],
      ],
    ]
    for (const slope of slopes) sheet(k, slope, slate)
    k.box((l + r) / 2, y - 0.03, (f + b) / 2, r - l, 0.1, f - b, lead)
    k.rod(l + 2.9, top + 0.02, z, r - 2.9, top + 0.02, z, 0.08, lead, 6)
    // The roof of the centre reaches a metre over its walls.
    const eave: Vec2[] = [
      [2.55, -0.3],
      [2.55, 2.25],
      [4.15, 3.75],
      [7.1, 3.75],
      [8.72, 2.25],
      [8.72, -0.3],
    ]
    const crown: P3 = [5.63, 7.05, -2.2],
      low = y + 0.1
    eave.slice(1).forEach(([X, Z], i) => {
      const [x0, z0] = eave[i]
      sheet(k, [[x0, low, z0], [X, low, Z], crown], slate)
      face(k, [x0, z0], [X, Z], low - 0.14, [low, low], lead)
    })
    sheet(k, eave.map(([x, z]): P3 => [x, low - 0.13, z]).reverse(), white)
    for (const [i, j] of [
      [2, 1],
      [3, 2],
      [4, 3],
      [5, 4],
    ]) {
      const [x, Z] = ring[i],
        [X, zz] = eave[j]
      beam(k, [x, 4.45, Z], [x + (X - x) * 0.8, low - 0.18, Z + (zz - Z) * 0.8], 0.09, 0.07, 'matte:' + white)
    }
    // Low extension at the back.
    sheet(
      k,
      [
        [8.25, 5.1, -5.95],
        [3.64, 5.1, -5.95],
        [3.64, 5.75, -4.2],
        [8.25, 5.75, -4.2],
      ],
      slate
    )
    stack(k, 5.9, z, 6.4, 8.05, brick, 4)

    // Front: a sash above another in a blind arch on each side.
    for (const [a, b] of [
      [0, 1],
      [6, 7],
    ])
      on(k, ring[a], ring[b], () => {
        sash(k, 0, 3.15, 1.05, 1.65)
        sash(k, 0, 0.75, 1.05, 1.55)
        blindArch(k, 2.05, 0.86, pale)
      })
    on(k, ring[3], ring[4], () => {
      sash(k, 0, 3.15, 1.1, 1.75)
      const foot = step(k, site)
      houseDoor(k, 0, foot, green, white, false)
      k.box(0, foot + 2.36, 0.03, 1.06, 0.5, 0.05, white)
      k.box(0, foot + 2.36, 0.05, 0.9, 0.34, 0.03, 'glass:#46505a')
      k.box(0, foot + 2.68, 0.03, 1.4, 0.16, 0.08, pale)
    })
    on(k, ring[7], ring[8], () => sash(k, 0.6, 3.15, 0.95, 1.6))
    on(k, ring[13], ring[0], () => sash(k, -0.6, 3.15, 0.95, 1.6))
    for (const i of [8, 12]) on(k, ring[i], ring[i + 1], () => sash(k, 0, 3.15, 0.95, 1.6))
    on(k, ring[10], ring[11], () => {
      for (const x of [-1.1, 1.1]) sash(k, x, 3, 0.95, 1.5)
      sash(k, -1.1, 0.8, 0.95, 1.5)
      houseDoor(k, 1.1, step(k, site), green, white)
    })
  })
}

/** White modern pair. Seen from Carlyle Road, +X runs from its south end along the road. */
export function carlylePair(k: Kit, site: Feature) {
  const render = 'matte:#e4e5e1',
    zinc = 'metal:#596168',
    dark = '#4c545a',
    timber = 'matte:#8f6544',
    fence = 'matte:#d3d1c8'
  const depth = -4.2,
    end = 8.4,
    head = 5.35
  const p = site.points
  from(k, p[2], p[3], () => {
    const body: Vec2[] = [
      [0, 0],
      [end, 0],
      [end, depth],
      [0, depth],
    ]
    body.forEach((a, i) => face(k, a, body[(i + 1) % 4], -0.6, [head, head], render))
    // The upper floor runs out over the yard at the south end.
    const over: Vec2[] = [
      [-3, -0.6],
      [0, -0.6],
      [0, depth],
      [-2.35, depth],
    ]
    over.forEach((a, i) => i !== 1 && face(k, a, over[(i + 1) % 4], 2.55, [head, head], render))
    for (const [y, down] of [
      [2.55, true],
      [head, false],
    ] as const) {
      const flat = over.map(([x, z]): P3 => [x, y, z])
      sheet(k, down ? flat.reverse() : flat, down ? render : zinc)
    }
    sheet(
      k,
      body.map(([x, z]): P3 => [x, head, z]),
      zinc
    )
    k.box(-1.5, head + 0.02, -0.58, 3.1, 0.2, 0.12, zinc)
    k.box(end / 2, head - 0.02, 0.02, end + 0.1, 0.16, 0.1, zinc)
    k.cyl(-2.6, 1, -1, 0.06, 0.06, 3.2, zinc, 8)

    // Three metal boxes step down along the road. Each roof bends down to the yard.
    for (const [x0, x1, top] of [
      [-1.5, 2.7, 9.1],
      [2.7, 5.6, 8.5],
      [5.6, 8.3, 7.9],
    ]) {
      const curve = Array.from({ length: 7 }, (_, i): Vec2 => {
        const a = (i * Math.PI) / 12
        return [-1.9 - 2.2 * Math.sin(a), 5.9 + (top + 0.1 - 5.9) * Math.cos(a)]
      })
      const line: Vec2[] = [[-0.2, top], ...curve, [-4.1, head]]
      line.slice(1).forEach(([Z, Y], i) => {
        const [z, y] = line[i]
        sheet(
          k,
          [
            [x0, y, z],
            [x1, y, z],
            [x1, Y, Z],
            [x0, Y, Z],
          ],
          zinc
        )
      })
      const side = [[-0.2, head] as Vec2, ...line]
      sheet(
        k,
        side.map(([z, y]): P3 => [x0, y, z]),
        timber
      )
      sheet(k, side.map(([z, y]): P3 => [x1, y, z]).reverse(), timber)
      face(k, [x0, -0.2], [x1, -0.2], head, [top, top], zinc)
      k.box((x0 + x1) / 2, top + 0.04, -0.12, x1 - x0 + 0.12, 0.2, 0.3, zinc)
      k.at((x0 + x1) / 2, 0, -0.2, 0, () => {
        const w = x1 - x0 - 0.7,
          h = top - head - 1.1,
          lights = Math.round(w / 0.75)
        glazed(k, 0, head + 0.6, w, h, { frame: '#aab6bd', lights, transom: 0.36, sill: '' })
        k.box(0, head + 0.6 + h * 0.7, 0.034, w, 0.05, 0.06, '#aab6bd')
      })
      // Joints of the cladding boards on the south end.
      if (x0 < 0)
        for (let z = -0.5; z > -3.6; z -= 0.34) {
          const t = Math.min(1, Math.max(0, (-1.9 - z) / 2.2)),
            y = 5.9 + (top - 5.9) * Math.sqrt(1 - t * t)
          k.box(x0 - 0.01, (head + y) / 2, z, 0.03, y - head, 0.03, 'matte:#74503a')
        }
    }

    // Two grey doors under one thin canopy, and small square windows.
    const window = { frame: dark, lights: 1, sill: zinc }
    k.at(0, 0, 0, 0, () => {
      const foot = step(k, site)
      for (const x of [3.7, 6.2]) houseDoor(k, x, foot, '#7c868c', dark, false)
      k.box(4.6, foot + 2.45, 0.35, 5.4, 0.08, 0.75, zinc)
      for (const [x, y, w, h] of [
        [1.6, 0.9, 0.75, 1],
        [1.7, 3.3, 0.8, 1.1],
        [4.9, 3.6, 0.6, 0.75],
        [7.4, 3.3, 0.7, 1],
        [7.6, 0.9, 0.6, 0.9],
      ])
        glazed(k, x, y, w, h, window)
    })
    on(k, over[0], over[1], () => glazed(k, 0.2, 3.7, 0.7, 0.9, window))
    on(k, over[3], over[0], () => glazed(k, 0, 3.7, 1.1, 0.9, window))
    on(k, body[1], body[2], () => glazed(k, 0, 3.5, 0.8, 1, window))
    on(k, body[2], body[3], () => {
      for (const x of [-2.4, 0, 2.4]) {
        glazed(k, x, 3.2, 1.2, 1.2, { ...window, lights: 2 })
        glazed(k, x, 0.2, 1.4, 2.1, { ...window, lights: 2 })
      }
    })
  })
  // Pale boarded fence round the yard.
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [3, 4],
    [4, 0],
  ])
    on(k, p[i], p[j], (w) => {
      k.box(0, 0.65, -0.06, w, 2.5, 0.05, fence)
      battens(k, w, -0.5, () => 1.9, fence, 0.5)
      k.box(0, 1.92, -0.04, w + 0.04, 0.05, 0.12, fence)
    })
}

/** Low L-shaped house. +X runs from Albert Street along its south wall. */
export function mewsHouse(k: Kit, site: Feature) {
  const brick = 'stock:#e6d6b0',
    slate = 'slate:#777a7d',
    eaves = 2.85,
    top = 4.75
  const ring: Vec2[] = [
    [0, 0],
    [20.98, 0],
    [22.62, 8.89],
    [26.82, 8.14],
    [23.41, -4.3],
    [-0.83, -2.72],
  ]
  from(k, site.points[0], site.points[1], () => {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      face(k, a, b, -0.6, [eaves, eaves], brick)
      if (i !== 2 && i !== 5)
        on(k, a, b, (w) => k.box(0, eaves - 0.02, 0.07, w + 0.1, 0.11, 0.16, 'metal:#3b3b3a'))
    })
    // The two ridges meet over the inner corner.
    const up = ([x, z]: Vec2, y = eaves): P3 => [x, y, z]
    const west = up([-0.42, -1.36], top),
      meet = up([22.2, -2.1], top),
      south = up([24.72, 8.52], top)
    const [a, b, c, d, e, f] = ring.map((q) => up(q))
    for (const slope of [
      [a, b, meet, west],
      [b, c, south, meet],
      [d, e, meet, south],
      [e, f, west, meet],
    ])
      sheet(k, slope, slate)
    sheet(k, [c, d, south], brick)
    sheet(k, [f, a, west], brick)
    k.rod(...west, ...meet, 0.07, slate, 6)
    k.rod(...meet, ...south, 0.07, slate, 6)

    const style = { frame: white, sill: '#e4e2da' }
    on(k, ring[0], ring[1], () => {
      houseDoor(k, -7.2, step(k, site), '#33453a', white)
      for (const x of [-9.2, -4.8, -1.8, 1.2, 4.2]) glazed(k, x, 0.95, 1.2, 1.15, { ...style, lights: 2 })
      glazed(k, 7.6, 0.1, 1.7, 2.05, { ...style, lights: 2 })
    })
    on(k, ring[1], ring[2], () => {
      glazed(k, -2.4, 0.95, 1.2, 1.15, { ...style, lights: 2 })
      glazed(k, 1, 0.1, 1.7, 2.05, { ...style, lights: 2 })
    })
    on(k, ring[2], ring[3], () => glazed(k, 0, 0.95, 1.2, 1.15, { ...style, lights: 2 }))
    on(k, ring[5], ring[0], () => glazed(k, 0, 1.1, 0.8, 1, { ...style, lights: 1 }))
  })
}
