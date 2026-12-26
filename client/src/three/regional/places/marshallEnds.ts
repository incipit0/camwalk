import type { Vec2 } from '../../../geo'
import { absolute, terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { alongParts, gardenWall, hedge, lampColumn, pave, shrub } from '../placeParts'
import {
  column,
  high,
  hills,
  low,
  northBed,
  rockFence,
  rockHedge,
  southBed,
  southLamp,
  stepped,
  yaw,
} from './plans/marshallEnds'

// The April 2026 views of Marshall Road show a cream fluted standard,
// a slim side-entry light and timber stepping down to a buff wall at
// the Hills Road end. Near Rock Road, timber panels on the north side
// face a high hedge.
// Positions, heights, the head above the fluting, planting and details
// of the posts and returns are estimates within the mapped clearances.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=u6iAi8pmvKayBu3NwQ68ng&heading=250.68
// https://www.google.com/maps/@?api=1&map_action=pano&pano=O1rBMHyHGBlvQn8GTNHiKg&heading=73.85

function flutedLamp(k: Kit) {
  const iron = 'metal:#ded5b9',
    rim = 'metal:#c7bda1'
  terrain(k, () =>
    k.at(column[0], 0, column[1], yaw, () => {
      k.cyl(0, 0.05, 0, 0.12, 0.12, 0.24, rim)
      k.cyl(0, 0.21, 0, 0.095, 0.12, 0.08, iron)
      k.cyl(0, 0.65, 0, 0.076, 0.094, 0.82, iron)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          c = Math.cos(a),
          s = Math.sin(a)
        k.rod(0.092 * c, 0.26, 0.092 * s, 0.075 * c, 1.04, 0.075 * s, 0.012, iron, 6)
      }
      k.cyl(0, 1.11, 0, 0.067, 0.091, 0.14, iron)
      k.cyl(0, 3.08, 0, 0.045, 0.067, 3.84, iron)
      for (const [y, r] of [
        [0.25, 0.108],
        [1.05, 0.095],
        [1.17, 0.079],
        [1.26, 0.076],
        [4.83, 0.061],
        [4.92, 0.067],
      ])
        k.cyl(0, y, 0, r, r, 0.041, rim)
      k.rod(0, 4.98, 0, 0, 5.06, 0.53, 0.033, iron)
      k.box(0, 5.07, 0.65, 0.24, 0.11, 0.51, 'metal:#898c85')
      k.box(0, 5, 0.69, 0.19, 0.05, 0.38, '#e5e1d6')
    })
  )
}

const stock = 'stock:#fff0d7'
const coping = 'stone:#bcb4a5'
function pier(k: Kit, [x, z]: Vec2, top: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, top / 2 - 0.09, 0, 0.296, top + 0.04, 0.296, stock)
      k.box(0, top - 0.035, 0, 0.334, 0.07, 0.334, coping)
    })
  )
}

const boards = ['matte:#896f55', 'matte:#96795c', 'matte:#85705c', 'matte:#927a60', 'matte:#8a735c']
const frame = 'matte:#685540'
// Lay the panels from right to left as seen from the pavement so
// the two horizontal rails are on the garden side. The outer edges
// of the boards lap forward of the dark backing.
function* fence(k: Kit, line: Vec2[], height: number, step = false) {
  let bay = 0
  yield* alongParts(k, line, 1.83, (w, _, last) => {
    const first = step && bay === 0,
      h = first ? 1.61 : height
    const sill = first ? 0.46 : 0.17
    const start = bay ? -w / 2 : -w / 2 + 0.058
    const posts = first ? [] : [start]
    if (last) posts.push(w / 2 - 0.058)
    for (const x of posts) {
      k.box(x, h / 2 - 0.02, 0, 0.116, h + 0.12, 0.116, frame)
      k.box(x, h + 0.056, 0, 0.128, 0.032, 0.128, 'matte:#806849')
    }
    k.box(0, sill / 2 - 0.075, 0, w, sill + 0.15, 0.086, first ? stock : 'stone:#a69e90')
    k.box(0, (h + sill) / 2 - 0.01, -0.01, w, h - sill, 0.026, 'matte:#534536')
    for (const y of [sill + 0.23, h - 0.27]) k.box(0, y, 0.027, w, 0.085, 0.046, frame)
    k.box(0, h - 0.015, 0, w, 0.042, 0.095, 'matte:#786248')
    // Follow the same chord of the terrain as the backing.
    const a = k.ground(-w / 2, -0.01),
      b = k.ground(w / 2, -0.01),
      n = Math.round(w / 0.15)
    absolute(k, () => {
      for (let i = 0; i < n; i++) {
        const l = w * (i / n - 0.5),
          r = w * ((i + 1) / n - 0.5) - 0.007
        const left = a + ((b - a) * i) / n,
          right = a + ((b - a) * (i + 1)) / n
        const mat = boards[(i * 3 + bay) % boards.length]
        k.tri([l, left + sill, -0.029], [l, left + h - 0.02, -0.029], [r, right + h - 0.02, -0.038], mat)
        k.tri([l, left + sill, -0.029], [r, right + h - 0.02, -0.038], [r, right + sill, -0.038], mat)
      }
    })
    bay++
  })
}

export default {
  *paint(k) {
    flutedLamp(k)
    lampColumn(k, ...southLamp, yaw - Math.atan2(2.89, 12) + Math.PI, 5.63)
    // The 10–20 cm strip between the asphalt and the north return is
    // below the raised footway, with its far edge under the brickwork.
    pave(
      k,
      [hills(23.56, -1.43), hills(23.56, -1.62), hills(41.7, -1.72), hills(41.7, -1.43)],
      -0.021,
      'aggregate:#948b7e'
    )
    yield
    gardenWall(k, low, 1.08, stock, coping, 0.22)
    gardenWall(k, high, 1.3, stock, coping, 0.22)
    pier(k, low[1], 1.45)
    pier(k, high[1], 1.59)
    yield* fence(k, stepped, 1.87, true)
    shrub(k, ...northBed[0], 1, '#6b8142')
    shrub(k, ...hills(17.59, -4.14), 1.4, '#526e3c')
    shrub(k, ...northBed[1], 1.14, '#658045')
    yield
    shrub(k, ...southBed[0], 1.42, '#647a42')
    shrub(k, ...hills(16.24, 9.82), 1.92, '#445e38')
    shrub(k, ...southBed[1], 1.28, '#75884a')
    yield
    yield* fence(k, rockFence, 1.84)
    hedge(k, rockHedge, 1.76, 0.68, '#4d673a')
  },
} satisfies Place
