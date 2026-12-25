import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  both,
  course,
  drain,
  footing,
  iron,
  lead,
  light,
  plan,
  plane,
  quoins,
  red,
  rubbed,
  side,
  sheet,
  tile,
  toMap,
  wall,
  white,
  type P2,
} from '../regional/newnhamGate'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// The Coach House behind Old Hall. It is probably the gymnasium that Basil
// Champneys built in 1878 to look like a coach house, which is an inference
// from the account in Country Life and the name on the map.
// https://www.countrylife.co.uk/architecture/arhictecture-for-education-newnham-college-cambridge-university-227288
// https://www.openstreetmap.org/way/160958906
// No photograph was found. The outline, the long ridge, the lower range to
// the north and the raised point on the roof come from the map and LiDAR.
// Every door and window is an estimate, and so is the louvred ventilator.
const west = 8.42,
  east = 22.38,
  north = 13.2,
  south = 20.08
const eaves = 5,
  ridge = 7.55,
  mid = (north + south) / 2
const lean: P2[] = [
  [east, 12.82],
  [20.78, 12.81],
  [20.83, 10.1],
  [16.92, 10.02],
  [16.86, 8.92],
  [7.14, 8.85],
  [7.12, 13.96],
]

function gable(k: Kit, w: number) {
  wall(k, w, footing(k), eaves, red)
  for (const z of [0, -0.28]) k.tri([-w / 2, eaves, z], [w / 2, eaves, z], [0, ridge, z], sheet(red))
  const slope = Math.atan2(ridge - eaves, w / 2)
  for (const s of both)
    k.box(
      (s * w) / 4,
      (eaves + ridge) / 2 + 0.07,
      -0.08,
      Math.hypot(w / 2, ridge - eaves) + 0.2,
      0.13,
      0.42,
      rubbed,
      0,
      0,
      -s * slope
    )
}

function casement(k: Kit, x: number, sill: number, w: number, h: number) {
  light(k, x, sill, { w, h, rise: w * 0.11, cols: 4, rows: 4, pair: true, head: rubbed })
}

function door(k: Kit, x: number, step: number) {
  const top = 2.14,
    h = top - step - 0.05
  k.box(x, step + 0.02, 0.14, 1.24, 0.1, 0.3, 'stone:#b9ad9a')
  k.box(x, step + 0.05 + h / 2, 0.015, 0.94, h, 0.05, '#2f4a41')
  for (let i = -2; i <= 2; i++) k.box(x + i * 0.18, step + 0.05 + h / 2, 0.045, 0.016, h - 0.1, 0.01, '#22362f')
  for (const s of both) k.box(x + s * 0.52, 1.1, 0.03, 0.11, 2.2, 0.09, white)
  k.box(x, top + 0.05, 0.03, 1.15, 0.11, 0.09, white)
  k.box(x, top + 0.24, 0.01, 1.3, 0.26, 0.06, rubbed)
  k.box(x + 0.36, 1.05, 0.06, 0.05, 0.13, 0.05, iron)
}

const model: BuildingDetail = {
  id: 'w160958906',
  name: 'Newnham Coach House',
  partOf: 'w628604790',
  view: [-594.8, 487.4, -595.6, 495.8, 3],
  mass(k, site) {
    const level = foundationLevel(site)
    plan(k, () => {
      side(k, [west, south], [east, south], (w) => {
        wall(k, w, footing(k), eaves, red)
        course(k, w, eaves - 0.1, 0.2, 0.12)
        for (const s of both) quoins(k, s * (w / 2 - 0.23), 0.1, 4.7)
        for (const x of [-4.8, -1.6, 1.6, 4.8]) casement(k, x, 1.5, 1.35, 1.9)
        for (const s of both) drain(k, s * 6.3, 0.1, 4.6)
      })
      side(k, [east, south], [east, 12.82], (w) => {
        gable(k, w)
        for (const x of [-1.6, 1.6]) casement(k, x, 1.5, 1.2, 1.9)
        casement(k, 0, 4.7, 1.1, 1.1)
        quoins(k, 0.23 - w / 2, 0.1, 4.7)
        quoins(k, w / 2 - 0.23, 0.1, 4.7)
      })
      side(k, [west, north], [west, south], (w) => gable(k, w))
      side(k, [east, north], [west, north], (w) => {
        wall(k, w, footing(k), eaves, red)
        course(k, w, eaves - 0.1, 0.2, 0.12)
      })
      // The lower range has a single slope up to the wall behind it.
      const fall = 0.34,
        head = (z: number) => 2.62 + fall * (z - 8.9)
      for (let i = 1; i < lean.length; i++) {
        const a = lean[i - 1],
          b = lean[i],
          high = head(Math.min(a[1], b[1])),
          rise = head(Math.max(a[1], b[1]))
        side(k, a, b, (w) => {
          wall(k, w, footing(k), high, red)
          if (Math.abs(a[1] - b[1]) > 1) {
            const s = a[1] > b[1] ? -1 : 1
            plane(
              k,
              [
                [-w / 2, high, 0],
                [w / 2, high, 0],
                [(s * w) / 2, rise, 0],
              ],
              red
            )
          } else k.box(0, high - 0.02, 0.15, w + 0.2, 0.08, 0.12, '#3b4040')
          if (i === 3) casement(k, 0, 1.02, 1.3, 1.25)
          if (i !== 5) return
          for (const x of [-3.3, 0.9, 3.3]) casement(k, x, 0.98, 1.3, 1.1)
          const x = -1.2,
            [u, v] = toMap(12 - x, 8.6)
          door(k, x, k.scope === 'building' ? 0 : walkHeight(u, v) - level)
        })
      }
      const out = 0.24
      for (const [a, b, z] of [
        [7.02, 16.98, 8.89],
        [16.88, 20.94, 10.06],
        [20.8, east, 12.82],
      ])
        plane(
          k,
          [
            [b, head(z - out), z - out],
            [a, head(z - out), z - out],
            [a, head(north), north],
            [b, head(north), north],
          ],
          tile
        )
      k.box((7.1 + east) / 2, head(north) + 0.05, north - 0.05, east - 7.1, 0.12, 0.16, lead)
      const low = eaves - 0.12
      for (const [z, s] of [
        [south, 1],
        [north, -1],
      ])
        plane(
          k,
          [
            [west + 0.1, low, z + s * 0.28],
            [east - 0.1, low, z + s * 0.28],
            [east - 0.1, ridge, mid],
            [west + 0.1, ridge, mid],
          ],
          tile
        )
      k.rod(west, ridge, mid, east, ridge, mid, 0.11, '#96503a', 6)
      // Louvred ventilator under a lead cap at the highest LiDAR point.
      const x = 15.7
      k.box(x, 7.7, mid, 1.62, 1, 1.62, lead)
      k.box(x, 8.72, mid, 1.2, 1.2, 1.2, '#4b4f4e')
      for (const s of both)
        for (const t of both) k.box(x + s * 0.62, 8.72, mid + t * 0.62, 0.18, 1.24, 0.18, white)
      for (let i = 0; i < 5; i++) k.box(x, 8.26 + i * 0.22, mid, 1.3, 0.05, 1.3, white)
      k.box(x, 9.36, mid, 1.74, 0.13, 1.74, white)
      k.cyl(x, 9.72, mid, 0.05, 1.24, 0.62, lead, 4, 0, Math.PI / 4)
      k.rod(x, 9.9, mid, x, 10.35, mid, 0.025, iron, 5)
    })
    return true
  },
}
export default model
