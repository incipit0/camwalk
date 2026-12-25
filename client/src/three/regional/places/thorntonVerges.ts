import type { Vec2 } from '../../../geo'
import { kerbside, type Kerbside } from '../kerbside'
import { streetParking } from '../parking'
import type { Place } from '../placePainters'

// Thornton Road, Girton, from Girton Road to Thornton Way.
// Kerbs, verges and footways: intensity of the Environment Agency lidar of
// 11 December 2019 and 13 February 2023, averaged along the main straight. The
// carriageway is 6.5 m wide about the mapped line, and the asphalt footways end
// 6.2 m from it. Dropped kerbs away from the dressed gardens at 197 to 400 m are
// the dark gaps across the verge in both flights. Those beside the gardens
// belong to their plans. The bend before the straight is up to 0.5 m narrower.
// Asphalt footway behind the verge, 29 June 2013:
// https://www.geograph.org.uk/photo/3536629
// Estimated: the meeting with the narrower street beyond Thornton Way.
const straight = 86.4, // From the start of the way to the straight that the gardens measure along
  end = 577.2
const on = (...spans: Vec2[]) => spans.map(([s, S]): Vec2 => [straight + s, straight + S])
const beyond: Kerbside['line'] = [
  [end - 6, 3.25, 4.65, 6.2],
  [end, 2.95, 3.4, 4.7],
]
const open: Vec2[] = [
  [0, 4.4],
  [end - 4.4, end],
]
const right: Kerbside = {
  // A mapped house by Girton Road stands 4.9 m from the axis.
  line: [
    [0, 3.25, 4.65, 6.2],
    [8, 3.25, 4.65, 6.2],
    [13, 3.25, 3.5, 4.8],
    [23, 3.25, 3.5, 4.8],
    [30, 3.25, 4.65, 6.2],
    ...beyond,
  ],
  open,
  drives: [
    [37, 44],
    ...on([4.5, 15], [18, 25], [35.5, 42], [52.5, 57.5], [69.5, 74.5], [86.5, 90.5], [102, 106.5]),
    ...on([117, 122.5], [132.5, 137.5], [144.5, 148.5], [156.5, 159.5], [166.5, 169.5], [177, 182]),
    ...on([195, 203], [223.9, 227.6], [238.2, 241.7], [248.9, 252.6], [261, 268.3], [279.2, 285.6]),
    ...on([298.6, 304.4], [318.4, 323.1], [331.8, 338.8], [341.6, 345], [355.5, 366.2], [376, 383]),
    // The third is the end of Girton Footpath 12.
    ...on([391.2, 397], [408.5, 411.3], [419, 425.5], [432.5, 435.5], [441, 446], [453, 457.5]),
    ...on([461.5, 464.5], [466.5, 469.5], [476.5, 480]),
  ],
}
const left: Kerbside = {
  line: [[0, 3.25, 4.65, 6.2], ...beyond],
  open,
  drives: [
    [67, 71],
    ...on([4, 10.5], [17.5, 24], [36.5, 41.5], [53, 57], [60.5, 63], [65.5, 73.5], [84, 89.5]),
    ...on([99.5, 104.5], [116.5, 121.5], [145.5, 149], [154.5, 159], [168, 172.5], [186.5, 194.5]),
    ...on([203.9, 210.5], [218.5, 222.6], [226.8, 230.3], [240.7, 250.6], [263.4, 270.7], [277.9, 281]),
    ...on([291.5, 294.7], [297.2, 302.2], [312.3, 317.5], [330.6, 339], [345.6, 349], [356.6, 359.7]),
    ...on([366.8, 369.2], [380.4, 386], [391.4, 393.3], [408, 416], [422, 426.5], [435.5, 438]),
    ...on([443, 448.5], [453.5, 457.5], [458.5, 462.5], [474.5, 480]),
  ],
}

const place: Place = {
  ribbon(k, f, index, section) {
    kerbside(k, f, index, section, 1, right)
    kerbside(k, f, index, section, -1, left)
    streetParking(k, f.id, index)
  },
}
export default place
