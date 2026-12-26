import { elevation, steel } from './hillsCollege'
import { glazedEntrance } from './shopDisplays'
import { panel } from '../wallPanel'
import type { BuildingDetail } from './types'

// February 2021 technical pack, pp. 3–5. Octagonal turns at the foyer
// and a separate, largely blind studio wall behind it. The OSM ring picks
// out the two chamfers. The door size comes from the pack. The metalwork,
// glazing, plant and lettering are estimates, before later reception works.
// https://cdn.hillsroad.ac.uk/files/Contact-And-Hire/rt-techspec-feb2021.pdf
const model: BuildingDetail = {
  id: 'w1206098877',
  name: 'The Robinson Theatre',
  partOf: 'r2201037',
  view: [1296.3, 1779.6, 1283.3, 1784.7, 2.88],
  wall: 'brick:#9f6253',
  roof: 'metal:#75797a',
  eaves: 5.9,
  roofRise: 0,
  facade: () => true,
  extra(k, { points: p }) {
    // The visitor side has a glazed return wrapping into the splayed end.
    // Stop at edge 5 where the Linda Sinclair building takes over.
    for (const edge of [6, 7, 8, 9]) {
      elevation(k, p, edge, (w) => {
        const door = edge === 8
        const trim = 'metal:#adc1bb'
        k.box(0, 3.163, 0.058, w + 0.07, 0.235, 0.239, steel)
        k.box(0, 1.534, 0.016, w, 3.026, 0.067, 'glass:#35454e')
        for (const sign of [-1, 1]) {
          k.box(sign * (w / 2 - 0.065), 1.55, 0.098, 0.117, 3.11, 0.138, trim)
          k.box(sign * (w / 2 - 0.11), 4.559, 0.067, 0.19, 2.65, 0.172, 'metal:#55595b')
        }
        if (door) {
          k.at(0, 0, 0.054, 0, () => glazedEntrance(k, 1.56, 2.25, trim, true))
          k.box(0, 2.271, 0.115, w, 0.072, 0.14, trim)
          panel(k, 0, 3.68, 0.034, 4.04, 0.729, steel)
          k.sign(0, 3.674, 0.066, 3.79, 0.568, 'ROBINSON THEATRE', 'transparent', '#f7efe0', 0, {
            font: 'Arial,sans-serif',
            weight: 700,
            tracking: 0.025,
            height: 0.78,
            border: false,
          })
        } else {
          const n = edge === 6 ? 2 : 4
          for (let j = 1; j < n; j++) k.box(w * (j / n - 0.5), 1.55, 0.106, 0.064, 3.03, 0.114, trim)
          panel(k, 0, 1.036, 0.066, w, 0.057, '#dfdfd3')
          k.box(0, 0.136, 0.101, w, 0.384, 0.167, steel)
        }
        k.box(0, 5.79, 0.038, w + 0.046, 0.314, 0.243, steel)
      })
    }
    // Above the reception link and behind the stage. Keep the long
    // southern and northern party walls free of any relief.
    for (const edge of [10, 14, 15, 17, 19])
      elevation(k, p, edge, (w) => {
        k.box(0, 5.79, 0.038, w + 0.042, 0.314, 0.243, steel)
        k.box(0, 4.782, 0.053, w * 0.63, 0.74, 0.132, '#373b39')
        for (let j = 0; j < 6; j++)
          k.box(0, 4.494 + j * 0.115, 0.139, w * 0.605, 0.044, 0.11, 'metal:#787c74', 0.29)
        if (edge === 19) {
          k.box(0, 1.125, 0.035, 1.961, 2.35, 0.122, steel)
          for (const side of [-1, 1]) k.box(side * 0.459, 1.119, 0.124, 0.91, 0.052, 0.081, 'metal:#b5b6a8')
        }
      })
    k.box(1268.6, 6.17, 1785.5, 3.28, 0.566, 2.27, 'metal:#898b87', 0, 0.364)
  },
}
export default model
