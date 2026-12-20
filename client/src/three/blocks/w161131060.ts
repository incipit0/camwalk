import type { BuildingDetail } from './types'
import { ashlar, honey, iron, weathered } from '../regional/emmanuelFront'

// Separate lantern over the west end of the chapel. The 2019 surface
// maximum is at [468.24,19.47], 53 m behind the Porters’ Lodge.
// https://www.greatercambridgeplanning.org/media/idupd2qv/downing-street.pdf#page=4
const lead = 'metal:#a8afb0'
const model: BuildingDetail = {
  id: 'w161131060',
  name: 'Emmanuel College Chapel',
  // The longer Downing Street view catches the lantern above Front Court.
  view: [331, 82.1, 468.24, 19.47, 14.9],
  wall: honey,
  roof: 'slate:#868d91',
  eaves: 8.97,
  roofRise: 2.97,
  extra(k) {
    k.at(468.24, 0, 19.47, 0, () => {
      k.cyl(0, 11.363, 0, 1.525, 1.525, 4.76, honey, 8)
      k.cyl(0, 13.742, 0, 1.658, 1.658, 0.204, weathered, 8)
      k.cyl(0, 13.912, 0, 1.766, 1.766, 0.147, ashlar, 8)
      for (let i = 0; i < 8; ++i) {
        k.at(0, 0, 0, (i * Math.PI) / 4, () => {
          k.cyl(0, 14.73, 1.369, 0.144, 0.144, 1.593, ashlar, 8)
          k.box(0, 15.38, 1.369, 0.364, 0.19, 0.359, ashlar)
          k.rod(0, 15.688, 1.654, 0, 16.382, 1.082, 0.032, iron, 5)
          k.rod(0, 16.382, 1.082, 0, 16.736, 0.208, 0.032, iron, 5)
        })
      }
      k.cyl(0, 15.564, 0, 1.758, 1.758, 0.218, weathered, 8)
      k.cyl(0, 15.709, 0, 1.803, 1.803, 0.113, lead, 8)
      k.cyl(0, 16.065, 0, 1.071, 1.664, 0.667, lead, 16)
      k.cyl(0, 16.558, 0, 0.206, 1.071, 0.349, lead, 16)
      k.cyl(0, 17.339, 0, 0.037, 0.037, 1.338, iron, 6)
      k.ball(0, 16.902, 0, 0.182, 0.228, 0.182, 'metal:#cca25c')
      k.box(0, 17.723, 0, 0.619, 0.055, 0.05, iron)
    })
  },
}
export default model
