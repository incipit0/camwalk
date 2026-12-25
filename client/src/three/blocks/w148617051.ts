import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { deck, face, glassRail, grid, rect, shell, seen } from '../regional/cranmerParts'
import { panel } from '../regional/hughesHall'
import { sheet } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Kho Building, graduate rooms of Corpus Christi College at Leckhampton, by Bland,
// Brown and Cole. Opened in September 2012.
// West and south sides: Cambridge 2000, 22 July 2012.
// http://www.cambridge2000.com/cambridge2000/html/2012/P72257219e.html
// East side, rooms and plan of a floor: photographs and drawing of the architects.
// https://www.bbcarchitects.co.uk/project/the-kho-building/
// Heights of the roofs, the stair and the storey set back on the south end:
// Environment Agency lidar, December 2019. It has 12.3 m, 9.2 m, 15.2 m and 12.4 m.
// Estimated: the north side, widths of piers and bays, and the frames of the windows.
const brick = seen('brick:#c07a55'),
  dark = 'metal:#3b4046',
  slat = 'metal:#454b51',
  glass = 'glass:#45525a',
  felt = 'matte:#6c6e6d'
const [W, L, inset, storey] = [14, 32.8, 1.05, 3.06]

/** Saw-toothed bay: a narrow light at one end and a wide one which turns back to the wall. */
function bay(k: Kit, x: number, X: number, floors: number, flip: boolean) {
  const corner = flip ? X - 0.6 : x + 0.6
  const p: Vec2 = [x, flip ? -0.8 : -inset],
    q: Vec2 = [corner, -0.06],
    r: Vec2 = [X, flip ? -inset : -0.8]
  const top = floors * storey
  sheet(
    k,
    [
      [p[0], top, p[1]],
      [q[0], top, q[1]],
      [r[0], top, r[1]],
    ],
    dark
  )
  for (const [a, b] of [
    [p, q],
    [q, r],
  ])
    face(k, a, b, (w) => {
      const wide = w > 1.5
      panel(k, 0, w, -0.35, top, 0, glass)
      for (const u of wide ? [0.05, 0.72, w - 0.05] : [0.05, w - 0.05])
        k.box(u, top / 2, 0.02, u === 0.72 ? 0.12 : 0.08, top, 0.07, dark)
      for (let f = 0; f <= floors; f++)
        k.box(w / 2, f ? f * storey - 0.1 : 0, 0.02, w, f ? 0.42 : 0.24, 0.08, dark)
      if (wide) for (let f = 0; f < floors; f++) k.box(0.4, f * storey + 0.95, 0.02, 0.6, 0.07, 0.06, dark)
      // A flat shade of perforated metal hangs over every window.
      for (let f = 1; f <= floors; f++) {
        const y = f * storey - 0.16,
          out = wide ? 1.15 : 0.6,
          left = flip || !wide ? 0 : -0.55,
          right = flip && wide ? w + 0.55 : w
        k.box((left + right) / 2, y, out / 2, right - left, 0.05, out, slat)
        k.box((left + right) / 2, y, out, right - left, 0.13, 0.06, dark)
      }
    })
}
/** Piers fill what the bays leave of a wall. */
function side(k: Kit, a: Vec2, b: Vec2, bays: Vec2[], floors: number, flip: boolean) {
  const top = floors * storey + 0.12
  face(k, a, b, (w) => {
    for (const [i, [x, X]] of bays.entries()) {
      bay(k, x, X, floors, flip)
      const from = i ? bays[i - 1][1] : 0
      if (x - from > 0.1) k.box((from + x) / 2, top / 2 - 0.2, -0.65, x - from, top + 0.4, 1, brick)
    }
    const last = bays[bays.length - 1][1]
    if (w - last > 0.1) k.box((last + w) / 2, top / 2 - 0.2, -0.65, w - last, top + 0.4, 1, brick)
  })
}
/** Louvred glass wall of the stair and of the entrance. */
function louvres(k: Kit, w: number, from: number, top: number) {
  panel(k, 0, w, -0.3, top, 0, 'glass:#59656a')
  const n = Math.round(w / 1.2)
  for (let i = 0; i <= n; i++) k.box((i * w) / n, top / 2, 0.03, 0.07, top, 0.08, dark)
  for (let y = 1.02; y < from; y += 1.02) k.box(w / 2, y, 0.03, w, 0.06, 0.07, dark)
  for (let y = from; y < top; y += 0.42) k.box(w / 2, y, 0.22, w + 0.1, 0.05, 0.22, slat)
}

