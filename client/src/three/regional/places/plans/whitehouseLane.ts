import type { PlacePlan } from '../../places'

// King's Court, w155192061. The shared path w155192030 meets w261882283
// between the trees. Leave the footways across it at both ends of the
// scrub clear, including the link w261882288 to Whitehouse Lane.
//
// Environment Agency 1 m composite, TL4060, flown 11 December 2019.
// First returns less terrain give a belt of trees 10–13 m high on the
// lane side and much lower growth round the flats. Estimate positions
// under overlapping crowns. Keep the stems back from the paved edges.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
// https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc
//
// April 2026 views from the two roads show young trees at the entrance
// and a copper hedge below the windows. Estimate heights, colours and
// the clipped line. The door in the return opens beyond the last bush.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=jWkQKAKHmlPMQSG_VuKRTA&heading=30
// https://www.google.com/maps/@?api=1&map_action=pano&pano=V6T5B89RfwpdkR3qLghotg&heading=144
export default {
  bounds: [-1608, -2083, -1590, -2064],
  trees: [
    [-1602.97, -2069.73, 6.3, 3.9],
    [-1594.22, -2064.68, 5.8, 3.5],
    [-1586.9, -2061.6, 4.2, 2.8],
    [-1599.8, -2074.7, 11.1, 6.1],
    [-1600.2, -2079.8, 12.2, 6.4],
    [-1592.1, -2089.7, 11.6, 7.5],
    [-1586.9, -2101.9, 11.8, 9.2],
    [-1577.6, -2120.4, 9.7, 7.6],
  ],
  walls: [
    [
      'lane',
      [
        [-1606.41, -2074.77],
        [-1605.2, -2077.66],
        [-1602.42, -2081.08],
      ],
      1.6,
      2.43,
    ],
    [
      'path',
      [
        [-1602.76, -2071.28],
        [-1601.83, -2071.9],
        [-1600.86, -2076.36],
        [-1597.83, -2078.31],
      ],
      1.39,
      2.03,
    ],
    [
      'court',
      [
        [-1591.47, -2065.45],
        [-1595.37, -2068.29],
        [-1595.95, -2069.51],
        [-1594.54, -2072.05],
        [-1593.01, -2074.26],
        [-1591.64, -2075.93],
      ],
      0.75,
      1.24,
    ],
  ],
} satisfies PlacePlan
