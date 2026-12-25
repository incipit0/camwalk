import type { Vec2 } from '../../geo'
import {
  archDoor,
  chimney,
  dress,
  polygon,
  prism,
  red,
  slate,
  spire,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { onSide, rect } from '../regional/judgeParts'
import type { Kit } from '../kit'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Four-storey range south of the dining hall of the Leys School. The outline with
// its two round stairs is mapped and the 1 m survey gives a gabled roof with a
// ridge near 15.2 m. A photograph on Wikimedia Commons since November 2005 shows
// gables of red brick with stone-framed windows on this side of the grounds. The
// window count, doors and stair roofs are estimates.
// https://commons.wikimedia.org/wiki/File:The_Leys_School,_Cambridge.JPG
const skin: Skin = {
  wall: red,
  bands: [
    [3.5, 0.14],
    [6.7, 0.14],
    [9.9, 0.14],
    [12.8, 0.24],
  ],
}
const rows = (at: number | number[]): Light[] =>
  [1.2, 4.3, 7.5, 10.6].map((y) => ({ y, h: 1.6, w: 1.5, at, lights: 3, rails: [0.6] }))

function stair(k: Kit, x: number, z: number, r: number, top: number, apex: number) {
  const ring = polygon(x, z, r, 10)
  prism(k, ring, [-0.4, top], red)
  for (const y of [3.5, 6.7, 9.9, top - 0.3])
    if (y < top) prism(k, polygon(x, z, r + 0.03, 10), [y, y + 0.16], dress)
  ring.forEach((a, i) => {
    if (i % 2) return
    onSide(k, a, ring[(i + 1) % 10], (w) => {
      for (let y = 1.6; y < top - 1.8; y += 3.1) {
        rect(k, w / 2 - 0.32, w / 2 + 0.32, y - 0.1, y + 1.4, 0.02, dress)
        rect(k, w / 2 - 0.2, w / 2 + 0.2, y, y + 1.3, 0.034, 'glass:#3c4752')
      }
    })
  })
  spire(k, polygon(x, z, r + 0.15, 10), [x, z], top, apex, slate)
}

export default {
  id: 'w138144327',
  name: 'Range by the Dining Hall, The Leys School',
  partOf: 'w138144307',
  view: [199.8, 852.7, 189.8, 852.2, 6],
  wall: red,
  eaves: 13,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 20 || !near(p[0], 189.3, 865.3)) return false
    const ne: Vec2 = [190, 846.7]
    wing(k, site, {
      at: [p[19], p[0], ne, p[18]],
      eaves: 13,
      ridge: 15.3,
      along: 1,
      skin,
      sides: [
        { rows: rows([2.4, 6.6]) },
        { rows: rows([9.4, 12.6, 15.9]) },
        { rows: rows([5, 7.4]) },
        { rows: rows([1.9, 5.5, 13.2, 16.9]), paint: () => archDoor(k, 9.4, 0.1, 1.2, 2.3, '#4a3226') },
      ],
      roof: { finish: slate, over: 0.15 },
    })
    stair(k, 193.6, 860.5, 2.6, 6.4, 8.8)
    stair(k, 188, 845.9, 2.15, 13.2, 16.4)
    onSide(k, p[0], ne, () => chimney(k, 6, -4.8, [14.6, 18], red, 4, 0.8))
    return true
  },
} satisfies BuildingDetail
