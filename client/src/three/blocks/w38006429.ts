import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import {
  bar,
  beam,
  cascade,
  curtain,
  dull,
  face,
  quad,
  reach,
  sheet,
  slopeAt,
  tiers,
  white,
  zinc,
  type Curtain,
  type Point,
  type Zone,
} from '../regional/seeleyGlazing'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// History Faculty and Seeley Library, James Stirling, 1964–8. Six glazed
// office floors form an L. The reading room fills its inside corner under a
// tiered glass roof. Shown as it stood between 2008 and 2018, after the
// tile cladding was replaced by red facing brick and before the present
// refurbishment.
// https://britishlistedbuildings.co.uk/101380217-history-faculty-building-cambridge-newnham-ward
// South-east, north-east, north-west and south-west views, 20 July 2010:
// https://commons.wikimedia.org/wiki/File:James_stirling%2C_cambridge_university_history_faculty_building%2C_1964-1967_%284934612209%29.jpg
// https://commons.wikimedia.org/wiki/File:James_stirling%2C_cambridge_university_history_faculty_building%2C_1964-1967_%284928152576%29.jpg
// https://commons.wikimedia.org/wiki/File:James_stirling%2C_cambridge_university_history_faculty_building%2C_1964-1967_%284937533944%29.jpg
// https://commons.wikimedia.org/wiki/File:James_stirling%2C_cambridge_university_history_faculty_building%2C_1964-1967_%284941927123%29.jpg
//
// Work in the building's own axes, with U east and V south of the mapped
// north-west corner. Roof levels follow the 2022 surface survey. The mapped
// outline misses five metres at that corner, so the upper floors sail over
// open ground there and every ground storey wall stays inside the outline.
const origin: Vec2 = [-626.4, 232.9],
  turn = 0.11233
const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
const toMap = ([u, v]: Vec2): Vec2 => [origin[0] + u * cos + v * sin, origin[1] - u * sin + v * cos]
const toPlan = ([x, z]: Vec2): Vec2 => [
  (x - origin[0]) * cos - (z - origin[1]) * sin,
  (x - origin[0]) * sin + (z - origin[1]) * cos,
]

const brick = 'stock:#ee9480',
  tile = 'stock:#f29f89',
  coping = 'stone:#b48f80',
  paving = 'flags:#cf9f92',
  grey = 'flags:#8b8e91',
  felt = 'matte:#6f716e',
  soffit = 'matte:#b4afa3'
const both = [-1, 1]

// West and north faces of the three outer planes, stepping in by 1.1 m.
const west = 2.3,
  north = -5.2,
  step = 1.1
const south = 19.2,
  east = 27.5
// Inside corner of the L and the outer ends of the two stair prisms.
const inner: Vec2 = [10.9, 3.6],
  prismS = 20.6,
  prismE = 29.3
const top = 19.4,
  eaves = 18,
  pitch = 2.2
const deck = 1.55,
  parapet = 5.3,
  roofWalk = 4.05

const low: Zone[] = [
  [3.35, 3.72, 'sill'],
  [3.72, 5.85, 'window'],
  [5.85, 6.6, 'spandrel'],
  [6.6, 9.1, 'window'],
  [9.1, 9.85, 'spandrel'],
  [9.85, 11.1, 'window'],
]
const middle: Zone[] = [
  [11.24, 11.95, 'spandrel'],
  [11.95, 13.42, 'window'],
  [13.42, 13.66, 'slot'],
]
const upper: Zone[] = [
  [13.79, 14.45, 'spandrel'],
  [14.45, 16.3, 'window'],
  [16.3, 17.05, 'spandrel'],
  [17.05, 19.02, 'window'],
  [19.02, 19.33, 'slot'],
]
const inside: Zone[] = [
  [roofWalk, 5.05, 'window'],
  [5.05, 5.65, 'spandrel'],
  [5.65, 7.8, 'window'],
  [7.8, 8.4, 'spandrel'],
  [8.4, 10.55, 'window'],
  [10.55, 11.15, 'spandrel'],
  [11.15, 13.3, 'window'],
  [13.3, 13.9, 'spandrel'],
  [13.9, 16.05, 'window'],
  [16.05, 16.65, 'spandrel'],
  [16.65, eaves, 'window'],
]

function flat(k: Kit, u0: number, u1: number, v0: number, v1: number, y: number, finish: string) {
  quad(k, [u0, y, v1], [u1, y, v1], [u1, y, v0], [u0, y, v0], finish)
}

/** Brickwork in wall space with a coping along the top. */
function masonry(k: Kit, w: number, y0: number, y1: number, finish = brick, thick = 0.3) {
  k.box(0, (y0 + y1) / 2, -thick / 2, w, y1 - y0, thick, finish)
  k.box(0, y1 + 0.05, -thick / 2, w + 0.06, 0.12, thick + 0.1, coping)
}

/** Three white tubes on posts, following the feet of the posts. */
function rails(k: Kit, points: Point[], ends = true) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]]
    const run = Math.hypot(b[0] - a[0], b[2] - a[2])
    const bays = Math.max(1, Math.round(run / 2.3))
    for (const [y, r] of [
      [0.36, 0.022],
      [0.72, 0.022],
      [1.08, 0.032],
    ])
      k.rod(a[0], a[1] + y, a[2], b[0], b[1] + y, b[2], r, white, 6)
    for (let j = i === 1 && ends ? 0 : 1; j <= bays; j++) {
      if (j === bays && i === points.length - 1 && !ends) continue
      const t = j / bays
      const [x, y, z] = [0, 1, 2].map((n) => a[n] + (b[n] - a[n]) * t)
      k.cyl(x, y + 0.54, z, 0.026, 0.026, 1.08, white, 6)
      k.cyl(x, y + 0.03, z, 0.05, 0.055, 0.06, 'metal:#6f716f', 6)
    }
  }
}

/** Solid steps rising from a to b, with their nosings across the flight. */
function flight(k: Kit, a: Point, b: Point, width: number, count: number, foot: number) {
  const run = Math.hypot(b[0] - a[0], b[2] - a[2]) / count
  face(k, [a[0], a[2]], [b[0], b[2]], (w) => {
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * run - w / 2,
        y = a[1] + ((b[1] - a[1]) * (i + 1)) / count
      k.box(x, (foot + y) / 2 - 0.03, 0, run, y - foot - 0.06, width, brick)
      k.box(x - 0.01, y - 0.03, 0, run + 0.03, 0.06, width + 0.03, paving)
    }
  })
}

