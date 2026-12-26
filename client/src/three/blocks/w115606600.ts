import { along } from '../regional/wallFrame'
import { ironLight } from './ironLights'
import type { BuildingDetail } from './types'

// Cheddars Lane, square pedestal and the adjacent boiler outshot. Historic
// England 1006896, revised 10 August 2026, describes the recessed panels and
// red brick cornice. The two mapped squares touch only at one corner.
// https://historicengland.org.uk/listing/the-list/list-entry/1006896
// https://www.museumoftechnology.com/the-chimney
// The existing octagonal shaft w115607786 starts tapering at 4.718 m. Its
// datum is 9 cm higher. The block in w1445893536 closes round it at 4.81 m.
const red = 'brick:#d58a67'
const stock = 'stock:#f4e8cb'

const model: BuildingDetail = {
  id: 'w115606600',
  name: 'Pumping station chimney base and boiler annexe',
  partOf: 'w115607786',
  view: [1769.3, -996.3, 1763.6, -990.9, 2.9],
  extra(k, { points: p }) {
    for (const i of [1, 2, 3, 4]) {
      along(k, p[i], p[i + 1], (w) => {
        const x = w / 2
        // The unrelieved brick of the shell stays visible inside each recess.
        k.box(x, 0.43, 0.06, w + 0.22, 0.42, 0.18, stock)
        k.box(x, 0.71, 0.08, w + 0.28, 0.14, 0.18, red)
        for (const u of [0.28, w - 0.28]) {
          k.box(u, 2.46, 0.047, 0.67, 3.36, 0.136, stock)
          k.box(u, 4.09, 0.06, 0.79, 0.16, 0.18, red)
        }
        k.box(x, 4.24, 0.05, w + 0.22, 0.17, 0.17, stock)
        k.box(x, 4.48, 0.08, w + 0.34, 0.31, 0.21, red)
        k.box(x, 4.69, 0.12, w + 0.43, 0.12, 0.24, 'brick:#c98260')
        k.box(x, 4.79, 0.09, w + 0.44, 0.08, 0.29, 'stone:#ae9b87')
      })
    }
    // Approximate side lights to the extension, clear of the common wall
    // against the boiler house. Leave the flue and basement below grade.
    for (const i of [0, 5, 6]) {
      along(k, p[i], p[i + 1], (w) => {
        k.box(w / 2, 0.46, 0.023, w, 0.17, 0.066, red)
        k.box(w / 2, 5.28, 0.032, w, 0.22, 0.084, red)
        if (i === 5) ironLight(k, w / 2, 1.46, 4.18, 1.61, 0.2)
        else for (const u of [1.34, w - 1.34]) ironLight(k, u, 1.33, 4.11, 1.33, 0.18)
      })
    }
  },
}
export default model
