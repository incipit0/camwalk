import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import {
  auditorium,
  bikes,
  canteen,
  freeman,
  gym,
  library,
  music,
  newall,
  pool,
  reception,
  school,
} from '../chestertonCollege'
import type { Place } from '../placePainters'
import { alongParts, gardenWall, hedge, pave } from '../placeParts'
import { even, like } from '../unionRoadParts'
import { boundary, court, planters, point, rails } from './plans/chestertonCollege'

// Chesterton Community College, Gilbert Road. Local OSM of 16 Dec 2026
// and EA 1 m regional roof ranges. The Cambridge 2000 archive records the
// original c.1935 range, red-brick Newall and its former glass entrance,
// the music block and the matching 1974 pool and gym (31 Aug 2000).
// https://www.cambridge2000.com/cambridge2000/html/0008/P8312294.html
// https://www.cambridge2000.com/cambridge2000/html/0008/P8312293.html
// https://www.cambridge2000.com/cambridge2000/html/0008/P8312295.html
// White reception, lettering and broad paved forecourt after the 2018-19
// works, 24 Jun 2020. https://www.cambridge2000.com/cambridge2000/html/2020/P62419373m.html
// The city planning report 08/1623/FUL, 24 Jun 2009, identifies the
// secondary approach from Bateson Road and the 2004 sports extension.
// Estimated roof breaks, number of roof lights, openings, trim, rear
// finishes, service apron, turning head, trees, planting and boundaries.
// All campus models are scenery. No new destinations or access claims.
const flags = 'flags:#d6d0c2'
const yard = 'asphalt:#aba8a1'
const edge = 'setts:#988d7b'
const steel = 'enamel:#354e52'
const brick = like('brick:#9c6049')
const rect = (a: number, b: number, c: number, d: number): Vec2[] => [
  point(a, c),
  point(b, c),
  point(b, d),
  point(a, d),
]

function* grounds(k: Kit) {
  // Turn at the end of the spur. The apron is below the road and the
  // paths from the three pairs of houses that face it. The two far
  // corners follow the drive edges of w161613810 and w430114125.
  pave(
    k,
    [
      [176.8, -1655],
      [178.2, -1658.8],
      [183.5, -1656.9],
      [188.3, -1655.1],
      [192.8, -1658.24],
      [191.95, -1645.8],
      [191.46, -1644.56],
      [190.66, -1644.86],
      [189.8, -1646.13],
      [187.4, -1646.6],
      [182.3, -1645.7],
      [176.9, -1644.6],
    ],
    -0.027,
    yard
  )
  yield

  // Continue under w126946551 at the service court. Keep the mapped
  // road surface proud of the yard and stop at the college drive.
  pave(
    k,
    [
      point(116.3, -41.6),
      point(120, -46.3),
      point(125.7, -46.3),
      point(133.6, -39.4),
      point(133.6, -15.9),
      point(142.2, -15.9),
      point(141.1, 16.4),
      point(132, 15.1),
      point(132, -7.3),
      point(116.7, -7.1),
    ],
    -0.031,
    yard
  )
  pave(k, rect(131.6, 133.7, -25.8, -15.9), -0.024, flags)
  pave(k, rect(131.6, 142.2, -15.9, -14.1), -0.024, flags)
  // The detached store w695858074 is on a different bearing. Estimate
  // the walk square to its door and clip the far end to the service yard.
  pave(
    k,
    [
      [228.76, -1625.1],
      [227.77, -1624.02],
      [233.69, -1618.61],
      [235.61, -1618.84],
    ],
    -0.024,
    flags
  )
  yield
  // The modern forecourt, with two strips of large flags across the
  // pale blocks and a narrow drainage channel at the drive.
  pave(
    k,
    [
      point(97.8, 0),
      point(134.4, 0),
      point(133.5, 15.4),
      point(124.1, 21.5),
      point(120.7, 21.5),
      point(120.7, 29.2),
      point(98, 29.2),
    ],
    -0.03,
    'herringbone:#c6bfae'
  )
  pave(k, rect(98.2, 117.5, 16.84, 19.52), -0.024, flags)
  pave(k, rect(123.72, 132.2, 12.85, 16.48), -0.024, flags)
  pave(k, rect(130.94, 131.19, 1.95, 16.45), -0.022, edge)
  yield

  // Former entrance court. Keep the paths to the auditorium and
  // gymnasium clear between the two planted beds.
  pave(
    k,
    [
      point(16.9, 0),
      point(58.8, 0),
      point(58.8, 8.1),
      point(51.8, 8.1),
      point(51.8, 36.1),
      point(37, 36.1),
      point(30.7, 32.6),
      point(17.4, 30.9),
    ],
    -0.029,
    yard
  )
  pave(k, rect(22.2, 51.8, 11.53, 16.7), -0.022, flags)
  for (const v of [11.25, 16.7]) pave(k, rect(22.2, 51.8, v, v + 0.28), -0.021, edge)
  pave(k, rect(32.7, 38.05, 0, 11.53), -0.023, flags)
  pave(k, rect(46, 51.9, 16.7, 35.88), -0.023, flags)
  yield

  // Link from the end of the residential footways. A path turns across
  // the lawn to the angled entrance, away from the old hall windows.
  pave(
    k,
    [
      point(66.2, -47.6),
      point(75.3, -47.6),
      point(75.3, -39),
      point(89, -35.7),
      point(87, -32.6),
      point(68.6, -37),
      point(66.2, -40),
    ],
    -0.032,
    yard
  )
  pave(k, rect(36.25, 85.8, -12, -7.6), -0.03, flags)
  pave(k, rect(59.1, 62.8, -40, -12), -0.03, flags)
  pave(k, rect(36, 39.7, -42.2, -12), -0.03, flags)
  pave(k, rect(39.7, 70, -42.2, -38.6), -0.031, flags)
  pave(k, rect(17.6, 20.8, -57.4, -42.5), -0.03, flags)
  yield
  for (const line of boundary) {
    hedge(k, line, 1.8, 0.84, '#526f40')
    yield
  }
  for (const line of court) {
    hedge(k, line, 0.92, 0.6, '#416337')
    yield
  }
  for (const line of planters) {
    gardenWall(k, line, 0.4, brick, 'stone:#c3bbab', 0.83)
    hedge(k, line, 0.82, 0.65, '#597845')
    yield
  }
  for (const line of rails)
    yield* alongParts(k, line, 2.5, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.8, 0, 0.12, 1.79, 0.13, steel)
      for (const y of [0.19, 1.5]) k.box(0, y, 0, size, 0.067, 0.063, steel)
      for (const x of even(-size / 2, size / 2, 14)) k.box(x, 0.88, 0, 0.035, 1.53, 0.04, steel)
    })
}

export default {
  paint: grounds,
  homes: {
    w462210975: school,
    w1211055328: freeman,
    w1211055332: library,
    w1210943695: newall,
    w462210976: music,
    w1210944358: pool,
    w1210944360: gym,
    w1210944359: canteen,
    w1211055330: auditorium,
    w1210943698: reception,
    w148825589: bikes,
  },
} satisfies Place
