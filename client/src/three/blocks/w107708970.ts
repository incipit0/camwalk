import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { foundationLevel } from '../foundations'
import { sheet, type P3 } from '../regional/placeParts'
import {
  arch,
  balcony,
  casing,
  cheek,
  face,
  iron,
  ledge,
  paint,
  pierced,
  sashes,
  stroke,
  type Opening,
} from '../regional/stPetersFront'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// St Peter's Terrace, 1850 to 1851, seven houses of Peterhouse behind Trumpington Street.
// Listing, Grade II: 21 bays, rusticated stucco, stone dressings, attics to the end houses
// alone, three Tuscan porches, the middle one with an enclosed upper storey.
//   https://britishlistedbuildings.co.uk/101049122-trumpington-street-see-details-for-further-address-information-cambridge-market-ward
// Front: Smb1001, 12 March 2022, Wikimedia Commons, "St Peter's Terrace, Trumpington
//   Street, Cambridge" and "Railing to St Peter's Terrace". South house and its attic:
//   N Chadwick, 16 July 2023, https://www.geograph.org.uk/photo/7780777.
//   Both end porches and the stacks: Cambridge 2000, taken in 2000, P4060471.
// Outline: OpenStreetMap. Heights of parapets and ridges: Environment Agency 1 m survey.
// The photographs put the porch roofs level with the top of the stucco, and the white room
// between there and the second floor. Estimated: the whole rear, both flanks, the doors of
// Nos 5 and 6 by symmetry, and the depth of the porches. They are half as deep as the real
// ones, so that the mapped footway in front of them stays open.
const gault = 'stock:#c2d0da',
  rear = 'stock:#bcb19d',
  stucco = '#e6dfc5',
  joint = '#b8af94',
  dressing = '#e9e2cc',
  shade = '#d4cbb0',
  steps = 'stone:#f0e8dc',
  slate = 'slate:#7f868d',
  lead = 'metal:#9aa0a3',
  navy = '#1d2a5a',
  pot = '#b5714f'
const bay = 64.23 / 21,
  house = 3 * bay,
  back = -12.45,
  deep = -14.05,
  low = -0.75,
  /** Floor behind the front doors. */
  floor = 0.82,
  top = 5.5
const middle = (i: number) => (i + 0.5) * bay
const doors = [2, 5, 8, 10, 12, 15, 18],
  porches = [2, 10, 18]

/** Three flush faces of a stone step or slab against the wall. */
function slab(k: Kit, x: number, w: number, y: number, Y: number, z: number, Z: number, finish: string) {
  face(k, x - w / 2, x + w / 2, y, Y, Z, finish)
  ledge(k, x - w / 2, x + w / 2, z, Z, Y, finish)
  for (const s of [-1, 1]) cheek(k, x + (s * w) / 2, y, Y, z, Z, s, finish)
}

/** Steps up from the flags to a door, all within 1.5 m of the wall. */
function flight(k: Kit, x: number, w: number, ground: number, out: number) {
  const n = Math.max(3, Math.round((floor - ground) / 0.16)),
    going = Math.min(0.24, 0.9 / (n - 1))
  for (let i = 0; i < n; i++)
    slab(
      k,
      x,
      w - i * 0.004,
      ground - 0.25,
      floor - 0.02 - (i * (floor - ground)) / n,
      0,
      out - (n - 1 - i) * going,
      steps
    )
}

