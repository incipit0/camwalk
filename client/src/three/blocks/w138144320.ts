import type { Vec2 } from '../../geo'
import { onSide, rect } from '../regional/judgeParts'
import {
  chimney,
  crossGable,
  elevation,
  rooflights,
  slate,
  volume,
  white,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Thomson Building of the Leys School. Cambridge 2000 P92963095e (29 September
// 2013) and published photographs of the Great Hall show the south front beside
// it: red brick, white sashes in two tall storeys over a half basement, stone-
// trimmed gables with arched windows and solar panels on the roof. The 1 m survey
// gives the ridge, the square tower and the north wing, whose windows are
// estimates.
// https://www.cambridge2000.com/cambridge2000/html/2013/P92963095e.html
const brick = 'brick:#b7937f',
  stone = 'stone:#e2d3b4'
const skin: Skin = {
  wall: brick,
  dress: stone,
  bars: white,
  bands: [
    [2.45, 0.14],
    [11.2, 0.24],
  ],
}
const base = (at: number[] | number): Light => ({ y: 0.55, h: 1.4, w: 1.25, at, sash: [3, 4], plain: true }),
  first = (at: number[] | number, w = 1.25): Light => ({ y: 3.5, h: 2.8, w, at, sash: [3, 6], plain: true }),
  second = (at: number[] | number, w = 1.25): Light => ({ y: 7.6, h: 2.7, w, at, sash: [3, 6], plain: true })

export default {
  id: 'w138144320',
  name: 'Thomson Building, The Leys School',
  partOf: 'w138144307',
  view: [163.6, 851.1, 164, 841.1, 6],
  wall: brick,
  eaves: 11.6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 16 || !near(p[0], 181, 841.8)) return false
    const slope = 0.86,
      roof = { finish: slate, cope: stone, over: 0.12 }
    wing(k, site, {
      at: [p[15], p[0], p[1], p[14]],
      eaves: 11.6,
      ridge: 15.2,
      skin,
      sides: [
        null,
        { rows: [base([2.2, 5.9]), first([2.2, 5.9]), second([2.2, 5.9])] },
        { rows: [base([2, 4.4, 7, 9.2]), first([2, 4.4, 7, 9.2]), second([2, 4.4, 7, 9.2])] },
        null,
      ],
      roof,
    })
    onSide(k, p[15], p[0], (w) => {
      // The Great Hall covers the west end of this wall.
      const plain = [11.4, 13.8, 21.2, 23.6, 31.6]
      const gable = (x: number, half: number, wide: number, apex: number) => {
        elevation(
          k,
          [x - half, x + half],
          [-0.4, 11.6],
          [base([x]), first([x], wide), { ...second([x], wide), h: 3.4, rise: wide / 2 - 0.02, plain: false }],
          { ...skin, bands: [[2.45, 0.14]] }
        )
        for (const s of [-1, 1]) {
          const u = x + s * (wide / 2 + 0.75)
          for (const [y, h] of [
            [3.5, 2.8],
            [7.6, 2.7],
          ]) {
            rect(k, u - 0.36, u + 0.36, y, y + h, 0.012, white)
            rect(k, u - 0.28, u + 0.28, y + 0.08, y + h - 0.08, 0.024, 'glass:#4b5864')
            for (let i = 1; i < 6; i++)
              rect(k, u - 0.28, u + 0.28, y + (h * i) / 6 - 0.015, y + (h * i) / 6 + 0.015, 0.032, white)
          }
        }
        crossGable(k, {
          x,
          w: 2 * half,
          y: 11.6,
          apex,
          eaves: 11.6,
          slope,
          finish: slate,
          wall: brick,
          cope: stone,
        })
        k.box(x, apex - 1.4, 0.03, 0.7, 0.7, 0.06, stone)
      }
      for (const [a, b] of [
        [0, 15.4],
        [19.8, 24.6],
        [30.4, w],
      ]) {
        const at = plain.filter((x) => x > a && x < b)
        elevation(k, [a, b], [-0.4, 11.6], [base(at), first(at), second(at)], skin)
      }
      gable(17.6, 2.2, 1.6, 14.2)
      gable(27.5, 2.9, 2.5, 15)
      // Solar panels
      for (let i = 0; i < 9; i++) rooflights(k, [9.4 + i * 2.35], [2.2, 1.6], 11.6, slope, 1.5 + (i % 2) * 0.02)
      for (const x of [12.6, 29]) chimney(k, x, -4.6, [14.4, 18], brick, 4, 0.9)
    })
    // Square tower on the north side
    volume(
      k,
      site,
      [[162, 837.4], [170.4, 837.6], p[7], p[8]],
      19.4,
      [
        13.4,
        { rows: [first([3]), second([3]), { ...second([3, 8.4]), y: 14.4 }] },
        { rows: [base(3), first(3), second(3), { ...second(3), y: 14.4 }] },
        { rows: [first([8]), second([8]), { ...second([3.2, 8.4]), y: 14.4 }] },
      ],
      {
        ...skin,
        bands: [
          [2.45, 0.14],
          [11.2, 0.24],
          [18.6, 0.3],
        ],
      },
      { cap: stone }
    )
    // North wing
    wing(k, site, {
      at: [p[13], p[10], p[11], p[12]],
      eaves: 10,
      ridge: 13.4,
      along: 1,
      skin: {
        ...skin,
        bands: [
          [2.45, 0.14],
          [9.6, 0.2],
        ],
      },
      sides: [
        8,
        { rows: [base(4), first(4), { ...second(4), h: 1.9 }] },
        { rows: [base(3), first(3), { ...second(3), h: 1.9 }] },
        { rows: [base(4), first(4), { ...second(4), h: 1.9 }] },
      ],
      roof,
    })
    volume(
      k,
      site,
      [p[3], p[4], p[5], p[6]],
      4,
      [{}, { rows: [base(1)] }, {}, null],
      { ...skin, bands: [] },
      { cap: stone }
    )
    return true
  },
} satisfies BuildingDetail
