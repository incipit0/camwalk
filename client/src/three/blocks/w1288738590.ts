import { lilacRose } from '../../geo/bridgeApproaches'
import { dressForm } from './displayForms'
import { sash } from './trumpingtonSashes'
import type { BuildingDetail } from './types'

// https://historicengland.org.uk/listing/the-list/list-entry/1126230
// https://www.love-cambridge.com/hidden-gems/meet-the-owners/meet-amanda-and-mark/
// https://lilacrose.co.uk/
const paint = '#f6f1e5'
const trim = '#ded9cc'
const handle = 'metal:#b39968'

export default {
  id: lilacRose.id,
  name: lilacRose.name,
  aliases: lilacRose.aliases,
  view: [...lilacRose.pos, ...lilacRose.view, 1.68],
  facade(k, { a, b, w, h }) {
    // Only the Bridge Street wall coincident with the St John's range.
    if (a[0] !== 106.29 || b[0] !== 101.93) return false
    k.box(0, (3 + h) / 2, 0, w, h - 3, 0.044, '#ede4d3')
    k.box(0, h - 0.07, 0.1, w, 0.14, 0.24, paint)
    for (let i = -7; i <= 7; i++) {
      for (const dx of [-0.071, 0.071]) k.box(i * 0.48 + dx, h - 0.2, 0.084, 0.084, 0.12, 0.134, trim)
    }

    // Set the glazed door back from the two display windows.
    k.box(0, 1.26, 0.026, w, 2.52, 0.056, 'shopWindow:#ccb694')
    k.box(0, 0.048, 0.16, w, 0.096, 0.34, '#a69986')
    k.box(0, 1.31, 0.107, 1.16, 2.4, 0.014, 'plateGlass:#bfd2d3')
    k.box(0, 0.236, 0.14, 1.15, 0.28, 0.09, paint)
    k.box(0, 2.18, 0.14, 1.15, 0.093, 0.09, paint)
    k.rod(0.463, 0.839, 0.227, 0.463, 1.324, 0.227, 0.018, handle)
    for (const y of [0.867, 1.296]) k.box(0.463, y, 0.173, 0.036, 0.036, 0.125, handle)

    for (const s of [-1, 1]) {
      sash(k, s * 1.76, 4.32, 1.28, 1.65, 0, 3)
      sash(k, s * 1.76, 6.58, 1.28, 1.38, 0, 3)
      const span = w / 2 - 0.91
      const x = s * (0.71 + span / 2)
      k.box(s * 0.64, 1.29, 0.205, 0.14, 2.46, 0.415, paint)
      k.box(s * (w / 2 - 0.1), 1.26, 0.21, 0.2, 2.52, 0.43, paint)
      k.box(x, 0.217, 0.196, span, 0.32, 0.397, trim)
      k.box(x, 0.397, 0.22, span, 0.064, 0.445, paint)
      dressForm(k, x - s * 0.304, 0.429, s > 0 ? '#4f7774' : '#aa505b', 'skirt')
      k.box(x, 2.45, 0.223, span - 0.26, 0.045, 0.065, '!#ffdeb0')
      k.box(x, 1.47, 0.396, span, 2.1, 0.011, 'plateGlass:#dbe7e4')
    }
    k.box(0, 2.767, 0.16, w, 0.51, 0.34, paint)
    for (const y of [2.516, 3.019]) k.box(0, y, 0.21, w, 0.088, 0.448, trim)
    k.sign(0, 2.767, 0.338, 2.16, 0.394, lilacRose.name, 'transparent', '#493947', 0, {
      weight: 400,
      height: 0.9,
      border: false,
    })
    return true
  },
} satisfies BuildingDetail