/** The outer brick ends step in with the floors, each on a sloping shoulder. */
function endWall(k: Kit, w: number, side: 1 | -1, foot: number) {
  const x = (d: number) => side * (w / 2 - d)
  const area = (a: number, y0: number, b: number, y1: number, c?: number) => {
    const [l, r] = side > 0 ? [-w / 2, x(a)] : [x(a), w / 2]
    sheet(k, l, r, y0, y1, 0, brick)
    if (c === undefined) return
    // Shoulder from the outer edge up to the face of the next stage.
    const p: Point = [x(a), y1, 0],
      q: Point = [x(b), y1, 0],
      t: Point = [x(b), c, 0]
    if (side > 0) k.tri(q, p, t, brick)
    else k.tri(p, q, t, brick)
    beam(k, [p[0] + side * 0.05, p[1], -0.12], [t[0], t[1], -0.12], 0.36, 0.1, coping)
    k.box((q[0] + (side * -w) / 2) / 2, y1 + 0.01, 0.002, Math.abs(q[0] + (side * w) / 2), 0.006, 0.004, brick)
  }
  area(0.4, foot, 0.4 + step, 11, 11.5)
  area(0.4 + step, 11, 0.4 + 2 * step, 13.6, 14.1)
  area(0.4 + 2 * step, 13.6, 0, 19.55)
  // A leaded strip closes the end of each glass wall against the brick.
  for (const [n, y0, y1] of [
    [0, foot, 11.2],
    [1, 11.2, 13.75],
    [2, 13.75, top],
  ]) {
    const a = x(n * step),
      b = x(n * step + 0.42)
    k.box((a + b) / 2, (y0 + y1) / 2, -0.07, 0.42, y1 - y0, 0.14, zinc)
  }
  const reachX = w - 0.4 - 2 * step
  k.box((-side * (w - reachX)) / 2, 19.6, -0.12, reachX + 0.1, 0.11, 0.42, coping)
}

function offices(k: Kit, foot: (a: Vec2, b: Vec2) => number) {
  const towers: [number, number] = [6.2, 13.4]
  const planes: [number, Zone[], number][] = [
    [0, low, 11.2],
    [1, middle, 13.75],
    [2, upper, top],
  ]
  for (const [n, zones, ledge] of planes) {
    const u = west + n * step,
      v = north + n * step
    face(k, [u, v], [u, south], (w) => curtain(k, w, { zones, seed: 3 + n * 5, casements: true }))
    face(k, [east - 0.02, v], [u, v], (w) => {
      const hide = towers.map((t) => (east - 0.02 + u) / 2 - t)
      const settings: Curtain = { zones, seed: 11 + n * 7, casements: true, hidden: [[hide[1], hide[0]]] }
      curtain(k, w, settings)
    })
    // The bright corner post runs down to the soffit on the lowest stage.
    const post = n ? zones[0][0] : 2.75
    k.box(u, (post + ledge) / 2, v, 0.16, ledge - post, 0.16, bar)
    if (n === 2) continue
    flat(k, u, u + step, v, south, ledge, felt)
    flat(k, u + step, east, v, v + step, ledge, felt)
    beam(k, [u, ledge, v], [u, ledge, south], 0.24, 0.07, dull)
    beam(k, [u, ledge, v], [east, ledge, v], 0.24, 0.07, dull)
  }
  // Blades stand out over three pairs of bays on the west face.
  for (const v of [6.9, 12.3, 17.6])
    for (const [y, count] of [
      [3.8, 12],
      [6.7, 13],
    ])
      for (let i = 0; i < count; i++)
        k.box(west - 0.2, y + i * 0.17, v, 0.26, 0.02, 1.36, 'metal:#8e9698', 0, 0, 0.5)

  // Glazed skirt and soffit over the open corner of the site.
  const under = 2.75
  face(k, [west, north], [west, 0], (w) => {
    sheet(k, -w / 2, w / 2, under, 3.35, 0, 'glass:#8d8a7c')
    for (let i = 0; i <= 7; i++) k.box((i / 7 - 0.5) * w, (under + 3.35) / 2, 0.06, 0.05, 0.6, 0.13, bar)
    k.box(0, under, 0.03, w, 0.1, 0.18, bar)
  })
  face(k, [6.1, north], [west, north], (w) => {
    sheet(k, -w / 2, w / 2, under, 3.35, 0, 'glass:#8d8a7c')
    for (let i = 0; i <= 5; i++) k.box((i / 5 - 0.5) * w, (under + 3.35) / 2, 0.06, 0.05, 0.6, 0.13, bar)
    k.box(0, under, 0.03, w, 0.1, 0.18, bar)
  })
  k.box((west + 5.9) / 2, under + 0.03, north / 2, 5.9 - west, 0.06, -north, soffit)
  k.cyl(west + 0.14, under / 2 - 0.1, north + 0.14, 0.09, 0.09, under + 0.2, 'enamel:#d9dad4', 12)
  // Below the offices the north wall stands on the deck.
  face(k, [east, north], [13.4, north], (w) => sheet(k, -w / 2, w / 2, deck - 0.1, 3.35, 0, brick))

  // Flat roof over the outer half, then a glazed slope over the corridors.
  const [U, V] = inner
  const u0 = west + 2 * step,
    v0 = north + 2 * step,
    flatU = U - pitch,
    flatV = V - pitch
  flat(k, u0, flatU, v0, south, top, felt)
  flat(k, 7.65, flatU, south, prismS, top, felt)
  flat(k, flatU, east, v0, flatV, top, felt)
  flat(k, east, prismE, 0.3, flatV, top, felt)
  const glass = 'metal:#93a9ae'
  quad(k, [U, eaves, prismS], [U, eaves, V], [flatU, top, flatV], [flatU, top, prismS], glass)
  quad(k, [U, eaves, V], [prismE, eaves, V], [prismE, top, flatV], [flatU, top, flatV], glass)
  for (let i = 0; i <= 22; i++) {
    const v = prismS - (i * (prismS - V)) / 22,
      t = Math.min(1, 1 + (v - V) / pitch)
    beam(k, [U, eaves + 0.03, v], [U - pitch * t, eaves + (top - eaves) * t + 0.03, v], 0.05, 0.05, bar)
    const u = prismE - (i * (prismE - U)) / 22
    beam(k, [u, eaves + 0.03, V], [u, top + 0.03, flatV], 0.05, 0.05, bar)
  }
  beam(k, [U, eaves, prismS], [U, eaves, V], 0.16, 0.12, bar)
  beam(k, [U, eaves, V], [prismE, eaves, V], 0.16, 0.12, bar)
  beam(k, [U, eaves + 0.04, V], [flatU, top + 0.04, flatV], 0.14, 0.05, dull)
  beam(k, [flatU, top, flatV], [flatU, top, prismS], 0.16, 0.08, dull)
  beam(k, [flatU, top, flatV], [prismE, top, flatV], 0.16, 0.08, dull)
  beam(k, [u0, top, v0], [u0, top, south], 0.3, 0.12, dull)
  beam(k, [u0, top, v0], [6.1, top, v0], 0.3, 0.12, dull)
  beam(k, [13.5, top, v0], [east, top, v0], 0.3, 0.12, dull)

  // Plain glass faces to the reading room, clipped by its roof.
  const clear = 2.85
  const clip = (d: number) => Math.max(roofWalk, slopeAt(d) - 0.2)
  face(k, [U, prismS - clear], [U, V], (w) =>
    curtain(k, w, { zones: inside, pitch: 0.75, seed: 29, foot: (x) => clip(w / 2 - x) })
  )
  face(k, [U, V], [prismE - clear, V], (w) =>
    curtain(k, w, { zones: inside, pitch: 0.75, seed: 41, foot: (x) => clip(x + w / 2) })
  )

  // Blank end walls, both seen from the footways.
  const s = foot([0.27, 21.67], [8.73, 21.62])
  face(k, [west, south], [7.65, south], (w) => endWall(k, w, -1, s))
  face(k, [east, 0.3], [east, north], (w) => endWall(k, w, 1, deck - 0.1))
  prism(k, [7.65, prismS], [U, prismS], [U, prismS - clear], [7.65, south], s, true)
  prism(k, [prismE, V], [prismE, 0.3], [prismE - clear, V], [east, 0.3], deck - 0.1, false)
}

