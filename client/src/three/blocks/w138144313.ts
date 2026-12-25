import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { onSide, rect } from '../regional/judgeParts'
import {
  archDoor,
  crossGable,
  dress,
  elevation,
  lead,
  polygon,
  prism,
  red,
  rooflights,
  sill,
  slate,
  spire,
  volume,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Queen's Building of the Leys School, facing the Fen Causeway gate. Geograph
// 3861204 (27 October 2013) and 3922383 (12 January 2014) show a gable with an
// arched window at the east end, the projecting doorway below another arched
// window, stone bands, mullioned windows and rooflights. The 1 m survey gives the
// roofs. The other three sides are estimates.
// https://www.theleys.net/about-us/explore-the-leys
// https://www.geograph.org.uk/photo/3861204
// https://www.geograph.org.uk/photo/3922383
const skin: Skin = {
  wall: red,
  bands: [
    [0.6, 0.16],
    [3.5, 0.16],
    [4.3, 0.14],
    [5.9, 0.12],
    [6.6, 0.24],
  ],
}
const low = (at: number[] | number, w = 1.6): Light => ({ y: 1.2, h: 1.7, w, at, lights: 3, rails: [0.6] }),
  high = (at: number[] | number, w = 1.6): Light => ({ y: 4.6, h: 1.5, w, at, lights: 3, rails: [0.6] })

export default {
  id: 'w138144313',
  name: "Queen's Building, The Leys School",
  partOf: 'w138144307',
  view: [202.8, 783.7, 202.3, 793.6, 5],
  wall: red,
  eaves: 7,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 15 || !near(p[1], 205.4, 793.8)) return false
    const level = foundationLevel(site),
      crest = '#8a5a4a',
      se: Vec2 = [205.1, 802.9],
      sw: Vec2 = [184, 802.4],
      slope = 0.72
    wing(k, site, {
      at: [sw, se, [205.4, 794.6], p[13]],
      eaves: 7,
      ridge: 10,
      skin,
      sides: [null, { rows: [low([2, 6]), high([2, 6])] }, null, { rows: [low([2, 6]), high([2, 6])] }],
      roof: { finish: slate, ridge: crest, over: 0.12 },
    })
    onSide(k, [205.4, 794.6], p[13], (w) => {
      elevation(k, [6.1, 8.5], [-0.4, 7], [low([7.3], 1.3), high([7.3], 1.3)], skin)
      elevation(k, [12.2, w], [-0.4, 7], [low([14, 19.4]), high([14, 19.4])], skin)
      rooflights(k, [7.3, 14.5, 18.6], [0.9, 1.1], 7, slope, 1.4)
    })
    // Gabled bay with the arched window
    onSide(k, p[1], p[2], (w) => {
      elevation(
        k,
        [0, w],
        [-0.4, 7.3],
        [low([w / 2], 2.6), { y: 4.5, h: 2.6, w: 2.5, at: [w / 2], lights: 4, rise: 1, rails: [0.45] }],
        {
          ...skin,
          bands: skin.bands!.slice(0, 3),
        }
      )
      crossGable(k, { x: w / 2, w, y: 7.3, apex: 10.9, eaves: 6.4, slope, finish: slate, wall: red })
      spire(k, polygon(w / 2, -0.05, 0.2), [w / 2, -0.05], 11, 12.4, dress)
      rect(k, w / 2 - 0.35, w / 2 + 0.35, 8.6, 9.6, 0.02, dress)
      rect(k, w / 2 - 0.2, w / 2 + 0.2, 8.75, 9.45, 0.034, 'glass:#3c4752')
    })
    for (const [a, b] of [
      [p[2], p[3]],
      [p[6], p[7]],
      [p[4], p[5]],
    ])
      onSide(k, a, b, (w) => elevation(k, [0, w], [-0.4, 7.3], [], skin))
    // Doorway below the second arched window
    onSide(k, p[5], p[6], (w) => {
      const c = w / 2
      elevation(
        k,
        [0, w],
        [-0.4, 7.2],
        [{ y: 4.5, h: 2.6, w: 2.3, at: [c], lights: 4, rise: 0.95, rails: [0.45] }],
        {
          ...skin,
          bands: skin.bands!.slice(0, 2),
        }
      )
      crossGable(k, { x: c, w, y: 7.2, apex: 9.2, eaves: 5.85, slope, finish: slate, wall: red })
      archDoor(k, c, sill(k, c, level), 1.6, 2.7, '#4a3226')
      for (const s of [-1, 1]) k.box(c + s * 1.25, 1.75, 0.2, 0.32, 3.7, 0.4, dress)
      k.box(c, 3.75, 0.25, 3, 0.4, 0.5, dress)
    })
    // Stair turret at the west end
    const stair = polygon(188.9, 794.2, 1.6)
    prism(k, stair, [-0.4, 8.2], red)
    for (const y of [0.6, 3.5, 4.3, 6.6, 8]) prism(k, polygon(188.9, 794.2, 1.64), [y, y + 0.16], dress)
    spire(k, polygon(188.9, 794.2, 1.75), [188.9, 794.2], 8.2, 11.3, slate)
    // Lower rooms behind
    volume(
      k,
      site,
      [p[14], p[0], se, sw],
      7.6,
      [{ rows: [low(6), high(6)] }, { rows: [low(3), high(3)] }, 6.8, { rows: [low(3), high(3)] }],
      { ...skin, seed: 3 },
      { roof: lead }
    )
    wing(k, site, {
      at: [
        [185.6, 809.2],
        [203.4, 809.7],
        [203.6, 805.6],
        [185.8, 805.2],
      ],
      eaves: 7.7,
      ridge: 8.9,
      skin: { wall: lead, dress: lead },
      sides: [7.3, 7.3, 7.3, 7.3],
      roof: { finish: 'glass:#5f7488', cope: false, over: 0.05, gutter: false },
    })
    return true
  },
} satisfies BuildingDetail
