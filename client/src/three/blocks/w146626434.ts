import type { Kit } from '../kit'
import { black, limewash, pale, slate } from '../regional/museumWing'
import { slope, surveyFrame } from '../regional/surveyFrame'
import { masonry, opening, type Opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The white rendered block between the Museum of Cambridge and its 2005
// wing. Only its slate roof and the white wall towards the yard show from the
// street, so the windows and the ground floor are estimates.
// https://www.geograph.org.uk/photo/5212941 (3 June 2016)
// https://cambridge2000.com/cambridge2000/html/2005/P3183243e.html (18 March 2005)
const eaves = 5.2,
  ridge = 7.35,
  axis = 2.5,
  back = 5,
  white = '#eeece4'

function fourPanes(k: Kit, o: Opening) {
  const y = (o.sill + o.head) / 2,
    h = o.head - o.sill
  k.box(o.x, y, -0.07, o.w, h, 0.02, 'glass:#4d5a60')
  for (const s of [-1, 0, 1]) {
    k.box(o.x + s * (o.w / 2 - 0.03), y, -0.045, s ? 0.065 : 0.05, h, 0.07, white)
    k.box(o.x, y + s * (h / 2 - 0.03), -0.045, o.w, s ? 0.065 : 0.05, 0.07, white)
  }
  k.box(o.x, o.sill - 0.04, 0.02, o.w + 0.14, 0.08, 0.2, white)
}

const model: BuildingDetail = {
  id: 'w146626434',
  name: 'Museum of Cambridge, rear wing',
  partOf: 'w146626437',
  view: [-186.6, -740.8, -194.6, -752, 4.4],
  wall: limewash,
  roofRise: 0,
  mass(k, site) {
    surveyFrame(k, site, 0, (put) => {
      put([0, 0], [6.11, 0], (w, base, grade) => {
        const floor = grade(0.4) + 0.04
        const holes = [
          opening(-1.75, 1.05, 3.3, 4.6, 0.12),
          opening(1.75, 1.05, 3.3, 4.6, 0.12),
          opening(-1.75, 1.05, 0.95, 2.25, 0.12),
        ]
        const door = opening(1.5, 1.9, floor, 2.3, 0.16)
        masonry(k, w, base, eaves, limewash, [...holes, door], '#d8d4c8')
        for (const o of holes) fourPanes(k, o)
        k.box(door.x, (floor + 2.3) / 2, -0.12, 1.9, 2.3 - floor, 0.03, 'glass:#4d5a60')
        for (const x of [-0.92, -0.04, 0.04, 0.92])
          k.box(door.x + x, (floor + 2.3) / 2, -0.09, 0.08, 2.3 - floor, 0.08, '#3a4b43')
        k.box(door.x, 2.26, -0.09, 1.9, 0.09, 0.08, '#3a4b43')
        k.box(door.x, floor + 0.12, -0.09, 1.9, 0.24, 0.08, '#3a4b43')
        k.box(0, eaves - 0.12, 0.33, w + 0.2, 0.1, 0.12, black)
        k.cyl(-w / 2 + 0.15, (eaves + base) / 2 - 0.1, 0.09, 0.05, 0.05, eaves - base - 0.2, black, 8)
      })
      const end = (w: number, s: number) => {
        // The front eaves lie to the left of the yard gable.
        const x = s * (axis - w / 2)
        k.tri([-w / 2, eaves, 0], [w / 2, eaves, 0], [x, ridge, 0], limewash)
        for (const [a, b] of [
          [-w / 2, x],
          [x, w / 2],
        ]) {
          const up = a === -w / 2 ? 1 : -1
          k.box(
            (a + b) / 2,
            (eaves + ridge) / 2 - 0.02,
            0.32,
            Math.hypot(b - a, ridge - eaves) + 0.2,
            0.2,
            0.05,
            pale,
            0,
            0,
            up * Math.atan2(ridge - eaves, b - a)
          )
        }
      }
      put([6.11, 0], [6.0, back], (w, base) => {
        const o = opening(-0.3, 1.05, 3.3, 4.6, 0.12)
        masonry(k, w, base, eaves, limewash, [o], '#d8d4c8')
        fourPanes(k, o)
        end(w, 1)
      })
      put([-0.3, back], [0, 0], (w, base) => {
        masonry(k, w, base, eaves, limewash)
        end(w, -1)
      })
      put([6.0, back], [-0.3, back], (w, base) => masonry(k, w, base, eaves, limewash))
      slope(k, -0.4, 6.45, [0.32, eaves - 0.26], [-axis, ridge + 0.05], slate)
      slope(k, -0.4, 6.45, [-back - 0.2, eaves - 0.16], [-axis, ridge + 0.05], slate)
      k.box(3.02, ridge + 0.07, -axis, 6.85, 0.1, 0.2, '#5d656c')
    })
    return true
  },
}
export default model
