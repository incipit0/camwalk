import type { Vec2 } from '../../geo'
import { onSide } from '../regional/judgeParts'
import {
  chimney,
  crossGable,
  lead,
  red,
  slate,
  volume,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// School House and Dining Hall of the Leys School. The outline is mapped. The
// 1 m survey gives an L of steep roofs with ridges near 15 to 16 m, a lower range
// on the north-west and flat roofs on the east. The school's own tour names the
// dining hall. No close photograph was found, so the bays, windows, bands and
// gables follow North House beside it and are estimates.
// https://www.theleys.net/about-us/explore-the-leys
const skin: Skin = {
  wall: red,
  bands: [
    [0.6, 0.16],
    [3.6, 0.16],
    [6.8, 0.16],
    [10, 0.24],
  ],
}
const crest = '#8a5a4a'
const row = (y: number, at: number[] | number, h = 1.8, w = 1.5): Light => ({
  y,
  h,
  w,
  at,
  lights: 2,
  rails: [0.62],
})
const three = (at: number[] | number) => [row(1.3, at), row(4.5, at), row(7.7, at, 1.7)]

export default {
  id: 'w972898533',
  name: 'School House and Dining Hall, The Leys School',
  partOf: 'w138144307',
  view: [205.5, 851, 205.9, 841, 6],
  wall: red,
  eaves: 10.6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 24 || !near(p[0], 195.9, 849.1)) return false
    const roof = { finish: slate, ridge: crest, over: 0.16 }
    // South range
    const west: Vec2 = [188.2, 828.6],
      join: Vec2 = [213.6, 829.4]
    wing(k, site, {
      at: [p[23], [213.9, 841.3], join, west],
      eaves: 10.6,
      ridge: 15.6,
      skin,
      sides: [
        {
          rows: three([10.9, 13.4, 16.6, 19.4, 22, 24.4].map((x) => x - 0.2)),
          paint() {
            for (const x of [12.2, 21])
              crossGable(k, { x, w: 5, y: 10.6, apex: 14.6, eaves: 10.6, slope: 0.8, finish: slate, wall: red })
          },
        },
        { rows: three([2.4, 6]) },
        null,
        { rows: three([2.6, 6.3, 10]) },
      ],
      roof,
    })
    onSide(k, p[23], [213.9, 841.3], () => {
      chimney(k, 7.2, -6.4, [14.6, 18.4], red, 4, 0.9)
      chimney(k, 17.4, -6.4, [14.6, 18.4], red, 4, 0.9)
    })
    // Cross range with its gable to the Upper Quad
    const cross: [Vec2, Vec2, Vec2, Vec2] = [
      [206.4, 834.6],
      [213.7, 834.8],
      [213.4, 819.3],
      [205.8, 819.2],
    ]
    wing(k, site, {
      at: cross,
      eaves: 10.6,
      ridge: 15.4,
      along: 1,
      skin,
      sides: [null, 9, { rows: three([2, 5.6]) }, 9],
      roof,
    })
    // Lower north-west range, and the flat part between the ridges
    wing(k, site, {
      at: [[188.3, 826], [205.8, 826.4], [205.8, 819.2], p[22]],
      eaves: 9.4,
      ridge: 12.8,
      skin,
      sides: [
        null,
        null,
        { rows: [row(1.3, 5), row(4.5, 5), row(7.3, 5, 1.4)] },
        { rows: [row(1.3, [3.4]), row(4.5, [3.4]), row(7.3, [3.4], 1.4)] },
      ],
      roof,
    })
    volume(
      k,
      site,
      [
        [188.2, 828.6],
        [205.8, 828.9],
        [205.8, 826.4],
        [188.3, 826],
      ],
      9.6,
      [null, null, null, {}],
      skin,
      {
        roof: lead,
      }
    )
    // Splayed block at the south-west corner
    volume(
      k,
      site,
      [p[0], p[1], p[2], p[3], p[23]],
      7.4,
      [
        { rows: [row(1.3, 2), row(4.5, 2)] },
        { rows: [row(1.3, [1.4]), row(4.5, [1.4])] },
        {},
        null,
        { rows: [row(1.3, 3), row(4.5, 3)] },
      ],
      {
        ...skin,
        bands: [
          [0.6, 0.16],
          [3.6, 0.16],
          [6.9, 0.2],
        ],
      }
    )
    // Flat-roofed kitchens and halls towards the headmaster's garden
    const low: Skin = {
      ...skin,
      bands: [
        [0.6, 0.16],
        [4.3, 0.16],
        [8.2, 0.24],
      ],
    }
    volume(
      k,
      site,
      [[213.9, 836.2], p[7], p[8], p[9], p[10], p[11], p[12], [224.8, 818.9], [213.5, 818.9]],
      8.9,
      [
        { from: 4 },
        { rows: [row(1.5, 2, 2), row(5.2, 2, 2)] },
        {},
        { rows: [row(1.5, [1.4], 2), row(5.2, [1.4], 2)] },
        { rows: [row(1.5, 4, 2), row(5.2, 4, 2)] },
        {},
        {},
        null,
        null,
      ],
      low
    )
    volume(
      k,
      site,
      [[213.9, 841.2], p[5], p[6], p[7], [213.9, 836.2]],
      4,
      [{}, {}, { rows: [row(1.2, [2.2], 1.5)] }, null, null],
      {
        ...skin,
        bands: [],
      }
    )
    // Old hall range, which carries on the roof of the Assembly Hall
    wing(k, site, {
      at: [
        [213.6, 818.9],
        [224.9, 819],
        [224.5, 807.6],
        [213.9, 807.3],
      ],
      eaves: 9.6,
      ridge: 12.4,
      along: 1,
      skin,
      sides: [
        8,
        { rows: [row(1.3, 3), row(4.5, 3), row(7.4, 3, 1.4)] },
        null,
        { rows: [row(1.3, 3), row(4.5, 3), row(7.4, 3, 1.4)] },
      ],
      roof,
    })
    wing(k, site, {
      at: [[214.6, 807.7], [225.9, 808], p[17], p[18]],
      eaves: 10.3,
      ridge: 15.9,
      along: 1,
      skin,
      sides: [
        { from: 9 },
        { rows: [row(1.3, [2.3]), row(4.5, [2.3]), row(7.7, [2.3], 1.7)] },
        9,
        { rows: [row(4.5, [2.2])] },
      ],
      roof,
    })
    return true
  },
} satisfies BuildingDetail
