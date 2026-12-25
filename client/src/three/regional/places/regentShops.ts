import type { Feature, Vec2 } from '../../../geo'
import { opening, panel, sheet as quad, stroke, type Opening } from '../../blocks/botolphMasonry'
import { spray } from '../../blocks/planting'
import { sashWindow } from '../../blocks/sashWindow'
import { displayCase, shallowDisplay, type Display } from '../../blocks/shopDisplays'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { sheet, stack, type P3 } from '../placeParts'
import {
  arch,
  black,
  coping,
  deck,
  downpipe,
  ellipse,
  felt,
  floor,
  flush,
  fronted,
  glass,
  lattice,
  lead,
  ledge,
  pale,
  ribbon,
  rows,
  spandrel,
  splay,
  volume,
  wall,
} from '../regentShopParts'
import { railings } from './plans/regentShops'

// Nos 12 to 30 Regent Street, the back of Mandela House and four plain
// buildings on private land behind them.
// Outlines: OpenStreetMap. Eaves, parapets, ridges and roof steps: Environment
// Agency 1 m lidar, flight date not stated.
// No. 12: Geograph 4926395, about 2015, and 6964020, about 2020. Nos 14 to 18:
// 4007794 and 3896499, about 2013. Nos 20 to 30: 4303155, about 2014, 5209621,
// about 2015, and 7360416, about 2022. All by N Chadwick except the last, by
// John Sutton. Ages and the reproduction front of Nos 16 to 18: Historic Core
// Appraisal, Regent Street, 2016.
// https://www.greatercambridgeplanning.org/media/1539/historic-core-appraisal-2016-regent-street.pdf
// The shutter and roof railings behind Mandela House: planning report 18/1877/LBC,
// 17 June 2019. The Combined Facility: Geograph 5212918, about 2015.
// Estimated: shop interiors, all rear walls, the stores and the exact window sizes.
// Fascias are blank, because no source from 2025 or later names the tenants.
const white = '#f1f0ea',
  paleStone = 'portland:#e2d8bf',
  red = 'brick:#cdb7b9',
  buff = 'stock:#f3e2b8',
  slate = 'slate:#a4aab2',
  charcoal = '#363e47'

/** Stock, bars and sill in a shop window that was cut out of the wall. */
function display(k: Kit, o: Opening, paint: string, across: number, up: number, stock: number, kind?: Display) {
  // A deep case brings its own frame. Its plinth stays behind the stallriser.
  if (kind)
    return k.at(o.x, o.sill - 0.4, -0.36, 0, () =>
      displayCase(k, o.w, o.head - o.sill + 0.4, paint, kind, stock)
    )
  k.at(o.x, o.sill, -o.depth, 0, () => shallowDisplay(k, o.w, o.head - o.sill, stock))
  const { x, w, sill, head } = o,
    z = 0.13 - o.depth
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.035), (sill + head) / 2, z, 0.07, head - sill, 0.09, paint)
  for (const y of [sill + 0.04, head - 0.04]) k.box(x, y, z, w, 0.08, 0.09, paint)
  for (let i = 1; i < across; i++)
    k.box(x + (i / across - 0.5) * w, (sill + head) / 2, z, 0.04, head - sill, 0.05, paint)
  for (let i = 1; i < up; i++) k.box(x, sill + ((head - sill) * i) / up, z, w, 0.04, 0.05, paint)
}

/** Half-glazed shop door at the back of its recess. */
function shopDoor(k: Kit, { x, w, head, depth }: Opening, paint: string, top = 2.15) {
  const z = -depth
  panel(k, x, (head - 0.3) / 2, z, w, head + 0.3, paint)
  if (head - top > 0.3) panel(k, x, (head + top) / 2 + 0.03, z + 0.03, w - 0.16, head - top - 0.14, glass)
  k.box(x, top / 2 - 0.06, z + 0.03, w - 0.08, top + 0.12, 0.05, paint)
  panel(k, x, 1.42, z + 0.065, w - 0.34, 1.2, 'glass:#5a666c')
  k.box(x, 0.45, z + 0.06, w - 0.34, 0.44, 0.03, paint)
  k.box(x + w / 2 - 0.13, 1.05, z + 0.1, 0.04, 0.26, 0.06, 'metal:#b9a77d')
}

/** Paving in the recess of each door, level with the pavement. */
const porches = (k: Kit, lift: number, doors: Opening[]) => {
  for (const { x, w, depth } of doors) floor(k, lift, [x - w / 2, x + w / 2], [0, -depth], 'flags:#b9b4a8')
}

/** Point on a wall of the ring at a depth behind the street. */
const deep = ([a, b]: Vec2, [c, d]: Vec2, depth: number): Vec2 => {
  const t = (-depth - b) / (d - b)
  return [a + (c - a) * t, -depth]
}

/** Render panel with clipped corners between the timbers. */
function plaque(k: Kit, x: number, y: number, w: number, h: number, z = 0.02) {
  const [a, b] = [w / 2, h / 2],
    c = Math.min(0.13, a * 0.5)
  const ring: P3[] = [
    [-a, c - b],
    [c - a, -b],
    [a - c, -b],
    [a, c - b],
    [a, b - c],
    [a - c, b],
    [c - a, b],
    [-a, b - c],
  ].map(([u, v]) => [x + u, y + v, z])
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], '#f3f1ea')
}

/** Pale casement with a top light. */
function casement(k: Kit, { x, w, sill, head, depth }: Opening) {
  const y = (sill + head) / 2,
    h = head - sill,
    z = -depth,
    frame = '#d5d0c2'
  panel(k, x, y, z, w, h, glass)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.035), y, z + 0.03, 0.07, h, 0.06, frame)
    k.box(x, y + s * (h / 2 - 0.035), z + 0.03, w - 0.14, 0.07, 0.06, frame)
  }
  k.box(x, sill + h * 0.68, z + 0.035, w - 0.14, 0.07, 0.06, frame)
}

