import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import { oriel } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// Zi's burgundy projecting sign sits just below the lower roof line.
// https://www.zoopla.co.uk/to-rent/details/65290219/
const burgundy = '#542f36',
  gold = '#f0d99e',
  iron = 'metal:#413137'
function chickenShop(k: Kit, w: number) {
  // The flank lights and the small hip survive the earlier shop.
  const x = 1.024
  k.at(x, -0.091, 0, 0, () => {
    oriel(k, 0, '#6c644c', 1.453, 1)
    const cap = 'slate:#676361'
    const a: [number, number, number] = [-1.122, 6.009, -0.019],
      b: [number, number, number] = [1.122, 6.009, -0.019],
      c: [number, number, number] = [0.774, 6.009, 0.752],
      d: [number, number, number] = [-0.774, 6.009, 0.752],
      p: [number, number, number] = [0, 6.461, -0.442]
    k.tri(a, d, p, cap)
    k.tri(d, c, p, cap)
    k.tri(c, b, p, cap)
    k.tri(b, a, p, cap)
    for (const v of [c, d]) k.rod(...v, ...p, 0.036, iron)
  })
  shopfront(k, w, burgundy, 0, (span) => {
    const width = span - 1.727,
      px = -0.63
    display(k, px, width, burgundy, 'restaurantWindow:#e8cfac', 0.332)
    shopDoor(k, (span - 1.714) / 2, 1.247, burgundy, 'restaurantWindow:#d2ac92')
    k.box(px, 2.266, 0.164, width, 0.082, 0.111, burgundy)
    k.box(px - 0.462, 1.563, 0.165, 0.076, 2.352, 0.119, burgundy)
    k.box(px, 0.687, 0.157, width - 0.152, 0.628, 0.053, '#8c674f')
    k.box(px, 1.001, 0.184, width - 0.174, 0.072, 0.122, '#f1ddbd')
    for (const side of [-1, 1]) {
      const u = px + 0.749 + side * 0.554
      k.box(u, 1.844, 0.152, 1.035, 0.611, 0.056, '#412c30')
      k.box(u, 2.03, 0.196, 0.946, 0.136, 0.04, '#a64737')
      for (const y of [1.657, 1.77, 1.883]) k.box(u - 0.086, y, 0.192, 0.65, 0.036, 0.028, gold)
      k.sign(side * (span / 2 - 0.524), 3.109, 0.266, 0.499, 0.239, '36a', 'transparent', gold, 0, {})
      k.rod(side * 1.464, 3.44, 0.274, side * 1.464, 3.615, 0.691, 0.024, iron)
      k.cyl(side * 1.464, 3.585, 0.701, 0.077, 0.138, 0.147, iron, 9, -0.37)
    }
    k.box(px, 1.497, 0.234, width - 0.164, 2.216, 0.014, 'plateGlass:#eae6df')
    k.sign(-0.726, 3.118, 0.266, 1.503, 0.562, 'Zi’s', 'transparent', gold, 0, { height: 0.871 })
    k.sign(0.914, 3.086, 0.266, 1.616, 0.252, 'PIRI PIRI', 'transparent', '#f48a50', 0, { tracking: 0.077 })
  })
  const post = 0.471 - w / 2
  k.box(post, 4.041, 0.517, 0.068, 0.065, 1.059, iron)
  k.box(post, 3.75, 0.619, 0.112, 0.535, 0.829, '#e7dcc6')
  for (const s of [-1, 1])
    k.sign(post + s * 0.063, 3.775, 0.619, 0.707, 0.388, 'Zi’s', 'transparent', burgundy, (s * Math.PI) / 2, {})
}
const model: BuildingDetail = {
  id: 'w135037197',
  name: "Zi's Piri Piri",
  aliases: ['36A Mill Road', 'Zis Piri Piri'],
  view: [1162.84, 314.78, 1156.7, 327.25, 3.42],
  ...coventShop(
    { front: [1159.3, 328.8], wall: 'stock:#b39b78', eaves: 5.88, ridge: 7.52, end: 'west', chimney: true },
    chickenShop
  ),
}
export default model
