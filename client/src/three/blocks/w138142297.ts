import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { foot } from '../regional/botanicWestParts'
import { chimney, hipped, on } from '../regional/groveParts'
import { deck, flat, onSite, sash, wall, type Opening } from '../regional/hillsVillas'
import type { BuildingDetail } from './types'

// Cory Lodge, 1924 and 1925, by M. H. Baillie Scott. The offices of the Botanic Garden.
//
// Measured: eaves, the ridges of the main range and of both wings, and the 3.2 m high
// balcony between them, Environment Agency 1 m height survey, flown on 11 December 2019.
// Seen: the garden front, April 2000: white brick, green shutters, four white columns
// below a balcony with crossed rails, slate hips, tall stacks at both ends.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4240787.html
// Date and architect: https://capturingcambridge.org/newtown/bateman-street/cory-lodge/
//
// Estimates: the side towards the drive with its door, both ends and the service wing
// except for its hipped roof and roof light.
const paint = 'paintedStock:#efede4',
  white = '#f3f1ea',
  green = '#56702f',
  slate = 'slate:#64686b',
  brick = 'brick:#9a6148',
  black = 'metal:#3b423b'
const eaves = 5.6,
  ridge = 6.95
/** Along the garden front from its north end, and back from it. */
const [end, north, south, back, loggia] = [17, 6.8, 10.6, -12.3, -4.8]

const light = (x: number, y: number, w: number, h: number, panes: Vec2): Opening =>
  sash(x, y, w, h, { panes, frame: white, bar: 0.035, sill: y > 0.3 ? white : undefined })
/** Louvred shutters folded back beside a window. */
function shutters(k: Kit, x: number, y: number, w: number, h: number) {
  for (const s of [-1, 1]) {
    const c = x + s * (w / 2 + 0.36)
    k.box(c, y + h / 2, 0.04, 0.6, h + 0.08, 0.06, green)
    for (const v of [0.27, 0.73])
      flat(k, c - 0.22, c + 0.22, y + h * (v - 0.2), y + h * (v + 0.2), 0.074, '#465d27')
  }
}
/** Garden end of a wing. */
function wing(k: Kit, w: number, base: number) {
  const x = w / 2
  wall(k, [0, w, base, eaves], paint, [light(x, 0.12, 1.45, 2.45, [4, 5]), light(x, 3.7, 1.3, 1.45, [4, 3])])
  shutters(k, x, 0.12, 1.45, 2.45)
  shutters(k, x, 3.7, 1.3, 1.45)
}
/** Rails that cross in each bay between two posts. */
function lattice(k: Kit, [l, r]: Vec2, y: number) {
  const n = 4
  for (let i = 0; i <= n; i++) k.box(l + ((r - l) * i) / n, y + 0.48, 0, 0.07, 0.96, 0.07, white)
  for (const h of [0.1, 0.93]) k.box((l + r) / 2, y + h, 0, r - l, 0.06, 0.06, white)
  for (let i = 0; i < n; i++) {
    const [a, b] = [l + ((r - l) * i) / n, l + ((r - l) * (i + 1)) / n]
    k.rod(a, y + 0.12, 0, b, y + 0.9, 0, 0.018, white, 4)
    k.rod(a, y + 0.9, 0, b, y + 0.12, 0, 0.018, white, 4)
  }
}