const timber = '#26292e'
/** No. 12: black and white front of about 1900 with a jettied gable. */
function mockTudor(k: Kit, site: Feature) {
  fronted(k, site, 1, (ring, foot, lift) => {
    const [from, to] = [0.85, 10.05],
      c = 5.45,
      end = ring[2][0],
      brick = 'brick:#d6c3c5'
    // Upper floors between two brick piers
    const lights = [-1, 1].flatMap((s) => [
      opening(c + s * 2.98, 1.05, 4.95, 6.95, 0.07),
      opening(c + s * 2.98, 1.05, 7.95, 9.5, 0.07),
    ])
    wall(k, [from, 0], [to, 0], [4.2, 9.8], timber, {
      holes: lights.map((o) => ({ ...o, x: o.x - from })),
      lining: timber,
    })
    for (const [l, r] of [
      [0, from],
      [to, end],
    ])
      wall(k, [l, 0], [r, 0], [4, 9.8], brick)
    for (const o of lights) casement(k, o)
    for (const s of [-1, 1]) {
      for (const [u, w] of [
        [2.02, 0.5],
        [4.05, 0.56],
      ])
        for (const [y, h] of [
          [5.93, 2.05],
          [7.45, 0.62],
          [8.73, 1.58],
        ])
          plaque(k, c + s * u, y, w, h)
      // Braced panel between the side windows
      const x = c + s * 2.98
      panel(k, x, 7.45, 0.02, 1.1, 0.56, '#f3f1ea')
      for (const t of [-1, 1])
        stroke(k, x - 0.55, 7.45 - t * 0.28, x + 0.55, 7.45 + t * 0.28, 0.03, 0.09, timber)
      k.box(x, 7.45, 0.025, 0.24, 0.24, 0.03, timber, 0, 0, Math.PI / 4)
      k.box(x, 7.45, 0.035, 0.12, 0.12, 0.03, '#f3f1ea', 0, 0, Math.PI / 4)
    }
    for (const y of [7.08, 7.83]) k.box((from + to) / 2, y, 0.03, to - from, 0.1, 0.06, timber)

    // Five-light bay on both floors under the gable
    const face: Vec2[] = [
      [c - 1.72, 0],
      [c - 1.2, 0.34],
      [c + 1.2, 0.34],
      [c + 1.72, 0],
    ]
    for (let i = 1; i < face.length; i++) {
      const w = Math.hypot(face[i][0] - face[i - 1][0], face[i][1] - face[i - 1][1]),
        n = i === 2 ? 3 : 1
      const holes = Array.from({ length: n }, (_, j) => [
        opening(((j + 0.5) * w) / n, w / n - 0.09, 4.9, 6.95, 0.05),
        opening(((j + 0.5) * w) / n, w / n - 0.09, 7.95, 9.5, 0.05),
      ]).flat()
      wall(k, face[i - 1], face[i], [4.3, 9.66], timber, {
        holes,
        lining: timber,
        trim: () => {
          for (const o of holes) casement(k, o)
          if (n === 1) return plaque(k, w / 2, 7.45, w - 0.12, 0.66)
          for (const u of [0.75, 1.65]) {
            panel(k, u, 7.45, 0.02, 0.8, 0.6, '#f3f1ea')
            for (const t of [-1, 1])
              stroke(k, u - 0.4, 7.45 - t * 0.3, u + 0.4, 7.45 + t * 0.3, 0.032, 0.09, timber)
          }
          for (const y of [7.08, 7.83]) k.box(w / 2, y, 0.03, w, 0.1, 0.06, timber)
        },
      })
    }

    // Gable: a black face with render between the studs, and deep barge boards
    const apex = 12.25,
      slope = 1.17,
      z = 0.42
    k.box(c, 9.72, 0.22, 4.3, 0.18, 0.44, timber)
    k.tri([c - 2.1, 9.78, z], [c + 2.1, 9.78, z], [c, 9.78 + 2.1 * slope, z], timber)
    const under = (u: number) => Math.min(10.98, 9.52 + (2.1 - Math.abs(u)) * slope)
    for (const u of [-1.24, -0.62, 0, 0.62, 1.24]) {
      const [l, r] = [u - 0.23, u + 0.23]
      quad(
        k,
        [c + l, 9.98, z + 0.015],
        [c + r, 9.98, z + 0.015],
        [c + r, Math.max(10, under(r)), z + 0.015],
        [c + l, Math.max(10, under(l)), z + 0.015],
        '#f3f1ea'
      )
    }
    for (const s of [-1, 1]) {
      const p: P3[] = [
        [c + s * 0.6, 11.12, z + 0.015],
        [c + s * 0.09, 11.12, z + 0.015],
        [c + s * 0.09, 11.72, z + 0.015],
      ]
      k.tri(p[0], p[s < 0 ? 1 : 2], p[s < 0 ? 2 : 1], '#f3f1ea')
    }
    const half = 2.38,
      foot2 = apex - half * slope,
      long = half * Math.hypot(1, slope),
      pitch = Math.atan(slope),
      tile = 'slate:#a87c69'
    for (const s of [-1, 1]) {
      const eave: P3[] = [
        [c + s * half, foot2, -4.6],
        [c + s * half, foot2, 0.84],
      ]
      const crest: P3[] = [
        [c, apex, 0.84],
        [c, apex, -4.6],
      ]
      sheet(k, s < 0 ? [...eave, ...crest] : [eave[1], eave[0], crest[1], crest[0]], tile)
      k.box(c + (s * half) / 2, (apex + foot2) / 2 - 0.17, 0.72, long, 0.3, 0.14, timber, 0, 0, -s * pitch)
      k.box(c + (s * half) / 2, (apex + foot2) / 2 - 0.05, 0.6, long, 0.05, 0.44, timber, 0, 0, -s * pitch)
    }
    k.tri([c + half, foot2, -4.6], [c - half, foot2, -4.6], [c, apex, -4.6], tile)

    // Main roof along the street, with a brick stack on each party wall
    const [eave, ridge] = [9.86, 11.8]
    const roof = (l: number, r: number) => {
      sheet(
        k,
        [
          [l, eave, 0.36],
          [r, eave, 0.36],
          [r, ridge, -2.7],
          [l, ridge, -2.7],
        ],
        tile
      )
      sheet(
        k,
        [
          [r, 9.7, -5.7],
          [l, 9.7, -5.7],
          [l, ridge, -2.7],
          [r, ridge, -2.7],
        ],
        tile
      )
    }
    roof(0, end)
    for (const [l, r] of [
      [0, c - 2.1],
      [c + 2.1, end],
    ])
      k.box((l + r) / 2, eave - 0.09, 0.2, r - l, 0.2, 0.46, timber)
    sheet(
      k,
      [
        [end, 9.6, 0],
        [end, 9.6, -5.7],
        [end, ridge, -2.7],
      ],
      brick
    )
    sheet(
      k,
      [
        [0, 9.6, -5.7],
        [0, 9.6, 0],
        [0, ridge, -2.7],
      ],
      brick
    )
    for (const u of [0.42, end - 0.42]) k.at(u, 0, -2.6, Math.PI / 2, () => stack(k, 0, 0, 9.8, 13.3, brick, 2))

    // Shopfront under one wide flat arch
    const low = opening(4.9, 6.3, 0.95, 3.2, 0.5),
      doors = [opening(0.85, 1, foot, 2.75, 0.55), opening(9.55, 1.05, foot, 2.75, 0.55)]
    wall(k, [0, 0], [end, 0], [foot, 4.3], charcoal, { holes: [low, ...doors], lining: charcoal })
    spandrel(
      k,
      arch(low.x, 2.62, 6.3, 0.5, (t) => ellipse(t) * 0.55 + 0.45 * (1 - Math.abs(t)), 12),
      3.2,
      0,
      charcoal
    )
    panel(k, low.x, 2.07, -0.5, low.w, 2.26, '#2f2823')
    k.box(low.x, 1.35, -0.42, low.w, 0.5, 0.12, '#6d4a31')
    for (let i = 0; i < 6; i++) {
      const u = 2.25 + i * 1.06
      k.box(u, 2.95, -0.32, 0.015, 0.46, 0.015, black)
      k.cyl(u, 2.66, -0.32, 0.05, 0.12, 0.16, 'light:#e9c78a', 6)
    }
    k.box(low.x, 2.07, -0.12, low.w, 2.26, 0.008, 'plateGlass:#a1b7be')
    for (let i = 0; i <= 7; i++) k.box(1.78 + i * 0.891, 2.07, -0.08, 0.07, 2.26, 0.09, charcoal)
    k.box(low.x, 0.97, 0.06, 6.6, 0.07, 0.24, '#cdc3ab')
    for (const o of doors) shopDoor(k, o, '#1e2328')
    porches(k, lift, doors)
    for (const u of [1.6, 8.72]) k.box(u, 1.5, 0.05, 0.28, 3.4, 0.12, '#3d464f')
    k.box(end / 2, 3.76, 0.14, end - 0.1, 0.62, 0.28, charcoal)
    for (const y of [3.43, 4.08]) k.box(end / 2, y, 0.18, end, 0.08, 0.38, '#424c55')
    quad(k, [0, 4.12, 0.38], [end, 4.12, 0.38], [end, 4.75, 0.02], [0, 4.75, 0.02], '#858b90')
    k.tri([0, 4.12, 0.02], [0, 4.12, 0.38], [0, 4.75, 0.02], '#757b80')
    k.tri([end, 4.12, 0.38], [end, 4.12, 0.02], [end, 4.75, 0.02], '#757b80')
    for (const [u, w] of [
      [0.2, 0.3],
      [end - 0.2, 0.3],
    ])
      k.box(u, 2.1, 0.1, w, 4.3, 0.2, paleStone)

    // North flank, clear of Mandela House for the first two metres, then the rear
    const [south, north] = [deep(ring[1], ring[0], 9), deep(ring[2], ring[3], 9)]
    wall(k, ring[2], north, [foot, 9.7], brick)
    wall(k, north, south, [3.6, 9.7], brick, { trim: (w) => rows(k, w, [4.6, 7.4], 3, [1.1, 1.6]) })
    wall(k, north, ring[3], [foot, 3.9], brick)
    wall(k, ring[3], ring[0], [foot, 3.9], brick, { trim: (w) => rows(k, w, [1.2], 3, [1.1, 1.3]) })
    deck(k, [deep(ring[1], ring[0], 5.6), deep(ring[2], ring[3], 5.6), north, south], 9.7)
    deck(k, [south, north, ring[3], ring[0]], 3.9)

    if (k.scope !== 'district') return
    k.box(3.3, 0.44, 0.48, 1.6, 0.06, 0.34, '#a5794d')
    for (const u of [2.7, 3.9]) k.box(u, 0.19, 0.48, 0.06, 0.46, 0.3, black)
    for (const [i, u] of [5.6, 6.4, 7.2].entries()) {
      k.box(u, 0.14 + i * 0.05, 0.42, 0.7, 0.5 + i * 0.1, 0.42, '#8d6a48')
      for (const v of [-0.17, 0.17]) spray(k, u + v, 0.5 + i * 0.1, 0.36, 0.36)
    }
  })
}

