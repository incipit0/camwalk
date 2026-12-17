import type { Kit } from '../kit'
import { attic, display, door, oriel, pilaster, westShop } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// By December 2023 the old blue and yellow takeaway fascia had gone.
// The left door and the timber display with three top lights survived.
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
// https://capturingcambridge.org/mill-road-area/mill-road/6-mill-road/
// The August 2026 hygiene record identifies the restaurant as No. 6A.
// https://ratings.food.gov.uk/business/1939005
const joinery = '#efe9df',
  blue = '#617078',
  oak = '#93634b'
function shop(k: Kit, w: number) {
  attic(k, 0, joinery, 1.812)
  oriel(k, 0, joinery, 1.49, 2)
  for (const y of [4.223, 5.827]) k.box(0, y, 0.019, w, 0.108, 0.061, 'brick:#a65d47')
  const edge = w / 2 - 0.156
  for (const s of [-1, 1]) {
    pilaster(k, s * edge, blue, '#404449')
    for (const dir of [-1, 1])
      k.box(s * edge + dir * 0.094, 3.578, 0.253, 0.274, 0.078, 0.241, '#404449', 0, 0, -dir * 0.724)
  }
  k.box(0, 3.07, 0.115, w - 0.292, 0.678, 0.213, blue)
  for (const y of [2.745, 3.42]) k.box(0, y, 0.154, w - 0.294, 0.079, 0.242, '#485154')
  const left = -edge + 0.132,
    right = edge - 0.132,
    start = left + 1.096
  door(k, left + 0.548, 1.096, oak, 0.337, 'glass:#716e67')
  k.box((start + right) / 2, 0.364, 0.081, right - start, 0.879, 0.173, 'plaster:#ede7d7')
  display(k, start, right, oak, 'cafeWindow:#cfba9e', 0.781, 2.729)
  k.box((start + right) / 2, 2.234, 0.236, right - start, 0.083, 0.097, joinery)
  // Retain the photographed blank fascia. A plain name in the centre
  // pane uses the yellow from fagitos.com. Its position is estimated.
  k.sign((start + right) / 2, 1.634, 0.244, 1.211, 0.327, 'Fagito’s', 'transparent', '#f6d238', 0, {
    weight: 600,
    height: 0.84,
  })
  for (const i of [1, 2]) {
    const x = start + ((right - start) * i) / 3
    k.box(x, 1.511, 0.242, 0.092, 1.449, 0.078, oak)
    k.box(x, 2.482, 0.24, 0.064, 0.461, 0.067, joinery)
  }
}
const model: BuildingDetail = {
  id: 'w135037221',
  name: 'Fagito’s',
  aliases: ["Fagito's", '6A Mill Road', '6 Mill Road'],
  view: [1080.01, 262.34, 1073.6, 272.05, 3.3],
  ...westShop([1076.2, 273.9], 'stock:#b89977', shop, true),
}
export default model
