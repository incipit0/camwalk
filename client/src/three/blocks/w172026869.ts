import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { foot, screen } from '../regional/botanicWestParts'
import { hipped, on } from '../regional/groveParts'
import { arched, deck, flat, onSite, wall, type Opening } from '../regional/hillsVillas'
import type { BuildingDetail } from './types'

// Eden House, 48 and 49 Bateman Street, two villas of the 1870s joined by a glazed stair
// when Cambridge Design converted them in 1983 and 1984. A doctors' surgery.
//
// Measured: eaves of 13 m, the flat tops of both roofs and the lower roof of the stair,
// Environment Agency 1 m height survey, flown on 11 December 2019.
// Seen: the street front in November 2000, gault brick, stone courses at each floor,
// segmental heads, paired windows beside a round-headed door over a basement.
// https://www.cambridge2000.com/cambridge2000/html/0011/PB032782.html
// Dates: https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
// Address and use: https://www.nhs.uk/services/gp-surgery/woodlands-surgery-at-eden-house/D81070
// Estimates: the rear, both ends, the width of each villa and the front steps.
const brick = 'stock:#cdbf9c',
  stone = 'stone:#d3c9b2',
  slate = 'slate:#5b5f64',
  white = '#efeee8',
  dark = '#2f3436'
const eaves = 12.9,
  floors = [1.45, 5.45, 9.3],
  villa = 11.95

const light = (x: number, y: number, w: number, h: number): Opening => ({
  ring: arched(x, y, w, h, 0.14, 4),
  frame: white,
  cols: [0.5],
  rows: [0.5],
  sill: stone,
})
/** Upper windows over a basement: three across, in the rhythm of the front. */
const upper = (w: number, n = 3) =>
  Array.from({ length: n }, (_, i) => ((i + 0.5) * w) / n).flatMap((x) => [
    light(x, floors[1] + 0.75, 1.2, 2),
    light(x, floors[2] + 0.75, 1.15, 1.45),
  ])
function courses(k: Kit, w: number) {
  for (const y of [floors[1], floors[2]]) k.box(w / 2, y, 0.02, w + 0.04, 0.2, 0.09, stone)
  k.box(w / 2, floors[0] - 0.05, 0.02, w + 0.04, 0.16, 0.1, stone)
  k.box(w / 2, eaves - 0.28, 0.05, w + 0.1, 0.16, 0.14, brick)
  k.box(w / 2, eaves - 0.1, 0.09, w + 0.18, 0.2, 0.24, brick)
}
function heads(k: Kit, openings: Opening[]) {
  for (const { ring } of openings) {
    const xs = ring.map(([x]) => x),
      top = Math.max(...ring.map(([, y]) => y)),
      [l, r] = [Math.min(...xs), Math.max(...xs)]
    flat(k, l - 0.14, r + 0.14, top, top + 0.2, 0.014, stone)
    for (const x of [l - 0.07, r + 0.07]) flat(k, x - 0.07, x + 0.07, top - 0.16, top, 0.014, stone)
  }
}

/** Street front of one villa, with its door in the middle. */
function front(k: Kit, w: number, base: number) {
  const m = w / 2
  const openings = [
    ...upper(w),
    ...[-3.95, -2.75, 2.75, 3.95].map((x) => light(m + x, floors[0] + 0.7, 0.95, 2.15)),
    ...[-3.35, 3.35].map((x) => light(m + x, 0.1, 1.3, 1)),
    ...[-1.15, 1.15].map(
      (x): Opening => ({ ring: arched(m + x, floors[0] + 0.9, 0.3, 1.5, 0.15, 6), frame: white })
    ),
  ]
  wall(k, [0, w, base, eaves], brick, [
    ...openings,
    {
      ring: arched(m, floors[0], 1.35, 2.9, 0.675, 10),
      deep: 0.3,
      frame: dark,
      glass: 'glass:#3c474d',
      rows: [0.75],
    },
  ])
  heads(k, openings.slice(0, 12))
  k.box(m, floors[0] + 1.08, -0.24, 1.05, 2.1, 0.06, '#2c3e4a')
  courses(k, w)
  // Eight steps between low brick cheeks
  const n = 8,
    rise = (floors[0] + 0.05) / n
  k.box(m, floors[0] / 2 - 0.3, 0.45, 2, floors[0] + 0.5, 0.9, stone)
  for (let i = 1; i < n; i++) {
    const y = floors[0] - i * rise
    k.box(m, y / 2 - 0.3, 0.9 + (i - 0.5) * 0.28, 1.7, y + 0.6, 0.28, stone)
  }
  for (const s of [-1, 1]) {
    k.box(m + s * 1.02, 0.45, 1.4, 0.34, 1.9, 2.8, brick)
    k.box(m + s * 1.02, 1.44, 1.4, 0.42, 0.1, 2.88, stone)
  }
}

const model: BuildingDetail = {
  id: 'w172026869',
  name: 'Eden House',
  aliases: ['Woodlands Surgery'],
  view: [650.6, 962.8, 648.9, 972.9, 5],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    const base = foot(k)
    onSite(k, p[2], p[3], () => {
      const w = 31.9,
        back = -15.05
      const side = (a: Vec2, b: Vec2, n: number) =>
        on(k, a, b, (long) => {
          const openings = [
            ...upper(long, n),
            ...Array.from({ length: n }, (_, i) => light(((i + 0.5) * long) / n, floors[0] + 0.7, 1.15, 2.05)),
          ]
          wall(k, [0, long, base, eaves], brick, openings)
          heads(k, openings)
          courses(k, long)
        })
      for (const x of [0, w - villa]) {
        k.at(x, 0, 0, 0, () => front(k, villa, base))
        side([x + villa, back], [x, back], 4)
        const roof = { over: 0.4, trim: white, gutter: 'metal:#2b2e30' }
        hipped(k, [x, back, x + villa, 0], [eaves, 14.95], slate, { ...roof, ends: [5.9, 5.9] })
      }
      side([w, 0], [w, back], 4)
      side([0, back], [0, 0], 4)
      // Glazed stair, set back between the villas
      const [l, r] = [villa, w - villa]
      on(k, [l, -1.6], [r, -1.6], (long) => {
        screen(k, [0, long], [base, 13.1], 0, {
          step: 1,
          rails: [1.2, 2.4, 3.6, 4.8, 6, 7.2, 8.4, 9.6, 10.8, 12],
          frame: dark,
          glass: 'glass:#4c5b60',
          bar: 0.07,
        })
        k.box(long / 2, 13.25, 0.1, long, 0.3, 0.6, dark)
      })
      on(k, [r, -13], [l, -13], (long) =>
        screen(k, [0, long], [base, 13.1], 0, { step: 1.3, rails: [4, 7.5, 11], frame: dark })
      )
      deck(
        k,
        [
          [l, -1.4],
          [r, -1.4],
          [r, -13],
          [l, -13],
        ],
        13.4,
        'matte:#6f7271'
      )
      for (const [a, b] of [
        [
          [l, 0],
          [l, back],
        ],
        [
          [r, back],
          [r, 0],
        ],
      ] as [Vec2, Vec2][])
        on(k, a, b, (long) => flat(k, 0, long, base, eaves, 0, brick))
    })
    return true
  },
}
export default model