/** Round-headed doorway in a plain stucco recess. */
function door(k: Kit, x: number, number: number) {
  const z = -0.32,
    head = arch({ x, y: floor, w: 1, h: 2.93, rise: 0.5 }),
    y = floor + 2.25
  face(k, x - 0.75, x + 0.75, floor, 4.1, z, stucco)
  k.box(x, floor + 1.08, z + 0.04, 0.98, 2.16, 0.06, navy)
  for (const s of [-1, 1])
    for (const [v, h] of [
      [0.5, 0.62],
      [1.42, 0.95],
    ])
      face(
        k,
        x + s * 0.21 - 0.14,
        x + s * 0.21 + 0.14,
        floor + v - h / 2,
        floor + v + h / 2,
        z + 0.082,
        '#2b3a75'
      )
  k.box(x, floor + 1.03, z + 0.08, 0.24, 0.05, 0.02, 'metal:#b59a5a')
  k.box(x + 0.4, floor + 1, z + 0.09, 0.05, 0.05, 0.05, 'metal:#b59a5a')
  k.box(x, y - 0.03, z + 0.05, 1.04, 0.09, 0.08, paint)
  // Fanlight, with a white rim and thin rays
  head.slice(1).forEach((p, i) => {
    k.tri([x, y, z + 0.02], [p[0], p[1], z + 0.02], [head[i][0], head[i][1], z + 0.02], 'glass:#39444f')
    stroke(k, p, head[i], 0.07, z + 0.04, paint)
  })
  for (const i of [2, 4, 6, 8]) stroke(k, [x, y], head[i], 0.02, z + 0.03, paint)
  if (number === 3) k.box(x, 3.5, 0.85, 0.02, 0.9, 0.02, iron)
}

/** Joints of the rusticated stucco: level lines cut at the openings, and rays over their heads. */
function rustication(k: Kit, openings: Opening[]) {
  for (let y = 0.44; y < 5.1; y += 0.4) {
    let from = 0
    for (const o of openings) {
      const [l, r] = [o.x - o.w / 2, o.x + o.w / 2]
      if (y < o.y - 0.03 || y > o.y + o.h - (o.rise! > 0.3 ? 0.3 : -0.45)) continue
      const wide = y > o.y + o.h - (o.rise ?? 0) - 0.04 ? 0.3 : 0
      face(k, from, l - wide, y, y + 0.028, 0.012, joint)
      from = r + wide
    }
    face(k, from, house, y, y + 0.028, 0.012, joint)
  }
  for (const o of openings) {
    const round = o.rise! > 0.3
    const head = arch(o, round ? 8 : 6)
    head.forEach(([x, y], i) => {
      const t = i / (head.length - 1) - 0.5,
        turn = round ? Math.PI * t : t * 0.9
      stroke(k, [x, y], [x + 0.44 * Math.sin(turn), y + 0.44 * Math.cos(turn)], 0.024, 0.012, joint)
    })
  }
}

/** Tuscan column on a square pedestal. */
function column(k: Kit, x: number, z: number, r: number, from: number, to: number) {
  k.box(x, (from + floor) / 2 + 0.02, z, 2.7 * r, floor - from + 0.04, 2.7 * r, steps)
  k.cyl(x, floor + 0.12, z, r * 1.22, r * 1.28, 0.14, stucco, 12)
  k.cyl(x, (floor + to) / 2, z, r * 0.84, r, to - floor - 0.24, stucco, 12)
  k.cyl(x, to - 0.17, z, r * 1.14, r * 0.92, 0.1, stucco, 12)
  k.box(x, to - 0.06, z, 2.5 * r, 0.12, 2.5 * r, stucco)
}

/** Porch with its entablature. Its flat roof carries a balcony or the white room. */
function porch(k: Kit, x: number, w: number, ground: number, pairs: number[], room: boolean) {
  const under = 4.35,
    r = room ? 0.17 : 0.2,
    front = 1.5 - 1.35 * r
  flight(k, x, room ? 2 : w - 1.1, ground, 1.48)
  for (const u of pairs) column(k, x + u, front, r, ground - 0.25, under)
  // The floor of the porch reaches the columns on both sides of the steps.
  for (const s of [-1, 1]) {
    const a = room ? 1 : w / 2 - 0.55
    slab(k, x + s * ((a + w / 2) / 2), w / 2 - a, ground - 0.25, floor - 0.03, 0, 1.2, steps)
    face(k, x + s * (w / 2 - 0.2) - 0.2, x + s * (w / 2 - 0.2) + 0.2, floor, under, 0.09, stucco)
    for (const t of [-1, 1]) cheek(k, x + s * (w / 2 - 0.2) + t * 0.2, floor, under, 0, 0.09, t, stucco)
    k.box(x + s * (w / 2 - 0.2), under - 0.07, 0.06, 0.48, 0.14, 0.12, stucco)
  }
  k.box(x, under + 0.26, 0.72, w, 0.52, 1.46, stucco)
  k.box(x, under + 0.55, 0.74, w + 0.12, 0.08, 1.56, dressing)
  k.box(x, under + 0.73, 0.75, w + 0.02, 0.28, 1.52, stucco)
  k.box(x, under + 0.93, 0.78, w + 0.34, 0.13, 1.7, dressing)
  k.box(x, under + 1.01, 0.76, w + 0.16, 0.05, 1.6, lead)
}

