import type { Vec2 } from '../../geo'
import { coat } from '../regional/homeFinish'
import { sheet } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The archive of Robinson College, by R H Partnership, handed over in January 2020. Its
// row in regional/streets/w3997909.ts draws the brick walls and the tiled roof. This file
// adds the grey canopies, the oak screen and the vents in the gables.
//
// Seen: https://www.robinson.cam.ac.uk/about-robinson/college-archive-and-history/chandrakala-and-mansukhlal-shah-building
// https://www.cambridge2000.com/cambridge2000/html/2020/P31118425m.html (March 2020)
//
// Estimates: heights, because the survey of 11 December 2019 met a site at work, and the
// north and west sides.
const steel = 'metal:#7d8387',
  oak = 'wood:#a97c4c'

const model: BuildingDetail = {
  id: 'w1204489169',
  name: 'Chandrakala and Mansukhlal Shah Building',
  aliases: ['Robinson College Archive'],
  view: [-1017.1, -221.5, -1015.05, -230.25, 2.8],
  eaves: 3.3,
  roofRise: 0,
  extra(k, { points }) {
    const wall = (i: number, paint: (w: number) => void) => {
      const a = points[i],
        b: Vec2 = points[(i + 1) % 4]
      k.at(a[0], 0, a[1], yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
    }
    for (const i of [1, 3])
      wall(i, (w) => {
        // Shaped tiles hang from the height of the eaves.
        sheet(
          k,
          [
            [0.12, 3.36, 0.03],
            [w - 0.12, 3.36, 0.03],
            [w / 2, 7.36, 0.03],
          ],
          coat('tile:#8f4f3a').tint
        )
        k.box(w / 2, 5.75, 0.06, 0.62, 0.62, 0.08, steel)
        for (let j = 0; j < 4; j++) k.box(w / 2, 5.53 + j * 0.14, 0.11, 0.5, 0.05, 0.03, 'metal:#4b5054')
      })
    wall(3, (w) => {
      k.box(w / 2, 2.78, 0.5, 5, 0.1, 1, steel)
      for (const s of [-1, 1]) k.box(w / 2 + s * 2.46, 1.4, 0.3, 0.08, 2.7, 0.6, steel)
    })
    // 5 Adams Road stands 1.6 m away, so these stay close to the wall.
    wall(0, (w) => {
      const x = w * 0.375
      k.box(x + 0.9, 2.62, 0.3, 4.2, 0.1, 0.6, steel)
      for (let j = 0; j < 9; j++) k.box(x + 1.2 + j * 0.2, 1.28, 0.06, 0.09, 2.5, 0.1, oak)
    })
  },
}
export default model
