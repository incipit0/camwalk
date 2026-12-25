import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { block, onSide, rect, ring } from '../regional/judgeParts'
import {
  archDoor,
  buff,
  chimney,
  crossGable,
  dress,
  elevation,
  lead,
  polygon,
  prism,
  red,
  sill,
  slate,
  spire,
  step,
  white,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// North House of the Leys School, also called A and B Houses, by Robert Curwen,
// 1880 to 1883. The Builder's perspective of 3 November 1883, an undated early
// photograph and Cambridge 2000 P4060514 (6 April 2000) show the side to the
// school grounds: half basement and three storeys of red brick with yellow stone
// bands, twin central gables with wheel windows, oriel gablets, two stairs and
// gabled end bays with corbelled turrets. Geograph 3922380 (12 January 2014) and
// 6007079 (29 August 2018) show the stair gable and the low addition from the
// street. The 1 m survey gives every height. Window positions on the street side
// are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4060514.html
// https://www.geograph.org.uk/photo/3922380
// https://www.geograph.org.uk/photo/6007079
const crest = '#8a5a4a',
  eaves = 12.9,
  ridge = 17.9
const skin: Skin = {
  wall: red,
  bands: [
    [0.1, 0.2],
    [2.15, 0.2],
    [4.55, 0.14],
    [5.55, 0.18],
    [8.25, 0.14],
    [9.1, 0.18],
    [12.55, 0.22],
  ],
}
const base = (at: number[], w = 1.6): Light => ({
    y: 0.45,
    h: 1.15,
    w,
    at,
    lights: 2,
    plain: true,
    bars: white,
  }),
  first = (at: number[], w = 1.5, lights = 2): Light => ({ y: 2.75, h: 1.95, w, at, lights, rails: [0.62] }),
  second = (at: number[], w = 1.5, lights = 2): Light => ({ y: 6.15, h: 1.95, w, at, lights, rails: [0.62] }),
  third = (at: number[], w = 1.5, lights = 2): Light => ({ y: 9.75, h: 2, w, at, lights, rails: [0.62] }),
  arched = (at: number[], w = 1.35): Light => ({ y: 9.75, h: 2.55, w, at, lights: 2, rise: 0.8 })

/** Gabled end bay towards the grounds, with a shaft at each corner. */
function endBay(k: Kit, a: Vec2, b: Vec2, w3: number, apex: number, tall: number) {
  onSide(k, a, b, (w) => {
    // Small pair of lights under the point of the gable
    for (const s of [-0.24, 0.24]) {
      rect(k, w / 2 + s - 0.24, w / 2 + s + 0.24, apex - 2.45, apex - 1.35, 0.022, dress)
      rect(k, w / 2 + s - 0.15, w / 2 + s + 0.15, apex - 2.3, apex - 1.5, 0.036, 'glass:#3c4752')
    }
    rect(k, w / 2 - w3, w / 2 + w3, 12.7, 12.9, 0.02, dress)
    for (const x of [0.12, w - 0.12]) {
      const shaft = polygon(x, 0.08, 0.36)
      for (let i = 0; i < 4; i++)
        prism(k, polygon(x, 0.02 + i * 0.02, 0.1 + i * 0.07), [8.1 + i * 0.3, 8.4 + i * 0.3], dress)
      prism(k, shaft, [9.3, tall], red)
      for (const y of [9.3, 12.55, tall]) prism(k, polygon(x, 0.08, 0.44), [y, y + 0.2], dress, dress)
      spire(k, polygon(x, 0.08, 0.4), [x, 0.08], tall + 0.2, tall + 1.8, dress)
    }
  })
}

/** Outdoor stair along the wall, up to a door above the half basement. */
function stair(k: Kit, x: number, turn: 1 | -1, foot: number) {
  const top = 2.08,
    n = 12,
    run = 0.29
  for (let i = 0; i < n; i++) {
    const y = foot + ((top - foot) * (i + 1)) / n,
      c = x + turn * (0.9 + (n - i - 0.5) * run)
    block(k, [c - run / 2, c + run / 2], [foot - 0.1, y], [0, 1.45], buff, 'ft')
  }
  block(k, [x - 0.9, x + 0.9], [foot - 0.1, top], [0, 1.45], buff, 'flrt')
  // Sloping rail on the open side
  const far = x + turn * (0.9 + n * run)
  k.rod(x + turn * 0.9, top + 0.95, 1.4, far, foot + 1, 1.4, 0.03, '#2b2f33', 6)
  k.rod(x - turn * 0.9, top + 0.95, 1.4, x + turn * 0.9, top + 0.95, 1.4, 0.03, '#2b2f33', 6)
  for (let i = 0; i <= 6; i++) {
    const t = i / 6
    k.rod(
      x + turn * (0.9 + n * run * t),
      top + (foot - top) * t,
      1.4,
      x + turn * (0.9 + n * run * t),
      top + 0.95 + (foot + 0.05 - top) * t,
      1.4,
      0.018,
      '#2b2f33',
      4
    )
  }
}

export default {
  id: 'w138144337',
  name: 'North House, The Leys School',
  partOf: 'w138144307',
  view: [256.1, 759.3, 255.3, 749.3, 6],
  wall: red,
  eaves,
  roofRise: 0,
  mass(k, site: Feature) {
    const p = site.points
    if (p.length !== 30 || !near(p[0], 228.6, 748.2)) return false
    const level = foundationLevel(site),
      slope = (ridge - eaves) / 4.2
    const back1: Vec2 = [238.4, 742.4],
      back2: Vec2 = [271.6, 739.5]

    // Main range
    wing(k, site, {
      at: [p[4], p[5], back2, back1],
      eaves,
      ridge,
      skin,
      sides: [null, null, null, null],
      roof: { finish: slate, ridge: crest, cope: false, over: 0.18 },
    })
    onSide(k, p[4], p[5], (w) => {
      const y: Vec2 = [-0.4, eaves],
        doors = [1.35, w - 1.35]
      elevation(k, [0, 4.4], y, [first([3.4], 1.1), second([1.4, 3.4], 1.1), third([1.4, 3.4], 1.1)], skin)
      const triple = (at: number[]): Light => ({ ...arched(at, 1.9), lights: 3 })
      // An oriel gablet stands between two plain bays on either side of the centre.
      for (const [x, X, at, head] of [
        [4.4, 6.7, 5.5, third],
        [6.7, 9.5, 8.1, triple],
        [9.5, 11.8, 10.7, third],
        [23.2, 25.5, 24.3, third],
        [25.5, 28.3, 26.9, triple],
        [28.3, 30.6, 29.5, third],
      ] as const)
        elevation(k, [x, X], y, [base([at]), first([at]), second([at]), head([at])], {
          ...skin,
          seed: Math.round(x),
        })
      elevation(
        k,
        [11.8, 23.2],
        y,
        [
          base([13.2, 16, 19, 21.8]),
          first([13.2, 16, 19, 21.8]),
          second([13.2, 16, 19, 21.8]),
          arched([13.2, 16, 19, 21.8]),
        ],
        { ...skin, seed: 5 }
      )
      elevation(
        k,
        [30.6, w],
        y,
        [first([31.6], 1.1), second([31.6, w - 1.4], 1.1), third([31.6, w - 1.4], 1.1)],
        { ...skin, seed: 1 }
      )
      // Twin gables with wheel windows
      for (const x of [14.6, 20.4]) {
        crossGable(k, { x, w: 5.7, y: eaves, apex: 17.2, eaves, slope, finish: slate, wall: red })
        rect(k, x - 0.86, x + 0.86, 13.35, 15.07, 0.012, 'glass:#3c4752')
        ring(k, x, 14.2, 0.03, 0.72, 1.24, dress, 16)
        for (let i = 0; i < 3; i++) k.box(x, 14.2, 0.05, 1.44, 0.11, 0.05, dress, 0, 0, (i * Math.PI) / 3)
      }
      // Oriel gablets
      for (const x of [8.1, 26.9]) {
        crossGable(k, { x, w: 3, y: eaves, apex: 15.6, eaves, slope, finish: slate, wall: red })
        for (let i = 0; i < 3; i++)
          block(
            k,
            [x - 1.25 + i * 0.12, x + 1.25 - i * 0.12],
            [9.32 - i * 0.2, 9.52 - i * 0.2],
            [0, 0.34 - i * 0.1],
            dress,
            'flru'
          )
      }
      doors.forEach((x, i) => {
        const foot = sill(k, x, level)
        archDoor(k, x, 2.1, 1.35, 2.35, '#3f2c22')
        stair(k, x, i ? -1 : 1, foot)
      })
      for (const x of [2.6, 11.8, 23.2, w - 2.6]) k.rod(x, 0.1, 0.09, x, eaves - 0.2, 0.09, 0.055, '#2b2f33', 6)
      chimney(k, 17.5, -4.2, [16.6, 20.8], red, 5, 0.9)
      for (const x of [6, 28.6]) chimney(k, x, -5.2, [16, 20], red, 4, 0.8)
    })

    // Side to The Fen Causeway: the stair gable, then the long wall over the addition
    onSide(k, back2, back1, (w) => {
      const s = 6.1,
        at = [8.4, 11, 13.8, 16.4, 19.4, 22, 25, 27.4, 30.6]
      elevation(k, [s, w], [-0.4, eaves], [{ ...first([28.8, 31.4]) }, second(at), third(at)], {
        ...skin,
        seed: 4,
      })
      for (const x of [12.4, 20.7])
        crossGable(k, { x, w: 3.6, y: eaves, apex: 16, eaves, slope, finish: slate, wall: red })
      for (const x of [16.6, 26]) chimney(k, x, -1.2, [eaves, 20], red, 3, 0.8)
    })
    const s0 = p[22],
      s1 = p[23]
    onSide(k, s0, s1, (w) => {
      const c = w / 2
      elevation(
        k,
        [0, w],
        [-0.4, 13.2],
        [
          { y: 3, h: 3.6, w: 2.9, at: [c], lights: 4, rise: 1.1, rails: [0.38] },
          { y: 8.2, h: 3.9, w: 2.9, at: [c], lights: 4, rise: 1.3, rails: [0.36] },
        ],
        skin
      )
      crossGable(k, { x: c, w, y: 13.2, apex: 17.6, eaves, slope, finish: slate, wall: red })
      ring(k, c, 14.9, 0.02, 0.3, 0.62, dress, 12)
      rect(k, c - 0.3, c + 0.3, 14.6, 15.2, 0.012, 'glass:#3c4752')
    })
    for (const [a, b] of [
      [p[21], s0],
      [s1, step(p[23], p[24], 1.2)],
    ])
      onSide(k, a, b, (w) => rect(k, 0, w, -0.4, 13.2, 0, red))

    // End bays
    const west: [Vec2, Vec2, Vec2, Vec2] = [p[2], p[3], [237, 741.2], [230.5, 741.8]]
    wing(k, site, {
      at: west,
      eaves,
      ridge: 17.3,
      along: 1,
      skin,
      sides: [
        {
          rows: [base([3.3], 2.2), first([3.3], 2.2, 3), second([3.3], 2.2, 3)],
          tall: { y: 9.75, h: 3.5, w: 2.2, at: 1, lights: 3, rise: 1.2, rails: [0.4] },
        },
        { rows: [first([1.35], 0.9, 1), second([1.35], 0.9, 1), third([1.35], 0.9, 1)] },
        { rows: [second([2, 4.6]), third([2, 4.6])] },
        { rows: [base([2.8]), first([2.8]), second([2.8]), third([2.8])] },
      ],
      roof: { finish: slate, ridge: crest, over: 0.12 },
    })
    endBay(k, p[2], p[3], 1.9, 17.3, 16.2)
    wing(k, site, {
      at: [p[0], p[1], [230.5, 741.8], p[29]],
      eaves: 11.6,
      ridge: 14.4,
      along: 1,
      skin,
      sides: [
        { rows: [second([1.2], 0.9, 1)] },
        null,
        { rows: [second([1.2], 0.9, 1)] },
        { rows: [base([1.8, 4.4], 1.2), first([1.8, 4.4]), second([1.8, 4.4])] },
      ],
      roof: { finish: slate, ridge: crest, over: 0.1 },
    })
    const east: [Vec2, Vec2, Vec2, Vec2] = [p[6], p[7], [280.4, 737.4], [271.9, 738.2]]
    wing(k, site, {
      at: east,
      eaves,
      ridge: 18.3,
      along: 1,
      skin,
      sides: [
        {
          rows: [base([4.25], 2.8), first([4.25], 2.8, 4), second([4.25], 2.8, 4)],
          tall: { y: 9.75, h: 3.9, w: 2.8, at: 1, lights: 4, rise: 1.5, rails: [0.4] },
        },
        { rows: [first([1.3], 0.9, 1), second([1.3], 0.9, 1), third([1.3], 0.9, 1)] },
        { rows: [first([2.4, 6]), second([2.4, 6]), third([2.4, 6])] },
        null,
      ],
      roof: { finish: slate, ridge: crest, over: 0.12 },
    })
    onSide(k, p[5], p[6], (w) =>
      elevation(k, [0, w], [-0.4, eaves], [second([1.5], 0.9, 1), third([1.5], 0.9, 1)], skin)
    )
    endBay(k, p[6], p[7], 2.3, 18.3, 17)
    // Taller corner on the east, under its own hipped roof
    wing(k, site, {
      at: [p[8], p[9], [283.3, 739.3], [280.6, 739.5]],
      eaves: 12.6,
      ridge: 15.8,
      along: 1,
      skin,
      sides: [
        { rows: [first([1.2], 0.9, 1), second([1.2], 0.9, 1), third([1.2], 0.9, 1)] },
        { rows: [first([1.7, 5]), second([1.7, 5]), third([1.7, 5])] },
        { from: 5 },
        null,
      ],
      roof: { finish: slate, ridge: crest, hips: [1.4, 1.4], cope: false, over: 0.25 },
    })
    onSide(k, p[6], p[7], (w) => chimney(k, w - 0.8, -4.2, [14, 21], red, 4, 0.9))

    // Low flat addition along the street
    const plain: Skin = { wall: 'brick:#b39384', dress: 'stone:#d9c4a4', bars: white }
    wing(k, site, {
      at: [step(p[25], p[26], 4), [265.4, 740.2], p[24], p[25]],
      eaves: 5.1,
      parapet: 0.25,
      skin: plain,
      sides: [
        null,
        {},
        {
          rows: [
            { y: 1, h: 1.35, w: 1.5, at: 6, lights: 2, plain: true },
            { y: 3.35, h: 1.15, w: 1.5, at: 6, lights: 2, plain: true },
          ],
        },
        { rows: [{ y: 1, h: 1.35, w: 1.2, at: 1, lights: 2, plain: true }] },
      ],
      roof: { finish: lead },
    })
    // East annexe, with a link to the house
    const annexe: Vec2[] = [p[12], step(p[12], p[13], 9.8), [295.3, 733.8], [285.2, 734.7]]
    const casements = (n: number): Light[] => [
      { y: 1, h: 1.35, w: 1.4, at: n, lights: 2, plain: true },
      { y: 3.8, h: 1.3, w: 1.4, at: n, lights: 2, plain: true },
    ]
    wing(k, site, {
      at: annexe as [Vec2, Vec2, Vec2, Vec2],
      eaves: 5.7,
      ridge: 8.3,
      skin: { ...plain, seed: 2 },
      sides: [{ rows: casements(3) }, { rows: casements(3) }, { rows: casements(3) }, { rows: casements(3) }],
      roof: { finish: slate, hips: [3.4, 3.4], cope: false, over: 0.35 },
    })
    wing(k, site, {
      at: [step(p[14], p[15], 0), p[15], p[16], [295.3, 733.8]],
      eaves: 3.6,
      skin: plain,
      sides: [{}, { rows: [{ y: 1, h: 1.35, w: 1.3, at: 2, lights: 2, plain: true }] }, {}, null],
    })
    wing(k, site, {
      at: [p[10], p[11], [285.2, 734.7], p[17]],
      eaves: 5,
      skin: plain,
      sides: [
        { paint: (w) => archDoor(k, w / 2, 0.1, 1.1, 2.2, '#3f2c22') },
        null,
        { rows: [{ y: 3.4, h: 1.1, w: 0.9, at: 1, plain: true }] },
        { rows: [{ y: 1, h: 1.35, w: 1.3, at: 1, lights: 2, plain: true }] },
      ],
    })
    return true
  },
} satisfies BuildingDetail