/** The white glazed room over the middle porch. */
function whiteRoom(k: Kit, x: number) {
  const [y, Y] = [5.4, 10.25],
    w = 3.5,
    out = 1.35
  k.at(x, 0, out, 0, () => {
    const o: Opening = { x: 0, y: 6.55, w: 1.35, h: 2.55 }
    pierced(k, -w / 2, w / 2, y, Y - 0.5, [o], paint, { depth: 0.08, sill: paint })
    sashes(k, o, 0.08, { columns: 2, rows: 2, blind: 0.3 })
    casing(k, o, 0.12, 0.05, '#e6e2d6')
    for (const s of [-1, 1]) {
      k.box(s * (w / 2 - 0.17), (y + Y - 0.5) / 2, 0.02, 0.34, Y - y - 0.5, 0.1, paint)
      casing(k, { x: s * 1.12, y: 6.6, w: 0.42, h: 2.4 }, 0.04, 0.03, '#e2ded1')
    }
    casing(k, { x: 0, y: 5.75, w: 1.35, h: 0.5 }, 0.04, 0.03, '#e2ded1')
  })
  for (const s of [-1, 1])
    k.at(x + (s * w) / 2, 0, out / 2, (s * Math.PI) / 2, () => {
      const o: Opening = { x: 0, y: 6.55, w: 0.6, h: 2.55 }
      pierced(k, -out / 2, out / 2, y, Y - 0.5, [o], paint, { depth: 0.08, sill: paint })
      sashes(k, o, 0.08, { columns: 1, rows: 2 })
      casing(k, o, 0.1, 0.04, '#e6e2d6')
    })
  k.box(x, y + 0.12, out / 2, w + 0.14, 0.24, out + 0.14, '#e6e2d6')
  k.box(x, Y - 0.38, out / 2, w + 0.12, 0.26, out + 0.12, paint)
  k.box(x, Y - 0.14, out / 2, w + 0.4, 0.22, out + 0.34, '#e6e2d6')
  k.box(x, Y - 0.01, out / 2, w + 0.2, 0.05, out + 0.16, lead)
  k.at(x, 0, 0, 0, () => balcony(k, w / 2 - 0.05, Y, out - 0.05, 0.75))
}