/** Escape stair behind glass, turning the inside end of each wing. */
function prism(k: Kit, a: Vec2, b: Vec2, back: Vec2, notch: Vec2, foot: number, southern: boolean) {
  const pier = 0.42,
    sill = 5.1
  const pane = 'plateGlass:#a9bcc0',
    plaster = 'matte:#a3a49d'
  const levels = [5.1, 7.85, 10.6, 13.35, 16.1]
  face(k, a, b, (w) => {
    // The brick pier is at the outer end of each face.
    const m = southern ? 1 : -1
    const at = (d: number) => m * (d - w / 2)
    const rect = (d0: number, d1: number, y0: number, y1: number, z: number, finish: string) =>
      sheet(k, Math.min(at(d0), at(d1)), Math.max(at(d0), at(d1)), y0, y1, z, finish)
    rect(0, pier, foot, 19.55, 0, brick)
    k.box(at(pier / 2), 19.6, -0.12, pier + 0.06, 0.11, 0.42, coping)
    k.box(at(pier), (sill + 19.55) / 2, -0.15, 0.02, 19.55 - sill, 0.3, brick)
    rect(pier, w, foot, sill - 0.12, 0, brick)
    k.box(at((pier + w) / 2), sill - 0.06, -0.08, w - pier, 0.12, 0.34, coping)
    // The glass follows the slope of the corridor roof.
    const crown = (d: number) => Math.min(top, eaves + ((top - eaves) * (w - d)) / pitch)
    const ends = [pier, w - pitch, w]
    for (let i = 1; i < ends.length; i++) {
      const [d, e] = [ends[i - 1], ends[i]]
      const ring: Point[] = [
        [at(d), sill, -0.06],
        [at(e), sill, -0.06],
        [at(e), crown(e), -0.06],
        [at(d), crown(d), -0.06],
      ]
      if (southern) quad(k, ring[0], ring[1], ring[2], ring[3], pane)
      else quad(k, ring[1], ring[0], ring[3], ring[2], pane)
      beam(k, [at(d), crown(d), -0.02], [at(e), crown(e), -0.02], 0.16, 0.1, bar)
    }
    for (let i = 0; i <= 3; i++) {
      const d = pier + ((w - pier) * i) / 3
      const wide = i === 3 ? 0.13 : 0.06
      k.box(at(d - (i === 3 ? 0.05 : 0)), (sill + crown(d)) / 2, 0, wide, crown(d) - sill, wide * 1.4, bar)
    }
    for (const y of levels) k.box(at((pier + w) / 2), y, -0.01, w - pier, 0.06, 0.09, bar)
    // Landings, flights and coloured rails stand well behind the glass.
    rect(pier, w, sill, 18, -2.75, plaster)
    levels.forEach((y, i) => {
      k.box(at((pier + w) / 2), y + 0.62, -0.95, w - pier - 0.14, 0.34, 1.1, 'matte:#b9b09a')
      for (const r of [0.42, 0.72, 1.02])
        k.rod(at(pier + 0.1), y + 0.79 + r, -0.36, at(w - 0.12), y + 0.79 + r, -0.36, 0.022, '#b98583', 6)
      if (i === levels.length - 1) return
      const [p, q] = i % 2 ? [pier + 0.2, w - 0.3] : [w - 0.3, pier + 0.2]
      beam(k, [at(p), y + 0.7, -2.1], [at(q), y + 0.7 + 2.75, -2.1], 1, 0.2, 'matte:#a89f8c')
      beam(k, [at(p), y + 1.6, -1.58], [at(q), y + 1.6 + 2.75, -1.58], 0.04, 0.04, '#b98583')
    })
  })
  // The glazed return is flush with the inside wall of the wing.
  const [r0, r1]: [Vec2, Vec2] = southern ? [b, back] : [back, a]
  face(k, r0, r1, (w) => {
    sheet(k, -w / 2, w / 2, roofWalk, 5, 0, 'glass:#8d9695')
    sheet(k, -w / 2, w / 2, 5, eaves, -0.03, pane)
    sheet(k, -w / 2, w / 2, 5, eaves, -2.4, plaster)
    for (let i = 0; i <= 4; i++)
      k.box((i / 4 - 0.5) * w, (roofWalk + eaves) / 2, 0.05, 0.05, eaves - roofWalk, 0.12, bar)
    for (const y of [5.05, 5.65, 7.8, 8.4, 10.55, 11.15, 13.3, 13.9, 16.05, 16.65])
      k.box(0, y, 0.045, w, 0.055, 0.12, bar)
  })
  k.box(
    southern ? b[0] : a[0],
    (roofWalk + eaves) / 2,
    southern ? b[1] : a[1],
    0.18,
    eaves - roofWalk,
    0.18,
    white
  )
  // The flank faces the head of the outside stairs. Its white door is ajar
  // in the 2010 view, but keep it shut here.
  const [p, q]: [Vec2, Vec2] = southern ? [notch, a] : [b, notch]
  face(k, p, q, (w) => {
    sheet(k, -w / 2, w / 2, foot, 19.55, 0, brick)
    k.box(0, 19.6, -0.12, w + 0.1, 0.11, 0.42, coping)
    const y = 4
    k.box(0, y + 1.08, 0.02, 1, 2.16, 0.09, 'enamel:#d7d9d4')
    k.box(0, y + 1.1, 0.05, 0.8, 1.98, 0.05, 'glass:#4f6068')
    k.box(0, y + 1.02, 0.085, 0.8, 0.06, 0.03, 'enamel:#d7d9d4')
    k.box(0, y + 2.52, 0.09, 0.46, 0.13, 0.16, '#d8d5c8')
  })
}

function towers(k: Kit, foot: number) {
  const back = north + 2 * step,
    front = -8.9,
    cut = 0.56
  for (const [u0, u1, base, side] of [
    [6.1, 8.9, foot, 1],
    [10.7, 13.5, deck - 0.1, -1],
  ]) {
    const plan: Vec2[] =
      side > 0
        ? [
            [u0, back],
            [u1, back],
            [u1, front + cut],
            [u1 - cut, front],
            [u0, front],
          ]
        : [
            [u0, back],
            [u1, back],
            [u1, front],
            [u0 + cut, front],
            [u0, front + cut],
          ]
    plan.forEach((a, i) => {
      const b = plan[(i + 1) % plan.length]
      face(k, a, b, (w) => {
        sheet(k, -w / 2, w / 2, i ? base : top, 19.8, 0, brick)
        k.box(0, 19.84, -0.1, w + 0.1, 0.11, 0.32, coping)
        // Movement joints cross both shafts at two levels.
        for (const y of [9.2, 15.3]) if (i) k.box(0, y, 0, w, 0.03, 0.012, 'matte:#6e3c30')
      })
    })
    for (let i = 2; i < plan.length; i++) {
      const p = ([u, v]: Vec2): Point => [u, 19.8, v]
      k.tri(p(plan[0]), p(plan[i - 1]), p(plan[i]), felt)
    }
  }
  // The lift lobbies light the slot between the shafts.
  face(k, [10.7, -8.15], [8.9, -8.15], (w) => {
    sheet(k, -w / 2, w / 2, deck, top, 0, 'glass:#5b6c72')
    for (const x of [-w / 2 + 0.04, 0, w / 2 - 0.04])
      k.box(x, (deck + top) / 2, 0.04, 0.07, top - deck, 0.1, bar)
    for (let y = 3.8; y < 19; y += 2.75) {
      k.box(0, y, 0.035, w, 0.07, 0.1, bar)
      k.box(0, y + 0.42, 0.012, w - 0.1, 0.5, 0.02, 'enamel:#b4766c')
    }
    k.box(0, top, -0.05, w, 0.12, 0.3, bar)
  })
  flat(k, 8.9, 10.7, -8.15, back, top, felt)
  // Paired floodlights on the east shaft.
  for (const u of [12.7, 13.1]) k.box(u, 5.75, front - 0.12, 0.26, 0.2, 0.24, '#d6a93f')
}

