import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { sash } from '../regional/millNorth'
import { attic, door } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// The old BARNEYS fascia is still legible as a pale shadow over the
// recessed entrance. The two displays project past the doors and mullion.
// https://www.squaremeal.co.uk/restaurants/vanderlyle_25364
const green = '#23332e',
  brass = 'metal:#bea26d',
  ivory = '#f0eadb'
function vanderlyle(k: Kit, w: number) {
  k.at(0, -0.236, 0, 0, () => attic(k, 1.125, '#c0b5a0', 1.397))
  sash(k, 0.218, 4.76, 0.742, 1.504, '#5c5c51')
  sash(k, 1.901, 4.76, 0.712, 1.504, '#5c5c51')
  const casement = -1.547
  k.box(casement, 4.751, 0.051, 1.722, 1.855, 0.111, ivory)
  for (const s of [-1, 0, 1]) {
    const x = casement + 0.542 * s
    k.box(x, 4.751, 0.115, 0.481, 1.746, 0.05, 'glass:#adbbc2')
    k.box(x, 5.194, 0.152, 0.546, 0.063, 0.052, ivory)
    k.box(x, 5.397, 0.153, 0.522, 0.028, 0.034, ivory)
    for (const side of [-1, 1]) k.box(x + 0.082 * side, 5.414, 0.151, 0.026, 0.414, 0.038, ivory)
  }
  k.box(casement, 3.778, 0.083, 1.885, 0.096, 0.219, 'stone:#d8cdbc')
  k.box(0, 1.703, 0.014, w, 3.502, 0.063, green)
  k.box(0, 3.132, 0.231, w - 0.02, 0.621, 0.513, 'metal:#b9b8af')
  k.sign(0, 3.138, 0.501, w - 1.203, 0.521, 'BARNEYS', 'transparent', '#dedbd0', 0, {
    weight: 900,
    tracking: 0.25,
    raised: true,
  })
  for (const y of [2.741, 3.485]) k.box(0, y, 0.262, w - 0.011, 0.129, 0.581, green)
  for (const s of [-1, 1]) {
    const x = -0.886 + s * 0.318
    door(k, x, 0.636, green, 0.124, 'restaurantWindow:#9e886b')
    k.cyl(-0.886 + s * 0.062, 1.103, 0.179, 0.017, 0.017, 0.448, brass, 7)
  }
  k.box(-0.167, 1.342, 0.274, 0.191, 2.735, 0.576, green)
  k.box(0.591, 1.354, 0.104, 1.319, 2.641, 0.089, 'restaurantWindow:#baa488')
  k.box(0.443, 1.428, 0.185, 0.05, 2.551, 0.075, green)
  k.box(-0.104, 0.035, 0.277, 2.898, 0.095, 0.602, 'stone:#c5bca9')
  for (const side of [-1, 1]) {
    const width = w / 2 - (side < 0 ? 1.531 : 1.221)
    const x = (side * (w - width)) / 2
    k.box(x, 1.436, 0.136, width - 0.073, 2.409, 0.164, 'restaurantWindow:#bb9e72')
    k.box(x, 0.113, 0.262, width, 0.296, 0.563, green)
    k.box(x + side * (width / 2 - 0.041), 1.354, 0.274, 0.083, 2.754, 0.557, green)
    // Suspended paper decorations sit behind the uninterrupted glass.
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * width * 0.27,
        y = [1.814, 0.893, 1.412][i]
      k.rod(u, 2.642, 0.32, u, y + 0.144, 0.32, 0.008, brass, 6)
      k.box(u, y, 0.32, 0.223, 0.283, 0.038, '#e4cda2', 0, 0, 0.18 * side)
      k.box(u, y - 0.04, 0.346, 0.147, 0.014, 0.015, '#997548', 0, 0, 0.18 * side)
    }
    k.box(x, 1.456, 0.492, width - 0.057, 2.415, 0.017, 'plateGlass:#dbe4d8')
    k.box(x - side * (width / 2 - 0.018), 1.459, 0.322, 0.024, 2.401, 0.352, 'plateGlass:#dbe4d8')
  }
}
const model: BuildingDetail = {
  id: 'w135037190',
  name: 'Vanderlyle',
  aliases: ['38 Mill Road', '40 Mill Road', '38–40 Mill Road', 'Barneys'],
  view: [1177.6, 323.62, 1166.35, 332.95, 3.72],
  ...coventShop(
    { front: [1168.9, 334.4], wall: 'stock:#a58e6d', eaves: 6.164, ridge: 8.594, chimney: true, end: 'both' },
    vanderlyle
  ),
}
export default model
