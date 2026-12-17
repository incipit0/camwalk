import type { BuildingDetail } from './types'
import { blade, casement, storefront } from './kingStreet'

// https://camra.org.uk/pubs/king-street-brew-house-cambridge-131202
// https://www.kingstbrewhousecambridge.co.uk/
// The corner unit changed names in 2026. Keep the historic OSM label searchable.
const green = '#244442'
const gold = '#f7e0a5'
const brass = 'metal:#b49b62'

export default {
  id: 'w93900090',
  name: 'King Street Brew House',
  aliases: ['The Cambridge Brew House', 'King Street Brewhouse', '1 King Street'],
  view: [324, -372, 327, -379.2, 3.2],
  wall: 'stock:#c9b69a',
  facade(k, { w, h, yaw }) {
    const front = Math.cos(yaw) > 0.94
    if (!front && !(Math.sin(yaw) < -0.94 && w > 9)) return false
    const bays = front ? 5 : 2
    k.box(0, h - 0.145, 0.066, w, 0.238, 0.19, 'portland:#d9cdb5')
    for (let i = 0; i < bays; i++) {
      const x = w * ((i + 0.5) / bays - 0.5)
      for (const y of [5.04, 6.986]) casement(k, x, y, 2.55, 0.927, '#eae2cd', 4)
      // Planted troughs set along the cornice.
      if (!front) continue
      k.box(x, 3.592, 0.312, 2.87, 0.214, 0.388, green)
      for (let j = -5; j <= 5; j++) {
        const u = x + j * 0.25
        const v = 3.739 + 0.073 * Math.sin(i * 3 + j * 5)
        k.ball(u, v, 0.42, 0.22, 0.136, 0.18, j % 2 ? '#44522c' : '#657238')
        if (j % 3) k.ball(u, v + 0.041, 0.565, 0.065, 0.067, 0.064, j % 2 ? '#ac3547' : '#ffddd2')
      }
    }
    const pub = { paint: green, room: 'cafeWindow:#796254', pub: true, serif: true, ink: gold }
    storefront(k, w, {
      ...pub,
      entrance: front ? 0.356 : 0.64,
      label: front ? 'KING STREET BREW HOUSE' : 'BREW HOUSE',
    })
    if (front) {
      blade(k, -w / 2 + 0.48, 'BREW', green, gold)
      for (const x of [-w * 0.421, -w * 0.135, w * 0.156, w * 0.434]) {
        k.rod(x, 3.443, 0.215, x, 3.561, 0.69, 0.023, brass)
        k.cyl(x, 3.492, 0.696, 0.063, 0.154, 0.137, green, 10)
        k.cyl(x, 3.428, 0.696, 0.154, 0.154, 0.029, gold, 10)
      }
    }
    return true
  },
} satisfies BuildingDetail