// The folded screen over the entrance has a broad pale edge. Take its
// corners from the 20 July 2010 view and keep the tiles in flat panels.
function canopy(k: Kit) {
  const front = -11.3,
    fold = -9.1,
    u = 3.9
  const lead = 'enamel:#c9d0d1'
  k.box((u + 6.1) / 2, 2.35, (front + north) / 2, 6.1 - u, 0.38, north - front, tile)
  for (const [a, b] of [
    [
      [u, front],
      [u, north],
    ],
    [
      [u, front],
      [6.1, front],
    ],
  ] as [Vec2, Vec2][])
    beam(k, [a[0], 2.55, a[1]], [b[0], 2.55, b[1]], 0.12, 0.05, lead)
  const y0 = 2.54,
    y1 = 5.15
  // West panel with its raking edge, then the folded back panel.
  const west: Point[] = [
    [u, y0, front],
    [u, y0, -7.7],
    [u, y1, fold],
    [u, y1, front],
  ]
  const uv = west.map(([, y, v]): Vec2 => [v, y])
  quad(k, west[0], west[1], west[2], west[3], tile, uv)
  const back = west.map(([x, y, v]): Point => [x + 0.24, y, v])
  quad(k, back[3], back[2], back[1], back[0], tile, [uv[3], uv[2], uv[1], uv[0]])
  const p: Point = [5.45, y0, north - 0.06],
    q: Point = [5.45, 7.7, north - 0.24]
  quad(k, west[1], p, q, west[2], tile, [
    [0, y0],
    [2.95, y0],
    [2.95, 7.7],
    [-0.8, y1],
  ])
  quad(k, west[2], [q[0], y1, q[2]], [6.1, y1, q[2]], [6.1, y1, fold], 'metal:#8b9091')
  for (const [a, b] of [
    [west[1], west[2]],
    [west[2], q],
    [q, p],
  ])
    beam(k, a, b, 0.3, 0.26, lead)
  beam(k, west[3], west[2], 0.3, 0.07, lead)
  beam(k, west[3], [6.1, y1, front], 0.3, 0.07, lead)
  // A short roof covers the way through at the head of the ramp.
  k.box((u + 6.1) / 2, y1 - 0.22, (front + fold) / 2, 6.1 - u, 0.4, fold - front, tile)
  k.box(u + 0.12, (y0 + y1) / 2, front + 0.12, 0.24, y1 - y0, 0.24, tile)
  for (const du of [0.8, 1.6]) k.cyl(u + du, y1 - 0.43, front + 1.1, 0.11, 0.11, 0.03, '#ece6d2', 12)
}

function lattice(k: Kit) {
  // Window cleaning cradle parked on the west roof.
  const a: Point = [10.1, 18.75, 12.4],
    b: Point = [10.6, 18.6, 5.2]
  const at = (t: number, du: number, y: number): Point => [
    a[0] + (b[0] - a[0]) * t + du,
    a[1] + (b[1] - a[1]) * t + y + 0.5 * Math.sin(Math.PI * t),
    a[2] + (b[2] - a[2]) * t,
  ]
  const iron = 'metal:#4a4d4f'
  for (let i = 0; i < 8; i++) {
    const [t, s] = [i / 8, (i + 1) / 8]
    for (const [du, y] of [
      [-0.2, 0],
      [0.2, 0],
      [0, 0.36],
    ])
      beam(k, at(t, du, y), at(s, du, y), 0.05, 0.05, iron)
    beam(k, at(t, i % 2 ? 0.2 : -0.2, 0), at(s, 0, 0.36), 0.035, 0.035, iron)
    beam(k, at(t, 0.2, 0), at(t, -0.2, 0), 0.035, 0.035, iron)
  }
  for (const t of [0.1, 0.5]) k.box(at(t, 0, 0)[0] - 0.8, 19.6, at(t, 0, 0)[2], 1.1, 0.34, 0.5, 'metal:#8b9091')
}

/** Keep a line parallel to the library wall, meeting it square at the ends. */
function inset(line: Vec2[], d: number): Vec2[] {
  const n = line.slice(1).map((b, i): Vec2 => {
    const a = line[i],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / w, -(b[0] - a[0]) / w]
  })
  return line.map(([u, v], i) => {
    const a = n[Math.max(0, i - 1)],
      b = n[Math.min(n.length - 1, i)]
    const s = d / (1 + a[0] * b[0] + a[1] * b[1])
    return [u + (a[0] + b[0]) * s, v + (a[1] + b[1]) * s]
  })
}

