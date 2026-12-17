import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { chestertonApron } from '../regional/chestertonRoad'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// No. 22 stands on the east end of the pair. The Cambridge Foodies photograph
// of 16 April 2026 and the 2018 review agree on the door, menu case and leaded
// lights. The wider view shows the light well and lane on the viewer's left.
// https://cambridgefoodies.me.uk/2026/04/19/restaurant-22/
// https://onetwoculinarystew.com/2018/06/08/restaurant-twenty-two-cambridge-uk/
// https://above.guide/cambridge/food-and-drink/restaurants/restaurant-twenty-two
// https://www.restaurant22.co.uk/about-us/
// https://www.restaurant22.co.uk/contact/
const ink = '#252b33',
  iron = 'metal:#242a30',
  gold = 'metal:#cea760',
  ivory = 'plaster:#fffdf5',
  stone = 'portland:#d3c2a6'

function sash(k: Kit, x: number, y: number, leaded = false) {
  k.box(x, y, 0.042, 1.228, 1.858, 0.101, ink)
  k.box(x, y, 0.103, 1.095, 1.694, 0.044, leaded ? 'restaurantWindow:#706961' : 'glass:#607785')
  k.box(x, y, 0.152, 1.159, 0.077, 0.083, ink)
  k.box(x, y - 0.943, 0.081, 1.411, 0.116, 0.304, ink)
  if (!leaded) {
    k.box(x, y, 0.14, 0.042, 1.702, 0.041, ink)
    return
  }
  // Narrow blue and gold border with small linked diamonds around each light.
  for (const s of [-1, 1]) {
    k.box(x + s * 0.411, y, 0.134, 0.029, 1.678, 0.017, iron)
    k.box(x, y + s * 0.728, 0.134, 1.073, 0.022, 0.017, iron)
    for (let i = -2; i <= 2; i++)
      k.box(
        x + s * 0.465,
        y + 0.306 * i,
        0.142,
        0.087,
        0.087,
        0.022,
        i % 2 ? '#537ab3' : '#c2a054',
        0,
        0,
        Math.PI / 4
      )
    for (let i = -1; i <= 1; i++)
      k.box(x + i * 0.306, y + s * 0.777, 0.142, 0.082, 0.082, 0.022, '#45648d', 0, 0, Math.PI / 4)
  }
}

function entrance(k: Kit, x: number) {
  const spring = 2.953
  k.box(x, 1.825, 0.073, 1.181, 2.279, 0.167, ink)
  for (let i = 0; i < 16; i++) {
    const point = (j: number): [number, number, number] => [
      x + 0.564 * Math.cos((j * Math.PI) / 16),
      spring + 0.564 * Math.sin((j * Math.PI) / 16),
      0.096,
    ]
    k.tri([x, spring, 0.096], point(i), point(i + 1), 'glass:#455462')
    k.rod(...point(i), ...point(i + 1), 0.048, ink, 6)
  }
  k.box(x, spring + 0.256, 0.138, 0.051, 0.534, 0.053, ink)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.239, 1.794, 0.173, 0.441, 1.849, 0.053, '#171d22')
    k.box(x + s * 0.239, 1.794, 0.204, 0.382, 1.782, 0.046, '#303740')
    const u = x + s * 0.771
    k.box(u, 2.419, 0.127, 0.1, 0.247, 0.25, iron)
    k.cyl(u, 2.424, 0.279, 0.124, 0.078, 0.278, '#f9e4b8', 6)
    k.cyl(u, 2.629, 0.279, 0.029, 0.166, 0.143, iron, 6)
    k.cyl(u, 2.231, 0.279, 0.093, 0.025, 0.116, iron, 6)
  }
  k.sign(x, 2.827, 0.242, 0.314, 0.209, '22', 'transparent', '#ddb163', 0, {
    font: 'Arial',
    height: 1.19,
    weight: 500,
  })
  k.cyl(x, 2.446, 0.193, 0.064, 0.064, 0.092, gold, 12, Math.PI / 2)
  k.box(x, 1.965, 0.202, 0.106, 0.333, 0.109, gold)
  k.box(x - 0.451, 1.659, 0.265, 0.155, 0.037, 0.094, gold)
  k.box(x - 0.933, 1.903, 0.086, 0.513, 0.46, 0.109, ink)
  k.sign(x - 0.933, 1.864, 0.148, 0.478, 0.118, 'TWENTY-TWO', 'transparent', '#edc681', 0, {})
}

