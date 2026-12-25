import type { Vec2 } from '../../geo'
import { terrainHeight } from '@camwalk/shared'
import { foundationLevel, wallProfile } from '../foundations'
import { panel } from '../regional/homeFinish'
import {
  doorway,
  facing,
  gault,
  light,
  masonry,
  pitched,
  red,
  slate,
  stack,
  stone,
  white,
  type Hole,
} from '../regional/carlyleParts'
import type { BuildingDetail } from './types'

// New Chesterton Institute of 1891, now the NCI Sports & Social Club.
// Gault brick with red brick round the door and above the windows, and a moulded
// red frieze below the upper sills: conservation area appraisal, June 2012.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// Date and name: https://capturingcambridge.org/chesterton-2/holland-street/new-chesterton-young-mens-institute/
// Still in use: concerts are on sale for April 2027 at
// https://wegottickets.com/location/20203 (seen in December 2026).
// Eaves and ridge of the front: Environment Agency 1 m lidar, 11 December 2019.
// No photograph of the outside was found. The forms of the roofs, the number and
// places of all openings, the lower side part and the hall behind are estimates.
const model: BuildingDetail = {
  id: 'w136615541',
  name: 'NCI Sports & Social Club',
  aliases: ['New Chesterton Institute'],
  view: [87.4, -1191.4, 78.2, -1195, 4.5],
  wall: 'stock:#cfc2a0',
  eaves: 8,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10) return false
    const level = foundationLevel(site)
    const ground = (a: Vec2, b: Vec2, t: number) =>
      terrainHeight(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) - level
    const base = (a: Vec2, b: Vec2) => wallProfile(a, b, level, -0.12).base
    const high = 8,
      low = 6.9,
      hall = 5.4
    /** Upper windows under red arches, over the frieze, and lower ones with red heads. */
    const row = (w: number, xs: number[], sills: number[], heads: number[], wide: number) =>
      xs.flatMap((x) => sills.map((y, i) => ({ x: x * w, y, w: wide, h: heads[i] - y })))
    const front = (a: Vec2, b: Vec2, top: number, xs: number[], door?: number, frieze = true) =>
      facing(k, a, b, (w) => {
        const openings = row(w, xs, frieze ? [1.05, 4.75] : [1.05], frieze ? [2.95, 6.55] : [2.9], 1.15)
        const holes: Hole[] = openings
          .filter((o) => !(door !== undefined && Math.abs(o.x - door * w) < 1.2 && o.y < 3))
          .map((o, i) => light(k, o.x, o.y, o.w, o.h, { frame: white, lights: 2, sill: stone, n: i }))
        if (door !== undefined) {
          const y = ground(a, b, door) + 0.18
          holes.push(doorway(k, door * w, y, 1.5, 2.95 - y, '#2c4a3b'))
          // Red piers and head round the door.
          for (const s of [-1, 1])
            panel(k, door * w + s * 1.02 - 0.27, door * w + s * 1.02 + 0.27, y, 3.35, 0.05, red)
          panel(k, door * w - 0.75, door * w + 0.75, 2.95, 3.35, 0.05, red)
          k.box(door * w, 3.42, 0.09, 2.8, 0.14, 0.24, stone)
        }
        masonry(k, [0, w], [base(a, b), top], gault, holes, 0.12)
        for (const o of openings) panel(k, o.x - 0.72, o.x + 0.72, o.y + o.h, o.y + o.h + 0.3, 0.02, red)
        if (frieze) {
          panel(k, 0, w, 4.22, 4.56, 0.03, red)
          for (const y of [4.2, 4.58]) panel(k, 0, w, y - 0.04, y + 0.04, 0.055, red)
        }
        panel(k, 0, w, top - 0.34, top - 0.14, 0.03, red)
      })
    const plain = (a: Vec2, b: Vec2, top: number, from = base(a, b)) =>
      facing(k, a, b, (w) => panel(k, 0, w, from, top, 0, gault))

    // Main part at the street, five windows wide over the door.
    front(p[4], p[5], high, [0.1, 0.3, 0.5, 0.7, 0.9], 0.5)
    front(p[5], p[6], high, [0.2, 0.5, 0.8])
    const back: Vec2 = [p[6][0] + p[4][0] - p[5][0], p[6][1] + p[4][1] - p[5][1]]
    plain(p[6], back, high)
    plain(back, p[4], high)
    pitched(k, [p[5], p[6], back, p[4]], [high, 11.4], slate, { ends: ['hip', 'hip'], over: 0.3 })
    // Lower part, set back on the south side.
    const corner: Vec2 = [p[1][0] + p[3][0] - p[2][0], p[1][1] + p[3][1] - p[2][1]]
    front(p[2], p[3], low, [0.27, 0.73], undefined)
    front(p[1], p[2], low, [0.3, 0.7])
    plain(p[0], p[1], low)
    pitched(k, [p[2], p[3], corner, p[1]], [low, 9.3], slate, { ends: ['hip', 'none'] })
    // Hall with its gable to Fisher Street.
    front(p[7], p[8], hall, [0.16, 0.39, 0.62, 0.85], undefined, false)
    front(p[9], p[0], hall, [0.12, 0.31, 0.5, 0.69, 0.88], undefined, false)
    facing(k, p[8], p[9], (w) => {
      const y = ground(p[8], p[9], 0.5) + 0.12
      masonry(k, [0, w], [base(p[8], p[9]), hall], gault, [
        doorway(k, w / 2, y, 1.5, 2.3, '#2c4a3b'),
        ...[0.18, 0.82].map((t, i) =>
          light(k, t * w, 1.5, 1.1, 1.9, { frame: white, lights: 2, sill: stone, n: i })
        ),
      ])
      for (const t of [0.18, 0.5, 0.82]) panel(k, t * w - 0.85, t * w + 0.85, y + 2.32, y + 2.6, 0.02, red)
      panel(k, 0, w, hall - 0.2, hall, 0.03, red)
      k.cyl(w / 2, hall + 1.1, 0.02, 0.5, 0.5, 0.06, stone, 16, Math.PI / 2)
      k.cyl(w / 2, hall + 1.1, 0.03, 0.4, 0.4, 0.08, 'glass:#354153', 16, Math.PI / 2)
    })
    pitched(k, [p[7], p[8], p[9], p[0]], [hall, 8.1], slate, { wall: gault, ends: ['none', 'gable'] })
    facing(k, p[5], p[6], (w) => {
      stack(k, w - 1.4, -2.4, [8.6, 12.1], 1.5, 4, gault)
      stack(k, w - 1.4, -9.2, [8.6, 12.1], 1.5, 4, gault)
    })
    return true
  },
}
export default model
