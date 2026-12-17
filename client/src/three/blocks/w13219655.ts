import type { BuildingDetail } from './types'
import { casement, storefront } from './kingStreet'

// https://www.geograph.org.uk/photo/7695699
// https://www.flannels.com/stores/cambridge-king-fl-store-3695
// New Court's long shop elevation changes bearing by the eastern end.
// Unconfirmed neighbours have glazing without invented shop names.
const limestone = 'portland:#e3d9c3'
export default {
  id: 'w13219655',
  name: 'New Court · King Street shops',
  view: [348, -374, 344, -367.2, 3.3],
  facade(k, { w, h, x, z, yaw }) {
    if (Math.cos(yaw) > -0.96 || z >= -365 || w <= 6) return false
    const bays = Math.round(w / 3.17)
    const span = w / bays
    k.box(0, (h + 3.48) / 2, 0.215, w, h - 3.48, 0.463, limestone)
    for (let i = 0; i < bays; i++) {
      k.at(span * (i - (bays - 1) / 2), (h + 3.48) / 2, 0.451, 0, () => {
        casement(k, 0, 0.12, span * 0.627, 2.025, '#5c584f', 3)
        for (const side of [-1, 1]) k.box(span * 0.383 * side, 0, 0.109, span * 0.102, 2.957, 0.303, limestone)
        k.box(0, -1.249, 0.071, span * 0.66, 0.42, 0.123, '#838e91')
        k.box(0, -1.49, 0.116, span * 0.87, 0.142, 0.329, limestone)
      })
    }
    const dark = { paint: '#24262a', room: 'shopWindow:#695e57', entrance: 0.56 }
    const split = x > 340 && x < 356
    if (split) {
      // The storefront faces north. Local right is west towards Malcolm Street.
      k.at(-w / 4, 0, 0, 0, () => storefront(k, w / 2, dark))
      k.at(w / 4, 0, 0, 0, () =>
        storefront(k, w / 2, {
          paint: '#434442',
          room: 'cafeWindow:#938e88',
          entrance: 0.27,
          label: 'MORRESI',
          serif: true,
        })
      )
      for (const u of [0.25, 0.41]) {
        const dx = u * w
        k.box(dx, 1.564, 0.083, 0.972, 1.209, 0.05, 'metal:#a69274')
        k.box(dx, 1.564, 0.114, 0.913, 1.148, 0.012, 'glass:#74808a')
        k.box(dx, 0.937, 0.098, 1.286, 0.069, 0.08, '#4b3a2f')
        k.box(dx, 0.94, 0.135, 0.652, 0.447, 0.015, '#282526')
      }
    } else {
      const fashion = x > 356 && x < 373
      storefront(k, w, { ...dark, label: fashion ? 'FLANNELS' : undefined })
      if (fashion) {
        for (const u of [-0.36, -0.19, 0.23, 0.38]) {
          const dx = u * w
          k.box(dx, 0.53, 0.093, 1.17, 0.219, 0.083, '#b1aaa2')
          k.box(dx, 1.236, 0.091, 0.038, 1.294, 0.047, '#aaaaaa')
          k.ball(dx, 1.6, 0.095, 0.254, 0.42, 0.042, u < 0 ? '#eee6d6' : '#213145')
          k.ball(dx, 2.035, 0.095, 0.115, 0.161, 0.043, '#d3c5b6')
        }
      }
    }
    k.box(0, 3.531, 0.268, w, 0.161, 0.707, limestone)
    for (const u of split ? [-0.5, 0, 0.5] : [-0.5, 0.5])
      k.box((w - 0.207) * u, 1.738, 0.187, 0.204, 3.474, 0.382, limestone)
    return true
  },
} satisfies BuildingDetail
