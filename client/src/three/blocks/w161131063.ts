import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  climber,
  lead,
  mullioned,
  mullionedOpening,
  pipe,
  slope,
  summer,
  white,
} from '../regional/emmanuelNewCourt'
import { stonework } from '../regional/emmanuelStone'
import { elevation, masonry, panel, sheet, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Ralph Symons built this range as the first college chapel in 1584-89. It
// was the library from 1679 and is now a hall below attic lecture rooms.
// RCHME describes four matching windows on both sides, the rubble and quoins.
// https://www.british-history.ac.uk/rchme/cambs/pp61-71
// Court front: https://cambridge2000.com/cambridge2000/html/0009/P9042335.html
// North gable: https://www.geograph.org.uk/photo/5553483 (Bob Harvey, 2017)
const rubble = 'rubble:#ebe3da'
const stone = 'stone:#cdbb9a'
const tiles = 'slate:#b8937f'
const board = '#efece2'
const cream = 'plaster:#d8c9a8'
export const eaves = 6.1
export const ridge = 11.7
const sides = [-1, 1]
// Window centres from the north gable, shared by the dormers above.
export const bays = [3.65, 7.6, 11.5, 15.4]

// Alternate long and short quoins climb the corners of the rubble walls.
function quoins(k: Kit, x: number, side: number, top: number, odd: boolean) {
  for (let y = 0.1, i = odd ? 1 : 0; y < top - 0.2; y += 0.34, i++)
    k.box(x + (side * (i % 2 ? 0.5 : 0.3)) / 2, y + 0.165, -0.13, i % 2 ? 0.5 : 0.3, 0.325, 0.3, stone)
}

// The low sun sees the full depth of the painted timber board and its gutter.
function wallHead(k: Kit, w: number) {
  k.box(0, 5.88, 0.045, w, 0.43, 0.17, board)
  k.box(0, 5.68, 0.07, w, 0.055, 0.21, white)
  k.box(0, 6.085, 0.13, w, 0.11, 0.3, white)
  k.box(0, 6.146, 0.17, w, 0.05, 0.24, lead)
}

// White timber dormers, each with a band of cream panels below three lights.
// Their faces stand just behind the wall. The lead aprons meet the tiles.
function dormer(k: Kit, x: number) {
  const pitch = (ridge - eaves) / 4.85
  k.at(x, 0, -0.32, 0, () => {
    const r = 1.04,
      sill = 6.6,
      cill = 7.24,
      plate = 8.45,
      apex = 9.95
    // Cheeks run back until the main roof covers their feet.
    const depth = (y: number) => -((y - eaves) / pitch - 0.32)
    for (const s of sides) {
      const a: Point = [s * r, 6.3, 0],
        b: Point = [s * r, plate, 0]
      const c: Point = [s * r, plate, depth(plate) - 0.05],
        d: Point = [s * r, 6.3, depth(6.3) - 0.05]
      if (s > 0) sheet(k, a, d, c, b, cream)
      else sheet(k, d, a, b, c, cream)
    }
    k.box(0, 6.43, 0.02, 2 * r + 0.05, 0.34, 0.06, lead)
    panel(k, 0, (sill + plate) / 2, 0.012, 2 * r, plate - sill, white)
    for (const y of [sill + 0.05, cill - 0.03, plate - 0.045])
      k.box(0, y, 0.045, 2 * r + 0.02, 0.105, 0.085, white)
    k.box(0, cill + 0.035, 0.066, 2 * r + 0.11, 0.05, 0.14, white)
    for (let i = 0; i <= 3; i++) {
      const u = (i / 3 - 0.5) * (2 * r - 0.12)
      k.box(u, (sill + plate) / 2, 0.043, 0.12, plate - sill, 0.08, white)
    }
    for (let i = 0; i < 3; i++) {
      const u = ((i + 0.5) / 3 - 0.5) * (2 * r - 0.12)
      panel(k, u, (sill + cill) / 2 + 0.01, 0.021, 0.52, 0.46, cream)
      panel(k, u, (cill + plate) / 2 + 0.02, 0.022, 0.51, plate - cill - 0.17, 'glass:#5d6b74')
      for (const s of sides)
        k.box(u + s * 0.249, (cill + plate) / 2 + 0.02, 0.04, 0.038, plate - cill - 0.17, 0.04, white)
      panel(k, u, (cill + plate) / 2 + 0.02, 0.031, 0.027, plate - cill - 0.17, white)
      for (const t of [-1, 1]) panel(k, u, (cill + plate) / 2 + 0.02 + t * 0.17, 0.033, 0.5, 0.027, white)
    }
    // The open pediment has a flat cornice and a pair of white bargeboards.
    const half = r + 0.17,
      foot = plate + 0.16
    k.box(0, plate + 0.085, 0.09, 2 * half + 0.05, 0.15, 0.26, white)
    k.tri([-half, foot, 0.028], [half, foot, 0.028], [0, apex - 0.03, 0.028], cream)
    const angle = Math.atan2(apex - foot, half),
      run = Math.hypot(half, apex - foot)
    for (const s of sides) {
      k.box((s * half) / 2, (foot + apex) / 2 - 0.045, 0.1, run + 0.05, 0.14, 0.15, white, 0, 0, -s * angle)
      const a: Point = [s * (half + 0.06), foot - 0.02, 0.2],
        b: Point = [0, apex + 0.055, 0.2]
      const c: Point = [0, apex + 0.055, depth(apex) - 0.15],
        d: Point = [s * (half + 0.06), foot - 0.02, depth(foot) - 0.1]
      slope(k, [d, a, b, c], tiles)
    }
    k.rod(0, apex + 0.052, 0.17, 0, apex + 0.052, depth(apex) - 0.1, 0.035, 'slate:#c49a86', 6)
  })
}

function side(k: Kit, site: Feature, a: Vec2, b: Vec2, centres: number[], court: boolean) {
  elevation(k, site, a, b, (w, base) => {
    const fine = stonework(k)
    const spots = centres.map((s) => (court ? s - w / 2 : w / 2 - s))
    masonry(
      fine,
      w,
      base,
      5.7,
      rubble,
      spots.map((x) => mullionedOpening(x, 1.7, 2.2, 5.33, 0.21)),
      stone
    )
    for (const x of spots) mullioned(k, x, 1.7, 2.2, 5.33, 3, [3.22, 4.31], stone, 0.21)
    panel(fine, 0, (0.52 + base) / 2, 0.06, w, 0.52 - base, 'rubble:#d5cabd')
    k.box(0, 0.545, 0.03, w, 0.06, 0.1, stone)
    quoins(k, court ? -w / 2 : w / 2, court ? 1 : -1, 5.62, court)
  })
}

// The gable is a complete wall above the roof. Its upper window keeps the
// rubble courses in line on both sides.
function gable(k: Kit, w: number, north: boolean) {
  const fine = stonework(k)
  const top = ridge + 0.17,
    rise = top - eaves
  const reach = (y: number) => (w / 2) * (1 - (y - eaves) / rise)
  const hole = { x: 0.13, half: 0.92, sill: 7.13, head: 8.9 }
  const levels = north ? [eaves, hole.sill, hole.head, top] : [eaves, top]
  for (let i = 1; i < levels.length; i++) {
    const a = levels[i - 1],
      b = levels[i]
    const strips =
      north && i === 2
        ? [
            [-1, hole.x - hole.half],
            [1, hole.x + hole.half],
          ]
        : [[0, 0]]
    for (const [s, u] of strips) {
      const l = s > 0 ? [u, u] : [-reach(a), -reach(b)],
        r = s < 0 ? [u, u] : [reach(a), reach(b)]
      fine.tri([l[0], a, 0], [r[0], a, 0], [r[1], b, 0], rubble)
      if (r[1] - l[1] > 0.01) fine.tri([l[0], a, 0], [r[1], b, 0], [l[1], b, 0], rubble)
    }
  }
  // The back of the parapet shows above the tiles from either court.
  const back = -0.34
  fine.tri([w / 2, eaves, back], [-w / 2, eaves, back], [0, top, back], rubble)
  const angle = Math.atan2(rise, w / 2),
    run = Math.hypot(rise, w / 2)
  for (const s of sides) {
    k.box((s * w) / 4, (eaves + top) / 2 + 0.05, -0.16, run + 0.12, 0.13, 0.47, stone, 0, 0, -s * angle)
    // Corbelled kneelers carry the foot of the coping past the wall.
    k.box(s * (w / 2 + 0.04), eaves + 0.05, -0.16, 0.46, 0.26, 0.47, stone)
    k.box(s * (w / 2 - 0.02), eaves - 0.16, -0.16, 0.31, 0.2, 0.43, stone)
  }
  k.box(0, top + 0.1, -0.16, 0.34, 0.2, 0.47, stone)
}

function northGable(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    const x = 0.17,
      width = 2.78
    masonry(stonework(k), w, base, eaves, rubble, [mullionedOpening(x, width, 3.46, 5.36, 0.21)], stone)
    mullioned(k, x, width, 3.46, 5.36, 4, [4.55], stone, 0.21)
    k.box(0, 3.13, 0.055, w, 0.09, 0.13, stone)
    k.box(0, 3.07, 0.028, w, 0.055, 0.07, stone)
    quoins(k, -w / 2, 1, 5.7, true)
    quoins(k, w / 2, -1, 5.7, true)
    gable(k, w, true)
    // A timber window of three transomed lights serves the attic.
    const u = 0.13,
      r = 0.84,
      low = 7.19,
      high = 8.84,
      y = (low + high) / 2
    panel(k, u, y, -0.11, 1.84, 1.78, white)
    for (let i = 0; i < 3; i++) {
      const v = u + (i - 1) * 0.545
      for (const [m, h] of [
        [low + 0.55, 0.96],
        [high - 0.33, 0.48],
      ]) {
        panel(k, v, m, -0.1, 0.45, h, 'glass:#5d6b74')
        for (const s of sides) panel(k, v + s * 0.077, m, -0.095, 0.015, h, lead)
        for (let n = 1; n < Math.round(h / 0.2); n++)
          panel(k, v, m - h / 2 + n * 0.2, -0.094, 0.45, 0.015, lead)
      }
    }
    for (const s of [-1.5, -0.5, 0.5, 1.5]) k.box(u + s * 0.545, y, -0.055, 0.085, 1.72, 0.11, white)
    k.box(u, high - 0.62, -0.05, 2 * r, 0.075, 0.12, white)
    k.box(u, high + 0.01, -0.03, 1.84, 0.1, 0.15, white)
    k.box(u, low - 0.03, 0.02, 1.94, 0.08, 0.2, white)
  })
}