const model: BuildingDetail = {
  id: 'w148617051',
  name: 'Kho Building',
  view: [-1170, 250, -1184.2, 252.8, 5],
  wall: brick,
  eaves: 12.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    grid(k, [-1194.7, 234.2], 10.6, () => {
      const four = 4 * storey,
        three = 3 * storey
      // West side, from the north end.
      const north = [1.1, 5.4, 9.7, 14].map((x): Vec2 => [x, x + 3.1])
      side(k, [0, 0], [0, 18.9], north, 4, false)
      side(
        k,
        [0, 24.4],
        [0, L],
        [
          [1.1, 4],
          [5.1, 7.5],
        ],
        3,
        false
      )
      face(k, [0.75, 18.9], [0.75, 24.4], (w) => louvres(k, w, 0.6, 15.2))
      // East side, from the south end. The way in lies between the two parts.
      side(
        k,
        [W, L],
        [W, L - 11],
        [
          [1.7, 4.8],
          [6.2, 9.4],
        ],
        3,
        true
      )
      const rest = [1.8, 5.9, 10, 14.1].map((x): Vec2 => [x, x + 3])
      side(k, [W, L - 14.6], [W, 0], rest, 4, true)
      face(k, [W - 1.5, L - 11], [W - 1.5, L - 14.6], (w) => {
        louvres(k, w, 3.3, four)
        k.box(w / 2, 1.1, 0.04, 1.9, 2.25, 0.06, 'glass:#8b8367')
        for (const x of [-0.98, 0, 0.98]) k.box(w / 2 + x, 1.12, 0.08, 0.07, 2.3, 0.07, dark)
        for (const x of [-0.12, 0.12]) k.box(w / 2 + x, 1.1, 0.14, 0.03, 0.9, 0.03, 'metal:#c3c5c4')
        k.box(w / 2, 2.75, 0.75, w, 0.18, 1.5, dark)
      })
      for (const [z, s] of [
        [L - 11, 1],
        [L - 14.6, -1],
      ])
        face(k, s > 0 ? [W - 1.5, z] : [W - 0.15, z], s > 0 ? [W - 0.15, z] : [W - 1.5, z], (w) =>
          panel(k, 0, w, -0.3, s > 0 ? three : four, -s * 0.001, brick)
        )
      // Ends: a bay at each corner and slots of glass between them.
      for (const [a, b, floors] of [
        [[0, L], [W, L], 3],
        [[W, 0], [0, 0], 4],
      ] as [Vec2, Vec2, number][]) {
        side(
          k,
          a,
          b,
          [
            [1.1, 4.1],
            [9.9, 12.9],
          ],
          floors,
          false
        )
        face(k, a, b, () => {
          for (const x of [6.1, 7.7])
            for (let f = 0; f < floors; f++) {
              k.box(x, f * storey + 1.45, -0.14, 0.46, 2.3, 0.04, glass)
              for (const s of [-1, 1]) k.box(x + s * 0.24, f * storey + 1.45, -0.12, 0.05, 2.4, 0.06, dark)
            }
        })
      }
      // Roofs, with a terrace over the south end.
      deck(k, rect(inset - 0.4, W - inset + 0.4, 0.6, 18.9), four, felt)
      deck(k, rect(5.4, W - 1.4, 18.2, L - 11), four - 0.05, felt)
      deck(k, rect(inset - 0.4, W - inset + 0.4, L - 11, L - 0.6), three, 'matte:#9a8f7f')
      glassRail(
        k,
        [
          [0.9, 24.6],
          [0.9, L - 0.9],
          [W - 0.9, L - 0.9],
          [W - 0.9, L - 11],
        ],
        three
      )
      // Fourth storey of the south end, set back behind its terrace.
      const back = rect(2.7, 11.7, 18.6, 30.2)
      const lights = (from: number, to: number) => (w: number) => {
        k.box(w / 2, three + 1.5, 0.02, w * (to - from), 1.9, 0.05, glass)
        for (let i = 0; i <= 4; i++)
          k.box(w * (from + ((to - from) * i) / 4), three + 1.5, 0.05, 0.07, 1.95, 0.06, dark)
      }
      shell(k, back, [three - 0.1, 12.2], 'metal:#6f767b', {
        0: lights(0.06, 0.94),
        1: lights(0.08, 0.55),
        3: lights(0.6, 0.95),
      })
      k.box(7.2, 12.3, 24.4, 9.7, 0.34, 12.3, dark)
      deck(k, rect(2.4, 12, 18.3, 30.5), 12.48, felt)
      glassRail(
        k,
        [
          [2.7, 24.8],
          [2.7, 30.1],
          [11.7, 30.1],
          [11.7, 18.5],
          [9.3, 18.5],
        ],
        12.48,
        1
      )
      // Stair and lift. The louvres of the stair run on round its head.
      const stair = rect(0.8, 5.5, 18.9, 24.4)
      shell(k, stair, [three - 0.2, 15.1], 'metal:#33383d', { 3: null })
      deck(k, rect(0.6, 5.7, 18.7, 24.6), 15.2, felt)
      for (let y = three + 0.5; y < 15.3; y += 0.42)
        for (const [x, z, w, d] of [
          [3.15, 24.6, 5, 0.22],
          [3.15, 18.7, 5, 0.22],
          [5.7, 21.65, 0.22, 5.9],
        ])
          if (z !== 18.7 || y > four) k.box(x, y, z, w, 0.05, d, slat)
      shell(k, rect(5.5, 9.2, 10, 18.9), [four - 0.1, 14.6], 'metal:#596066')
      k.box(7.35, 14.65, 14.45, 4.1, 0.2, 9.3, dark)
    })
    return true
  },
}
export default model
