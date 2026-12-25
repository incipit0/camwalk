import type { Kit } from '../kit'
import {
  brick,
  cap,
  frame,
  from,
  lead,
  metal,
  oxblood,
  pipe,
  range,
  rect,
  shell,
} from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// East Court of Wolfson College, staircases M to P. Ferrey and Mennim of York, 1977. The top
// windows towards the court stand in lead boxes, each a little forward of the brick.
// Seen: both long sides, in December 2020 and in the college guide to accommodation of 2026
// (section 3.1). Roof with two raised lights: air photograph of about 2018.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// https://www.wolfson.cam.ac.uk/sites/default/files/2026-11/accommodation_guide_2026-2027_new_version_0.pdf
// https://www.wolfson.cam.ac.uk/about/our-history
// Measured: eaves 8.5 m, ridge 9.9 m, porches 2.8 m. Environment Agency lidar, December 2019.
// Estimated: both ends.
const h = 8.6
const model: BuildingDetail = {
  id: 'w137260101',
  name: 'East Court, Wolfson College',
  partOf: 'w24620505',
  view: [-1069.5, 617.4, -1081.7, 615, 4.5],
  wall: brick,
  roof: metal,
  eaves: h,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 23) return false
    from(k, site.points[20], site.points[21], () => {
      const [x, X] = [-11.9, 27.55]
      shell(k, rect(x, X, -9.8, 0), [-0.35, h], brick, [
        (w) => range(k, w, 'wwwwwwwwwwww', { h, storey: 2.55, boxed: true, edge: 0.5 }),
        (w) => range(k, w, 'wnw', { h, storey: 2.55 }),
        (w) => {
          range(k, w, 'wnwwwnwwnwwwnw', { h, storey: 2.55, edge: 0.95 })
          for (const at of [11.3, 19.7, 28.2]) pipe(k, at, h, 0.32)
        },
        (w) => range(k, w, 'w.w', { h, storey: 2.55 }),
      ])
      cap(k, [x, X, -9.8, 0], 'x', {
        eaves: h + 0.02,
        ridge: 9.95,
        finish: metal,
        wall: lead,
        hips: [4, 4],
        over: 0.14,
        trim: lead,
      })
      for (const at of [-2.5, 16.5]) {
        cap(k, [at - 1.6, at + 1.6, -6.4, -3.4], 'x', {
          eaves: 9.95,
          ridge: 10.5,
          finish: 'glass:#5b666c',
          wall: lead,
          over: 0.05,
          verge: 0.03,
          trim: lead,
        })
        k.box(at, 9.7, -4.9, 3.2, 0.5, 3, lead)
      }
      // Porches to Lee Court
      for (const at of [-8, -0.6, 14, 22.1]) {
        shell(k, rect(at - 1.3, at + 1.3, -11.35, -9.8), [-0.35, 2.7], brick, [
          null,
          undefined,
          (w) => {
            k.box(w / 2, 1.15, 0.02, 1.2, 2.3, 0.08, frame)
            k.box(w / 2, 1.05, 0.05, 0.98, 2.1, 0.05, oxblood)
          },
        ])
        k.box(at, 2.78, -10.6, 2.85, 0.3, 1.75, lead)
      }
    })
    return true
  },
}
export default model