/** Griphon House, No. 14. A higher block stands behind the front range. */
function griphon(k: Kit, site: Feature) {
  fronted(k, site, 10, (r, foot, lift) => {
    const slateBlue = '#364651',
      clad = 'metal:#565c62',
      stone = 'portland:#e6dabb',
      w = r[11][0],
      top = 11.2
    const lights = [2.15, 5.95, 9.75].flatMap((x) => [
      opening(x, 1.4, 5, 7, 0.13),
      opening(x, 1.4, 8.2, 10.1, 0.13),
    ])
    wall(k, r[10], r[11], [3.6, top], red, { holes: lights, lining: '#80594e' })
    for (const o of lights) {
      lattice(k, o, 3, 4)
      splay(k, o.x, o.head, o.w, 0.34, 'brick:#e6b5a6')
      ledge(k, o.x, o.sill, o.w, stone)
    }
    const panes = [opening(3, 4.1, 0.55, 3.05, 0.36), opening(9.25, 4.5, 0.55, 3.05, 0.36)],
      door = opening(6.05, 1.25, foot, 2.9, 0.9)
    wall(k, r[10], r[11], [foot, 3.7], slateBlue, { holes: [...panes, door], lining: '#42535f' })
    panes.forEach((o, i) => display(k, o, slateBlue, 3, 1, 3 + i * 2, i ? 'shelves' : 'home'))
    shopDoor(k, door, slateBlue)
    porches(k, lift, [door])
    k.box(6.3, 3.52, 0.07, w - 0.75, 0.66, 0.14, slateBlue)
    for (const y of [3.16, 3.88]) k.box(6.3, y, 0.11, w - 0.72, 0.08, 0.24, '#42535f')
    k.box(0.33, (4.5 + foot) / 2, -0.2, 0.76, 4.5 - foot, 0.62, stone)
    k.box(0.36, 1.75, 0.125, 0.36, 0.6, 0.03, '#33373a')

    const [left, right] = [deep(r[10], r[9], 7), deep(r[11], r[12], 7)]
    wall(k, left, r[10], [foot, top], red)
    wall(k, r[11], right, [9, top], red)
    for (const [p, q] of [
      [left, r[10]],
      [r[10], r[11]],
      [r[11], right],
    ])
      coping(k, p, q, top, stone)
    deck(k, [r[10], r[11], right, left], top - 0.4)

    // Buff walls carry grey upper floors that step back from the street.
    const step: Vec2 = deep(r[13], r[14], 25.46),
      notch: Vec2 = [5.3, -33.1]
    const middle = [left, right, r[12], r[13], step, r[5], r[8], r[9]],
      west = [r[5], step, r[14], r[15], r[16], r[0], notch, r[4]]
    volume(k, {
      ring: middle,
      low: foot,
      top,
      finish: buff,
      skip: [0, 1, 4, 7],
      // The back of Mandela House covers the far end of the north wall.
      trim: (i, w) => w > 6 && rows(k, i === 2 ? 8 : w, [1.4, 4.9, 8.2], 3.4, [1.2, 1.6]),
    })
    volume(k, {
      ring: middle,
      low: top,
      top: 14.8,
      finish: clad,
      skip: [4],
      over: { 0: 10.6 },
      cap: lead,
      trim: (i, w) => i !== 7 && w > 6 && rows(k, w, [12.1], 2.8, [2, 1.4], [2, 1], '#2e3336'),
    })
    volume(k, {
      ring: west,
      low: foot,
      top,
      finish: buff,
      skip: [0],
      // It also covers two floors here, and a low addition covers one at the back.
      trim: (i, w) => w > 4 && rows(k, w, [1.4, 4.9, 8.2].slice(i === 1 ? 2 : i > 4 ? 1 : 0), 3, [1.2, 1.6]),
    })
    volume(k, {
      ring: west,
      low: top,
      top: 16.2,
      finish: clad,
      over: { 0: 14.4 },
      cap: lead,
      trim: (i, w) => i && w > 4 && rows(k, w, [12.4], 2.8, [2, 1.4], [2, 1], '#2e3336'),
    })
    volume(k, { ring: [r[1], r[2], r[3], notch], low: foot, top: 3, finish: buff, skip: [2, 3], cap: lead })
    volume(k, { ring: [r[5], r[6], r[7], r[8]], low: foot, top: 3, finish: buff, skip: [3], cap: lead })
  })
}

