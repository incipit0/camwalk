import { rigid, type Kit } from '../../kit'
import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { gardenWall, glazed, hedge, pave } from '../placeParts'
import { front, green } from './plans/westlandCourt'

// Forecourts of Cooper House, Burgess House and the former restaurant on Histon Road.
//   South end wall of the restaurant, yard and name plate of Burgess House, 13 June 2008:
//   https://www.geograph.org.uk/photo/842986
//   Low wall and shrubs in front of Cooper House, about 2018: https://www.geograph.org.uk/photo/5795895
//   White oriel over the door of the house beside the hairdresser, 9 April 2026:
//   https://www.geograph.org.uk/photo/8293025
// Estimates: the length of the wall and hedge, and the sizes of the oriel.
const white = 'gloss:#eceae3'

function oriel(k: Kit) {
  const wide = 2,
    out = 0.52
  k.box(0, 3.15, out / 2, wide, 0.8, out, white)
  for (const x of [-0.62, 0, 0.62]) k.box(x, 3.15, out + 0.008, 0.03, 0.72, 0.016, '#cfccc2')
  k.box(0, 2.72, out / 2, wide + 0.1, 0.08, out + 0.05, white)
  k.box(0, 5.42, out / 2, wide, 0.28, out, white)
  k.box(0, 5.6, out / 2, wide + 0.16, 0.09, out + 0.12, 'metal:#5c6064')
  for (const x of [-1, 1]) k.box((x * (wide - 0.1)) / 2, 4.42, out - 0.05, 0.1, 1.75, 0.1, white)
  k.at(0, 0, out - 0.06, 0, () =>
    glazed(k, 0, 3.55, wide - 0.2, 1.73, { frame: white, sill: '', transom: 0.5 })
  )
  for (const s of [-1, 1])
    k.at(s * (wide / 2 - 0.05), 0, (out - 0.1) / 2, (s * Math.PI) / 2, () =>
      glazed(k, 0, 3.55, out - 0.1, 1.73, { frame: white, sill: '', lights: 1, transom: 0.5 })
    )
}

export default {
  *paint(k) {
    pave(
      k,
      [
        [-434.7, -1406.7],
        [-411.3, -1404.5],
        [-408, -1404.2],
        [-407.4, -1398.4],
        [-435.1, -1400.5],
      ],
      -0.012,
      'asphalt:#a39f95'
    )
    yield
    gardenWall(k, front, 0.98, coat('gault:#a08f70').tint)
    yield
    hedge(k, green, 1.35, 0.55)
    yield
    const at = (x: number, z: number, yaw: number, paint: () => void) =>
      rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))
    at(-451.9, -1382.45, 1.522, () => oriel(k))
    at(-435.68, -1393, -1.65, () =>
      k.sign(0, 3.95, 0.03, 1.9, 0.3, 'BURGESS HOUSE', '#55705c', '#e9e6d8', 0, { height: 0.2, border: true })
    )
  },
} satisfies Place
