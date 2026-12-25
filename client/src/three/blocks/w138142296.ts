import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { fins, foot, glassRail, screen, slab } from '../regional/botanicWestParts'
import { on } from '../regional/groveParts'
import { deck, flat, wall, type Opening } from '../regional/hillsVillas'
import type { BuildingDetail } from './types'

// Sainsbury Laboratory by Stanton Williams, opened in 2011, Stirling Prize 2012.
//
// Measured: both roofs, the raised roof lights and the 4.6 m canopy over the court,
// Environment Agency 1 m height survey, flown on 11 December 2019.
// Seen: the garden front with its glazed terrace, concrete bands, blades and honey
// limestone, February 2011.
// https://www.cambridge2000.com/cambridge2000/html/2011/P21448690e.html
// Materials and plan: https://www.archisearch.gr/architecture/stirling-prize-2012-sainsbury-laboratory-stanton-williams/
//
// Estimates: the rhythm of the north, east and west sides, of which no photograph
// was found, and the main door at the north end of the west side. The survey shows
// the north wall 5 m further south than the mapped outline, which is kept here.
const lime = 'stone:#dcc8a2',
  blade = '#e0d2b4',
  concrete = '#cfcbc0',
  soffit = '#bdb9ae',
  roof = 'matte:#a5a49e',
  dark = '#2c3133'
/** First-floor slab, then the edge of the low and of the high roof. */
const floor: Vec2 = [3.6, 4.3],
  low: Vec2 = [7.8, 8.62],
  high: Vec2 = [9.68, 10.24]

/** Plan in metres along and behind the north side of the court. */
const at = (u: number, v: number): Vec2 => [686.8 + 0.988 * u + 0.156 * v, 1032.8 - 0.156 * u + 0.988 * v]

/** Laboratories: stone below, blades before glass above, each between two bands of concrete. */
function range(k: Kit, w: number, base: number, holes: Opening[] = []) {
  wall(k, [0, w, base, floor[0]], lime, holes)
  k.box(w / 2, (floor[0] + floor[1]) / 2, -0.12, w, floor[1] - floor[0], 0.3, concrete)
  screen(k, [0, w], [floor[1], low[0]], -0.55, { step: 2.4, rails: [5.3] })
  fins(k, [0.12, w - 0.12], [floor[1], low[0]], [-0.55, -0.04], { step: 1.2, thick: 0.16, finish: blade })
  // Closed panels between some of the blades
  const n = Math.max(1, Math.round((w - 0.24) / 1.2)),
    step = (w - 0.24) / n
  for (let i = 0; i < n; i++)
    if ((i * 7) % 11 < 4) flat(k, 0.12 + i * step, 0.12 + (i + 1) * step, floor[1], low[0], -0.3, blade)
}
const strip = (x: number, w: number, y = 2, h = 1.1): Opening => ({
  ring: [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w / 2, y + h],
    [x - w / 2, y + h],
  ],
  deep: 0.35,
  frame: dark,
  glass: 'glass:#39474c',
  cols: Array.from({ length: Math.round(w / 1.4) - 1 }, (_, i) => (i + 1) / Math.round(w / 1.4)),
})

/** Glazed rooms behind blades, under the long roof beside the court and the café. */
function terraceFront(k: Kit, w: number) {
  screen(k, [0, w], [floor[1], high[0]], 0, { step: 2.7, rails: [6.9] })
  fins(k, [0.2, w * 0.72], [floor[1], high[0]], [0, 1.25], { step: 2.7, thick: 0.22, finish: concrete })
  // Two plain bays, then a closed corner
  flat(k, w - 2.6, w, floor[1], high[0], 0.05, concrete)
}

