import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { block, onSide, rect } from './judgeParts'
import {
  archDoor,
  chimney,
  crossGable,
  dormer,
  elevation,
  merlons,
  polygon,
  prism,
  wing,
  type Light,
  type Side,
  type Skin,
} from './leysParts'

// Gisborne Court of Peterhouse, by W. McIntosh Brookes, 1825 to 1826: white
// brick with stone dressings under slate. Cambridge 2000 P8242173 (24 August
// 2000) shows the north range from the court. Geograph 2703479 and 2704255
// (November 2011) show its stair tower, chimney turrets and lead-grey dormers.
// The Royal Commission's survey of 1959 gives the south range the same storeys,
// strings and battlements. Its bays mirror the north range here, which is an
// estimate, as are the outer fronts.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8242173.html
// https://www.geograph.org.uk/photo/2703479
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
export const white = 'stock:#dedfda',
  stone = 'portland:#e0d6bf'
const slate = 'slate:#8d959d',
  frame = '#6b7780'
const eaves = 7.1,
  parapet = 7.3
export const skin: Skin = {
  wall: white,
  dress: stone,
  bars: stone,
  bands: [
    [3.3, 0.16],
    [6.85, 0.2],
  ],
}
const low = (at: number[]): Light => ({ y: 1.05, h: 1.6, w: 1.25, at, lights: 2, rails: [0.62] }),
  high = (at: number[]): Light => ({ y: 4.25, h: 1.9, w: 1.25, at, lights: 2, rise: 0.5, rails: [0.5] })

/** The front to the court. Distances run from the end with the stair tower. */
function courtFront(k: Kit, a: Vec2, b: Vec2, east: boolean, ridge: number, half: number) {
  onSide(k, a, b, (w) => {
    const at = (list: number[]) => list.map((x) => (east ? w - x : x)).sort((p, q) => p - q)
    const span = (x: number, X: number): Vec2 => (east ? [w - X, w - x] : [x, X])
    const slope = (ridge - eaves) / half,
      wide = 1.75,
      door = 20.6
    elevation(
      k,
      span(0, door - wide),
      [-0.3, parapet],
      [low(at([2.6, 5, 11.3, 14.9, 17.4])), high(at([2.6, 5, 11.3, 14.9, 17.4]))],
      skin
    )
    elevation(k, span(door + wide, w), [-0.3, parapet], [low(at([23.6, 25.8])), high(at([23.6, 25.8]))], skin)
    // The doorway stands below one tall window that reaches into its gable.
    const c = at([door])[0]
    elevation(
      k,
      [c - wide, c + wide],
      [-0.3, 8],
      [{ y: 3.9, h: 3.7, w: 1.75, at: [c], lights: 3, rise: 0.7, rails: [0.45] }],
      { ...skin, bands: [] }
    )
    crossGable(k, { x: c, w: 2 * wide, y: 8, apex: 9.7, eaves, slope, finish: slate, wall: white, cope: stone })
    archDoor(k, c, 0.12, 1.3, 2.45, '#2b2d2b', stone)
    for (const [x, X] of [
      [0, door - wide],
      [door + wide, w],
    ])
      merlons(k, span(x, X), parapet, { wall: white, cap: stone, pitch: 1.35, high: 0.6 })
    for (const x of at([3.8, 11.3, 14.9, 17.4, 24.7]))
      dormer(k, x, [1.25, 1.15], { eaves, slope, back: 0.75, finish: slate, paint: frame })
    // Stair tower with battlements and narrow lights
    const tower = at([7.9])[0],
      ring = polygon(tower, 0.3, 1.62)
    prism(k, ring, [-0.3, 9.5], white, 'metal:#8f979c')
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % 8]
      if ((p[1] + q[1]) / 2 < 0.3 && i !== 1) return
      onSide(k, p, q, (s) => {
        for (const y of [3.3, 6.85, 9.3]) block(k, [-0.02, s + 0.02], [y, y + 0.16], [0, 0.07], stone, 'ftu')
        block(k, [0.05, s - 0.05], [9.5, 10.1], [-0.25, 0], white, 'flrb')
        block(k, [0.02, s - 0.02], [10.1, 10.2], [-0.28, 0.04], stone, 'flrtb')
        if ((p[1] + q[1]) / 2 < 1.5) return
        for (const [y, h] of [
          [1.6, 1.3],
          [5, 1.5],
        ]) {
          rect(k, s / 2 - 0.3, s / 2 + 0.3, y - 0.12, y + h + 0.14, 0.02, stone)
          rect(k, s / 2 - 0.17, s / 2 + 0.17, y, y + h, 0.034, 'glass:#3c4752')
        }
      })
    })
    // Slim turrets carry flues above the parapet.
    for (const x of at([0.35, 12.9, 22.7])) {
      prism(k, polygon(x, 0.05, 0.42), [-0.3, 10.2], white)
      for (const y of [6.85, 10.2]) prism(k, polygon(x, 0.05, 0.5), [y, y + 0.22], stone, stone)
      prism(k, polygon(x, 0.05, 0.38), [10.4, 10.85], white, stone)
    }
    for (const x of at([13.4, 25.2])) chimney(k, x, -half, [ridge - 1, 12.9], white, 4, 0.9)
  })
}

/** Both ranges stand on four corners, with the court on the first side and Coe Fen at the free end. */
export function gisborneRange(k: Kit, site: Feature, at: [Vec2, Vec2, Vec2, Vec2], east: boolean, back?: Side) {
  const deep = Math.hypot(at[2][0] - at[1][0], at[2][1] - at[1][1]),
    ridge = 10.2,
    sides = [2.2, deep - 2.2],
    rear = [3, 6.6, 10.2, 13.8, 17.4, 21, 24.4]
  const end: Side = {
    rows: [low(sides), high(sides)],
    paint(w) {
      // Two-light window in the gable
      rect(k, w / 2 - 0.75, w / 2 + 0.75, 7.3, 8.75, 0.02, stone)
      for (const s of [-0.32, 0.32])
        rect(k, w / 2 + s - 0.26, w / 2 + s + 0.26, 7.45, 8.6, 0.034, 'glass:#3c4752')
    },
  }
  wing(k, site, {
    at,
    eaves,
    ridge,
    skin,
    sides: [null, east ? end : null, back ?? { rows: [low(rear), high(rear)] }, east ? null : end],
    roof: { finish: slate, over: 0, cope: stone, gutter: false },
  })
  courtFront(k, at[0], at[1], east, ridge, deep / 2)
}
