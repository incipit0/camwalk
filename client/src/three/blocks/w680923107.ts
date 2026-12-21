import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { buildingLevel } from '../foundations'
import { shopReveal } from '../trinityReveal'
import { panel } from '../wallPanel'
import { drain, iron } from './garretWindows'
import { courtWindow } from './laneWindows'
import { sash } from './trumpingtonSashes'

// The photograph on Trinity Street belongs to w1288738587. Its narrow
// return is coincident with the end of Angel Court. Keep the one doorway,
// lane plate and corner trim here, in the plane of the college wall.
// https://www.theedkins.co.uk/jo/walks/listed/martr38.jpg (23 July 2019)
function corner(k: Kit, w: number, h: number) {
  const white = '#ede7d8'
  const buff = 'stock:#bbab90'
  const edge = w / 2
  panel(k, 0, h / 2, 0.042, w, h, buff)
  panel(k, 0, 2.878, 0.046, w, 6.221, 'stock:#97836c')
  panel(k, edge - 0.142, h / 2, 0.055, 0.284, h, 'brick:#ab7663')
  for (const [y, height] of [
    [4.626, 1.934],
    [7.481, 1.689],
  ])
    k.at(-1.941, y, 0.047, 0, () => sash(k, 0, 0, 1.042, height, 0, 3))
  // Dark recessed door and glazed fanlight. The shopfront turns the
  // corner for a short distance below the plate.
  const door = -0.982
  shopReveal(k, door, [0.471, 0.071], [0.567, 0.209], 2.811, white, 0.31)
  k.box(door, 1.079, 0.068, 0.949, 2.094, 0.063, '#232425')
  k.box(door, 2.453, 0.065, 0.945, 0.694, 0.05, 'glass:#484843')
  k.box(door, 2.109, 0.102, 0.945, 0.09, 0.063, '#332e2c')
  k.box(door, 2.868, 0.108, 1.33, 0.137, 0.218, white)
  for (const s of [-1, 1]) {
    k.box(door + s * 0.556, 1.417, 0.145, 0.079, 2.805, 0.142, white)
    for (const y of [0.609, 1.478]) k.box(door + s * 0.212, y, 0.113, 0.322, 0.699, 0.044, '#2e2b2b')
  }
  k.cyl(door - 0.346, 1.041, 0.163, 0.022, 0.022, 0.198, 'metal:#c19b60', 8)
  k.box(edge - 0.439, 1.692, 0.102, 0.872, 3.423, 0.149, '#cac1b3')
  k.box(edge - 0.429, 3.111, 0.18, 0.898, 0.458, 0.074, white)
  for (const y of [3.361, 3.438]) k.box(edge - 0.442, y, 0.14, 0.99, 0.056, 0.248, iron)
  for (const y of [0.765, 1.734, 2.498])
    k.box(edge - 0.621, y, 0.184, 0.276, y < 2 ? 0.87 : 0.456, 0.032, white)
  const plate = edge - 1.038
  k.sign(plate, 4.048, 0.107, 1.439, 0.224, 'TRINITY LANE', '#281e1e', '#faf0dd', 0, {
    font: 'Georgia',
    weight: 700,
    tracking: 0.055,
    border: true,
  })
  k.box(plate - 0.897, 3.999, 0.136, 0.186, 0.676, 0.217, '#8f8982')
  k.box(plate - 0.587, 1.905, 0.092, 0.028, 3.821, 0.035, iron)
  k.box(plate - 0.897, 4.579, 0.094, 0.033, 0.518, 0.035, iron)
  k.box(plate - 0.013, 4.838, 0.097, 1.818, 0.039, 0.036, iron)
  k.box(0, 3.533, 0.082, w, 0.027, 0.028, iron)
  k.box(-0.29, h + 1.172, -0.464, 1.693, 2.453, 0.979, buff)
  k.box(-0.29, h + 2.411, -0.464, 1.813, 0.201, 1.087, 'stock:#9f8c79')
}

// Southern elevation of Angel Court. The 2016 appraisal identifies the
// two-storey Tudor Gothic range separately from the adjoining corner.
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf#page=5
export default {
  id: 'w680923107',
  name: 'Trinity College · Angel Court, Trinity Lane',
  view: [18.7, -256.1, 13.541, -261.734, 4.016],
  facade(k, { w, h, x, z, yaw }) {
    if (z < -264 || Math.cos(yaw) < 0.91 || w < 6) return false
    if (x > 35) {
      // The two mapped buildings overlap. Carry the shop's sill line
      // around the corner, leaving Angel Court's parapet in place.
      const rise = k.scope === 'district' ? buildingLevel('w1288738587') - buildingLevel('w680923107') : 0
      k.at(0, rise, 0, 0, () => corner(k, w, h - rise))
      return true
    }
    const west = x < 20
    const brick = west ? 'stock:#c2b8a8' : 'brick:#c8947d'
    const stone = 'stone:#bf946a'
    panel(k, 0, h / 2, 0.023, w, h, brick)
    k.box(0, 0.129, 0.027, w, 0.553, 0.103, 'stock:#8b796a')
    k.box(0, 0.412, 0.058, w, 0.094, 0.134, 'portland:#b4a282', 0.229)
    k.box(0, 5.097, 0.044, w, 0.086, 0.101, 'stock:#a59485')
    k.box(0, h - 0.103, 0.043, w, 0.162, 0.263, stone)
    const count = west ? 5 : 4
    const pitch = w / count
    for (let j = 0; j < count; j++) {
      const u = pitch * (j + 0.5) - w / 2
      const lights = j % 2 === 0 ? 3 : 2
      courtWindow(k, u, 1.79, 2.644, lights, 0.676, stone)
      courtWindow(k, u, 5.922, 2.51, lights, 0.676, stone)
      if (j % 2 === 0) {
        const at = u - pitch / 2 + 0.146
        drain(k, at, h - 0.166)
        k.box(at, 5.33, 0.135, 0.219, 0.324, 0.258, iron)
      }
      for (const s of [-1, 1]) {
        const cx = u + (s * pitch) / 4
        k.box(cx, h + 0.213, -0.143, 0.861, 0.526, 0.355, brick)
        k.box(cx, h + 0.487, -0.143, 0.945, 0.084, 0.444, stone)
      }
    }
    return true
  },
} satisfies BuildingDetail