/** One house of three bays, seen from the street. X runs from its south party wall. */
function front(k: Kit, n: number, ground: (x: number) => number) {
  const tall = n === 0 || n === 6,
    bays = [0, 1, 2].map((j) => ({ j, i: 3 * n + j, x: middle(j) }))
  const lower = bays.map(
    ({ i, x }): Opening =>
      doors.includes(i)
        ? { x, y: floor, w: 1.5, h: 3.05, rise: 0.75 }
        : { x, y: 1.35, w: 1.2, h: 2.38, rise: 0.1 }
  )
  const first = bays.map(({ x }): Opening => ({ x, y: 5.75, w: 1.15, h: 2.5 })),
    second = bays.map(({ x }): Opening => ({ x, y: 10.6, w: 1.1, h: 1.8 })),
    attic = bays.map(({ x }): Opening => ({ x, y: 14.75, w: 1.05, h: 0.95 }))
  for (const o of lower)
    if (o.rise! > 0.3) {
      // The recess of a doorway is deeper than that of a window.
      pierced(k, o.x - bay / 2, o.x + bay / 2, low, top, [o], stucco, { depth: 0.32, sill: steps })
    } else pierced(k, o.x - bay / 2, o.x + bay / 2, low, top, [o], stucco, { sill: dressing })
  rustication(k, lower)
  k.box(house / 2, 5.36, 0.03, house, 0.26, 0.1, dressing)
  pierced(k, 0, house, top, 10.4, first, gault, { lining: stucco })
  pierced(k, 0, house, 10.4, tall ? 14.3 : 13.8, second, gault, { lining: stucco })
  k.box(house / 2, 10.42, 0.04, house, 0.18, 0.12, dressing)

  for (const { i, x } of bays) {
    const [a, b, c] = [lower, first, second].map((row) => row[i - 3 * n]),
      seed = (i * 7) % 5
    if (doors.includes(i)) {
      door(k, x, porches.indexOf(i) >= 0 ? 0 : i)
      if (!porches.includes(i)) flight(k, x, 2.1, ground(x), 1.36)
    } else {
      sashes(k, a, 0.14, { blind: [0.95, 0.35, 0, 0.5, 0.95][seed], curtain: '#c9c6bb' })
      k.box(x, a.y - 0.05, 0.05, 1.42, 0.1, 0.14, dressing)
    }
    if (i !== 10) {
      sashes(k, b, 0.14, { blind: [0, 0.3, 0, 0.55, 0.2][seed] })
      casing(k, b, 0.2, 0.08, dressing, 0.12)
      face(k, x - 0.77, x + 0.77, 8.45, 8.62, 0.1, shade)
      k.box(x, 8.68, 0.16, 1.95, 0.14, 0.34, dressing)
      if (i % 3 === 1) {
        // Pediment on a pair of consoles
        for (const s of [-1, 1]) {
          k.box(x + s * 0.7, 8.3, 0.17, 0.17, 0.56, 0.2, dressing)
          k.box(x + s * 0.52, 8.95, 0.17, 1.13, 0.12, 0.38, dressing, 0, 0, -s * 0.4)
        }
        k.tri([x - 0.94, 8.74, 0.2], [x + 0.94, 8.74, 0.2], [x, 9.13, 0.2], shade)
      }
      if (!porches.includes(i))
        k.at(x, 0, 0, 0, () => {
          k.box(0, 5.63, 0.24, 1.74, 0.11, 0.5, dressing)
          k.box(0, 5.53, 0.15, 1.5, 0.1, 0.3, shade)
          balcony(k, 0.8, 5.7, 0.42, 0.85, 0.07)
        })
    }
    sashes(k, c, 0.14, { blind: [0.25, 0, 0.4, 0, 0][(seed + 2) % 5] })
    casing(k, c, 0.17, 0.06, dressing, 0.08)
    if (tall) {
      const d = attic[i - 3 * n]
      sashes(k, d, 0.12, { columns: 3, rows: 2 })
      casing(k, d, 0.13, 0.05, dressing, 0.1)
    }
  }

  // Cornice, then the attic or the plain parapet
  const crown = tall ? 16.1 : 15.1
  k.box(house / 2, 13.82, 0.06, house, 0.2, 0.18, shade)
  k.box(house / 2, 14.02, 0.16, house, 0.22, 0.38, dressing)
  k.box(house / 2, 14.21, 0.25, house, 0.16, 0.56, dressing)
  k.box(house / 2, 14.3, 0.22, house, 0.03, 0.5, lead)
  if (tall) pierced(k, 0, house, 14.3, crown, attic, gault, { depth: 0.12, lining: stucco })
  else face(k, 0, house, 13.8, crown, 0, dressing)
  k.box(house / 2, crown + 0.05, -0.14, house, 0.13, 0.42, dressing)
  k.at(house / 2, 0, -0.32, Math.PI, () => face(k, -house / 2, house / 2, crown - 1, crown, 0, gault))
}