function library(k: Kit, plan: Vec2[], foot: (a: Vec2, b: Vec2) => number) {
  const band = 3.45,
    sill = 0.36
  const line = [plan[2], plan[3], plan[4], plan[5]]
  const along = (d: number, paint: (w: number, side: number) => void) => {
    const p = inset(line, d)
    // Keep the rooms inside the thickness of the blank returns.
    if (d > 0.5) {
      p[0][0] += 0.32
      p[3][1] += 0.32
    }
    for (let i = 1; i < p.length; i++) face(k, p[i - 1], p[i], (w) => paint(w, i - 1))
  }
  const feet = line.slice(1).map((b, i) => foot(line[i], b))
  along(0, (w, i) => {
    masonry(k, w, band, parapet)
    k.box(0, (feet[i] + sill) / 2, -0.17, w, sill - feet[i], 0.2, brick)
    k.box(0, sill + 0.02, -0.18, w, 0.07, 0.3, coping)
  })
  // One transparent sheet, with the gallery and shelves in real depth.
  along(0.16, (w) => {
    const h = band - sill
    k.box(0, sill + h / 2, 0, w, h, 0.02, 'plateGlass:#8fa3a6')
    const bays = Math.round(w / 0.723)
    for (let i = 0; i <= bays; i++) {
      const end = i === 0 || i === bays
      k.box((i / bays - 0.5) * w, sill + h / 2, 0.06, end ? 0.11 : 0.055, h, 0.12, bar)
    }
    for (const y of [sill + 0.05, 0.98, 2.72, band - 0.03]) k.box(0, y, 0.04, w, 0.05, 0.08, bar)
    for (let i = 0; i < 4; i++) k.box(0, 2.85 + i * 0.165, 0.03, w, 0.01, 0.14, 'metal:#76837f', 0.62)
  })
  along(1.35, (w) => {
    k.box(0, 1.16, -0.06, w, 0.4, 0.12, 'plaster:#c3cbc2')
    k.box(0, 1.4, -0.62, w, 0.06, 1.3, 'matte:#77705f')
    for (const y of [1.78, 2.12]) k.rod(-w / 2, y, -0.05, w / 2, y, -0.05, 0.016, white, 6)
  })
  along(0.95, (w) => {
    const count = Math.round(w / 4.4)
    for (let i = 0; i < count; i++)
      k.cyl(((i + 0.5) / count - 0.5) * w, (sill + band) / 2, 0, 0.14, 0.14, band - sill, 'matte:#7d807a', 12)
    for (let i = 0; i < count; i++)
      k.box(((i + 0.5) / count - 0.5) * w + 0.9, 3.36, -0.5, 1.3, 0.04, 0.07, '!#d8cfae')
  })
  along(2.7, (w) => {
    sheet(k, -w / 2, w / 2, sill, band, 0, 'matte:#35322b')
    const count = Math.floor(w / 1.5)
    for (let i = 0; i < count; i++)
      for (const [y, h] of [
        [0.36, 0.95],
        [1.43, 1.6],
      ]) {
        const tone = (i * 7 + Math.round(y * 10)) % 4
        k.box(
          ((i + 0.5) / count - 0.5) * w,
          y + h / 2,
          0.16,
          0.95,
          h,
          0.3,
          'matte:#' + ['4b382a', '574130', '433428', '504539'][tone]
        )
      }
  })
  const [p, q] = [inset(line, 0.12), inset(line, 2.75)]
  for (let i = 1; i < p.length; i++) {
    const at = ([u, v]: Vec2, y: number): Point => [u, y, v]
    quad(k, at(p[i - 1], sill), at(p[i], sill), at(q[i], sill), at(q[i - 1], sill), 'matte:#4f3e2d')
    quad(k, at(q[i - 1], band), at(q[i], band), at(p[i], band), at(p[i - 1], band), soffit)
  }

  // Blank returns to the bicycle court and the podium, each with a downpipe.
  const flank = foot(plan[1], plan[2])
  face(k, plan[1], plan[2], (w) => {
    masonry(k, w, flank, parapet)
    pipe(k, -w / 2 + 4.1, 3.5, flank)
  })
  const yard = foot(plan[5], plan[6])
  face(k, plan[5], plan[6], (w) => {
    masonry(k, w, yard, parapet)
    pipe(k, 0.5, 3.8, yard)
  })
  // Walkway behind the parapet, then the glass roof.
  const deckRing: Point[] = [
    [inner[0], roofWalk, plan[2][1] - 0.1],
    [plan[3][0], roofWalk, plan[3][1] - 0.1],
    [plan[4][0] - 0.1, roofWalk, plan[4][1]],
    [plan[5][0] - 0.1, roofWalk, plan[5][1] + 0.15],
  ]
  const corner: Point = [inner[0], roofWalk, inner[1]]
  for (let i = 1; i < deckRing.length; i++) k.tri(corner, deckRing[i - 1], deckRing[i], felt)
  // Follow the slight skew of the west flank and meet the head of its stair.
  const [n, f] = [plan[1], plan[2]]
  flat(k, n[0], inner[0], prismS, n[1], roofWalk, felt)
  quad(
    k,
    [f[0] + 0.15, roofWalk, f[1] - 0.1],
    [inner[0], roofWalk, f[1] - 0.1],
    [inner[0], roofWalk, n[1]],
    [n[0] + 0.15, roofWalk, n[1]],
    felt
  )
  k.at(inner[0], 0, inner[1], 0, () => {
    cascade(k)
    // The lowest slope runs past the glazed ends of both wings.
    const edge = reach(tiers[4])
    for (const [start, south] of [
      [prismS - inner[1], true],
      [prismE - inner[0], false],
    ] as const) {
      const p = (d: number, y: number): Point => (south ? [0, y, d] : [d, y, 0])
      const ring = [p(start, roofWalk), p(edge, roofWalk), p(edge, tiers[4].top), p(start, slopeAt(start))]
      if (south) quad(k, ring[0], ring[1], ring[2], ring[3], 'metal:#a4a8a6')
      else quad(k, ring[1], ring[0], ring[3], ring[2], 'metal:#a4a8a6')
    }
  })
}

function pipe(k: Kit, x: number, h: number, foot: number) {
  const red = 'enamel:#a8472f'
  k.cyl(x, (h + foot) / 2, 0.09, 0.055, 0.055, h - foot, red, 10)
  k.box(x, h, 0.05, 0.13, 0.13, 0.2, red)
  for (const y of [0.9, 2.3]) k.cyl(x, y, 0.09, 0.072, 0.072, 0.09, red, 10)
}

/** Ground storey of the west wing, with a glass roof leaning against it. */
function westWing(k: Kit, plan: Vec2[], foot: (a: Vec2, b: Vec2) => number) {
  const [a, b] = [plan[12], plan[0]]
  const f = foot(a, b),
    eave = 2.6,
    ridge = 3.32
  face(k, a, b, (w) => {
    masonry(k, w, f, eave - 0.1)
    k.box(0, eave + 0.02, 0.03, w + 0.06, 0.1, 0.16, 'metal:#8b9091')
  })
  quad(k, [a[0], eave, a[1]], [b[0], eave, b[1]], [west, ridge, b[1]], [west, ridge, a[1]], 'metal:#8a9ea4')
  for (let i = 0; i <= 30; i++) {
    const t = i / 30,
      v = a[1] + (b[1] - a[1]) * t
    beam(k, [a[0] + (b[0] - a[0]) * t, eave + 0.03, v], [west, ridge + 0.03, v], 0.05, 0.05, bar)
  }
  beam(k, [0.14 + 1.08, 2.99, a[1]], [0.14 + 1.08, 2.99, b[1]], 0.05, 0.05, dull)
  // Library entrance under the open corner, facing the canopy.
  const n = foot([5.7, 0], [0, 0])
  face(k, [5.7, 0], [0, 0], (w) => {
    const X = (u: number) => w / 2 - u
    sheet(k, X(5.7), X(4.55), n, 2.75, 0, brick)
    sheet(k, X(4.55), X(west), n, 2.75, -0.02, 'glass:#39464a')
    k.box((X(4.55) + X(west)) / 2, 0.05, 0.03, 4.55 - west, 0.1, 0.12, 'metal:#777b7a')
    for (const u of [4.55, 3.72, 2.89, west]) k.box(X(u), 1.35, 0.03, 0.09, 2.8, 0.12, bar)
    for (const y of [2.2, 2.7]) k.box((X(4.55) + X(west)) / 2, y, 0.03, 4.55 - west, 0.08, 0.12, bar)
    for (const s of both) k.box(X(3.72) + s * 0.13, 1.08, 0.1, 0.03, 0.62, 0.05, 'metal:#d0d3d1')
    gable(k, X, west, 0.32, n, eave, ridge, 1)
  })
  // A louvred glass door closes the south end.
  const s = foot(plan[0], plan[1])
  face(k, b, [west, b[1]], (w) => {
    const X = (u: number) => u - b[0] - w / 2
    gable(k, X, west, b[0] + 0.5, s, eave, ridge, -1)
    sheet(k, X(b[0]), X(b[0] + 0.5), s, eave, 0.01, brick)
    k.box(X(1.36), 1.08, 0.05, 0.05, 2.1, 0.06, bar)
    k.box(X(1.48), 1.06, 0.08, 0.05, 0.3, 0.06, 'metal:#d0d3d1')
    for (let i = 0; i < 9; i++) k.box(X(1.86), 0.42 + i * 0.19, 0.03, 0.78, 0.02, 0.1, bar, 0.6)
  })
  face(k, [west, b[1]], [west, south], (w) => sheet(k, -w / 2, w / 2, s, ridge, 0, brick))
}