const model: BuildingDetail = {
  id: 'w161131063',
  name: 'Old Library, Emmanuel College',
  view: [438, -40.5, 443.6, -22, 5.6],
  wall: rubble,
  roof: tiles,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const [hall, south, east, gate, north] = site.points
    side(k, site, north, hall, bays, true)
    side(k, site, hall, south, [], true)
    side(k, site, east, gate, bays, false)
    northGable(k, site, gate, north)
    elevation(k, site, south, east, (w, base) => {
      masonry(stonework(k), w, base, eaves, rubble)
      gable(k, w, false)
    })
    // One roof and eaves board run past the slight bend at the Hall.
    for (const [a, b, court] of [
      [north, south, true],
      [east, gate, false],
    ] as const)
      elevation(k, site, a, b, (w) => {
        const r = w / 2
        slope(
          k,
          [
            [-r + 0.1, 6.12, 0.27],
            [r - 0.1, 6.12, 0.27],
            [r - 0.1, ridge, -4.85],
            [-r + 0.1, ridge, -4.85],
          ],
          tiles
        )
        wallHead(k, w - 0.5)
        for (const s of bays) dormer(k, court ? s - r : r - s)
        for (const s of court ? [0.55, 9.05, 18.1] : [0.5, 9.5, 20.6])
          pipe(k, court ? s - r : r - s, 0, 5.67, 'metal:#5c6266')
        if (!court) return
        k.rod(-r, ridge + 0.02, -4.85, r, ridge + 0.02, -4.85, 0.09, 'slate:#c49a86', 6)
        climber(
          k,
          161131063,
          0.5 - r,
          3.35 - r,
          95,
          (t) => [0.3, 5.45 - 1.9 * t ** 2.2 - 0.9 * (1 - t) ** 6],
          summer,
          0.14
        )
        for (const s of [9.65, 13.45])
          climber(k, s * 100, s - 0.75 - r, s + 0.75 - r, 26, () => [2.3, 3.55], summer)
      })
    return true
  },
}
export default model