/** A plain wall at the rear or at one end, with a sash at each distance and height. */
function plain(k: Kit, w: number, Y: number, xs: number[], ys: number[], finish: string, from = low) {
  const levels = [from, ...ys.slice(1).map((y, i) => (y + ys[i] + 1.8) / 2), Y]
  ys.forEach((y, i) => {
    const row = xs.map((x): Opening => ({ x, y, w: 1.05, h: y > 14 ? 0.95 : 1.8, rise: 0.06 }))
    pierced(k, 0, w, levels[i], levels[i + 1], row, finish, { depth: 0.1 })
    for (const o of row) {
      sashes(k, o, 0.1, { rows: o.h > 1 ? 4 : 2, blind: Math.round(o.x * 7 + y) % 3 ? 0 : 0.3 })
      k.box(o.x, y - 0.05, 0.03, 1.22, 0.09, 0.12, shade)
    }
  })
  if (!ys.length) face(k, 0, w, from, Y, 0, finish)
}

/** Paint a wall that runs from a to b in the frame of the front, with X from a. */
const along = (k: Kit, a: Vec2, b: Vec2, draw: (w: number) => void) =>
  k.at(a[0], 0, a[1], yawOf(a, b), () => draw(Math.hypot(b[0] - a[0], b[1] - a[1])))

function rearWalls(k: Kit) {
  const outshoots = [15.7, 24.2, 39, 47.2]
  for (let n = 0; n < 7; n++) {
    const end = n === 0 || n === 6,
      z = end ? deep : back
    along(k, [(n + 1) * house, z], [n * house, z], (w) => {
      const xs = [w * 0.27, w * 0.73]
      plain(k, w, end ? 16.1 : 15.1, xs, end ? [5.6, 10.3, 14.75] : [5.6, 10.3], rear, 4.4)
      // The outshoots stand against part of the ground floor.
      const hidden = outshoots.map((u) => (n + 1) * house - u - 1.5)
      const free = xs.filter((x) => hidden.every((h) => Math.abs(h - x) > 2.1))
      const row = free.map((x): Opening => ({ x, y: 1.3, w: 1.05, h: 1.8, rise: 0.06 }))
      pierced(k, 0, w, low, 4.4, row, rear, { depth: 0.1 })
      for (const o of row) sashes(k, o, 0.1)
      k.box(w / 2, 7.4, 0.07, 0.09, 15.4, 0.09, iron)
      k.box(w / 2, (end ? 16.1 : 15.1) + 0.05, -0.12, w, 0.1, 0.36, shade)
    })
  }
  for (const [x, to] of [
    [house, 1],
    [6 * house, -1],
  ])
    cheek(k, x, low, 16.1, deep, back, to, rear)
  // Rear doors: the mapped flight leads to that of the middle house.
  k.at(33.8, 0, back, Math.PI, () => {
    k.box(0, 1.55, 0.03, 1.1, 2.2, 0.08, navy)
    k.box(0, 2.72, 0.03, 1.2, 0.12, 0.12, dressing)
    for (let i = 0; i < 3; i++) slab(k, 0, 1.5, low, 0.44 - i * 0.18, 0, 0.5 + i * 0.3, steps)
  })
  for (const u of outshoots) {
    const [l, r, z] = [u, u + 3.03, -15.35]
    along(k, [r, back], [r, z], (w) => face(k, 0, w, low, 6.1, 0, rear))
    along(k, [l, z], [l, back], (w) => face(k, 0, w, low, 6.1, 0, rear))
    along(k, [r, z], [l, z], (w) => {
      const o: Opening = { x: w / 2, y: 3.6, w: 0.8, h: 1.4, rise: 0.05 }
      pierced(k, 0, w, low, 6.1, [o], rear, { depth: 0.1 })
      sashes(k, o, 0.1, { columns: 2 })
    })
    ledge(k, l, r, z, back, 6.05, lead)
    k.box((l + r) / 2, 6.12, z + 0.1, r - l + 0.1, 0.12, 0.3, shade)
  }
}

