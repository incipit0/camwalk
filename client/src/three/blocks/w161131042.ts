import type { Kit } from '../kit'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'
import { arch, ashlar, cornice, front, honey, lodge, sash, slips, weathered } from '../regional/emmanuelFront'

// Essex Building, Emmanuel College. Four Ionic shafts enclose three bays.
// https://greatercambridgeplanning.org/media/l5ffwrjg/st-andrew-s-street.pdf#page=2
// https://www.greatercambridgeplanning.org/media/idupd2qv/downing-street.pdf#page=4
const slate = 'slate:#969a99'
const sides = [-1, 1]

function column(k: Kit, x: number) {
  const d = 0.733
  k.box(x, 0.069, d, 0.961, 0.392, 0.961, weathered)
  k.box(x, 0.296, d, 0.919, 0.11, 0.919, ashlar)
  k.cyl(x, 3.507, d, 0.352, 0.419, 6.186, honey, 16)
  for (const y of [0.405, 6.553]) k.cyl(x, y, d, 0.454, 0.454, 0.114, ashlar, 16)
  for (let i = 1; i < 6; i++) {
    const r = 0.429 - i * 0.011
    k.cyl(x, 0.432 + i * 1.017, d, r, r, 0.017, weathered, 16)
  }
  k.box(x, 6.761, d, 0.93, 0.257, 0.829, honey)
  for (const s of sides) {
    const u = x + s * 0.374
    k.cyl(u, 6.717, d + 0.34, 0.153, 0.153, 0.291, ashlar, 12, Math.PI / 2)
    k.cyl(u, 6.717, d + 0.494, 0.091, 0.091, 0.025, weathered, 12, Math.PI / 2)
    k.cyl(u, 6.717, d + 0.517, 0.043, 0.043, 0.023, ashlar, 12, Math.PI / 2)
  }
  k.box(x, 6.933, d, 1.096, 0.117, 0.975, ashlar)
}

function pediment(k: Kit) {
  k.box(0, 7.398, 0.628, 11.425, 0.831, 1.39, honey)
  k.box(0, 7.121, 0.633, 11.481, 0.128, 1.478, ashlar)
  k.box(0, 7.689, 0.644, 11.522, 0.103, 1.524, weathered)
  k.box(0, 7.844, 0.663, 11.738, 0.166, 1.682, ashlar)
  const half = 5.874,
    rise = 2.052,
    base = 7.921
  k.tri([-half, base, 1.302], [half, base, 1.302], [0, base + rise, 1.302], ashlar)
  for (const s of sides) {
    const angle = -s * Math.atan2(rise, half)
    const width = Math.hypot(half, rise)
    k.box((s * half) / 2, base + rise / 2, -0.64, width, 0.179, 4.189, slate, 0, 0, angle)
    k.box((s * half) / 2, base + rise / 2 - 0.159, 1.351, width, 0.128, 0.232, weathered, 0, 0, angle)
    k.box((s * half) / 2, base + rise / 2 + 0.007, 1.421, width + 0.095, 0.172, 0.35, honey, 0, 0, angle)
  }
  // The photographed roundel is small. Indicate the moulded frame and
  // shield in relief, without inventing a heraldic device or inscription.
  k.cyl(0, 8.765, 1.329, 0.524, 0.524, 0.09, weathered, 24, Math.PI / 2)
  k.cyl(0, 8.765, 1.386, 0.471, 0.471, 0.063, honey, 24, Math.PI / 2)
  k.cyl(0, 8.765, 1.425, 0.355, 0.355, 0.027, weathered, 24, Math.PI / 2)
  k.box(0, 8.823, 1.445, 0.364, 0.236, 0.092, ashlar)
  k.tri([-0.183, 8.705, 1.491], [0, 8.532, 1.491], [0.183, 8.705, 1.491], ashlar)
}

const model: BuildingDetail = {
  id: 'w161131042',
  name: 'Essex Building, Emmanuel College',
  view: [389.6, 59.34, 422.49, 46.77, 4.23],
  wall: honey,
  eaves: 8.02,
  roof: slate,
  roofRise: 1.79,
  // Retain the original collision ring. Build the portico on the mapped
  // projection and recess the backing to the continuous wall of the wings.
  shell: (b) => ({ ...b, points: b.points.slice(4) }),
  facade(k, { a, w, h }) {
    if (w < 20) return true
    const street = near(a, 414.4, 31.1)
    cornice(k, w, h, street)
    for (let i = -5; i <= 5; i++) {
      if (street && Math.abs(i) <= 1) continue
      const x = street ? Math.sign(i) * (6.951 + (Math.abs(i) - 2) * 2.746) : i * 3.051
      sash(k, x, 0.586, 2.204)
      sash(k, x, 4.122, 2.492, 1.211, i % 3 ? 'glass:#596570' : 'glass:#8b9390')
    }
    return true
  },
  extra(k) {
    front(k, () => {
      for (const s of sides) {
        const x = 3.414 * s
        arch(k, x, 0.885, 2.07, false)
        sash(k, x, 4.116, 2.51, 1.24, 'glass:#828b8d')
        column(k, s * 1.713)
        column(k, s * 5.115)
        k.box(s * 9.21, 9.346, -3.82, 0.905, 2.704, 0.824, honey)
        k.box(s * 9.21, 10.686, -3.82, 1.113, 0.147, 0.948, weathered)
        for (const t of sides) k.cyl(s * 9.21 + t * 0.214, 10.867, -3.82, 0.122, 0.122, 0.3, weathered, 8)
      }
      pediment(k)
      // In a district the nested lodge paints its own central bay.
      if (k.scope === 'building') lodge(k)
    })
    slips(k, false)
  },
}
export default model
