import type { Vec2 } from '../../geo'
import {
  cut,
  downpipe,
  footing,
  frame,
  lights,
  pitch,
  plate,
  rect,
  stack,
  wall,
  white,
  type Lights,
  type Point,
} from '../regional/magdaleneRiver'
import type { BuildingDetail } from './types'

// Small hipped building beside the walled court. Its use is not verified.
// https://www.geograph.org.uk/photo/5633827
// https://commons.wikimedia.org/wiki/File:Bright%27s_Building_in_Magdalene_College,_Cambridge_-_geograph.org.uk_-_3904022.jpg
// https://www.geograph.org.uk/photo/3853270
// The ridge follows the 2022 lidar surface. The eaves and stack are scaled
// from the first photograph. The rear, its windows and the door are estimates.
const brick = 'stock:#d9c3b4',
  tile = 'slate:#c99f85'
const eaves = 2.75,
  ridge = 4.3

const casement = (x: number, w = 0.66): Lights => ({
  x,
  sill: 0.85,
  w,
  h: 1.5,
  n: 1,
  glazing: 'casement',
  jamb: 0.05,
  depth: 0.09,
})

export default {
  id: 'w137975136',
  name: 'Garden building, Magdalene College',
  partOf: 'w137975134',
  view: [-3.2, -718.4, -14.5, -740.8, 2.4],
  wall: brick,
  roof: tile,
  eaves,
  mass(k, site) {
    const f = frame(site.points[5], site.points[0])
    const p = site.points.map(f.local)
    k.at(f.x, 0, f.z, f.yaw, () => {
      const openings: Lights[][] = [
        [],
        [casement(-0.6, 0.72)],
        [],
        [],
        [casement(-1, 0.8), casement(1, 0.8)],
        [casement(-0.6, 0.8), casement(1.3, 0.8)],
      ]
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length]
        wall(k, a, b, (w) => {
          const base = footing(k, site, f, a, b)
          plate(k, rect(-w / 2, base, w / 2, eaves), openings[i].map(cut), brick)
          for (const o of openings[i]) lights(k, o, white)
          if (i === 3) return // This wall belongs to the court next door.
          k.box(0, eaves - 0.06, 0.12, w + 0.3, 0.12, 0.24, '#4a4642')
          if (i === 2) {
            // Blank to the river, below a stone course and a hipped end.
            k.box(0, eaves - 0.42, 0.02, w + 0.06, 0.13, 0.1, 'portland:#c9beaa')
            downpipe(k, w / 2 - 0.3, 0, eaves - 0.15)
          }
          if (i !== 1) return
          k.box(0.62, 1.02, 0, 0.84, 2.04, 0.08, white)
          k.box(0.62, 1.5, 0.045, 0.58, 0.85, 0.02, 'glass:#3b4757')
          k.box(0.62, 1.5, 0.06, 0.024, 0.85, 0.02, white)
          k.box(0.62, 1.5, 0.06, 0.58, 0.024, 0.02, white)
        })
      })
      const point = ([x, z]: Vec2, y: number): Point => [x, y, z]
      const over = 0.25,
        low = eaves - 0.14
      const l = p[5][0] - over,
        r = p[0][0] + over,
        front = over,
        back = p[4][1]
      const hip = (r - l) / 2
      const top: Vec2 = [(l + r) / 2, front - 2.35]
      const rear: Vec2 = [(l + r) / 2, back]
      // Hip to the garden and a gable against the court wall.
      pitch(k, [point([l, front], low), point([r, front], low), point(top, ridge)], tile)
      pitch(k, [point([l, front], low), point(top, ridge), point(rear, ridge), point([l, back], low)], tile)
      pitch(k, [point([r, front], low), point(top, ridge), point(rear, ridge), point([r, back], low)], tile)
      wall(k, [r - over, back], [l + over, back], (w) =>
        plate(
          k,
          [
            [-w / 2, eaves - 0.1],
            [w / 2, eaves - 0.1],
            [0, ridge],
          ],
          [],
          brick
        )
      )
      k.rod(...point(top, ridge), ...point(rear, ridge), 0.08, tile, 6)
      // The short wing keeps the same pitch with a lower ridge.
      const pitchRise = (ridge - low) / hip
      const near = p[1][1] + over,
        far = p[3][1] + 0.02,
        end = p[2][0] + over
      const mid = (near + far) / 2,
        crown = low + ((near - far) / 2) * pitchRise
      const start = top[0] + (ridge - crown) / pitchRise
      const tip: Vec2 = [end - (near - far) / 2, mid]
      pitch(
        k,
        [
          point([start - 0.1, mid], crown),
          point(tip, crown),
          point([end, near], low),
          point([r - 0.6, near], low),
        ],
        tile
      )
      pitch(
        k,
        [
          point([start - 0.1, mid], crown),
          point(tip, crown),
          point([end - 0.4, far], low),
          point([r - 0.6, far], low),
        ],
        tile
      )
      pitch(k, [point(tip, crown), point([end, near], low), point([end - 0.4, far], low)], tile)
      k.rod(...point([start, mid], crown), ...point(tip, crown), 0.07, tile, 6)
      stack(k, 2.55, -1.75, eaves - 0.3, 5.75, 0.62, 0.62, brick, { crown: 'stock:#b3a195' })
    })
    return true
  },
} satisfies BuildingDetail
