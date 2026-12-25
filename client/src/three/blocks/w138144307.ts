import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { onSide, rect, ring } from '../regional/judgeParts'
import {
  archDoor,
  buttress,
  crossGable,
  dress,
  elevation,
  lead,
  polygon,
  prism,
  sill,
  spire,
  tile,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Memorial Chapel of the Leys School, by Robert Curwen, 1905 to 1906, listed Grade
// II. Cambridge 2000 P4060513 (6 April 2000) and Geograph 7184176 and 7200259 (24
// December 2021) show red brick with stone bands, a tiled roof, traceried windows
// between buttresses, the gabled south doorway and the east front with its tall
// window between octagonal pinnacles over a stone arcade. The 1 m survey gives
// every height. The north side repeats the south and the west front is an
// estimate.
// https://historicengland.org.uk/listing/the-list/list-entry/1067806
// https://www.cambridge2000.com/cambridge2000/html/0004/P4060513.html
// https://www.geograph.org.uk/photo/7184176
const brick = 'brick:#b98c7e'
const skin: Skin = {
  wall: brick,
  bands: [
    [0.55, 0.14],
    [1.75, 0.16],
    [4.6, 0.14],
    [5.4, 0.12],
    [7.2, 0.22],
  ],
}
const pane = (at: number[], w = 2.1): Light => ({ y: 2.45, h: 3.95, w, at, lights: 3, rise: 1.35 })

function pinnacle(k: Kit, x: number, z: number, top: number) {
  prism(k, polygon(x, z, 0.62), [-0.4, 8.4], brick)
  for (const y of [0.55, 1.75, 4.6, 7.2]) prism(k, polygon(x, z, 0.65), [y, y + 0.16], dress)
  prism(k, polygon(x, z, 0.7), [8.4, 8.7], dress, dress)
  prism(k, polygon(x, z, 0.52), [8.7, top], dress)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    k.box(
      x + Math.cos(a) * 0.45,
      (10 + top) / 2,
      z + Math.sin(a) * 0.45,
      0.12,
      top - 10,
      0.12,
      'stone:#9d8f75',
      0,
      -a
    )
  }
  prism(k, polygon(x, z, 0.68), [top, top + 0.25], dress, dress)
  spire(k, polygon(x, z, 0.5), [x, z], top + 0.25, top + 2.7, dress)
}