/** Nos 16 to 18: a careful copy of an early nineteenth-century front. */
function townhouses(k: Kit, site: Feature) {
  fronted(k, site, 2, (r, foot, lift) => {
    const end = r[3][0],
      top = 10.55,
      wood = '#f3f2ec'
    const bays = [2.6, 6.4, 9.9, 13.3, 16.6, 19.6]
    const sashes = bays.flatMap((x) => [opening(x, 1.25, 4.95, 6.7, 0.1), opening(x, 1.25, 7.9, 9.4, 0.1)])
    wall(k, r[2], r[3], [4.2, top], buff, { holes: sashes, lining: '#c9ab76' })
    // The carriage arch is cut three metres deep, up to its gate.
    const low = [9.9, 16.6].map((x) => opening(x, 1.35, 1, 3.05, 0.1)),
      hall = opening(13.3, 1.1, foot, 3.3, 0.24),
      cart = opening(19.55, 2.9, foot, 3.5, 3)
    const start = 8.6
    for (const [l, h, holes, lining] of [
      [start, 17.95, [...low, hall], '#c9ab76'],
      [17.95, end, [cart], '#6d6150'],
    ] as const)
      wall(k, [l, 0], [h, 0], [foot, 4.2], buff, { holes: holes.map((o) => ({ ...o, x: o.x - l })), lining })
    for (const o of [...sashes, ...low]) {
      sashWindow(k, o.x, (o.sill + o.head) / 2, -0.1, o.w, o.head - o.sill, 3, wood)
      splay(k, o.x, o.head, o.w, 0.3, wood, 0.02)
      ledge(k, o.x, o.sill, o.w, 'portland:#d5ccb8')
    }
    k.box(end / 2, 9.93, 0.03, end, 0.14, 0.1, wood)
    k.box((start + end) / 2, 4.5, 0.02, end - start, 0.13, 0.08, 'portland:#d5ccb8')
    coping(k, r[2], r[3], top, 'portland:#cfc5ae')

    // Arch and gate
    const curve = arch(cart.x, 2.6, cart.w, 0.78, ellipse)
    spandrel(k, curve, 3.5, 0, buff)
    ribbon(k, curve, 0.27, 0.02, 0.1, wood)
    k.box(cart.x, 3.52, 0.05, 0.3, 0.42, 0.14, wood)
    floor(k, lift, [18.1, 21], [0, -3], 'setts:#a5a19a')
    // Brick sides of the passage, just inside its lining
    wall(k, [18.11, 0], [18.11, -3], [foot, 3.5], buff)
    wall(k, [20.99, -3], [20.99, 0], [foot, 3.5], buff)
    for (const s of [-1, 1]) {
      k.box(cart.x + s * 0.73, 1.7, -2.9, 1.47, 3.7, 0.08, '#2a2d2c')
      for (const y of [0.4, 1.55, 2.7]) k.box(cart.x + s * 0.72, y, -2.84, 1.36, 0.14, 0.05, '#3a3e3c')
    }

    // Black door in a white case with a fanlight
    const x = hall.x
    for (const s of [-1, 1]) {
      k.box(x + s * 0.74, 1.72, 0.05, 0.32, 3.5, 0.16, wood)
      for (const y of [0.55, 1.37, 2.2]) {
        k.box(x + s * 0.25, y, -0.15, 0.34, y > 2 ? 0.42 : 0.66, 0.025, '#2b2d2f')
      }
    }
    k.box(x, 3.56, 0.08, 2.04, 0.42, 0.22, wood)
    k.box(x, 3.84, 0.14, 2.3, 0.14, 0.42, wood)
    k.box(x, 1.2, -0.19, 1.1, 2.6, 0.06, '#17191b')
    k.box(x, 2.56, -0.17, 1.1, 0.1, 0.12, wood)
    panel(k, x, 2.95, -0.2, 1.1, 0.7, glass)
    for (const t of [-0.9, 0, 0.9])
      stroke(k, x, 2.6, x + Math.sin(t) * 0.7, 2.6 + Math.cos(t) * 0.68, -0.18, 0.035, wood)
    k.box(x, 1.1, -0.13, 0.26, 0.06, 0.04, 'metal:#c5a65a')
    k.box(x + 0.42, 1.2, -0.12, 0.06, 0.1, 0.07, 'metal:#c5a65a')
    k.box(x, -0.02, 0.16, 1.5, 0.16, 0.36, 'stone:#c3baa6')
    k.box(14.72, 1.95, 0.02, 0.32, 0.4, 0.04, '#33332f')
    for (const u of [8.74, end - 0.06]) downpipe(k, u, 0, 9.7)

    // White shopfront between slim columns
    const panes = [
        [1.2, 1.5],
        [3.05, 1.5],
        [6.5, 1.05],
        [7.75, 1],
      ].map(([u, w]) => opening(u, w, 0.72, 3.05, 0.36)),
      entry = opening(4.9, 1.05, foot, 3.05, 0.3)
    wall(k, [0, 0], [start, 0], [foot, 4.2], wood, { holes: [...panes, entry], lining: wood })
    panes.forEach((o, i) => display(k, o, wood, 2, 3, i * 3 + 1, i % 2 ? undefined : 'home'))
    shopDoor(k, entry, wood)
    porches(k, lift, [entry, hall])
    for (const u of [0.28, 2.1, 4.12, 5.7, 7.1, 8.38]) {
      k.cyl(u, 1.72, 0.26, 0.085, 0.105, 2.84, wood, 10)
      k.box(u, 0.18, 0.26, 0.27, 0.36, 0.27, wood)
      k.box(u, 3.18, 0.26, 0.26, 0.1, 0.26, wood)
    }
    k.box(start / 2, 3.5, 0.2, start, 0.54, 0.4, wood)
    k.box(start / 2, 3.83, 0.25, start + 0.1, 0.12, 0.54, wood)
    k.box(start / 2, 3.94, 0.28, start + 0.2, 0.1, 0.64, lead)

    // Slate mansard, hipped at both ends, with a flat over the north bay
    const [l, L, h, H] = [0.35, 4.7, 10.4, 14.2],
      [R, e] = [15.3, 19.2],
      [n, N, f, F] = [-0.35, -4.4, -11.2, -15.1]
    for (const [p, q, t, s] of [
      [
        [l, n],
        [e, n],
        [R, N],
        [L, N],
      ],
      [
        [e, n],
        [e, F],
        [R, f],
        [R, N],
      ],
      [
        [e, F],
        [l, F],
        [L, f],
        [R, f],
      ],
      [
        [l, F],
        [l, n],
        [L, N],
        [L, f],
      ],
    ])
      sheet(
        k,
        [
          [p[0], h, p[1]],
          [q[0], h, q[1]],
          [t[0], H, t[1]],
          [s[0], H, s[1]],
        ],
        slate
      )
    deck(
      k,
      [
        [L, N],
        [R, N],
        [R, f],
        [L, f],
      ],
      H,
      lead
    )
    deck(k, [r[2], r[3], r[4], r[0], r[1]], 10.2)
    for (const u of [3.7, 7, 9.9, 13, 15.8]) dormer(k, u, (H - h) / (n - N), h, n)
    k.at(11, 0, -5.2, 0, () => stack(k, 0, 0, 14, 15.7, buff, 3))

    // The south flank stands above the lower shops. Griphon House covers the north.
    wall(k, r[1], r[2], [foot, top], buff)
    wall(k, r[0], r[1], [foot, top], buff)
    wall(k, r[4], r[0], [foot, top], buff, {
      trim: (w) => rows(k, w, [1.3, 4.7, 7.8], 3.5, [1.2, 1.7], [2, 4]),
    })
    coping(k, r[1], r[2], top, 'portland:#cfc5ae')
    coping(k, r[0], r[1], top, 'portland:#cfc5ae')

    if (k.scope !== 'district') return
    for (const [a, b] of railings) {
      const steps = Math.round((b - a) / 0.125)
      for (let i = 0; i <= steps; i++) k.box(a + ((b - a) * i) / steps, 0.52, 1.1, 0.02, 1.16, 0.02, black)
      for (const s of [a, b])
        for (let i = 1; i < 7; i++) k.box(s, 0.52, 1.1 - i * 0.17, 0.02, 1.16, 0.02, black)
      for (const y of [0.18, 1.02]) {
        k.box((a + b) / 2, y, 1.1, b - a, 0.04, 0.03, black)
        for (const s of [a, b]) k.box(s, y, 0.55, 0.03, 0.04, 1.1, black)
      }
    }
  })
}

