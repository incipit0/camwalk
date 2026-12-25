import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { bench } from '../girtonGarden'
import { bars } from '../girtonGreen'
import type { Place } from '../placePainters'
import { along, hedge, shrub } from '../placeParts'
import { brick, lion, stone } from '../wolfsonParts'
import { flag, piers, railings, seats, yews } from './plans/wolfson'

// Way in to Wolfson College: railings of the front court between two brick piers with
// stone lions, the flagpole in the turning circle and the yew hedges along the drive.
// Seen: railings, piers and flagpole in December 2020.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// Hedges and railings are also in the entry of the Parks and Gardens record.
// https://www.parksandgardens.org/places/wolfson-college-cambridge
// Estimated: all sizes, where the railings end, the height and gaps of the yews, the seats.
const black = 'metal:#25282a',
  pale = '#8f897c'

function* paint(k: Kit) {
  for (const line of railings) {
    along(k, line, 2.6, (size) => {
      k.box(0, 0.06, 0, size + 0.02, 0.2, 0.24, pale)
      for (const y of [0.3, 1.38]) k.box(0, y, 0, size, 0.045, 0.035, black)
      bars(k, -size / 2 + 0.06, size / 2 - 0.06, 0.16, 1.42, 0, 0.125, black, 0.022)
      k.box(-size / 2, 0.85, 0, 0.05, 1.5, 0.05, black)
      k.ball(-size / 2, 1.64, 0, 0.05, 0.05, 0.05, black)
    })
    yield
  }
  const yaw = yawOf(piers[0], piers[1])
  terrain(k, () => {
    for (const [x, z] of piers)
      k.at(x, 0, z, yaw, () => {
        k.box(0, 1.1, 0, 0.62, 2.7, 0.62, brick)
        k.box(0, 0.12, 0, 0.7, 0.4, 0.7, brick)
        k.box(0, 2.5, 0, 0.78, 0.12, 0.78, stone)
        k.box(0, 2.62, 0, 0.6, 0.14, 0.6, stone)
        lion(k, 0, 2.68, 0, stone, 0.82)
      })
    k.at(flag[0], 0, flag[1], 0, () => {
      k.cyl(0, 0.08, 0, 1.25, 1.3, 0.26, pale, 8)
      k.cyl(0, 0.36, 0, 0.88, 0.92, 0.34, pale, 8)
      k.cyl(0, 0.58, 0, 0.98, 0.98, 0.1, stone, 8)
      k.cyl(0, 5.6, 0, 0.045, 0.085, 10, '#eceae4', 10)
      k.ball(0, 10.68, 0, 0.11, 0.09, 0.11, '#eceae4')
    })
    for (const [[x, z], turn] of seats) k.at(x, 0, z, (turn * Math.PI) / -180, () => bench(k, 'matte:#8b7a62'))
  })
  yield
  for (const line of yews) {
    hedge(k, line, 1.65, 0.9, '#7f9d66')
    yield
  }
  // Low planting at the foot of the railings
  for (const line of railings) {
    const [a, b] = line,
      n = Math.floor(length(a, b) / 2.6)
    for (let i = 1; i < n; i += 2)
      shrub(k, a[0] + ((b[0] - a[0]) * i) / n + 0.13, a[1] + ((b[1] - a[1]) * i) / n - 0.75, 0.6, '#5a7440')
    yield
  }
}
const place: Place = { paint }
export default place