/** Slates behind the parapets, with hips over the taller end houses. */
function roofs(k: Kit) {
  const ridge = 16.5,
    mid = -6.6,
    [l, r] = [house - 1.8, 6 * house + 1.8],
    gutter = 14.75
  sheet(
    k,
    [
      [l, gutter, -0.3],
      [r, gutter, -0.3],
      [r, ridge, mid],
      [l, ridge, mid],
    ],
    slate
  )
  sheet(
    k,
    [
      [r, gutter, back + 0.3],
      [l, gutter, back + 0.3],
      [l, ridge, mid],
      [r, ridge, mid],
    ],
    slate
  )
  k.rod(l, ridge + 0.02, mid, r, ridge + 0.02, mid, 0.09, lead, 6)
  for (const n of [0, 6]) {
    const [a, b] = [n * house + 0.25, (n + 1) * house - 0.25],
      c = (a + b) / 2,
      [y, Y] = [15.75, 17.3],
      [f, g] = [-0.3, deep + 0.3],
      [p, q]: P3[] = [
        [c, Y, f - 4.4],
        [c, Y, g + 4.4],
      ]
    sheet(k, [[a, y, f], [b, y, f], p], slate)
    sheet(k, [[b, y, g], [a, y, g], q], slate)
    sheet(k, [[b, y, f], [b, y, g], q, p], slate)
    sheet(k, [[a, y, g], [a, y, f], p, q], slate)
    k.rod(...p, ...q, 0.09, lead, 6)
    // The attic wall over the roof of the next house
    const inner = n ? 6 * house : house
    cheek(k, inner, 14.6, 16.1, deep, -0.1, n ? -1 : 1, rear)
    k.box(inner + (n ? 0.15 : -0.15), 16.15, (deep + 0.1) / 2, 0.36, 0.13, -deep, shade)
  }
}

function stacks(k: Kit) {
  const stack = (x: number, z: number, from: number, top: number) => {
    k.box(x, (from + top) / 2, z, 0.62, top - from, 1.75, 'stock:#a59b8c')
    k.box(x, top - 0.16, z, 0.76, 0.18, 1.89, shade)
    for (let i = 0; i < 3; i++) k.cyl(x, top + 0.26, z + (i - 1) * 0.52, 0.11, 0.14, 0.56, pot, 6)
  }
  for (let n = 1; n < 7; n++)
    for (const z of [-3.6, -9.3]) stack(n * house, z, 14.6, n === 1 || n === 6 ? 18 : 17.6)
  for (const x of [0.5, 7 * house - 0.5]) for (const z of [-3.6, -9.6]) stack(x, z, 15.6, 18)
}

function flanks(k: Kit) {
  // North, on Grove Lane, then south, towards the garden wall. The stucco turns both corners.
  for (const [a, b, xs] of [
    [
      [7 * house, 0],
      [7 * house, deep],
      [4.6, 9.4],
    ],
    [[0, deep], [0, 0], [7.2]],
  ] as [Vec2, Vec2, number[]][])
    along(k, a, b, (w) => {
      const north = a[0] > 1,
        [c, d] = north ? [1.5, w] : [0, w - 1.5]
      k.at(c, 0, 0, 0, () =>
        plain(
          k,
          d - c,
          16.1,
          xs.map((x) => x - c),
          [1.35, 5.75, 10.5, 14.75],
          north ? gault : rear
        )
      )
      const [e, f] = north ? [0, 1.5] : [d, w]
      face(k, e, f, low, top, 0, stucco)
      face(k, e, f, top, 16.1, 0, gault)
      for (let y = 0.44; y < 5.1; y += 0.4) face(k, e, f, y, y + 0.028, 0.012, joint)
      const g = (e + f) / 2
      k.box(g, 5.36, 0.03, 1.5, 0.26, 0.1, dressing)
      k.box(g, 10.42, 0.04, 1.5, 0.18, 0.12, dressing)
      // The cornice returns along the whole end.
      k.box(w / 2, 13.92, 0.08, w + 0.2, 0.4, 0.22, dressing)
      k.box(w / 2, 14.21, 0.25, w + 0.96, 0.16, 0.56, dressing)
      k.box(w / 2, 16.15, -0.14, w, 0.13, 0.42, dressing)
      k.box(north ? w - 0.7 : 0.7, 7.6, 0.07, 0.1, 15.4, 0.1, iron)
    })
}