/** White attic light with a small pediment, on the front slope of a mansard. */
function dormer(k: Kit, x: number, slope: number, base: number, edge: number) {
  const z = edge - 0.55,
    top = 12.05,
    peak = 12.45,
    back = (y: number) => edge - (y - base) / slope
  const o = opening(x, 0.95, 11.05, 11.95, 0)
  k.at(0, 0, z, 0, () => {
    panel(k, x, (10.8 + top) / 2, 0, 1.3, top - 10.8, white)
    k.at(0, 0, 0.012, 0, () => flush(k, x, o.sill, o.w, o.head - o.sill, 3, 2, white))
    k.tri([x - 0.74, top, 0.02], [x + 0.74, top, 0.02], [x, peak, 0.02], white)
    k.box(x, top, 0.05, 1.56, 0.07, 0.14, white)
    for (const s of [-1, 1])
      k.box(x + s * 0.38, (top + peak) / 2 + 0.03, 0.05, 0.87, 0.07, 0.14, white, 0, 0, -s * 0.49)
  })
  for (const s of [-1, 1]) {
    const cheek: P3[] = [
      [x + s * 0.65, back(10.8) < z ? 10.8 : base + (edge - z) * slope, z],
      [x + s * 0.65, top, back(top)],
      [x + s * 0.65, top, z],
    ]
    k.tri(cheek[0], cheek[s > 0 ? 1 : 2], cheek[s > 0 ? 2 : 1], '#8b9196')
    const out = x + s * 0.76,
      roof: P3[] = [
        [out, top, z + 0.1],
        [out, top, back(top)],
        [x, peak, back(peak)],
        [x, peak, z + 0.1],
      ]
    sheet(k, s > 0 ? roof : [roof[1], roof[0], roof[3], roof[2]], '#848b90')
  }
}

