import { foundationLevel } from '../foundations'
import { block, onSide, rect } from '../regional/judgeParts'
import {
  archDoor,
  buttress,
  canted,
  chimney,
  dormer,
  sill,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Perne Library, Peterhouse. The Royal Commission's survey of 1959 dates this
// eastern part of the library range to 1633: red brick with stone dressings, a
// gable on the skew to Trumpington Street and a two-storey oriel on moulded brick
// corbelling. Geograph 6433644 (26 October 2018), 7185835 (24 December 2021) and
// 7780802 (16 July 2023) show the street end, its low arched door and the lamp
// bracket. Heights come from the 1 m survey. The south side and the brick panel
// below the upper window are drawn from the survey's text and are estimates.
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
// https://www.geograph.org.uk/photo/7185835
// https://www.geograph.org.uk/photo/7780802
const brick = 'brick:#94796f',
  stone = 'portland:#d2bca0',
  roof = 'slate:#8d7467',
  eaves = 7.7,
  ridge = 12.6
const skin: Skin = { wall: brick, dress: stone, bars: stone }
const low = (at: number[]): Light => ({ y: 1.2, h: 1.25, w: 1.1, at, lights: 2 }),
  high = (at: number[]): Light => ({ y: 4.3, h: 1.9, w: 1.7, at, lights: 3, rails: [0.58] })

export default {
  id: 'w429849583',
  name: 'Perne Library',
  aliases: ['Peterhouse old library'],
  view: [116, 338, 105.65, 341.4, 5],
  wall: brick,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || !near(p[1], 107.9, 345.7)) return false
    const slope = (ridge - eaves) / 4.8
    wing(k, site, {
      at: [p[0], p[1], p[2], p[3]],
      eaves,
      ridge,
      skin,
      sides: [
        {
          rows: [low([2, 5.4, 8.6]), high([3.2, 7.6])],
          paint(_, base) {
            buttress(k, 5.4, 1.5, 0.55, [base, 6.6], brick, stone)
            for (const x of [2.6, 7.9])
              dormer(k, x, [1.25, 1.1], { eaves, slope, back: 0.7, finish: roof, paint: '#4a3a30' })
          },
        },
        {
          paint(w, base) {
            canted(
              k,
              w / 2 - 0.2,
              [3.25, 9.7],
              {
                front: 1.95,
                deep: 0.75,
                cant: 0.6,
                corbel: 1.05,
                rows: [
                  { y: 4.7, h: 1.75, w: 1.6, at: 1, lights: 3, rails: [0.6], depth: 0.1 },
                  { y: 8, h: 1.05, w: 1.6, at: 1, lights: 3, depth: 0.1 },
                ],
              },
              skin,
              stone
            )
            const x = w / 2 - 0.2
            // Dated panel between the windows, and the cornice
            block(k, [x - 0.42, x + 0.42], [7.1, 7.5], [0.75, 0.79], brick, 'flrt')
            block(k, [x - 1.05, x + 1.05], [9.62, 9.78], [0, 0.84], stone, 'flru')
            const door = w - 2.2,
              y = sill(k, door, foundationLevel(site))
            archDoor(k, door, y, 0.95, 1.95, '#3d332b', '#a98b78')
            // Older rubble shows round the foot of the wall.
            rect(k, 0, w, base, 0.45, 0.012, 'rubble:#b9a38c')
            for (const [a, b] of [
              [0, 0.35],
              [w - 0.35, w],
            ])
              for (const v of [1, 2.6, 4.2, 5.8, 7.1]) rect(k, a, b, v, v + 0.45, 0.014, stone)
          },
        },
        {
          rows: [low([2.2, 5.3, 8.6]), high([3.1, 7.7])],
          paint() {
            for (const x of [3, 8])
              dormer(k, x, [1.25, 1.1], { eaves, slope, back: 0.7, finish: roof, paint: '#4a3a30' })
          },
        },
        null,
      ],
      roof: { finish: roof, cope: stone, over: 0.16 },
    })
    onSide(k, p[0], p[1], () => chimney(k, 5.4, -1.1, [7.6, 13.6], brick, 3))
    return true
  },
} satisfies BuildingDetail
