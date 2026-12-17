import type { BuildingDetail } from './types'
import { marketSash } from './marketJoinery'
import { dressForm } from './displayForms'

// The gabled Trinity Street elevation is projected in trinityShops. The
// shop wraps behind Space NK and becomes a long display at the bend.
// https://www.freepeople.com/stores/Cambridge/
// https://greatercambridgeplanning.org/media/iqkh5sid/green-street.pdf#page=1
// https://www.cambridgebid.co.uk/news/2025/4/30/brand-new-sky-garden-has-arrived-on-green-street-for-the-summer
const frame = '#50301e',
  dark = '#251b17',
  iron = 'metal:#292628',
  trim = '#e4d4b6'
export default {
  id: 'w1288648571',
  name: 'Free People',
  aliases: ['14 Trinity Street', 'Free People Cambridge'],
  view: [49.15, -287.69, 54.36, -290.64, 3.28],
  wall: 'stock:#bd9c83',
  extra(k) {
    // Use one continuous window line across the two short OSM segments.
    k.at(54.39, 0, -290.755, -1.6547, () => {
      const wood = '#482719'
      k.box(0, 1.92, 0.319, 9.52, 3.841, 0.578, wood)
      k.box(0, 3.512, 0.648, 9.41, 0.77, 0.167, frame)
      k.sign(0, 3.51, 0.74, 4.284, 0.512, 'FREE PEOPLE', frame, trim, 0, {
        weight: 400,
        font: 'Arial',
        tracking: 0.21,
      })
      for (const y of [0.126, 3.071, 3.137, 3.894]) k.box(0, y, 0.674, 9.542, 0.081, 0.265, dark)
      for (const u of [-2.35, 1.26]) {
        k.box(u, 1.796, 0.601, 3.393, 2.43, 0.083, 'shopWindow:#ceac89')
        for (let i = -1; i <= 1; i++) {
          k.box(u + i * 1.066, 0.349, 0.648, 0.923, 0.301, 0.079, frame)
          k.box(u + i * 1.066, 0.349, 0.686, 0.805, 0.188, 0.069, wood)
          k.at(u + i * 0.859, 0.643, 0.508, 0, () =>
            dressForm(k, 0, 0, ['#e3d6b1', '#905c3c', '#a37444'][i + 1], i ? 'skirt' : 'jacket')
          )
          k.box(u + i * 1.062, 2.915, 0.688, 0.493, 0.038, 0.04, '!#ffdb9c')
        }
        k.box(u, 0.57, 0.673, 3.47, 0.107, 0.22, frame)
      }
      k.box(3.823, 1.586, 0.622, 1.248, 2.921, 0.068, 'glass:#382f2e')
      for (const s of [-1, 0, 1]) k.box(3.823 + s * 0.33, 1.531, 0.678, 0.048, 2.762, 0.065, wood)
      for (let i = 0; i < 6; i++) k.box(3.823, 0.46 + 0.463 * i, 0.696, 1.256, 0.056, 0.069, wood)
      k.sign(3.823, 2.68, 0.751, 0.651, 0.281, '2648', '#e8e2d3', '#242421')
      k.box(0.141, 5.28, 0.633, 1.015, 0.961, 0.102, '#ede5d9')
      k.box(0.141, 5.28, 0.728, 0.144, 1.113, 0.142, iron)
    })
  },
  facade(k, { x, z, w, h, yaw }) {
    if (Math.sin(yaw) < -0.87 && x < 56) {
      return true
    }
    if (z < -286 || Math.cos(yaw) < 0.83) return false
    const bays = w > 10 ? 4 : 2
    const unit = w / bays
    k.box(0, 1.73, 0.014, w, 3.441, 0.134, frame)
    for (let i = 0; i < bays; i++) {
      const u = unit * (i + 0.5) - w / 2
      for (const y of [4.314, 7.377]) marketSash(k, u, y, 1.81, 3, 1.305)
      k.box(u, 1.79, 0.093, unit - 0.211, 2.432, 0.043, 'retailWindow:#d1ab82')
      k.box(u, 0.424, 0.123, unit, 0.39, 0.249, frame)
      k.box(u, 0.215, 0.141, unit, 0.36, 0.29, 'stock:#8f7a64')
      for (const s of [-1, 1]) {
        k.box(u + s * (unit / 2 - 0.048), 1.795, 0.168, 0.119, 3.097, 0.247, frame)
        k.box(u + s * (unit / 2 - 0.053), 1.735, 0.237, 0.058, 2.4, 0.127, trim)
      }
      for (const y of [0.596, 2.596, 3.021]) k.box(u, y, 0.205, unit, 0.067, 0.155, frame)
      for (const s of [-1, 0, 1]) k.box(u + s * unit * 0.226, 2.816, 0.213, 0.029, 0.453, 0.091, frame)
      const fabric = ['#a15a44', '#cfb597', '#ac8666', '#53585a'][(i + bays) % 4]
      if (i % 2 === 0) k.at(u, 0.61, -0.036, 0, () => dressForm(k, 0, 0, fabric, 'skirt'))
      else
        k.sign(u, 1.593, 0.135, 1.377, 0.27, 'FREE PEOPLE', 'transparent', '#fdf7ec', 0, {
          font: 'Arial',
          tracking: 0.11,
          weight: 500,
        })
    }
    for (const y of [0.19, 3.25, 3.468, h - 0.08]) k.box(0, y, 0.131, w, 0.108, 0.298, y > 4 ? dark : frame)
    if (w > 10) {
      const u = w * 0.27
      k.box(u, 3.946, 0.637, 0.04, 0.066, 1.313, iron)
      k.box(u, 3.515, 0.748, 0.094, 0.689, 0.956, dark)
      for (const s of [-1, 1])
        k.sign(u + s * 0.05, 3.515, 0.748, 0.817, 0.378, 'FREE PEOPLE', dark, '#e6c19a', (s * Math.PI) / 2, {
          weight: 500,
          height: 0.44,
          font: 'Georgia',
        })
    }
    return true
  },
} satisfies BuildingDetail
