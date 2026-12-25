import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Four = [Vec2, Vec2, Vec2, Vec2]
type House = {
  id: string
  /** The mapped front wall, from its left end as seen from the street. */
  front: [Vec2, Vec2]
  /** Extent of the garage along the front. Its high side is the one away from the drive. */
  garage: Vec2
  /** Extent of the drive, and how far it runs from the front to the footpath. */
  drive: Vec2
  reach: number
}

/** The four houses of 2013, from the west. The garages of the two in the middle share a wall. */
export const houses: House[] = [
  {
    id: 'w432922454',
    front: [
      [-1255.9, 456.5],
      [-1246.3, 458.1],
    ],
    garage: [-0.7, 4.1],
    drive: [4.1, 10],
    reach: 16.1,
  },
  {
    id: 'w432922455',
    front: [
      [-1245.1, 459.9],
      [-1235.5, 461.6],
    ],
    garage: [6.4, 11.05],
    drive: [-0.3, 6.4],
    reach: 14.7,
  },
  {
    id: 'w432922452',
    front: [
      [-1234.3, 462.2],
      [-1223.7, 464],
    ],
    garage: [0, 4.7],
    drive: [4.7, 10.4],
    reach: 14.4,
  },
  {
    id: 'w432922453',
    front: [
      [-1222.6, 464.2],
      [-1212.1, 466],
    ],
    garage: [6.4, 11.1],
    drive: [-0.4, 6.4],
    reach: 14.5,
  },
]
/** Metres along the front from its left end, then towards the street, as map X and Z. */
export function put({ front: [[x, z], [X, Z]] }: House, u: number, v: number): Vec2 {
  const d = Math.hypot(X - x, Z - z),
    [c, s] = [(X - x) / d, (Z - z) / d]
  return [x + u * c - v * s, z + u * s + v * c]
}
const block = (h: House, [u, U]: Vec2, [v, V]: Vec2): Four => [
  put(h, u, v),
  put(h, U, v),
  put(h, U, V),
  put(h, u, V),
]
const [a, b, c, d] = houses
/** The drive lies right of the garage at the first and third house, and left of it at the others. */
export const rightward = (h: House) => h.drive[0] === h.garage[1]
export const lamp: Vec2 = put(c, 3.4, 13.4)

// The first word of each name tells ../spens.ts what to draw.
export default {
  bounds: [-1257, 454, -1206, 525.5],
  homes: houses.map((h) => h.id),
  trees: [
    // Young birches in front of the garages, 2013. Their height is an estimate.
    [...put(b, 8.2, 9.9), 5.5, 2.6, 'Betula'],
    [...put(c, 1.9, 9.9), 5.2, 2.6, 'Betula'],
    [...put(a, 1.6, 10), 5.4, 2.6, 'Betula'],
    [...put(d, 8.6, 9.9), 5, 2.4, 'Betula'],
    // From the height survey: the bend of Gough Way and behind the flats.
    [-1315, 506.5, 16, 8],
    [-1314.8, 491.5, 6.3, 5.5],
    [-1319, 479.5, 4.8, 3.8],
    [-1317, 532.5, 7.9, 4],
    [-1266, 506, 7.1, 6],
    [-1251, 506.3, 4.6, 3.6],
    // The edge of the belt which closes the view at the end of the avenue.
    [-1199.5, 463, 19.5, 6],
    [-1202, 469.5, 16, 5],
    [-1202.5, 478, 14.8, 5],
    [-1201.5, 484.5, 19.5, 6],
    [-1204.5, 495.5, 16, 5],
    [-1205.5, 501, 19, 6],
    [-1209, 513.5, 8.1, 4.2],
    [-1211, 520, 14.9, 5],
    [-1211.5, 527.5, 7.8, 4],
    [-1212.5, 535, 18, 6],
  ],
  walls: [
    ['low-west', [put(a, 10.5, 9), put(a, 10.5, 3)], 0.12, 0.95],
    ['low-east', [put(c, 10.9, 9), put(c, 10.9, 3)], 0.12, 0.95],
    ['fence-west', [put(a, 10.5, 3), put(a, 10.5, -1.5)], 0.12, 1.8],
    ['fence-east', [put(c, 10.9, 3), put(c, 10.9, -1.5)], 0.12, 1.8],
    ['fence-gap-west', [put(a, 9.8, -1.5), put(b, 0, -1.5)], 0.12, 1.8],
    ['fence-gap-middle', [put(b, 9.8, -1.5), put(c, 0, -1.5)], 0.12, 1.8],
    ['fence-gap-east', [put(c, 9.8, -1.5), put(d, 0, -1.5)], 0.12, 1.8],
    ['fence-end', [put(d, 9.8, -1.5), put(d, 14.2, -1.5)], 0.12, 1.8],
    ['hedge-west', [put(a, 10.45, 9.3), put(a, 10.45, 13.6)], 0.6, 0.55],
    ['hedge-east', [put(c, 10.85, 9.3), put(c, 10.85, 13.4)], 0.6, 0.55],
  ],
  solids: [
    ...houses.map((h): [string, Four, number] => ['garage-' + h.id, block(h, h.garage, [2.3, 8]), 2.8]),
    ...houses.map((h): [string, Four, number] => ['stair-' + h.id, block(h, [7.2, 9.8], [0, 2.2]), 5.7]),
    ...houses
      .filter(rightward)
      .map((h): [string, Four, number] => ['lobby-' + h.id, block(h, [h.garage[0], 3.3], [0, 2.3]), 2.8]),
    ['lamp', block(c, [3.32, 3.48], [13.32, 13.48]), 5],
  ],
} satisfies PlacePlan