/** Nos 20 to 30: three low painted fronts of different dates. */
function lowShops(k: Kit, site: Feature) {
  fronted(k, site, 2, (r, foot, lift) => {
    const grey = 'paintedStock:#a6acb0',
      snow = 'paintedStock:#efeee8',
      dark = 'paintedStock:#6d7a87',
      soot = '#33393f'
    const [a, b, end] = [13.5, 17.9, r[3][0]]
    const front = (
      l: number,
      h: number,
      low: number,
      top: number,
      finish: string,
      holes: Opening[],
      lining = finish
    ) =>
      wall(k, [l, 0], [h, 0], [low, top], finish, { holes: holes.map((o) => ({ ...o, x: o.x - l })), lining })
    const upper = (xs: number[], w: number, sill: number, head: number) =>
      xs.map((x) => opening(x, w, sill, head, 0.11))
    // Nos 24 to 30
    const five = upper([1.7, 4.6, 7.4, 10.1, 12.4], 1.05, 3.95, 5.7)
    front(0, a, 3.4, 6.4, dark, five, '#4b535b')
    for (const o of five) {
      sashWindow(k, o.x, (o.sill + o.head) / 2, -0.11, o.w, o.head - o.sill, 3, soot)
      ledge(k, o.x, o.sill, o.w, soot)
    }
    // No. 22
    const pair = upper([14.75, 16.7], 0.95, 3.95, 5.65)
    front(a, b, 3.4, 6.4, snow, pair, '#dcdad2')
    for (const o of pair) {
      sashWindow(k, o.x, (o.sill + o.head) / 2, -0.11, o.w, o.head - o.sill, 3, soot)
      ledge(k, o.x, o.sill, o.w, '#e4e2da')
    }
    // No. 20
    const three = upper([19.7, 22.3, 24.9], 1, 4.35, 6.05)
    front(b, end, 3.4, 7.5, grey, three, '#8d9498')
    for (const o of three) {
      sashWindow(k, o.x, (o.sill + o.head) / 2, -0.11, o.w, o.head - o.sill, 1, white)
      ledge(k, o.x, o.sill, o.w, '#b7bcbf')
    }
    coping(k, [b, 0], [end, 0], 7.5, lead)
    k.box((b + end) / 2, 6.78, 0.03, end - b, 0.1, 0.1, grey)

    // White southern shop with blue lines, turquoise columns and a set-back door
    const south = [opening(1.45, 1.9, 0.65, 2.85, 0.36), opening(4.35, 1.35, 0.65, 2.85, 0.36)],
      entry = opening(3.02, 0.98, foot, 2.85, 0.8),
      passage = opening(6.05, 1.15, foot, 2.9, 1.1)
    front(0, 5.35, foot, 3.4, '#eceae2', [...south, entry], '#dedcd4')
    south.forEach((o, i) => display(k, o, '#eceae2', 2, 2, i + 4, i ? 'home' : 'folds'))
    shopDoor(k, entry, '#e6e3da')
    for (const u of [2.46, 3.6]) k.cyl(u, 1.3, 0.07, 0.05, 0.06, 3.1, '#2e8ba0', 8)
    for (const u of [0.22, 5.2]) k.box(u, 1.55, 0.06, 0.26, 3.3, 0.14, '#eceae2')
    k.box(2.7, 3.12, 0.1, 5.3, 0.46, 0.2, '#eceae2')
    for (const y of [2.94, 3.3]) k.box(2.7, y, 0.207, 5.1, 0.025, 0.012, '#3d6fae')
    // Charcoal shop beside the dark passage door
    const north = [opening(8.35, 2.45, 0.65, 2.85, 0.2), opening(12.05, 2, 0.65, 2.85, 0.2)],
      mid = opening(10.3, 1, foot, 2.85, 0.6)
    front(5.35, a, foot, 3.4, soot, [passage, ...north, mid], '#3a4147')
    k.box(6.05, 1.35, -1.05, 1.15, 3.1, 0.06, '#15181a')
    north.forEach((o, i) => display(k, o, soot, 4, 3, i + 7))
    shopDoor(k, mid, soot)
    for (const u of [5.44, 6.85, 9.72, 10.92, 13.3]) {
      k.box(u, 1.6, 0.07, 0.24, 3.4, 0.16, '#434b52')
      for (const s of [-0.06, 0, 0.06]) k.box(u + s, 1.75, 0.155, 0.022, 2.1, 0.02, soot)
      k.box(u, 3.12, 0.13, 0.28, 0.5, 0.28, '#434b52')
    }
    k.box((5.35 + a) / 2, 3.14, 0.09, a - 5.4, 0.42, 0.18, soot)
    k.box(a / 2, 3.42, 0.17, a, 0.07, 0.36, lead)
    // Black shop at No. 22
    const small = opening(15.05, 2.4, 0.6, 2.75, 0.36),
      side = opening(16.95, 0.95, foot, 2.75, 0.4)
    front(a, b, foot, 3.4, '#1d1e20', [small, side], '#2a2b2d')
    display(k, small, '#1d1e20', 2, 1, 2, 'home')
    shopDoor(k, side, '#1d1e20')
    k.box((a + b) / 2, 3.1, 0.1, b - a - 0.1, 0.56, 0.2, '#1d1e20')
    k.box((a + b) / 2, 3.41, 0.13, b - a, 0.06, 0.3, lead)
    // Wide modern shop at No. 20, with its awning folded away
    const wide = [opening(20.05, 3.3, 0.45, 2.9, 0.2), opening(24.85, 2.6, 0.45, 2.9, 0.36)],
      way = opening(22.65, 1.4, foot, 2.9, 0.5)
    front(b, end, foot, 3.8, '#8f979b', [...wide, way], '#7f878b')
    wide.forEach((o, i) => display(k, o, '#5c6468', 3, 1, i * 2 + 6, i ? 'shelves' : undefined))
    shopDoor(k, way, '#5c6468')
    porches(k, lift, [entry, passage, mid, side, way])
    k.box((b + end) / 2, 3.42, 0.1, end - b - 0.12, 0.72, 0.2, '#6f2227')
    k.box((b + end) / 2, 3.02, 0.26, end - b - 0.3, 0.18, 0.3, '#7b2c30')
    downpipe(k, a, 3.6, 6.2)
    downpipe(k, b - 0.08, 3.6, 6.2)

    // Slate roofs, ridge along the street. The parapet of No. 20 hides its eaves.
    const roof = (l: number, h: number, [z, eave]: Vec2, [mid, ridge]: Vec2, [back, rear]: Vec2) => {
      const p = (u: number, y: number, v: number): P3 => [u, y, v]
      sheet(k, [p(l, eave, z), p(h, eave, z), p(h, ridge, mid), p(l, ridge, mid)], slate)
      sheet(k, [p(h, rear, back), p(l, rear, back), p(l, ridge, mid), p(h, ridge, mid)], slate)
      k.box((l + h) / 2, ridge + 0.02, mid, h - l, 0.1, 0.2, lead)
    }
    roof(-0.12, b, [0.16, 6.36], [-4, 7.7], [-8.3, 6.15])
    k.box(b / 2, 6.36, 0.17, b, 0.1, 0.12, soot)
    roof(b, end - 0.1, [-0.25, 7.2], [-4.3, 9.1], [-8.4, 7.2])
    const flank = (u: number, out: 1 | -1) => {
      const ring: P3[] = [
        [u, 6.1, 0],
        [u, 6.1, -8.4],
        [u, 7.25, -8.4],
        [u, 9.2, -4.3],
        [u, 7.5, 0],
      ]
      sheet(k, out > 0 ? ring : [ring[1], ring[0], ring[4], ring[3], ring[2]], buff)
    }
    flank(b, -1)
    flank(end - 0.1, 1)
    wall(k, r[3], deep(r[3], r[4], 2.2), [foot, 7.5], buff)

    // Bare gable towards the college gates
    wall(k, r[1], r[2], [foot, 3.8], buff)
    const [s, t] = [deep(r[2], r[1], 8.3), deep(r[2], r[1], 4)]
    sheet(
      k,
      [
        [s[0], 3.8, s[1]],
        [0, 3.8, 0],
        [0, 6.4, 0],
        [t[0], 7.7, t[1]],
        [s[0], 6.15, s[1]],
      ],
      buff
    )
    k.at(0.42, 0, -7, Math.PI / 2, () => stack(k, 0, 0, 5.9, 8.9, buff, 3))
    k.at(11, 0, -6.2, Math.PI / 2, () => stack(k, 0, 0, 6.6, 9.3, buff, 3))

    // Rear walls and outshots of different heights
    wall(k, [b, -8.3], [0, -8.3], [3, 6.15], buff, { trim: (w) => rows(k, w, [4], 3.4, [1.05, 1.5]) })
    wall(k, [end - 0.15, -8.4], [b, -8.4], [3, 7.2], buff, { trim: (w) => rows(k, w, [4.4], 2.6, [1.05, 1.6]) })
    const split: Vec2 = deep(r[0], r[5], 20)
    for (const [u, z, w, h, d] of [
      [4.2, -10.6, 3.4, 0.7, 2.6],
      [10.6, -10.2, 2.2, 1.1, 1.6],
      [14.6, -13.4, 4.4, 0.5, 5.6],
      [22.2, -12.4, 1.8, 1, 1.4],
    ])
      k.box(u, 3.5 + h / 2 - 0.3, z, w, h + 0.3, d, felt)
    volume(k, {
      ring: [s, [b, -8.3], [b, r[0][1] - 0.6], r[0], r[1]],
      low: foot,
      top: 3.8,
      finish: buff,
      skip: [0, 1],
      cap: lead,
      trim: (_, w) => w > 6 && rows(k, w, [1.1], 3.4, [1.2, 1.5]),
    })
    volume(k, {
      ring: [[b, -8.4], [end - 0.2, -8.4], r[5], split, [b, split[1] - 0.3]],
      low: foot,
      top: 3.2,
      finish: buff,
      skip: [0],
      cap: lead,
      trim: (i, w) => i === 2 && rows(k, w, [1.1], 3, [1.2, 1.4]),
    })
  })
}

