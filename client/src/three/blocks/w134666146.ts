import { length, yawOf } from '../roadPlan'
import type { BuildingDetail } from './types'

// No. 66 is the former photographic works beside YHA Cambridge. The 2011
// photograph shows the white frontage following the Advice Hub conversion.
// https://www.geograph.org.uk/photo/2222888 (3 January 2011)
// https://www.geograph.org.uk/photo/8438744 (19 October 2026)
// https://www.citizensadvice.org.uk/about-us/contact-us/local-citizens-advice/0014K000009EMIcQAO/
// The light panels and casements are in streets/w43666137. The frame widths,
// door position, board lettering and shape of the hood here are estimates.
export default {
  id: 'w134666146',
  name: 'Cambridge and District Citizens Advice Bureau',
  aliases: ['Citizens Advice Cambridge & District'],
  view: [1258.8, 834.6, 1262.1, 824.65, 3.55],
  extra(k, site, eaves) {
    const a = site.points[3],
      b = site.points[0]
    const w = length(a, b),
      pitch = w / 6,
      door = 1.5 * pitch
    const metal = 'metal:#596471',
      light = 'metal:#d1d5d6',
      blue = '#194970'
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      // Shallow aluminium rails carry the facing panels above the two window bands.
      for (const h of [2.81, 3.55, 6.21, eaves - 0.12]) k.box(w / 2, h, 0.036, w, 0.069, 0.08, metal)
      for (let i = 0; i <= 6; i++) {
        const x = i * pitch
        k.box(x, 3.49, 0.043, 0.1, 6.91, 0.095, light)
        if (i === 0 || i === 6) k.cyl(x + (i ? -0.14 : 0.14), 3.25, 0.085, 0.057, 0.057, 7.15, metal, 8)
      }

      // Recessed entrance in the second bay. A little intercom and a pair of
      // stainless steel ties under the leading edge of the blue fascia.
      k.box(door, 2.57, 0.5, pitch + 0.12, 0.12, 1.06, metal)
      k.box(door, 2.62, 1.02, pitch + 0.16, 0.21, 0.08, blue)
      for (const s of [-1, 1]) {
        k.box(door + s * 1.06, 1.31, 0.055, 0.105, 2.57, 0.16, metal)
        k.box(door + s * 1.12, 2.89, 0.5, 0.036, 0.036, 1.09, light, 0.53)
      }
      k.box(door + 1.22, 1.35, 0.085, 0.16, 0.29, 0.09, metal)
      k.box(door + 1.22, 1.31, 0.14, 0.08, 0.049, 0.02, light)
      k.box(door + pitch, 3.18, 0.125, 3 * pitch - 0.09, 0.66, 0.09, blue)
      k.sign(door + pitch, 3.18, 0.18, 3 * pitch - 0.36, 0.56, 'Citizens Advice', blue, '#ffffff', 0, {
        border: false,
        weight: 600,
      })
      k.sign(5.5 * pitch, 3.18, 0.14, 0.8, 0.55, '66', '#e6e9e9', blue, 0, { border: false })
    })
  },
} satisfies BuildingDetail
