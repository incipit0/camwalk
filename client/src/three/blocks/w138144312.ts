import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { onSide } from '../regional/judgeParts'
import {
  archDoor,
  chimney,
  dress,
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

// Lodge at the Fen Causeway gate of the Leys School. Geograph 3922383 (12 January
// 2014) shows two storeys of dark red brick, pale flat lintels, a steep roof with
// a crested ridge and a tall ribbed chimney. The 1 m survey gives the three roofs.
// The sides away from the gate are estimates.
// https://www.geograph.org.uk/photo/3922383
const brick = 'brick:#957b71',
  crest = '#8a5a4a'
const skin: Skin = { wall: brick, dress, bars: white, bands: [[2.95, 0.14]] }
const low = (at: number[], w = 1.3): Light => ({ y: 0.95, h: 1.5, w, at, lights: 2, rails: [0.6] }),
  high = (at: number[], w = 1.2): Light => ({ y: 3.45, h: 1.25, w, at, lights: 2, rails: [0.6] })

export default {
  id: 'w138144312',
  name: 'Lodge, The Leys School',
  partOf: 'w138144307',
  view: [205.5, 746.8, 215.4, 746, 3.5],
  wall: brick,
  eaves: 5.1,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 12 || !near(p[0], 211.5, 756.3)) return false
    const level = foundationLevel(site)
    const roof = { finish: slate, cope: dress, ridge: crest, over: 0.14 }
    const a = step(p[0], p[1], 4.6),
      east: Vec2 = [222.2, 752.6]
    wing(k, site, {
      at: [a, p[1], p[6], p[7]],
      eaves: 5.1,
      ridge: 8.6,
      along: 1,
      skin,
      sides: [
        { rows: [low([3.2]), high([3.2])] },
        { rows: [low([10.2]), high([5.5, 10.2])] },
        {
          rows: [low([2.2, 5.3]), high([2.2, 5.3])],
          paint: (w) => {
            for (const s of [-0.5, 0.5])
              k.box(w / 2 + s * 0.6, 6.4, 0.02, 0.4, 0.9, 0.05, s < 0 ? dress : dress)
          },
        },
        { rows: [low([1.8]), high([1.8, 9.6])] },
      ],
      roof,
    })
    wing(k, site, {
      at: [p[0], a, step(p[8], p[9], 0.1), p[9]],
      eaves: 4.7,
      ridge: 6.9,
      skin,
      sides: [
        { rows: [low([2.2]), high([2.2])] },
        null,
        {
          rows: [high([2])],
          paint: () => archDoor(k, 2, sill(k, 2, level), 1, 2.1, '#26372f'),
        },
        { rows: [low([3.6]), high([3.6])] },
      ],
      roof: { ...roof, hips: [0, 0] },
    })
    wing(k, site, {
      at: [east, p[3], p[4], [222.4, 747.6]],
      eaves: 3.5,
      ridge: 5.6,
      skin,
      sides: [{ rows: [low([2.4])] }, { rows: [low([2.5])] }, { rows: [low([2.2])] }, null],
      roof,
    })
    onSide(k, p[7], p[8], () => chimney(k, 1.2, -1.2, [5, 11.2], brick, 3, 0.8))
    onSide(k, p[0], p[1], () => chimney(k, 2.3, -3.6, [6, 9.4], brick, 2))
    return true
  },
} satisfies BuildingDetail
