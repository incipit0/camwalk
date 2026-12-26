import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Segment 0 of w4076006. Metres east from the centre of Histon Road,
// then south from the centre of Akeman Street.
const c = 0.980757,
  s = 0.195233
export const at = (u: number, v: number): Vec2 => [-396.4 + c * u - s * v, -1767.7 + s * u + c * v]

// April 2026, looking east. High clipped sides, lower buff brickwork
// in front of the southern hedge and the open drives beyond.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=q504SDD9Jj0b20xoExbyUw&heading=101.27
// Environment Agency 1 m first returns less terrain, TL4060, flight
// P_10771 on 11 December 2019. Between 24 and 37 m the median rise
// is 2.8 m at -6 m and 1.5 m at +7 m. Estimate the clipping heights,
// ends, wall dimensions and garden divisions. Keep the gate on the
// splay of w136305137 and the space between 38 and 42 m open.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
// https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc
const walls: NonNullable<PlacePlan['walls']> = [
  ['splay', [at(18.2, -12.33), at(15.62, -10.61), at(19.18, -5.28)], 0.68, 2.6],
  ['corner', [at(22.62, -5.2), at(26.55, -5.43), at(33.9, -5.46), at(36.66, -5.59)], 1.03, 2.72],
  ['end', [at(36.62, -5.6), at(38.13, -5.72)], 0.99, 1.96],
  ['divider', [at(43.2, -12.93), at(43.29, -8.51), at(43.4, -6.05)], 1.43, 1.79],

  // Akeman House. Turn the low wall and hedge together, short of
  // the paved strip in histonParade and the access beside the flats.
  ['buff', [at(17.05, 10.77), at(19.71, 5.89), at(36.61, 5.89), at(39.04, 7.65)], 0.3, 0.56],
  ['flats', [at(17.61, 11.08), at(20.09, 6.53), at(36.4, 6.53), at(38.66, 8.17)], 0.99, 1.75],

  // Inside the walls of the next two pairs. The drives of w430114080
  // and w430114101 enter from opposite ends of the planted strips.
  ['north', [at(55.34, -5.68), at(59.58, -5.71)], 1.06, 1.76],
  ['south', [at(54.28, 6.71), at(51, 6.67)], 1.03, 1.63],

  // The tall returns between the bungalow and the bend also include
  // tree crowns. Keep a lower, less closely cut edge under them.
  ['bend', [at(69.09, -5.84), at(75.2, -5.95), at(81.15, -5.88), at(84.66, -6.06)], 1.64, 2.19],
]

export default {
  bounds: [-391, -1777, -310, -1748],
  walls,
} satisfies PlacePlan