/** Glass end of the lean-to between its eave and the taller office wall. */
function gable(
  k: Kit,
  X: (u: number) => number,
  high: number,
  lowU: number,
  foot: number,
  eave: number,
  ridge: number,
  side: 1 | -1
) {
  const y = (u: number) => eave + ((ridge - eave) * u) / high
  const p: Point[] = [
    [X(high), foot, 0],
    [X(lowU), foot, 0],
    [X(lowU), y(lowU), 0],
    [X(high), y(high), 0],
  ]
  const glass = 'glass:#3f4d51'
  if (side > 0) quad(k, p[0], p[1], p[2], p[3], glass)
  else quad(k, p[1], p[0], p[3], p[2], glass)
  for (const u of [lowU, (lowU + high) / 2, high])
    k.box(X(u), (foot + y(u)) / 2, 0.03, 0.09, y(u) - foot, 0.12, bar)
  for (const h of [0.08, 2.16]) k.box((X(high) + X(lowU)) / 2, h, 0.03, high - lowU, 0.09, 0.12, bar)
  beam(k, [X(0.05), y(0.05), 0.03], [X(high), y(high), 0.03], 0.18, 0.14, bar)
  if (side > 0) k.box(X(0.16), (foot + eave) / 2, 0.02, 0.32, eave - foot, 0.14, 'matte:#aaa79d')
}

function podium(k: Kit, plan: Vec2[], foot: (a: Vec2, b: Vec2) => number) {
  const edge = -19.5,
    ramp = 7.45,
    head = -11.2
  const stairU = 25.6,
    turnU = 28.7,
    turnV = -17.3,
    stairV = -15.3
  const slab = (u0: number, u1: number, v0: number, v1: number) =>
    k.box((u0 + u1) / 2, deck - 0.05, (v0 + v1) / 2, u1 - u0, 0.1, v1 - v0, paving)
  slab(ramp, stairU, edge - 0.2, north)
  slab(stairU, turnU, turnV, north)
  slab(turnU, 31, stairV, north)
  slab(east, 31.05, north, 3.7)
  slab(5.65, ramp, head, -8.8)
  slab(8.8, 10.8, -8.8, -8.1)

  // North face. A low strip lights the basement behind the planted moat.
  const n = foot(plan[7], plan[8])
  const line = (u: number): Vec2 => {
    const t = (u - plan[8][0]) / (plan[7][0] - plan[8][0])
    return [u, plan[8][1] + (plan[7][1] - plan[8][1]) * t]
  }
  const strip = (w: number, x0: number, x1: number, f: number) => {
    sheet(k, -w / 2, x0, f, deck - 0.02, 0, brick)
    sheet(k, x1, w / 2, f, deck - 0.02, 0, brick)
    sheet(k, x0, x1, f, 0.22, 0, brick)
    sheet(k, x0, x1, 0.22, 1.18, -0.12, 'glass:#59686b')
    sheet(k, x0, x1, 1.18, deck - 0.02, 0, coping)
    const bays = Math.round((x1 - x0) / 0.72)
    for (let i = 0; i <= bays; i++) k.box(x0 + ((x1 - x0) * i) / bays, 0.7, -0.05, 0.055, 0.96, 0.13, bar)
    for (const y of [0.24, 0.92, 1.17]) k.box((x0 + x1) / 2, y, -0.05, x1 - x0, 0.05, 0.13, bar)
    k.box(0, deck + 0.03, -0.14, w + 0.04, 0.16, 0.42, coping)
  }
  face(k, line(stairU), line(ramp + 0.28), (w) => strip(w, -w / 2 + 0.6, w / 2 - 1.5, n))
  const e = foot(plan[6], plan[7])
  const along = (v: number): Vec2 => {
    const t = (v - plan[7][1]) / (plan[6][1] - plan[7][1])
    return [plan[7][0] + (plan[6][0] - plan[7][0]) * t, v]
  }
  face(k, along(plan[6][1]), along(stairV), (w) => strip(w, w / 2 - 11.2, w / 2 - 0.45, e))

  // Broad steps wrap the north-east corner, wholly inside the outline.
  const tread = 0.317,
    rise = deck / 8
  for (let i = 1; i < 8; i++) {
    const y = deck - rise * i,
      out = tread * i
    const parts: [number, number, number, number][] = [
      [stairU, turnU + out, turnV - out, turnV - out + tread],
      [turnU + out - tread, turnU + out, turnV - out + tread, stairV],
    ]
    for (const [u0, u1, v0, v1] of parts) {
      k.box((u0 + u1) / 2, (y + n) / 2 - 0.03, (v0 + v1) / 2, u1 - u0, y - n - 0.06, v1 - v0, 'stock:#dd8a78')
      k.box((u0 + u1) / 2, y - 0.03, (v0 + v1) / 2, u1 - u0 + 0.02, 0.06, v1 - v0 + 0.02, paving)
    }
  }
  face(k, [turnU, turnV], [stairU, turnV], (w) => sheet(k, -w / 2, w / 2, n, deck - 0.1, 0, brick))
  face(k, [turnU, stairV], [turnU, turnV], (w) => sheet(k, -w / 2, w / 2, n, deck - 0.1, 0, brick))
  face(k, [stairU, turnV], [stairU, edge - 0.05], (w) => sheet(k, -w / 2, w / 2, n, deck, 0, brick))
  face(k, [31, stairV], [turnU, stairV], (w) => sheet(k, -w / 2, w / 2, n, deck, 0, brick))

  // Ramp from the north. The outline carries its low outer wall.
  const w0 = foot(plan[8], plan[9])
  const foot0 = 0.03,
    top0: Point = [5.62, foot0, -19.85],
    top1: Point = [5.68, deck, head]
  quad(k, top0, [ramp, foot0, -19.85], [ramp, deck, head], top1, paving, [
    [0, 0],
    [1.8, 0],
    [1.8, 8.8],
    [0, 8.8],
  ])
  face(k, [5.58, -19.85], [5.66, north], (w) => {
    const x = head + 19.85 - w / 2
    quad(k, [-w / 2, w0, 0], [x, w0, 0], [x, deck + 0.05, 0], [-w / 2, foot0 + 0.05, 0], brick)
    sheet(k, x, w / 2, w0, 2.16, 0, brick)
    beam(k, [-w / 2, foot0 + 0.1, -0.09], [x, deck + 0.1, -0.09], 0.34, 0.15, coping)
  })
  face(k, [5.66, north], [5.7, 0], (w) => sheet(k, -w / 2, w / 2, w0, 2.75, 0, brick))
  k.box(ramp + 0.14, (2.6 + n) / 2, (head - 19.8) / 2, 0.28, 2.6 - n, 19.8 + head, brick)
  k.box(ramp + 0.14, 2.67, (head - 19.8) / 2, 0.44, 0.15, 19.9 + head, coping)

  const lift = deck + 0.11
  rails(k, [
    [5.72, foot0 + 0.12, -19.7],
    [5.78, lift, head],
  ])
  rails(k, [
    [5.8, deck, front(0.1)],
    [5.8, deck, -9],
  ])
  rails(k, [
    [ramp + 0.5, lift, edge],
    [stairU + 0.05, lift, edge + 0.1],
    [stairU + 0.05, deck, turnV - 0.1],
  ])
  rails(k, [
    [stairU + 0.12, deck, turnV],
    [stairU + 0.12, 0, turnV - 2.25],
  ])
  rails(k, [
    [turnU, deck, stairV - 0.12],
    [turnU + 2.25, 0, stairV - 0.12],
  ])
  rails(k, [
    [30.85, lift, stairV + 0.1],
    [30.98, lift, -5.3],
    [31.02, lift, 2.5],
  ])
  function front(d: number) {
    return head + d
  }

  // Seminar room with canted sides and a deep red parapet.
  const room: Vec2[] = [
    [east + 0.02, north],
    [24.4, -8.4],
    [24.4, -14.3],
    [15.2, -14.3],
    [13.5, -7.9],
  ]
  for (let i = 1; i < room.length; i++)
    face(k, room[i - 1], room[i], (w) => {
      k.box(0, (deck + 2.55) / 2, -0.15, w, 2.55 - deck, 0.3, brick)
      k.box(0, 2.6, -0.1, w + 0.04, 0.1, 0.36, coping)
      sheet(k, -w / 2, w / 2, 2.62, 5.2, -0.08, 'glass:#5e6f74')
      const bays = Math.max(2, Math.round(w / 0.84))
      for (let j = 0; j <= bays; j++) {
        const x = (j / bays - 0.5) * w
        k.box(x, 3.92, -0.02, 0.08, 2.6, 0.14, bar)
        if (j === bays) continue
        // Opening casements in every second bay.
        const c = x + w / bays / 2
        if (j % 2)
          for (const s of both)
            k.box(c + s * (w / bays / 2 - 0.1), 3.9, -0.045, 0.06, 1.62, 0.05, 'enamel:#dfe2de')
      }
      for (const y of [2.68, 3.05, 4.74, 5.17]) k.box(0, y, -0.02, w, 0.07, 0.14, bar)
      k.box(0, 5.38, -0.08, w + 0.04, 0.36, 0.3, 'stone:#8d6a5d')
      k.box(0, 5.98, -0.02, w + 0.12, 0.84, 0.3, tile)
      k.box(0, 6.42, -0.04, w + 0.16, 0.07, 0.4, coping)
    })
  const p = ([u, v]: Vec2): Point => [u, 5.72, v]
  for (let i = 2; i < room.length; i++) k.tri(p(room[0]), p(room[i - 1]), p(room[i]), felt)
}

