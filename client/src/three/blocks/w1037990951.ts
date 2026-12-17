import type { BuildingDetail } from './types'
import { blade, casement, storefront } from './kingStreet'

// One footprint shared by several businesses. Divisions are estimates between
// mapped shop points, measured east from the party wall at x = 340.32 m.
// https://ratings.food.gov.uk/business/1473870/yippee-noodle-bar-cambridge
// https://www.royalmail.com/find-locations/post-office/king-street-cb1-1lh
// https://cambridgelocal.org/places/shops/kings-dough/
// https://www.tindalls.co.uk/
const units = [
  {
    end: 9.68,
    paint: '#302925',
    room: 'restaurantWindow:#8a6551',
    entrance: 0.68,
    label: 'yippee! noodle bar',
    ink: '#ffd57e',
  },
  { end: 18.98, paint: '#901f24', room: 'shopWindow:#88827a', entrance: 0.4, label: 'POST OFFICE' },
  {
    end: 24.98,
    paint: '#355550',
    room: 'cafeWindow:#977c5c',
    entrance: 0.72,
    label: 'King’s Dough',
    serif: true,
  },
  { end: 42.68, paint: '#202f43', room: 'shopWindow:#999285', entrance: 0.44, label: 'TINDALLS', serif: true },
  { end: 56.77, paint: '#494540', room: 'retailWindow:#716962', entrance: 0.5 },
]

export default {
  id: 'w1037990951',
  name: 'Shops at 7–21 King Street',
  view: [345, -372, 349, -379, 3.1],
  wall: 'stock:#b4a080',
  facade(k, { w, h, yaw }) {
    if (Math.cos(yaw) < 0.94 || w < 50) return false
    k.box(0, h - 0.131, 0.087, w, 0.18, 0.208, 'portland:#c7b596')
    for (let i = 0; i < 15; i++) {
      const x = w * ((i + 0.5) / 15 - 0.5)
      for (const y of [4.87, 6.963]) casement(k, x, y, 2.46, 1.21, '#ede8da', 3)
      if (i % 3 === 0) k.cyl(x - w / 30 + 0.076, 5.89, 0.145, 0.05, 0.05, 4.752, 'metal:#403d36', 8)
    }
    let start = 0
    for (const unit of units) {
      const end = (unit.end * w) / 56.77
      const width = end - start
      k.at((start + end - w) / 2, 0, 0, 0, () => {
        storefront(k, width, unit)
        if (unit.label === 'POST OFFICE') {
          blade(k, -width / 2 + 0.29, 'POST', unit.paint, '#fff')
          // A low card display and a suspended services board behind the glass.
          for (let row = 0; row < 3; row++) {
            const y = 0.57 + row * 0.226
            for (let j = 0; j < 10; j++) {
              const ink = ['#d0c1a4', '#778e90', '#df988c', '#baac76', '#b7b9c1'][(j * 3 + row) % 5]
              k.box(3.05 + (j - 4.5) * 0.229, y, 0.091, 0.198, 0.293, 0.031, ink)
            }
            k.box(3.05, y - 0.094, 0.122, 2.394, 0.092, 0.025, '#dad9ce')
          }
          k.box(-3.87, 1.556, 0.089, 0.865, 1.056, 0.053, '#eee7d6')
          k.box(-3.87, 1.831, 0.124, 0.817, 0.435, 0.012, unit.paint)
          k.box(-3.87, 1.831, 0.132, 0.397, 0.237, 0.004, '#fff8ea')
          for (const side of [-1, 1])
            k.rod(-3.87, 1.795, 0.136, -3.87 + side * 0.19, 1.943, 0.136, 0.009, unit.paint)
          for (let j = 0; j < 5; j++)
            k.box(-3.91, 1.515 - j * 0.087, 0.124, j % 2 ? 0.488 : 0.638, 0.018, 0.01, '#665951')
        }
        if (unit.label === 'yippee! noodle bar') {
          for (const x of [-3.47, -2.45, -1.43]) {
            k.cyl(x, 2.48, 0.391, 0.014, 0.014, 0.53, '#271c12')
            k.ball(x, 2.193, 0.391, 0.168, 0.223, 0.168, '#c83b25')
            for (const y of [2.01, 2.375]) k.cyl(x, y, 0.391, 0.111, 0.111, 0.061, '#352821')
          }
        }
        if (unit.label === 'TINDALLS') {
          // Framed prints in display stands behind the panes.
          for (const x of [-7.6, -5.65, -3.7, 0.74, 3, 5.14, 7.25]) {
            k.box(x, 0.783, 0.095, 0.942, 0.72, 0.064, '#bba384')
            k.box(x, 1.48, 0.09, 0.866, 0.971, 0.05, '#efdfc5')
            k.box(x, 1.48, 0.122, 0.672, 0.792, 0.012, x < 0 ? '#475a6c' : '#916246')
          }
        }
      })
      start = end
    }
    return true
  },
} satisfies BuildingDetail
