import { cricketSchool } from '../regional/fennersSports'
import type { BuildingDetail } from './types'

// The university's indoor cricket school of 2003 and 2004 beside Fenner's: boards below, white
// translucent sheets above and a barrel roof of metal with a clear strip along its crown.
//
// Seen: Cambridge 2000 photograph P21913878. Listed among the university's sports grounds by AccessAble:
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/fenner-s-cricket-and-tennis-ground-indoor-cricket-school
// Measured: 7.2 m at the sides and 8.7 m at the crown, with a flat part 3.3 m high behind, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: the number of bays, the doors, all colours, and the far side and the low part, which no
// photograph shows.
export default {
  id: 'w39185783',
  name: "Fenner's Indoor Cricket School",
  aliases: ["Fenner's Cricket School"],
  view: [1012, 546, 1001.8, 536.6, 4],
  wall: 'matte:#93734f',
  mass: cricketSchool,
} satisfies BuildingDetail
