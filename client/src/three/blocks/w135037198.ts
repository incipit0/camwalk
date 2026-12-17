import { coffeePair, coventShop } from '../regional/millCoventShops'
import type { BuildingDetail } from './types'

// The inspection, agent's photograph and current map disagree on the
// occupier. Keep the white café frontage and the numbered private door.
// https://www.openstreetmap.org/node/9856902392
const wall = 'stock:#c2ab88',
  ivory = '#ebe7dc'
const model: BuildingDetail = {
  id: 'w135037198',
  name: '34 Mill Road',
  aliases: ['34A Mill Road'],
  view: [1160.55, 314.11, 1150.95, 322.6, 3.94],
  ...coventShop(
    { front: [1154.8, 324.8], wall, eaves: 6.4, ridge: 8.83, chimney: true, end: 'east' },
    (k, w) => {
      coffeePair(k, w, wall, 1, ivory, ivory)
      const width = w - 1.495
      k.box(-0.52, 3.19, 0.267, width, 0.083, 0.12, '#cfcabf')
      k.box(-0.52, 2.947, 0.291, width, 0.159, 0.223, '#ded7c6')
      k.box(-0.52, 2.846, 0.317, width, 0.049, 0.283, '#aea18b')
      for (const s of [-1, 1]) {
        const x = -0.52 + s * (width / 2 - 0.203)
        k.cyl(x, 3.127, 0.312, 0.118, 0.118, 0.084, 'metal:#b58951', 12, Math.PI / 2)
        k.ball(x, 3.127, 0.371, 0.081, 0.081, 0.061, '#fff0c8')
      }
    }
  ),
}
export default model