/** Back of Mandela House on Downing Place, around two light wells. */
function mandelaRear(k: Kit, site: Feature) {
  fronted(k, site, 1, (r, foot) => {
    const brick = 'brick:#dccacc',
      grey = '#8a9094'
    volume(k, {
      ring: r,
      low: foot,
      top: 8.1,
      finish: brick,
      skip: [4, 5, 7],
      over: { 0: 4.3, 2: 3.2, 6: 4.2, 8: 4.3, 9: 4.3 },
      cap: paleStone,
      trim: (i, w) => {
        if (i > 1 && w > 4 && i !== 6) rows(k, w, i === 2 ? [5] : [1.3, 5], 3, [1.5, 1.6], [3, 2])
        if (i !== 1) return
        rows(k, w, [5.1], 3.1, [2.4, 1.5], [4, 2])
        for (const x of [2.4, 5.2, 8, 10.8, 25.5, 28.3]) flush(k, x, 2.3, 1.8, 0.9, 3, 1)
        k.box(19.5, 1.7, 0.03, 5.2, 3.8, 0.08, '#6d7377')
        for (let j = 0; j < 12; j++) k.box(19.5, 0.12 + j * 0.3, 0.08, 5, 0.26, 0.03, grey)
        for (const s of [-1, 1]) k.box(14.2 + s * 0.48, 1, 0.04, 0.93, 2.3, 0.07, grey)
        // Thin rail along the roof edge
        for (let j = 0; j <= 12; j++) k.box(0.2 + (j * (w - 0.4)) / 12, 8.6, -0.3, 0.04, 1, 0.04, grey)
        for (const y of [8.65, 9.1]) k.box(w / 2, y, -0.3, w - 0.4, 0.04, 0.04, grey)
      },
    })
    volume(k, {
      ring: [
        [20.4, -5.2],
        [34.4, -5.2],
        [34.4, -14.4],
        [20.4, -14.4],
      ],
      low: 7.8,
      top: 10.4,
      finish: brick,
      cap: paleStone,
      trim: (_, w) => rows(k, w, [8.5], 3, [1.6, 1.2], [3, 1]),
    })
  })
}

