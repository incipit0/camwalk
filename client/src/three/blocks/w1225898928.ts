import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import {
  buttress,
  dress,
  lead,
  polygon,
  prism,
  red,
  slate,
  spire,
  volume,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Assembly Hall of the Leys School. An undated early photograph on Wikimedia
// Commons, titled Hall, shows six tall windows between small buttresses above a
// half basement, stone bands, a many-sided north end and a bell turret on the
// slate roof. A photograph on Commons since November 2005 shows the turret again.
// The 1 m survey gives the roof. The west side is an estimate.
// https://commons.wikimedia.org/wiki/File:Hall,_The_Leys_School,_Cambridge_(3611610278).jpg
// https://commons.wikimedia.org/wiki/File:The_Leys_School,_Cambridge.JPG
const skin: Skin = {
  wall: red,
  bands: [
    [0.15, 0.18],
    [2.2, 0.2],
    [3.2, 0.14],
    [5.7, 0.14],
    [8.6, 0.14],
    [9.8, 0.3],
  ],
}
const base = (at: number[]): Light => ({ y: 0.55, h: 1.1, w: 1.5, at, lights: 3 }),
  tall = (at: number[], w = 1.75): Light => ({ y: 3.7, h: 4.7, w, at, lights: 3, rails: [0.34, 0.68] })

export default {
  id: 'w1225898928',
  name: 'Assembly Hall, The Leys School',
  partOf: 'w138144307',
  view: [236.3, 792.6, 226.3, 792.4, 6],
  wall: red,
  eaves: 10.3,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 9 || !near(p[1], 226.1, 803.3)) return false
    const at = [2.4, 5.8, 9.2, 12.6, 16, 19.4]
    const side = {
      rows: [base(at), tall(at)],
      paint(w: number) {
        for (const x of [0.7, 4.1, 7.5, 10.9, 14.3, 17.7, w - 0.6]) {
          buttress(k, x, 0.55, 0.5, [-0.4, 3.4], red, dress)
          block(k, [x - 0.25, x + 0.25], [7.6, 9.6], [0, 0.22], red, 'flr')
          block(k, [x - 0.3, x + 0.3], [7.3, 7.6], [0, 0.3], dress, 'flrut')
        }
      },
    }
    const ne: Vec2 = p[2],
      nw: Vec2 = p[7]
    wing(k, site, {
      at: [p[8], p[1], ne, nw],
      eaves: 10.3,
      ridge: 16.2,
      along: 1,
      skin,
      sides: [
        9,
        side,
        {
          paint(w) {
            for (const s of [-0.5, 0, 0.5]) {
              rect(k, w / 2 + s - 0.24, w / 2 + s + 0.24, 12.4, 13.7, 0.022, dress)
              rect(k, w / 2 + s - 0.15, w / 2 + s + 0.15, 12.55, 13.55, 0.036, 'glass:#3c4752')
            }
          },
        },
        side,
      ],
      roof: { finish: slate, ridge: '#8a5a4a', over: 0.16 },
    })
    // Many-sided bay on the north
    volume(
      k,
      site,
      [p[3], p[4], p[5], p[6]],
      10,
      [
        {
          rows: [
            { ...base([1.1]), w: 1, lights: 2 },
            { ...tall([1.1], 1.1), lights: 2 },
          ],
        },
        { rows: [base([2.15]), tall([2.15], 2.1)] },
        {
          rows: [
            { ...base([1.2]), w: 1, lights: 2 },
            { ...tall([1.2], 1.1), lights: 2 },
          ],
        },
        null,
      ],
      skin,
      { roof: lead }
    )
    // Bell turret
    onSide(k, p[8], p[1], (w) => {
      const x = w / 2,
        z = -11.5
      prism(k, polygon(x, z, 0.85), [15.4, 16.8], lead)
      prism(k, polygon(x, z, 0.62), [16.8, 19], '#5d5148')
      polygon(x, z, 0.66).forEach(([u, v]) => k.box(u, 17.9, v, 0.15, 2.2, 0.15, '#b9a98a'))
      prism(k, polygon(x, z, 0.86), [19, 19.2], '#b9a98a')
      spire(k, polygon(x, z, 0.78), [x, z], 19.2, 21, lead)
      k.rod(x, 20.9, z, x, 21.9, z, 0.03, '#2b2f33', 5)
    })
    return true
  },
} satisfies BuildingDetail
