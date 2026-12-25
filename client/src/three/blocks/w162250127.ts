import type { BuildingDetail } from './types'

// Pavilion of the Cambridge Victoria Homes, a hall of 9 by 6 m for the
// residents which can be hired. The row in streets/w3994594.ts draws the walls
// and roofs. This adds the glazed lantern, the canopy and the board.
// Red brick, white glazed doors with small panes, a brown and a brighter orange
// hipped pantile roof and the lantern: undated view on
// https://cambridgevictoriahomes.chessck.co.uk/Pavilion
// Size and hire: information sheet of February 2024 on the same page.
// Ridges: Environment Agency 1 m lidar, 11 December 2019. The rear is an estimate.
const steel = 'metal:#33383b'
const model: BuildingDetail = {
  id: 'w162250127',
  name: 'Victoria Homes Pavilion',
  view: [350.5, -1281.5, 361, -1287, 2.2],
  eaves: 2.75,
  extra(k) {
    // U along the front from its left corner and V into the building
    k.at(353.4, 0, -1292.9, -0.765, () => {
      k.box(11.5, 2.62, -1.2, 2.7, 0.2, 3.4, '#e9e7de')
      k.at(14, 4.15, -6.7, 0, () => {
        k.box(0, 0.35, 0, 2.6, 1.1, 2.6, steel)
        for (const s of [-1, 1]) {
          k.box(0, 0.62, s * 1.31, 2.3, 0.42, 0.02, 'glass:#50626b')
          k.box(s * 1.31, 0.62, 0, 0.02, 0.42, 2.3, 'glass:#50626b')
          k.box(0, 1.2, s * 0.7, 2.9, 0.06, 1.62, 'glass:#4a5a63', s * 0.42)
          k.box(0, 1.17, s * 1.43, 2.9, 0.1, 0.08, steel)
          k.box(s * 1.43, 1.17, 0, 0.08, 0.1, 2.9, steel)
        }
        for (const x of [-1.42, -0.48, 0.48, 1.42])
          for (const s of [-1, 1]) k.box(x, 1.24, s * 0.7, 0.07, 0.06, 1.64, steel, s * 0.42)
        k.box(0, 1.55, 0, 2.9, 0.1, 0.12, steel)
      })
    })
  },
}
export default model