/** Name plate, corner lantern and the lantern in the south porch. */
function fittings(k: Kit) {
  k.at(62.75, 4.72, 0.02, 0, () => {
    k.box(0, 0, 0, 1.36, 0.42, 0.03, '#e9e6da')
    for (const [y, text] of [
      [0.09, "ST PETER'S"],
      [-0.1, 'TERRACE'],
    ] as const)
      k.sign(0, y, 0.017, text.length > 8 ? 0.98 : 0.8, 0.17, text, 'transparent', '#1d1f22', 0, {
        border: false,
        weight: 600,
      })
  })
  const lantern = (x: number, y: number, z: number) => {
    k.cyl(x, y, z, 0.15, 0.09, 0.32, 'plateGlass:#d8d9c8', 6)
    k.cyl(x, y + 0.24, z, 0.03, 0.19, 0.16, iron, 6)
    k.cyl(x, y - 0.18, z, 0.1, 0.05, 0.05, iron, 6)
  }
  k.box(64.2, 4.75, 0.35, 0.05, 0.05, 0.7, iron)
  lantern(64.2, 4.4, 0.62)
  k.box(middle(2), 3.95, 0.75, 0.02, 0.8, 0.02, iron)
  lantern(middle(2), 3.3, 0.75)
}

const model: BuildingDetail = {
  id: 'w107708970',
  name: "St Peter's Terrace, Peterhouse",
  view: [257.5, 566, 246, 566, 5],
  wall: gault,
  roof: slate,
  eaves: 16.1,
  roofRise: 0,
  mass(k, site) {
    const [a, b] = site.points.slice(21)
    if (site.points.length !== 24) return false
    const yaw = yawOf(a, b),
      level = foundationLevel(site)
    // U runs north along the front from its south corner, and Z out to the street.
    k.at(a[0], 0, a[1], yaw, () => {
      const ground = (u: number) => (k.scope === 'district' ? k.ground(u, 1.5) - level : 0)
      for (let n = 0; n < 7; n++) {
        const proud = n % 3 ? 0 : 0.08
        k.at(n * house, 0, proud, 0, () => front(k, n, (x) => ground(n * house + x)))
        // The end and middle houses stand a little forward.
        if (proud)
          for (const [x, to] of [
            [n * house, -1],
            [(n + 1) * house, 1],
          ])
            cheek(k, x, low, n === 3 ? 15.1 : 16.1, 0, proud, to, x < 5.5 ? stucco : gault)
      }
      for (let n = 1; n < 7; n++) {
        const x = n * house + (n < 4 ? 0.16 : -0.16)
        k.box(x, 6.9, 0.12, 0.1, 14, 0.1, iron)
        k.box(x, 13.6, 0.15, 0.26, 0.26, 0.18, iron)
      }
      for (const i of porches) {
        const x = middle(i),
          room = i === 10
        k.at(0, 0, 0, 0, () =>
          porch(k, x, room ? 4.3 : 3.6, ground(x), room ? [-1.93, -1.4, 1.4, 1.93] : [-1.52, 1.52], room)
        )
        if (room) whiteRoom(k, x)
        else k.at(x, 0, 0, 0, () => balcony(k, 1.74, 5.42, 1.42, 0.95))
      }
      rearWalls(k)
      flanks(k)
      roofs(k)
      stacks(k)
      fittings(k)
    })
    return true
  },
}
export default model
