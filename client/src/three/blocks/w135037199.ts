import type { Kit } from '../kit'
import { attic, display, door, townSash, westShop } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// Current premises at No. 4. The 2014 Traders' Association photograph
// is of the previous shop at No. 46, whose entrance was quite different.
// https://www.amnesty.org.uk/get-involved/ethical-shopping/amnesty-bookshops/the-amnesty-bookshop-cambridge/
const stock = 'stock:#e1c28d',
  black = '#222128',
  yellow = '#ffdf16'
const covers = ['#368084', '#e3c67d', '#b1453f', '#456990', '#decab1', '#547963', '#b68943', '#814556']
function bookshop(k: Kit, w: number) {
  townSash(k, 0, true)
  attic(k, 0, '#f3ede4', 2.864, stock)
  const left = 0.338 - w / 2,
    right = w / 2 - 1.741
  k.box(0, 3.106, 0.115, w - 0.044, 0.76, 0.236, black)
  k.box(0, 3.512, 0.156, w - 0.016, 0.082, 0.318, 'metal:#3b3935')
  k.sign(left + 0.593, 3.101, 0.246, 1.239, 0.693, 'AMNESTY', yellow, black, 0, {
    font: 'Arial',
    weight: 800,
    height: 0.308,
  })
  k.sign(0.555, 3.095, 0.246, 4.965, 0.607, 'Bookshop', 'transparent', '#f0efeb', 0, {
    font: 'Arial',
    tracking: 0.096,
    height: 0.808,
  })
  door(k, right + 0.595, 1.197, black, 0.25, 'shopWindow:#dbd5bf')
  const n = 4
  const pitch = (right - left) / n
  display(k, left, right, black, 'shopWindow:#d7ceb3', 0.273, 2.774)
  k.box((left + right) / 2, 2.197, 0.242, right - left, 0.067, 0.068, black)
  for (let i = 1; i < n; i++) {
    const full = i % 2 === 0
    k.box(left + pitch * i, full ? 1.516 : 2.476, 0.24, 0.055, full ? 2.463 : 0.521, 0.064, black)
  }
  // Two stepped shelves with forward-facing jackets behind each light.
  for (let row = 0; row < 2; row++) {
    const y = 0.58 + row * 0.465
    k.box((left + right) / 2, y, 0.245, right - left - 0.062, 0.055, 0.086, '#493e35')
    for (let i = 0; i < n * 3; i++) {
      const h = 0.249 + ((i + row) % 3) * 0.035
      const x = left + (pitch * (i + 0.5)) / 3
      k.box(
        x,
        y + 0.031 + h / 2,
        0.244,
        0.195,
        h,
        0.026,
        covers[(5 * i + row) % covers.length],
        0,
        0,
        i % 4 === 1 ? -0.099 : 0
      )
      if (i % 3 !== 1) k.box(x, y + h - 0.033, 0.262, 0.131, 0.035, 0.012, '#efe2c4')
    }
  }
}
const model: BuildingDetail = {
  id: 'w135037199',
  name: 'Amnesty Bookshop',
  aliases: ['4 Mill Road', 'Books for Amnesty'],
  view: [1070.31, 255.81, 1067.8, 268.3, 3.3],
  ...westShop([1071, 270.2], stock, bookshop),
}
export default model
