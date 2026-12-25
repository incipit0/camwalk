import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  brick,
  cap,
  from,
  lead,
  metal,
  oxblood,
  frame,
  pipe,
  range,
  rect,
  shell,
} from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// West Court of Wolfson College, staircases C to L. Ferrey and Mennim of York, 1977.
// Seen: court side in the college guide to accommodation of 2026 (chapter 4), south end
// and roof in photographs of December 2020 and an air photograph of about 2018.
// https://www.wolfson.cam.ac.uk/sites/default/files/2026-11/accommodation_guide_2026-2027_new_version_0.pdf
// https://www.cambridge-colleges.co.uk/wolfson-college/
// Measured: eaves 9.8 m, ridge 11.7 m. Environment Agency lidar, December 2019.
// Estimated: the west side with its five porches, and the north side.
const h = 9.8
const model: BuildingDetail = {
  id: 'w137260110',
  name: 'West Court, Wolfson College',
  partOf: 'w24620505',
  view: [-1148.5, 598, -1163.5, 593, 5],
  wall: brick,
  roof: metal,
  eaves: h,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 30) return false
    from(k, site.points[22], site.points[23], () => {
      const ring: Vec2[] = [
        [0, 0],
        [42.3, 0],
        [42.3, 19],
        [54.55, 18.45],
        [54.5, -20.35],
        [42.2, -20.3],
        [42.3, -9.85],
        [0, -9.8],
      ]
      shell(k, ring, [-0.35, h], brick, [
        (w) => {
          range(k, w, 'wdwwdwwdwwdwwdw', { h })
          for (const x of [8.25, 16.5, 24.8, 33.1]) pipe(k, x, h, 0.32)
        },
        (w) => range(k, w, 'wdwwdw', { h }),
        (w) => range(k, w, 'w.w', { h }),
        (w) => range(k, w, 'wwwwwwwwwwww', { h }),
        (w) => range(k, w, 'w.w', { h }),
        (w) => range(k, w, 'www', { h }),
        (w) => range(k, w, 'wwwwwwwwwwwww', { h }),
        (w) => range(k, w, 'wnw', { h }),
      ])
      const roof = { eaves: h + 0.02, ridge: 11.7, finish: metal, wall: lead, over: 0.16, trim: lead }
      cap(k, [0, 48, -9.8, 0], 'x', { ...roof, hips: [4.5, 4.5] })
      cap(k, [42.3, 54.5, -20.3, 18.7], 'z', { ...roof, ridge: 11.9, hips: [5, 5] })
      // Porches on the west side
      for (const x of [36.8, 29.3, 21.8, 13.35, 5.2]) {
        const porch = rect(x - 1.35, x + 1.35, -11.2, -9.8)
        shell(k, porch, [-0.35, 2.75], brick, [
          null,
          undefined,
          (w) => {
            k.box(w / 2, 1.15, 0.02, 1.15, 2.3, 0.08, frame)
            k.box(w / 2, 1.05, 0.05, 0.95, 2.1, 0.05, oxblood)
          },
        ])
        k.box(x, 2.8, -10.5, 2.9, 0.3, 1.6, lead)
      }
    })
    return true
  },
}
export default model
