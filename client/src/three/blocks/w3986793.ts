import { kelseyKerridge } from '../regional/fennersSports'
import type { BuildingDetail } from './types'

// The sports centre stands on and beside the city's car park of 1971 to 1975. Its front has a brick wing
// with white lettering and a canopy on curved timbers at the left, then a glazed hall over the parking.
//
// Seen: geograph.org.uk photos 3917073 (January 2014), 5602305 and 5602500 (November 2017), 6003626
// (August 2018) and 6544262 (February 2019), and Cambridge 2000 P4090672.
// Measured: roof heights, from the Environment Agency 1 m height survey flown on 11 December 2019.
// Open: https://kelseykerridge.co.uk/get-in-touch/ (read in December 2026).
//
// Estimates: the depth of the decks, the numbers of fins and panes, all colours, the plain walls beside
// the pools and the entrance doors.
export default {
  id: 'w3986793',
  name: 'Kelsey Kerridge Sports Centre',
  aliases: ['Queen Anne Terrace Car Park'],
  view: [856, 290, 870.5, 305.6, 8],
  wall: 'brick:#bad7f4',
  mass: kelseyKerridge,
} satisfies BuildingDetail