/** Escape stairs climb each end wall to a landing, a door and the roof walk. */
function escapeStairs(k: Kit, plan: Vec2[], foot: (a: Vec2, b: Vec2) => number) {
  const s = foot(plan[0], plan[1])
  const landing = 2.85,
    door = 4
  const mid = (south + 21.6) / 2
  k.box(2.52, (0.1 + s) / 2, mid, 0.5, 0.1 - s, 2.36, paving)
  flight(k, [2.75, 0.08, mid], [6.25, landing, mid], 2.36, 15, s)
  k.box(6.85, (landing + s) / 2, 21.09, 1.2, landing - s, 1.03, brick)
  k.box(6.85, landing - 0.03, 21.09, 1.24, 0.06, 1.06, paving)
  flight(k, [6.25, landing, 19.9], [7.1, door, 19.9], 1.36, 5, s)
  k.box(7.38, (door + s) / 2, 19.9, 0.56, door - s, 1.36, brick)
  k.box(7.38, door - 0.03, 19.9, 0.56, 0.06, 1.38, paving)
  flight(k, [7.45, landing, 21.09], [8.75, roofWalk + 0.06, 21.09], 1.03, 6, s)
  const side = 21.56
  rails(k, [
    [2.95, 0.12, side],
    [6.3, landing, side],
    [7.45, landing, side],
    [8.72, roofWalk + 0.1, side],
  ])
  rails(k, [
    [6.3, landing, 20.62],
    [7.1, door, 20.62],
    [7.6, door, 20.62],
  ])
  k.rod(2.9, 0.95, south + 0.08, 6.3, landing + 0.95, south + 0.08, 0.026, white, 6)
  for (const u of [3.3, 5.8])
    k.rod(u, 0.7 + (u - 2.9) * 0.83, south, u, 0.95 + (u - 2.9) * 0.83, south + 0.08, 0.018, white, 6)

  // The east stair rises south from the deck beside the podium edge.
  const wide = 30.9 - east
  flight(k, [east + wide / 2, deck, -5.05], [east + wide / 2, landing, -2.7], wide, 7, deck - 0.1)
  k.box(30.1, (landing + deck) / 2, -0.65, 1.6, landing - deck, 4.1, brick)
  k.box(30.1, landing - 0.03, -0.65, 1.63, 0.06, 4.1, paving)
  flight(k, [28.4, landing, -2.7], [28.4, door, -0.75], 1.8, 6, deck - 0.1)
  k.box(28.4, (door + deck) / 2, -0.22, 1.8, door - deck, 1.06, brick)
  k.box(28.4, door - 0.03, -0.22, 1.82, 0.06, 1.06, paving)
  flight(k, [30.1, landing, 1.4], [30.1, roofWalk + 0.06, 3.7], 1.6, 6, deck - 0.1)
  // Raking stone stringers stand proud of the brick below each flight.
  for (const [a, b] of [
    [
      [30.93, deck + 0.02, -5.1],
      [30.93, landing - 0.02, -2.65],
    ],
    [
      [30.93, landing - 0.02, -2.65],
      [30.93, landing - 0.02, 1.4],
    ],
    [
      [30.93, landing - 0.02, 1.4],
      [30.93, roofWalk + 0.02, 3.68],
    ],
    [
      [2.7, 0.1, 21.63],
      [6.25, landing - 0.02, 21.63],
    ],
    [
      [6.25, landing - 0.02, 21.63],
      [7.45, landing - 0.02, 21.63],
    ],
    [
      [7.45, landing - 0.02, 21.63],
      [8.74, roofWalk + 0.02, 21.63],
    ],
  ] as [Point, Point][])
    beam(k, a, b, 0.09, 0.27, coping)
  rails(k, [
    [30.82, deck + 0.1, -5],
    [30.82, landing, -2.7],
    [30.82, landing, 1.4],
    [30.82, roofWalk + 0.06, 3.6],
  ])
  rails(k, [
    [29.22, landing, -2.7],
    [29.22, door, -0.75],
    [29.22, door, 0.2],
  ])
  // Library wall behind the last flight, with a gap for the roof walk.
  face(k, [plan[6][0], plan[6][1]], [prismE, inner[1]], (w) => {
    sheet(k, -w / 2, w / 2, deck - 0.1, roofWalk, 0, brick)
    k.box(-w / 2 + 0.12, (parapet + roofWalk) / 2, -0.14, 0.24, parapet - roofWalk, 0.28, brick)
  })
}

