import { parksidePools } from '../regional/fennersSports'
import type { BuildingDetail } from './types'

// The pools of 1998 and 1999 by S&P Architects: a long hall under a wave of metal, glass towards
// Parker's Piece and yellow brick behind. The mapped outline also takes in the brick parts of the sports
// centre at the south-west end.
//
// Seen: geograph.org.uk photos 3910665 (December 2013), 4904909, 4926949, 4982772, 5351039 and 6544220
// (February 2019) of the front and the end, 8416090 (August 2026) of the back, and Cambridge 2000
// P4050448 and P4070561.
// Measured: the wave, the raised strip and the lower parts, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Estimates: the spacing of struts, bars and glass blocks, all colours, and the walls towards the
// sports centre. The flumes and the pools inside are left out.
export default {
  id: 'w3986794',
  name: 'Parkside Pools',
  aliases: ['Cambridge Parkside Pools', 'Parkside Pools and Gym'],
  view: [905, 236, 925, 259, 5],
  wall: 'stock:#fdffdf',
  mass: parksidePools,
} satisfies BuildingDetail