/** One storey of blank brick under a thin metal roof edge, with a raised spine. */
function combinedFacility(k: Kit, site: Feature) {
  fronted(k, site, 11, (r, foot) => {
    const brick = 'stock:#ffe9dc',
      metal = 'metal:#8e9599'
    volume(k, {
      ring: r,
      low: foot,
      top: 4.6,
      finish: brick,
      trim: (i, w) => {
        k.box(w / 2, 4.62, 0.12, w + 0.98, 0.1, 0.75, metal)
        if (w > 6) {
          k.box(w / 2, 5.4, -0.2, w - 0.4, 0.05, 0.05, metal)
          const n = Math.round(w / 3)
          for (let j = 0; j <= n; j++) k.box(0.2 + (j * (w - 0.4)) / n, 5.05, -0.2, 0.05, 0.75, 0.05, metal)
        }
        if (i !== 3) return
        for (const x of [5, 21]) {
          k.box(x, 1.05, 0.03, 1.9, 2.3, 0.08, '#7d8488')
          k.box(x, 1.05, 0.075, 0.03, 2.2, 0.01, '#4d5357')
        }
        flush(k, w / 2, 3.3, 9, 0.7, 8, 1, '#7d8488')
      },
    })
    deck(k, r, 4.62)
    volume(k, {
      ring: [
        [6, -9.5],
        [46, -9.5],
        [46, -13.5],
        [6, -13.5],
      ],
      low: 4.6,
      top: 8.5,
      finish: metal,
      cap: metal,
      trim: (_, w) => w > 9 && flush(k, w / 2, 6.6, w - 1.5, 1, 14, 1, '#6e7579'),
    })
  })
}

const place: Place = {
  homes: {
    w191546292: mockTudor,
    w191546264: griphon,
    w191546290: townhouses,
    w191546281: lowShops,
    w227825138: mandelaRear,
    w28364576: combinedFacility,
    // Geography equipment store
    w131625064: (k, site) =>
      fronted(k, site, 0, (ring, foot) =>
        volume(k, {
          ring,
          low: foot,
          top: 3.4,
          finish: 'brick:#b3a2a4',
          cap: lead,
          trim: (i) => {
            if (i) return
            k.box(6, 1.1, 0.03, 2.1, 2.4, 0.08, '#4e5a55')
            k.box(6, 1.1, 0.075, 0.03, 2.3, 0.01, '#2d3331')
          },
        })
      ),
    // Open cycle store with slatted sides
    w131625135: (k, site) =>
      fronted(k, site, 1, (ring, foot) => {
        const wood = 'matte:#8b7355'
        ring.forEach((p, i) => {
          wall(k, p, ring[(i + 1) % 4], [2.45, 2.7], '#5b6164', {
            trim: (w) => {
              const n = Math.round(w / 3.2)
              for (let j = 0; j <= n; j++)
                k.box(0.08 + (j * (w - 0.16)) / n, (2.5 + foot) / 2, -0.08, 0.12, 2.5 - foot, 0.12, wood)
              if (i === 1) return
              for (let y = 0.25; y < 2.4; y += 0.3) k.box(w / 2, y, -0.03, w, 0.16, 0.03, wood)
            },
          })
        })
        deck(k, ring, 2.7)
        deck(k, ring, 2.46, '#8d8471')
      }),
  },
}
export default place
