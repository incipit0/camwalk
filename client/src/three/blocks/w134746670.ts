import { villas, type Villa } from '../regional/tenisonVillas'
import type { BuildingDetail } from './types'

// 33–39 Tenison Road. Four houses in two handed pairs, each with a steep red
// and gault gable over a white bay. Allan Brigham photographed No. 35 square
// on in 1995. The May 2020 view shows the row of gables, finials and hoods.
// https://capturingcambridge.org/wp-content/uploads/2016/02/George-Boltons-Warehouse.-Carriers-Warehousemen-Brickmakers.pdf
// https://capturingcambridge.org/petersfield/tenison-road/31-tenison-road/
//
// Party lines divide the outline equally. Heights are scaled from the 1995
// photograph and adjusted to the 2022 surface. The backs are estimates.
const w = 26.42,
  pitch = w / 4,
  half = 2.06
const house = (i: number, hand: 1 | -1, more: Partial<Villa>): Villa => {
  const x = i * pitch - w / 2
  return {
    x,
    w: pitch,
    hand,
    bay: hand > 0 ? x + pitch - half - 0.02 : x + half + 0.02,
    stone: '#f4f1e8',
    gable: { half, apex: 10.25 },
    door: '#c79a55',
    ...more,
  }
}

const model: BuildingDetail = {
  id: 'w134746670',
  name: '33–39 Tenison Road',
  aliases: ['35 Tenison Road', '37 Tenison Road'],
  view: [1276.4, 529.2, 1288.6, 536.6, 4.6],
  wall: 'stock:#cbc3b0',
  roof: 'slate:#a09798',
  eaves: 6.6,
  roofRise: 2.85,
  mass(k, site) {
    villas(
      k,
      site,
      { front: 2, back: 0, sides: [1, 3] },
      {
        brick: 'stock:#cbc3b0',
        eaves: 6.6,
        ridge: 9.45,
        depth: 8.89,
        hooded: true,
        houses: [
          house(0, -1, { door: '#5f7a6a', hedge: 1.35 }),
          house(1, 1, { cresting: true, hedge: 1.3 }),
          house(2, -1, { cresting: true, door: '#34455a', hedge: 1.2 }),
          house(3, 1, { door: '#6a2f2c', hedge: 1.25 }),
        ],
        stacks: [-w / 2 + 0.3, pitch - w / 2, 2 * pitch - w / 2, 3 * pitch - w / 2],
      }
    )
    return true
  },
}
export default model
