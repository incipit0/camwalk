import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, pave } from '../placeParts'
import { fence, wall } from './plans/primrose'

// Yard of Cambridge Artworks and Kidman's Yard.
//
// Gravel, and flags along both walls, are in the photograph of the Artworks with an
// article of 2022: https://cambsedition.co.uk/arts-culture/cambridge-artworks/
// The bare ground of Kidman's Yard, 6 to 9 m wide, and the line where the gardens begin
// are read off the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: the surface of Kidman's Yard, the fence, the wall and how far the gravel
// goes towards Green's Road. The survey also has a row of low sheds behind the
// wall, about 2.6 m high. The map has none there, so they are left out.
const flags = 'flags:#cfc9bb',
  gravel = 'aggregate:#cdb998',
  yard = 'aggregate:#b3a793'
const walk: Vec2[] = [
  [252.7, -1238.4],
  [259.5, -1236.8],
  [262.6, -1235.3],
  [273.3, -1232.9],
  [273.4, -1234.3],
  [263, -1236.7],
  [259.9, -1238.1],
  [253.7, -1239.6],
  [254.9, -1243.4],
  [253.9, -1243.7],
]
const court: Vec2[] = [
  [253.7, -1239.6],
  [259.9, -1238.1],
  [263, -1236.7],
  [273.4, -1234.3],
  // Up to the tarmac of the lane
  [273.4, -1235.8],
  [266, -1246.6],
  [263.6, -1246.2],
  [261.5, -1244.2],
  [253.8, -1248.7],
  [253.4, -1244.3],
  [253.9, -1243.7],
  [254.9, -1243.4],
]
const kidmans: Vec2[] = [
  [232.8, -1227.4],
  [239.2, -1227],
  [239.8, -1232.6],
  [246.1, -1251.6],
  [249.1, -1253.2],
  [238.5, -1269.6],
  [236.5, -1264.1],
  [215.8, -1268.8],
  [214.3, -1262.3],
  [226, -1259.8],
  [234.5, -1257.7],
  [234.9, -1254.5],
  [233.7, -1244],
  [233, -1236],
]

const place: Place = {
  *paint(k) {
    pave(k, walk, -0.018, flags)
    pave(k, court, -0.02, gravel)
    yield
    pave(k, kidmans, -0.02, yard)
    yield
    boardFence(k, fence, 1.8)
    yield
    gardenWall(k, wall, 1.85, 'stock:#d8c8a2')
  },
}
export default place