/** Paved margins and rails within the unpaved strip around the building. */
function grounds(k: Kit, plan: Vec2[], level: number) {
  const at = ([u, v]: Vec2, lift = 0): Point => {
    const [x, z] = toMap([u, v])
    return [u, walkHeight(x, z) - level + lift, v]
  }
  const fence = (line: Vec2[]) => {
    const points: Point[] = []
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]]
      const bays = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.35))
      for (let j = i === 1 ? 0 : 1; j <= bays; j++) {
        const t = j / bays
        points.push(at([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]))
      }
    }
    rails(k, points)
  }
  const line = [plan[2], plan[3], plan[4], plan[5]]
  const outer = inset(line, -2.8),
    gutter = inset(line, -0.5)
  fence([
    [plan[2][0] - 0.1, outer[0][1] - 1.4],
    outer[0],
    outer[1],
    outer[2],
    [outer[3][0], 3.95],
    [38.1, 3.95],
  ])
  // North moat and its returns, clear of the footway to the ramp.
  fence([
    [8.2, -20.4],
    [8.2, -23.2],
    [25.2, -23.2],
    [25.2, -20.2],
  ])
  fence([
    [-1, 3.2],
    [-0.85, 21.4],
  ])
  terrain(k, () => {
    const y = -0.028
    const lay = (a: Vec2, b: Vec2, c: Vec2, d: Vec2, finish: string) =>
      quad(k, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], finish)
    for (let i = 1; i < line.length; i++) {
      lay(gutter[i - 1], gutter[i], line[i], line[i - 1], 'stock:#e08c78')
      lay(outer[i - 1], outer[i], gutter[i], gutter[i - 1], grey)
    }
    lay([5.7, -19.6], [28.1, -19.4], [28.1, -23.6], [5.7, -23.7], grey)
    // Bicycle court of granite setts in the south-west corner.
    lay([3.3, 34.9], [9.3, 34.9], [8.95, 21.6], [3.4, 21.6], 'setts:#8b8a86')
    lay([31, 3.7], [41.5, 3.7], [41.2, -19.3], [31, -19.4], grey)
  })
  bank(k, at([37, -3])[1] - 0.05)
  // Steel hoops for bicycles, as far as the court is mapped.
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 5; i++) {
      const u = 4.4 + row * 2.6,
        v = 24.4 + i * 1.9
      const [, h] = at([u, v])
      const steel = 'metal:#a3a7a7'
      for (const s of both) k.rod(u + s * 0.4, h - 0.05, v, u + s * 0.4, h + 0.78, v, 0.025, steel, 6)
      k.rod(u - 0.4, h + 0.78, v, u + 0.4, h + 0.78, v, 0.025, steel, 6)
    }
}

/**
 * An L-shaped bank shelters the passage east of the podium. The 2022 survey
 * gives its crest, foot and upright inner face. It stops at the mapped
 * library wall, about six metres short of the surveyed end.
 */
function bank(k: Kit, y: number) {
  const slab = 'flags:#a3a5a4'
  const crest = y + 1.3,
    run = 3
  const [W, C, N, S] = [32.4, 35.6, -8.7, 3.7]
  const pitch = Math.atan2(crest - y, run),
    length = Math.hypot(crest - y, run)
  const a: Point = [W, crest, N],
    b: Point = [C, crest, N],
    c: Point = [C, crest, S]
  const a0: Point = [W - 1, y, N - run],
    b0: Point = [C + run, y, N - run],
    c0: Point = [C + run, y, S]
  quad(k, b0, a0, a, b, slab, [
    [b0[0], 0],
    [a0[0], 0],
    [W, length],
    [C, length],
  ])
  quad(k, c0, b0, b, c, slab, [
    [S, 0],
    [b0[2], 0],
    [N, length],
    [S, length],
  ])
  // Upright brick faces to the passage, with a brick edging along the crest.
  quad(k, [W, y, N], [C, y, N], b, a, brick, [
    [W, y],
    [C, y],
    [C, crest],
    [W, crest],
  ])
  quad(k, [C, y, N], [C, y, S], c, b, brick, [
    [N, y],
    [S, y],
    [S, crest],
    [N, crest],
  ])
  k.tri(a0, [W, y, N], a, brick, [
    [N - run, y],
    [N, y],
    [N, crest],
  ])
  for (const [p, q] of [
    [a, b],
    [b, c],
    [a0, a],
  ])
    beam(k, p, q, 0.22, 0.07, tile)
  // Alternate columns of tiles are set half a course higher.
  const courses = 6,
    deep = length / courses,
    wide = 0.6
  const lay = (
    from: number,
    to: number,
    start: (t: number) => number,
    end: (t: number) => number,
    east: boolean
  ) => {
    const columns = Math.floor((to - from) / wide)
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < courses; j++) {
        const s = from + (i + 0.5) * wide,
          t = (j + (i % 2 ? 1 : 0.5)) / courses
        const [low, high] = [t - 0.5 / courses, t + 0.5 / courses]
        if (high > 1.001) continue
        if (s - wide / 2 < Math.max(start(low), start(high)) + 0.08) continue
        if (s + wide / 2 > Math.min(end(low), end(high)) - 0.08) continue
        const h = y + (crest - y) * t + 0.006,
          tilt = pitch - 0.06
        if (east) k.box(C + run * (1 - t), h, s, deep - 0.015, 0.05, wide - 0.015, slab, 0, 0, -tilt)
        else k.box(s, h, N - run * (1 - t), wide - 0.015, 0.05, deep - 0.015, slab, -tilt)
      }
  }
  lay(
    N - run,
    S,
    (t) => N - run * (1 - t),
    () => S + 0.08,
    true
  )
  lay(
    W - 1,
    C + run,
    (t) => W - 1 + t,
    (t) => C + run * (1 - t),
    false
  )
}

const model: BuildingDetail = {
  id: 'w38006429',
  name: 'History Faculty and Seeley Library',
  aliases: ['History Faculty', 'Seeley Historical Library', 'Seeley Library', 'Faculty of History'],
  view: [-578.4, 266.4, -593.6, 253.6, 8.4],
  wall: brick,
  roof: felt,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const level = foundationLevel(site)
    const plan = site.points.map(toPlan)
    const foot = (a: Vec2, b: Vec2) =>
      k.scope === 'building' ? -0.12 : wallProfile(toMap(a), toMap(b), level, -0.12).base
    k.at(origin[0], 0, origin[1], turn, () => {
      offices(k, foot)
      towers(k, foot(plan[8], plan[9]))
      canopy(k)
      lattice(k)
      library(k, plan, foot)
      westWing(k, plan, foot)
      podium(k, plan, foot)
      escapeStairs(k, plan, foot)
      if (k.scope !== 'building') grounds(k, plan, level)
    })
    return true
  },
}
export default model