const model: BuildingDetail = {
  id: 'w138142296',
  name: 'Sainsbury Laboratory',
  view: [716.5, 1117.2, 741.4, 1108.6, 5],
  wall: lime,
  roof,
  eaves: low[1],
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 9) return false
    const base = foot(k)
    // Low roof over the north and east ranges, with the canopy over the court
    slab(k, [at(0.2, 38.5), at(60.7, 38.5), p[5], p[6], p[7], p[8]], low, concrete, roof, [1])
    // High roof along the terrace, from the garden to the north range
    slab(k, [p[3], p[4], at(60.7, 20), at(43, 20), at(42.95, 38.5)], high, concrete, roof)
    // Roof lights over the north range, plant over the east one
    slab(k, [at(6, 31), at(43, 31), at(43, 20), at(6, 20)], [low[1], 10.25], 'metal:#8f9696', roof)
    slab(k, [at(62.2, 50), at(66.2, 50), at(66.2, 23), at(62.2, 23)], [low[1], 10.2], 'metal:#a3a9a8', roof)
    for (const [a, b] of [
      [at(6, 31), at(43, 31)],
      [at(60.7, 79), at(60.7, 20)],
    ])
      on(k, a, b, (w) =>
        screen(k, [0.3, w - 0.3], [low[1] + 0.25, 9.6], 0.02, { step: 3, glass: 'glass:#8a9a9c' })
      )

    // North side of the court
    on(k, p[0], p[1], (w) => {
      screen(k, [0, w], [base, floor[0]], -0.35, { step: 1.8, rails: [2.7] })
      for (let i = 0; i <= 7; i++)
        k.box(0.35 + (i * (w - 0.7)) / 7, (base + floor[0]) / 2, -0.15, 0.6, floor[0] - base, 0.5, lime)
      k.box(w / 2, (floor[0] + floor[1]) / 2, -0.1, w, floor[1] - floor[0], 0.4, concrete)
      screen(k, [0, w], [floor[1], low[0]], -0.95, { step: 2.4, rails: [6.9] })
      fins(k, [0.12, w - 0.12], [floor[1], low[0]], [-0.95, -0.05], { step: 2.4, thick: 0.2, finish: blade })
      deck(
        k,
        [
          [0, 0],
          [w, 0],
          [w, -1],
          [0, -1],
        ],
        floor[1],
        concrete
      )
    })
    // East side of the court, then the front above the café
    on(k, p[1], p[2], (w) => {
      screen(k, [0, w], [base, floor[0]], -0.35, { step: 1.8, rails: [2.7] })
      for (let i = 0; i <= 6; i++)
        k.box(0.35 + (i * (w - 0.7)) / 6, (base + floor[0]) / 2, -0.15, 0.6, floor[0] - base, 0.5, lime)
      flat(k, 0, w, floor[0], floor[1], 0, concrete)
    })
    on(k, p[2], p[3], (w) => flat(k, 0, w, floor[0] - 0.1, floor[1], 0, concrete))
    on(k, at(44.7, 33.9), at(44.3, 79.8), (w) => terraceFront(k, w))
    deck(k, [p[1], p[2], p[3], at(44.3, 83.5), at(44.7, 33.9)], floor[1], '#c3bdae')

    // The garden front: a glazed room behind the terrace, stone set back below it
    on(k, at(44.3, 79.8), at(60.5, 79.8), (w) => {
      screen(k, [0, w], [floor[1], high[0]], 0, { step: 1.35, rails: [5.2, 8.5] })
      fins(k, [0.2, w - 0.1], [floor[1], high[0]], [0, 1.7], { step: 4, thick: 0.28, finish: concrete })
      flat(k, 0, 2.2, floor[1], high[0], 0.05, concrete)
    })
    deck(k, [at(44.3, 83.4), p[4], p[5], at(44.3, 79.8)], floor[1], '#c3bdae')
    on(k, p[3], p[4], (w) => {
      k.at(0, 0, -0.9, 0, () => {
        wall(k, [0, w, base, floor[0]], lime, [
          strip(4, 6.2, 0.55, 2.4),
          { ...strip(9.2, 1.7, 0.02, 2.75), sill: undefined },
          strip(14.2, 6, 2.2, 0.95),
        ])
      })
      deck(
        k,
        [
          [0, 0],
          [w, 0],
          [w, -0.9],
          [0, -0.9],
        ],
        floor[0],
        soffit,
        true
      )
      k.box(w / 2, (floor[0] + floor[1]) / 2, -0.12, w, floor[1] - floor[0], 0.24, concrete)
      glassRail(k, [0.1, w - 0.4], floor[1], -0.12)
    })
    on(k, p[4], p[5], (w) => {
      flat(k, 0, w, base, floor[0], 0, lime)
      k.box(w / 2, (floor[0] + high[0]) / 2, -0.2, w, high[0] - floor[0], 0.4, concrete)
    })
    // South and east sides of the laboratories
    on(k, p[5], p[6], (w) => range(k, w, base, [strip(3.4, 4.2), strip(9.8, 4.2)]))
    on(k, p[6], p[7], (w) => {
      range(
        k,
        w,
        base,
        [6, 16.5, 27, 48, 58.5, 69].map((x) => strip(x, 5.6))
      )
      k.at(37.5, 0, 0, 0, () => service(k, base))
    })
    on(k, p[7], p[8], (w) => {
      range(
        k,
        w,
        base,
        [7, 18, 29, 51, 66].map((x) => strip(x, 5.6))
      )
      k.at(40, 0, 0, 0, () => service(k, base))
    })
    // West end with the entrance, estimated
    on(k, p[8], p[0], (w) => {
      range(k, w, base, [{ ...strip(6.5, 5.6, 0.02, 3), sill: undefined }, strip(16, 5.6), strip(27, 5.6)])
      k.box(6.5, 3.3, 0.7, 6.4, 0.16, 1.4, concrete)
    })
    return true
  },
}
export default model

/** Louvred doors for deliveries. */
function service(k: Kit, base: number) {
  k.box(0, (3 + base) / 2, 0.02, 5, 3 - base, 0.06, 'metal:#777d7d')
  for (let i = 0; i < 9; i++) flat(k, -2.4, 2.4, 0.3 + i * 0.3, 0.36 + i * 0.3, 0.06, dark)
}
