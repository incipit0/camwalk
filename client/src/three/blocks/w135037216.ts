import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// Broad double frontage immediately west of the passage to No 30.
// July 2021 survey, pp 82–83 and May 2026 council inspection.
// https://ratings.food.gov.uk/business/1772461/brothers-supermarket-cambridge
const black = '#28272a',
  silver = 'metal:#d0c7b3'
function supermarket(k: Kit, w: number) {
  shopfront(k, w, black, 0, (span) => {
    k.sign(0, 3.123, 0.265, span - 1.674, 0.494, 'BROTHERS', 'transparent', '#f4eedc', 0, {
      font: 'Arial,sans-serif',
      weight: 800,
      tracking: 0.132,
    })
    k.box(0, 2.731, 0.231, span - 0.566, 0.214, 0.327, silver)
    const width = (span - 2.135) / 2
    for (const s of [-1, 1]) {
      shopDoor(k, s * 0.426, 0.852, silver, 'shopWindow:#beaf9e')
      const x = s * (0.852 + width / 2)
      display(k, x, width, silver, 'shopWindow:#d9c8ad', 0.489)
      for (let j = 0; j < 3; j++) {
        const y = 0.691 + j * 0.471
        k.box(x, y, 0.16, width - 0.146, 0.06, 0.132, '#b78853')
        for (let i = 0; i < 10; i++) {
          const px = x + ((i - 4.5) * (width - 0.18)) / 10
          const colour = ['#b3563a', '#ba9d50', '#6c884c', '#e9cd9a'][(Math.floor(i / 2) + j + (s + 1)) % 4]
          const h = 0.221 + 0.034 * ((i + j) % 4)
          k.box(px, y + h / 2 + 0.037, 0.168, 0.247, h, 0.089, colour)
          k.box(px, y + 0.146, 0.217, 0.151, 0.079, 0.022, '#f1deba')
        }
      }
      k.box(x, 1.543, 0.251, width - 0.137, 2.039, 0.012, 'plateGlass:#dde1d3')
      k.box(x, 1.542, 0.244, 0.069, 2.101, 0.077, silver)
      k.box(x, 2.276, 0.262, width, 0.059, 0.053, silver)
      for (const i of [-1, 1])
        k.box(x + (i * width) / 4, 0.211, 0.177, width / 2 - 0.141, 0.27, 0.067, '#eee7d4')
    }
  })
}
const model: BuildingDetail = {
  id: 'w135037216',
  name: 'Brothers',
  aliases: ['28 Mill Road', 'Brothers supermarket'],
  view: [1135.3, 298.51, 1128.8, 308.35, 3.97],
  ...guestShop(
    { front: [1132.8, 310.9], wall: 'plaster:#e4d8bd', offset: 2.365, bayWidth: 2.57, passage: true },
    supermarket
  ),
}
export default model
