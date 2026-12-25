import { villas, type Villa } from '../regional/tenisonVillas'
import type { BuildingDetail } from './types'

// 27–31 Tenison Road, a row of three with two-storey stone bays. The May 2020
// view shows No. 27 clearly and the doors, sashes and bays of the other two
// through a tree. The timbered gable next to No. 33 stands over a white bay.
// https://capturingcambridge.org/petersfield/tenison-road/31-tenison-road/
//
// Three equal house widths are inferred from the outline. The outer form of
// Nos 29 and 31 repeats No. 27 where the tree hides it. ASHCROFT is cut in
// one bay, but the photograph does not settle which house has that name.
const stone = '#cfa87f'
const w = 16.74,
  pitch = w / 3
const house = (i: number, more: Partial<Villa>): Villa => ({
  x: i * pitch - w / 2,
  w: pitch,
  hand: 1,
  bay: i * pitch - w / 2 + 3.72,
  stone,
  fluted: true,
  door: '#3b6a9a',
  hedge: 1.15,
  ...more,
})

const model: BuildingDetail = {
  id: 'w134746674',
  name: '27–31 Tenison Road',
  aliases: ['27 Tenison Road', '31 Tenison Road'],
  view: [1290.4, 510.2, 1299.8, 513.8, 4],
  wall: 'stock:#cbc1ab',
  roof: 'slate:#a09798',
  eaves: 6.62,
  roofRise: 2.5,
  mass(k, site) {
    villas(
      k,
      site,
      { front: 2, back: 0, sides: [1, 3] },
      {
        brick: 'stock:#cbc1ab',
        eaves: 6.62,
        ridge: 9.12,
        depth: 7.97,
        hooded: false,
        houses: [
          house(0, { hedge: undefined }),
          house(1, { door: '#3a3f45', hedge: 1.25 }),
          house(2, {
            door: '#51302b',
            stone: '#efeadf',
            gable: { half: 1.72, apex: 9.42, timber: true },
            hedge: 1.3,
          }),
        ],
        stacks: [pitch - w / 2, 2 * pitch - w / 2],
        lights: [-w / 2 + 1.7],
      }
    )
    return true
  },
}
export default model