function area(k: Kit, x: number) {
  for (let i = 0; i < 4; i++) {
    const h = (4 - i) * 0.179
    k.box(x, h / 2 - 0.035, 0.168 + i * 0.318, 1.48, h + 0.07, 0.322, stone)
    k.box(x, h - 0.027, 0.322 + i * 0.318, 1.52, 0.069, 0.094, stone)
  }
  for (const s of [-1, 1]) {
    const u = x + 0.727 * s
    for (let j = 0; j < 8; j++) k.cyl(u, 1.12 - j * 0.082, 0.108 + j * 0.163, 0.018, 0.018, 0.911, iron, 6)
    k.rod(u, 1.624, 0.04, u, 0.972, 1.312, 0.026, iron)
  }
  k.box(0, 0.017, 0.678, 5.54, 0.102, 1.36, 'stone:#888074')
  for (const y of [0.229, 0.899]) k.box(-0.841, y, 1.291, 3.884, 0.044, 0.044, iron)
  for (let i = 0; i <= 22; i++) {
    const u = -2.733 + i * 0.172
    k.cyl(u, 0.549, 1.291, 0.015, 0.015, 1.024, iron, 6)
    k.cyl(u, 1.092, 1.291, 0.002, 0.048, 0.123, iron, 4)
  }
  for (const u of [-2.213, -0.423]) {
    k.cyl(u, 0.376, 0.619, 0.221, 0.162, 0.563, ink, 8)
    k.cyl(u, 0.881, 0.619, 0.028, 0.028, 0.669, '#5c4838', 6)
    k.ball(u, 1.338, 0.619, 0.272, 0.291, 0.27, '#425c3a')
  }
  k.box(0.568, 0.873, 1.202, 0.067, 1.622, 0.087, iron)
  k.box(0.568, 1.462, 1.242, 0.903, 0.877, 0.158, ink)
  k.sign(0.568, 1.772, 1.335, 0.859, 0.177, 'TWENTY-TWO', 'transparent', '#efbf6f', 0, { tracking: 0.091 })
  for (const s of [-1, 1]) {
    const u = 0.568 + 0.195 * s
    k.box(u, 1.365, 1.333, 0.379, 0.512, 0.028, '#f9ebce')
    for (let i = 0; i < 5; i++) k.box(u, 1.229 + i * 0.072, 1.351, 0.248, 0.012, 0.011, '#aa967a')
  }
}

const model: BuildingDetail = {
  extra: chestertonApron,
  id: 'w175094997',
  name: 'Restaurant 22',
  aliases: ['Restaurant Twenty-Two', '22 Chesterton Road'],
  view: [462.3, -1115.9, 466.9, -1103.15, 3.35],
  wall: ivory,
  roof: 'slate:#746f6a',
  roofRise: 1.825,
  eaves: 6.956,
  // Place the stone steps and railings inside the collision footprint,
  // leaving the full width of the Chesterton Road pavement available.
  shell(f) {
    const points = f.points.map(([x, z]): Vec2 => (z < -1100 ? [x + 0.463, z + 1.267] : [x, z]))
    return { ...f, points }
  },
  facade(k, { a, w, h, z }) {
    if (z < -1101) {
      k.box(0, h - 0.117, 0.036, w, 0.173, 0.28, iron)
      k.cyl(-2.561, 3.389, 0.089, 0.054, 0.054, 6.894, iron, 7)
      sash(k, -1.315, 2.242, true)
      sash(k, -1.315, 5.212)
      sash(k, 1.649, 5.212)
      entrance(k, 1.868)
      area(k, 1.868)
      k.box(-2.006, h + 0.794, -3.792, 0.764, 2.28, 0.773, 'stock:#b6a38a')
      k.box(-2.006, h + 1.974, -3.792, 0.86, 0.168, 0.917, 'stone:#c3b9a4')
      for (const s of [-1, 1]) k.cyl(-2.006 + s * 0.183, h + 2.234, -3.792, 0.126, 0.138, 0.393, '#996552', 8)
    } else if (near(a, 467.2, -1093.8)) {
      for (const x of [-1.24, 1.24]) for (const y of [2.107, 5.212]) sash(k, x, y)
    }
    return true
  },
}
export default model