export default {
  id: 'w138144307',
  name: 'The Leys School Chapel',
  aliases: ['The Leys School', 'The Leys', 'Leys School Memorial Chapel'],
  view: [292.7, 799.5, 282.7, 800.3, 6],
  wall: brick,
  eaves: 7.6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 12 || !near(p[0], 250.9, 806.3)) return false
    const level = foundationLevel(site),
      eaves = 7.6,
      ridge = 13.6
    const sw: Vec2 = p[2],
      nw: Vec2 = [253.4, 795.3],
      se: Vec2 = [275.6, 806.1],
      gaps = [1.05, 5.3, 9.6]
    const side = (k: Kit, w: number, east: boolean) => {
      const at = (list: number[]) => list.map((x) => (east ? x : w - x)).sort((a, b) => a - b),
        door = at([13.2])[0]
      elevation(
        k,
        [0, w],
        [-0.4, eaves],
        [pane(at([3.2, 7.45, 13.2, 17.6]))].map((row) => ({
          ...row,
          at: (row.at as number[]).filter((x) => x !== door),
        })),
        skin
      )
      for (const x of at([...gaps, 15.4])) buttress(k, x, 0.62, 0.75, [-0.4, 5.9], brick, dress)
      // Doorway below its own gable
      for (const s of [-1, 1]) k.box(door + s * 1.55, 1.5, 0.35, 0.5, 3.8, 0.7, brick)
      rect(k, door - 1.3, door + 1.3, -0.4, 3.4, 0.6, brick)
      k.at(door, 0, 0.6, 0, () => {
        crossGable(k, { x: 0, w: 3.7, y: 3.4, apex: 6, eaves: 3.4, slope: 40, finish: tile, wall: brick })
        archDoor(k, 0, sill(k, 0, level), 1.7, 3.2, '#4a3226')
      })
    }
    const roof = { finish: tile, cope: dress, ridge: '#a5563f', over: 0.12 }
    wing(k, site, {
      at: [sw, se, p[10], nw],
      eaves,
      ridge,
      skin,
      sides: [null, 6, null, 0],
      roof,
    })
    // The west bay is a little narrower.
    wing(k, site, {
      at: [p[0], p[1], nw, p[11]],
      eaves: 7.4,
      ridge: 13.1,
      skin,
      sides: [
        { rows: [{ y: 1, h: 1.5, w: 1.1, at: [1.7], lights: 2 }] },
        null,
        {},
        {
          tall: { y: 3.2, h: 6, w: 3.4, at: 1, lights: 4, rise: 2, rails: [0.4] },
        },
      ],
      roof,
    })
    onSide(k, sw, se, (w) => side(k, w, true))
    onSide(k, p[10], nw, (w) => side(k, w, false))
    for (const x of [p[0], p[11]]) prism(k, polygon(x[0], x[1], 0.5), [-0.4, 8.6], brick)
    for (const x of [p[0], p[11]]) {
      prism(k, polygon(x[0], x[1], 0.58), [8.6, 8.9], dress, dress)
      spire(k, polygon(x[0], x[1], 0.48), x, 8.9, 10.9, dress)
    }

    // East end: a little narrower, with the same ridge
    const ne = p[8],
      top: Vec2 = p[7]
    wing(k, site, {
      at: [[275.7, 804.8], top, ne, p[9]],
      eaves: 8.8,
      ridge,
      skin,
      sides: [
        8,
        {
          tall: { y: 3.7, h: 7.1, w: 3.5, at: 1, lights: 5, rise: 2.6, rails: [0.34], depth: 0.3 },
          paint(w) {
            // Stone arcade below the window, and the wheel in the gable
            rect(k, w / 2 - 1.95, w / 2 + 1.95, 0.7, 3.5, 0.02, dress)
            for (let i = 0; i < 6; i++) {
              const x = w / 2 - 1.6 + i * 0.64
              rect(k, x - 0.22, x + 0.22, 0.95, 2.9, 0.03, 'stone:#bfae8c')
              k.rod(x + 0.32, 0.9, 0.09, x + 0.32, 2.9, 0.09, 0.045, dress, 6)
            }
            ring(k, w / 2, 11.75, 0.03, 0.26, 0.5, dress, 12)
          },
        },
        { rows: [{ y: 5, h: 2.6, w: 1.6, at: [2.6], lights: 2, rise: 1 }] },
        7,
      ],
      roof: { finish: tile, cope: dress, ridge: '#a5563f', over: 0.05 },
    })
    pinnacle(k, top[0] - 0.1, top[1] - 0.25, 13.2)
    pinnacle(k, ne[0] - 0.05, ne[1] + 0.25, 13.2)
    // Choir room on the south, with an upper window and a flat roof
    wing(k, site, {
      at: [p[4], p[5], p[6], [274.2, 804.9]],
      eaves: 8.6,
      parapet: 0.4,
      skin,
      sides: [
        {
          rows: [
            { y: 2.2, h: 1.6, w: 1.2, at: [2, 5.2], lights: 2 },
            { y: 5, h: 2.7, w: 2.2, at: [3.6], lights: 3, rise: 1 },
          ],
        },
        { rows: [{ y: 2.2, h: 1.6, w: 1.2, at: [1.6], lights: 2 }] },
        null,
        {},
      ],
      roof: { finish: lead },
    })
    // Ridge cresting and a small cross
    const e: Vec2 = [282.7, 800.25]
    k.box(e[0], ridge + 0.95, e[1], 0.1, 0.9, 0.1, dress)
    k.box(e[0], ridge + 1.05, e[1], 0.1, 0.1, 0.5, dress)
    return true
  },
} satisfies BuildingDetail
