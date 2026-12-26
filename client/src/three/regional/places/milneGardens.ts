import { rigid, type Kit } from '../../kit'
import { balustrade } from '../homeModern'
import { homePlans, type HomePlan } from '../homePlan'
import { alongEdge } from '../homeRoof'
import type { Place } from '../placePainters'
import { boardFence, pave, shrub } from '../placeParts'
import plan, { at } from './plans/milneGardens'

// The twelve three-storey houses marked C on the Milne Avenue study.
// Sheet 30 of the November 2021 consultation shows the terrace over
// the recessed rooms. The screen and door positions are estimates.
// https://eddington-cambridge.co.uk/wp-content/uploads/211115_CG_Present-Made_S1S2_web.pdf
const terraces = [
  'w1302322144',
  'w1302322145',
  'w1302322146',
  'w1302322147',
  'w1463230898',
  'w1463230901',
  'w1463230902',
  'w1463230905',
  'w1463230908',
  'w1463230911',
  'w1463230914',
  'w1463230917',
]

function deck(k: Kit, { frame, datum, wings }: HomePlan) {
  const wing = wings.find((part) => part.place === 'left' || part.place === 'right')
  if (!wing?.wing) return
  const level = wing.wing.eaves
  rigid(k, datum, () =>
    k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), () => {
      for (const { p, q, face } of wing.edges) {
        alongEdge(k, p, q, (w) => {
          if (face === 'front' || face === 'rear') {
            if (w > 0.3) balustrade(k, 0, w, level, -0.06, '#846443')
          } else if (face === wing.place) {
            // One bronze screen at each party wall.
            if (face === 'right' && w > 0.2) {
              k.box(w / 2, level + 0.76, -0.01, w - 0.12, 1.55, 0.08, 'zinc:#a58865')
              k.box(w / 2, level + 1.55, -0.01, w - 0.1, 0.045, 0.12, 'metal:#705037')
            }
          } else if (w > 3.5) {
            // The inner edge looks into the house. The sliding door opens
            // onto the deck just behind the front railing.
            const x = face === 'left' ? w - 2 : 2
            k.box(x, level + 1.17, -0.04, 2.78, 2.34, 0.11, 'metal:#895f38')
            for (const offset of [-0.67, 0.67])
              k.box(x + offset, level + 1.17, -0.097, 1.26, 2.19, 0.02, 'glass:#455663')
          }
        })
      }
    })
  )
}

// Sides of the avenue, split at crossings. Follow the changing distance
// to the cycle tracks. Leave the original carriageway and pavements alone.
const verges = [
  [15, 51.5, -4.45, -6.64],
  [64, 83, -4.61, -6.63],
  [87, 109, -4.62, -6.53],
  [113, 118, -4.46, -6.43],
  [122, 139, -4.37, -6.43],
  [143, 172, -4.26, -6.32],
  [15, 47, 4.41, 7.15],
  [47, 83, 4.32, 6.66],
  [87, 94, 4.26, 6.22],
  [105.8, 109, 4.32, 6.16],
  [113, 139, 4.45, 6.29],
  [143, 172, 4.7, 6.5],
]

const place: Place = {
  *paint(k) {
    for (const [a, b, near, far] of verges) {
      pave(k, [at(a, near), at(b, near), at(b, far), at(a, far)], -0.031, 'grass:#879e53')
      yield
    }
    for (const [, line, , height] of plan.walls) {
      boardFence(k, line, height, '#998569')
      yield
    }
    for (const [u, v, high] of [
      [202.5, 17.8, 0.58],
      [201.7, 17.8, 0.73],
      [202, 18.5, 0.64],
      [209, 39.4, 0.72],
      [209.9, 39.3, 0.81],
      [209.7, 40.1, 0.68],
      [221.1, 60, 0.58],
      [221.8, 60.3, 0.64],
      [221.8, 61.1, 0.73],
    ]) {
      shrub(k, ...at(u, v), high, '#6c854a')
      yield
    }
    for (const id of terraces) {
      for (const home of homePlans.get(id) ?? []) deck(k, home)
      yield
    }
  },
}

export default place
