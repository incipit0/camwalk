import { sheet } from '../regional/homeFinish'
import { along } from '../regional/wallFrame'
import { sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'
import type { Kit } from '../kit'

// Former borough disinfector, Cheddars Lane. The 10 August 2026 scheduling
// describes the north sashes, two west doors and kiosk. Counts, joinery,
// the stone sizes and kiosk siting inside the L are estimates.
// https://historicengland.org.uk/listing/the-list/list-entry/1006896
// https://talesfromthebraziersgrotto.wordpress.com/2020/10/28/cambridge-museum-of-technology-my-visit-in-photos/
const stone = 'stone:#e1d5bb'
const red = 'brick:#d99877'
const green = '#29483f'

function kiosk(k: Kit) {
  // The street study already supplies the solid, including its footprint for
  // collision. The southern face, towards the yard, contains the door.
  const paint = 'enamel:#ad281e'
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      k.box(0, 0.14, 0.472, 1, 0.18, 0.068, 'metal:#282a26')
      k.box(0, 2.1, 0.472, 0.96, 0.31, 0.074, paint)
      sheet(k, -0.36, 0.36, 2.03, 2.17, 0.512, '#e3dbc5')
      if (i === 0) return
      sheet(k, -0.335, 0.335, 0.38, 1.866, 0.478, 'glass:#34434a')
      for (const x of [-0.332, -0.185, 0.185, 0.332]) k.box(x, 1.12, 0.493, 0.03, 1.52, 0.025, paint)
      for (let j = 0; j <= 8; j++) sheet(k, -0.34, 0.34, 0.365 + j * 0.185, 0.394 + j * 0.185, 0.507, '#ac3020')
      if (i === 2) k.box(0.386, 1.04, 0.514, 0.043, 0.23, 0.048, 'metal:#c2a073')
    })
  k.box(0, 2.27, 0, 1.05, 0.07, 1.05, '#8c211a')
  k.box(0, 2.33, 0, 0.98, 0.065, 0.98, paint)
  k.box(0, 2.385, 0, 0.83, 0.05, 0.83, paint)
  k.box(0, 2.426, 0, 0.56, 0.036, 0.56, paint)
}

const model: BuildingDetail = {
  id: 'w24493058',
  name: 'Museum of Technology Print Shop',
  partOf: 'w115607786',
  view: [1775.1, -973.5, 1771.2, -981.9, 1.79],
  extra(k, { points: p }) {
    for (const i of [0, 1, 2, 3, 4, 5])
      along(k, p[i], p[(i + 1) % p.length], (w) => {
        const x = w / 2
        k.box(x, 3.21, 0.025, w + 0.04, 0.14, 0.08, red)
        if (i === 0 || i === 4) {
          const sill = i === 4 ? -0.42 : 0.1
          k.box(x, sill + 1.16, 0.02, 1.4, 2.32, 0.09, green)
          for (const dx of [-0.75, 0.75]) {
            k.box(x + dx, sill + 1.16, 0.046, 0.14, 2.32, 0.15, red)
            for (const y of [0.57, 1.61]) k.box(x + dx * 0.45, sill + y, 0.076, 0.49, 0.84, 0.026, '#39564c')
          }
          k.box(x, sill + 2.41, 0.04, 1.7, 0.19, 0.17, stone)
          k.box(x + 0.13, sill + 1.09, 0.12, 0.033, 0.26, 0.059, 'metal:#b4a68b')
          k.box(x, sill + 0.01, 0.088, 1.48, 0.12, 0.31, stone)
          return
        }
        const count = [0, 2, 3, 4, 0, 1][i]
        for (let j = 0; j < count; j++) {
          const u = (w * (j + 0.5)) / count
          sashWindow(k, u, 1.86, 0.012, 1.09, 1.47, 2, '#e6e1ce')
          k.box(u, 1.068, 0.079, 1.29, 0.121, 0.21, stone)
          k.box(u, 2.69, 0.038, 1.34, 0.191, 0.145, stone)
        }
      })
    along(k, p[3], p[4], () => k.at(8.67, 0, -5.92, 0, () => kiosk(k)))
  },
}
export default model
