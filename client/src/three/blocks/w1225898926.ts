import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { onSide, rect } from '../regional/judgeParts'
import {
  archDoor,
  buttress,
  chimney,
  dress,
  elevation,
  red,
  rooflights,
  sill,
  slate,
  step,
  white,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Kelvin House of the Leys School, on The Fen Causeway. Geograph 3922385 (12
// January 2014) and 6007084 (29 August 2018) show red brick with yellow stone
// bands, a square bay, a hipped tower with the door at the east end, five
// rooflights and a plain brick addition to the west. The 1 m survey gives the
// roofs. The side to the school grounds is an estimate.
// https://www.theleys.net/about-us/explore-the-leys
// https://www.geograph.org.uk/photo/3922385
// https://www.geograph.org.uk/photo/6007084
const skin: Skin = {
  wall: red,
  bands: [
    [0.75, 0.16],
    [1.3, 0.14],
    [4.75, 0.16],
    [6.9, 0.14],
    [8.9, 0.2],
  ],
}
const modern: Skin = { wall: 'brick:#b39384', dress: 'stone:#d9c4a4', bars: white }
const crest = '#8a5a4a'
const tall = (at: number[], w = 1.9): Light => ({ y: 1.45, h: 2.6, w, at, lights: 3, rails: [0.62] }),
  upper = (at: number[], w = 1.7): Light => ({ y: 6.2, h: 2.1, w, at, lights: 3, rails: [0.58] })

export default {
  id: 'w1225898926',
  name: 'Kelvin House, The Leys School',
  partOf: 'w138144307',
  view: [182.3, 742, 182.9, 750.95, 5],
  wall: red,
  eaves: 9.5,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10 || !near(p[0], 196.1, 763.3)) return false
    const level = foundationLevel(site)
    const n1 = step(p[1], p[7], 4.1),
      n2: Vec2 = [174.5, 753],
      s1 = step(p[0], p[9], 4.1),
      s2 = step(p[0], p[9], 20.9)
    // Main range below one long roof
    wing(k, site, {
      at: [s2, s1, n1, n2],
      eaves: 9.5,
      ridge: 13.9,
      skin,
      sides: [{ rows: [tall([2.4, 5.8, 9.4, 13.8]), upper([2.4, 5.8, 9.4, 13.8])] }, 9, null, 9],
      roof: { finish: slate, ridge: crest, over: 0.1 },
    })
    onSide(k, n1, n2, (w) => {
      const bay = [w - 11.9 + 0.4, w - 5 + 0.2]
      elevation(k, [0, bay[0]], [-0.4, 9.5], [tall([1.35, 4], 1.7), upper([4.2], 1.2)], skin)
      elevation(k, [bay[1], w], [-0.4, 9.5], [tall([w - 2.5]), upper([w - 2.5])], skin)
      rect(k, bay[0], bay[1], 8.9, 9.5, 0, red)
      for (const x of [2.7, bay[1] + 0.5]) buttress(k, x, 0.55, 0.5, [-0.4, 7.6], red, dress)
      rooflights(k, [3, 4.7, 6.4, 10.6, 12.8], [0.95, 1.1], 9.5, 0.745, 2.3)
    })
    // Square bay with three groups of lights
    onSide(k, p[3], p[4], (w) => {
      elevation(
        k,
        [w * 0.3, w * 0.7],
        [-0.4, 9.2],
        [tall([w / 2], 2.1), { y: 4.95, h: 0.7, w: 2.1, at: [w / 2], lights: 3 }, upper([w / 2], 2.1)],
        skin
      )
      for (const x of [w * 0.15, w * 0.85])
        elevation(
          k,
          [x - w * 0.15, x + w * 0.15],
          [-0.4, 9.2],
          [
            { ...tall([x], 0.85), lights: 1 },
            { y: 4.95, h: 0.7, w: 0.85, at: [x] },
            { ...upper([x], 0.85), lights: 1 },
          ],
          skin
        )
    })
    wing(k, site, {
      at: [p[5], p[2], p[3], p[4]],
      eaves: 8.95,
      parapet: 0.25,
      skin,
      sides: [null, {}, null, {}],
      roof: { finish: 'metal:#8f979c' },
    })
    // Tower with the entrance, under a hipped roof
    wing(k, site, {
      at: [s1, p[0], p[1], n1],
      eaves: 8.7,
      ridge: 13.2,
      skin,
      sides: [
        { rows: [tall([2], 1.4)] },
        {
          rows: [
            { y: 1.6, h: 1.8, w: 1.5, at: [2.4, 9.8], lights: 2, rails: [0.6] },
            { y: 5.35, h: 1.3, w: 1.5, at: [2.4, 6, 9.8], lights: 2 },
            { y: 7.1, h: 1.2, w: 1.5, at: [2.4, 6, 9.8], lights: 2 },
          ],
          paint() {
            archDoor(k, 6, sill(k, 6, level), 1.5, 2.7, '#5b3b2a')
          },
        },
        {
          rows: [
            { y: 1.6, h: 1.4, w: 1.4, at: [2], lights: 2 },
            { y: 5.35, h: 1.3, w: 1.4, at: [2], lights: 2 },
            { y: 7.1, h: 1.2, w: 1.4, at: [2], lights: 2 },
          ],
        },
        null,
      ],
      roof: { finish: slate, hips: [0, 4], cope: false, ridge: crest, over: 0.18 },
    })
    // Later addition with a flat roof
    wing(k, site, {
      at: [p[9], s2, n2, p[8]],
      eaves: 9.35,
      parapet: 0.3,
      skin: modern,
      sides: [
        {
          rows: [
            { y: 1.4, h: 1.9, w: 1.3, at: 3, lights: 2, plain: true },
            { y: 5.7, h: 2, w: 1.9, at: 2, lights: 3, plain: true },
          ],
        },
        null,
        {
          rows: [
            { y: 1.4, h: 1.9, w: 1, at: [1.3, 2.75, 4.2], lights: 1, rails: [0.6], plain: true },
            { y: 5.7, h: 2, w: 2, at: [2.7], lights: 3, rails: [0.6], plain: true },
          ],
        },
        { rows: [{ y: 5.7, h: 2, w: 1.9, at: 2, lights: 3, plain: true }] },
      ],
    })
    onSide(k, s2, s1, () => chimney(k, 8, -1.6, [10.4, 14.6], red, 3))
    return true
  },
} satisfies BuildingDetail
