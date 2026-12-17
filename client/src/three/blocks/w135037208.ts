import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The frosted lower window, two panels of dish photographs, bilingual
// fascia and right-hand door appear in both the local photographic records.
// https://millroadtraders.wordpress.com/2015/03/08/noodles-plus/
// https://www.cbtravelguide.co.uk/dumplings-from-shanghai-in-mill-road/
const green = '#34614f',
  silver = 'metal:#cec9b6',
  gold = '#f5dfad'
function noodles(k: Kit, w: number) {
  shopfront(k, w, green, 0, (span) => {
    k.sign(0, 3.293, 0.268, span - 0.5, 0.237, '八 方 小 厨', '#203e44', gold, 0, {
      font: 'sans-serif',
      weight: 500,
    })
    k.sign(0, 2.994, 0.268, span - 0.5, 0.342, 'Noodles Plus +', '#2e564e', gold, 0, {
      weight: 600,
      tracking: 0.067,
    })
    k.box(0, 3.164, 0.284, span - 0.48, 0.027, 0.023, '#b69855')
    const x = -0.621,
      pane = span - 1.667
    shopDoor(k, span / 2 - 0.831, 1.242, silver)
    display(k, x, pane, silver, 'cafeWindow:#a1b398', 0.217)
    k.box(x, 0.797, 0.153, pane - 0.085, 1.123, 0.048, '#a2bbae')
    k.sign(x, 0.798, 0.208, 1.37, 0.506, 'Noodles Plus +', '#f0e6ce', green, 0, { border: true, height: 0.339 })
    for (const s of [-1, 1]) {
      const centre = x + s * pane * 0.304
      k.box(centre, 0.799, 0.192, 1.002, 0.665, 0.024, '#ded9ba')
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const fx = centre + i * 0.241,
            fy = 0.799 + j * 0.159
          k.box(fx, fy, 0.215, 0.46, 0.294, 0.038, '#48372c')
          k.ball(fx, fy, 0.237, 0.18, 0.13, 0.016, '#ece6d9')
          k.ball(fx, fy, 0.248, 0.157, 0.105, 0.016, i === j ? '#c49249' : '#8a7843')
        }
    }
    k.box(x, 1.475, 0.271, pane - 0.108, 2.398, 0.014, 'plateGlass:#a4cbbb')
    k.box(x, 2.031, 0.235, 0.037, 1.341, 0.055, silver)
    k.box(x + pane / 2 - 0.514, 1.551, 0.208, 0.662, 0.339, 0.032, '#e1e0d2')
    for (const s of [-1, 1])
      k.box(x + pane / 2 - 0.514, 1.55 + s * 0.057, 0.231, 0.459, 0.026, 0.017, '#787568')
  })
}
const model: BuildingDetail = {
  id: 'w135037208',
  name: 'Noodles Plus +',
  aliases: ['24 Mill Road', '24A Mill Road'],
  view: [1122.35, 290.01, 1115.85, 299.85, 3.97],
  ...guestShop(
    { front: [1118.9, 301.9], wall: 'plaster:#e0d6b9', offset: 0.357, bayWidth: 1.854, frame: '#f6edda' },
    noodles
  ),
}
export default model
