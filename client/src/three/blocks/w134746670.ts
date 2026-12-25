import { villaPlot, villaRows } from '../regional/mawsonPlan'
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
const { w } = villaRows.w134746670,
  pitch = w / 4,
  half = 2.06
const house = (i: number, more: Partial<Villa>): Villa => {
  const plot = villaPlot('w134746670', i)
  return {
    ...plot,
    bay: plot.hand > 0 ? plot.x + pitch - half - 0.02 : plot.x + half + 0.02,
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
          house(0, { door: '#5f7a6a' }),
          house(1, { cresting: true }),
          house(2, { cresting: true, door: '#34455a' }),
          house(3, { door: '#6a2f2c' }),
        ],
        stacks: [-w / 2 + 0.3, pitch - w / 2, 2 * pitch - w / 2, 3 * pitch - w / 2],
      }
    )
    return true
  },
}
export default model
