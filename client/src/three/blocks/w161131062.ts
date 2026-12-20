import { ashlar, honey, sash, weathered } from '../regional/emmanuelFront'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Hall between Upper Hall and the Essex Building. The local surface survey
// shows a taller, hipped west end. The appraisal only clips its elevation.
// https://greatercambridgeplanning.org/media/l5ffwrjg/st-andrew-s-street.pdf#page=2
const slate = 'slate:#909198'
const model: BuildingDetail = {
  id: 'w161131062',
  name: 'Hall, Emmanuel College',
  view: [398.23, 30.92, 411.95, 27, 5.86],
  wall: honey,
  roof: slate,
  eaves: 8.23,
  roofRise: 1.92,
  facade(k, { a, w }) {
    if (!near(a, 409.5, 22.9)) return near(a, 414.4, 31.1) || near(a, 419.4, 28)
    // West end overlooking the Slips. Follow the 1 m composite's rise to
    // about 13.6 m, keeping the pavilion on the west 11 m of the range.
    k.box(0, 9.613, -5.51, w, 2.912, 11.02, honey)
    k.box(0, 10.807, -5.46, w + 0.2, 0.154, 11.2, weathered)
    k.box(0, 11.051, -5.46, w + 0.465, 0.189, 11.49, ashlar)
    const r = w / 2 + 0.202
    const p: [number, number, number] = [0, 13.597, -4.591]
    const q: [number, number, number] = [0, 13.597, -6.598]
    k.tri([-r, 11.144, 0.246], [r, 11.144, 0.246], p, slate)
    k.tri([r, 11.144, -11.233], [-r, 11.144, -11.233], q, slate)
    for (const s of [-1, 1]) {
      const a: [number, number, number] = [s * r, 11.144, 0.246]
      const b: [number, number, number] = [s * r, 11.144, -11.233]
      k.tri(a, s > 0 ? b : p, s > 0 ? p : b, slate)
      k.tri(b, s > 0 ? q : p, s > 0 ? p : q, slate)
      k.box(s * (w / 2 - 0.23), 5.396, 0.07, 0.47, 10.85, 0.241, ashlar)
    }
    for (const y of [0.43, 3.494, 7.424]) k.box(0, y, 0.071, w, 0.154, 0.225, ashlar)
    for (const x of [-2.914, 0, 2.914]) {
      sash(k, x, 0.641, 2.194)
      sash(k, x, 4.091, 2.526)
      sash(k, x, 8.133, 1.741)
    }
    return true
  },
}
export default model