const model: BuildingDetail = {
  id: 'w138142297',
  name: 'Cory Lodge',
  view: [744, 1144.5, 762, 1138, 3],
  wall: paint,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6) return false
    const base = foot(k)
    onSite(k, p[5], p[0], () => {
      const side = (a: Vec2, b: Vec2, top: number, openings: Opening[] = []) =>
        on(k, a, b, (w) => wall(k, [0, w, base, top], paint, openings))
      on(k, [0, 0], [north, 0], (w) => wing(k, w, base))
      on(k, [south, 0], [end, 0], (w) => wing(k, w, base))
      // Loggia below the balcony
      side([north, 0], [north, loggia], eaves)
      side([south, loggia], [south, 0], eaves)
      on(k, [north, loggia], [south, loggia], (w) => {
        wall(k, [0, w, base, eaves], paint, [
          light(w / 2, 0.1, 1.9, 2.4, [4, 5]),
          light(w / 2, 3.75, 1.15, 1.4, [4, 3]),
        ])
      })
      const floor: Vec2[] = [
        [north, 0],
        [south, 0],
        [south, loggia],
        [north, loggia],
      ]
      deck(k, floor, 3.2, 'metal:#8b9092')
      deck(k, floor, 2.8, white, true)
      deck(k, floor, 0.06, 'flags:#c2b9a6')
      k.box((north + south) / 2, 3, -0.12, south - north, 0.42, 0.3, white)
      k.at(0, 0, -0.1, 0, () => lattice(k, [north + 0.05, south - 0.05], 3.2))
      for (const x of [north + 0.2, north + 1.35, south - 1.35, south - 0.2]) {
        k.cyl(x, 1.45, -0.14, 0.11, 0.14, 2.75, white, 10)
        k.box(x, 2.76, -0.14, 0.32, 0.1, 0.32, white)
        k.box(x, 0.08, -0.14, 0.36, 0.14, 0.36, white)
      }
      // The ends, the drive side and the service wing
      side([end, 0], [end, back], eaves, [
        light(2.6, 0.9, 1.2, 1.6, [4, 3]),
        light(9.7, 0.9, 1.2, 1.6, [4, 3]),
        light(2.6, 3.7, 1.1, 1.4, [4, 3]),
        light(9.7, 3.7, 1.1, 1.4, [4, 3]),
      ])
      on(k, [end, back], [0, back], (w) => {
        wall(k, [0, w, base, eaves], paint, [
          light(2.4, 0.9, 1.3, 1.6, [4, 3]),
          light(5.6, 0.9, 1.3, 1.6, [4, 3]),
          light(11.6, 0.9, 1.3, 1.6, [4, 3]),
          light(14.8, 0.9, 1.3, 1.6, [4, 3]),
          ...[2.4, 5.6, 8.6, 11.6, 14.8].map((x) => light(x, 3.7, 1.2, 1.4, [4, 3])),
        ])
        for (const x of [2.4, 5.6, 11.6, 14.8]) shutters(k, x, 0.9, 1.3, 1.6)
        // Door to the forecourt
        k.box(8.6, 1.08, 0.02, 1.35, 2.2, 0.06, white)
        k.box(8.6, 1.04, 0.05, 1.05, 2.05, 0.05, green)
        for (const v of [0.5, 1.45]) k.box(8.6, v, 0.08, 0.74, 0.7, 0.012, '#465d27')
        k.box(8.6, 2.42, 0.4, 1.9, 0.12, 0.9, white)
        for (const x of [7.8, 9.4]) k.box(x, 1.2, 0.72, 0.12, 2.4, 0.12, white)
        k.box(8.6, -0.05, 0.42, 1.9, 0.16, 0.9, 'stone:#c9c0ac')
      })
      side([0, back], [0, -6.1], eaves)
      side([0, -6.1], [0, 0], eaves, [light(3, 3.7, 1.1, 1.4, [4, 3]), light(3, 0.9, 1.1, 1.5, [4, 3])])
      const wingEaves = 2.75
      side([0, back], [-5, back], wingEaves, [light(1.6, 1, 1, 1.2, [3, 3]), light(3.6, 1, 1, 1.2, [3, 3])])
      side([-5, back], [-5, -6.1], wingEaves, [light(3, 1, 1.2, 1.2, [4, 3])])
      side([-5, -6.1], [0, -6.1], wingEaves, [
        light(1.4, 1, 1, 1.2, [3, 3]),
        light(3.6, 0.05, 0.9, 2.1, [2, 4]),
      ])
      const look = { over: 0.38, trim: white, gutter: black }
      hipped(k, [-5, back, 0.3, -6.1], [wingEaves, 4.6], slate, { ...look, ends: [3, 0], along: true })
      k.at(-3.2, 3.55, -7.6, 0, () => k.box(0, 0.3, 0, 0.8, 0.08, 0.9, 'glass:#8fa3ad', 0.54))
      hipped(k, [0, back, end, -5], [eaves, ridge], slate, look)
      hipped(k, [0, -8.6, north, 0], [eaves, ridge - 0.02], slate, { ...look, ends: [0, 3.4] })
      hipped(k, [south, -8.6, end, 0], [eaves, ridge - 0.04], slate, { ...look, ends: [0, 3.2] })
      chimney(k, 0.9, -9.3, [4.5, 9.4], [0.95, 1.5], brick, 2, '#b8694a')
      chimney(k, end + 0.1, -6.3, [base, 9.7], [0.95, 1.7], brick, 2, '#b8694a')
    })
    return true
  },
}
export default model
