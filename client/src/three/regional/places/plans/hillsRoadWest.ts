import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
// The mapped axis from Glisson Road to the parade. Stations start at the bend by Charter House.
const axis: Vec2[] = [
  [838.8, 816.5],
  [842.7, 823.3],
  [850.9, 836.6],
  [898.8, 925],
  [915.3, 954.9],
]
const legs = axis.slice(1).map((b, i) => {
  const a = axis[i],
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { a, b, d, x: (a[1] - b[1]) / d, z: (b[0] - a[0]) / d }
})
export const north = -legs[0].d - legs[1].d,
  south = legs[2].d + legs[3].d
/** A point s metres south along Hills Road and o metres to its west side. */
export function on(s: number, o: number): Vec2 {
  let i = 0
  s -= north
  while (i < legs.length - 1 && s > legs[i].d) s -= legs[i++].d
  const { a, b, d } = legs[i],
    t = s / d
  // Neighbouring legs share the normal at their joint, so that offsets stay continuous.
  const [p, q] = [i - 1, i + 1].map((j) => {
    const other = legs[j] ?? legs[i]
    return [(legs[i].x + other.x) / 2, (legs[i].z + other.z) / 2]
  })
  return [
    a[0] + (b[0] - a[0]) * t + (p[0] + (q[0] - p[0]) * t) * o,
    a[1] + (b[1] - a[1]) * t + (p[1] + (q[1] - p[1]) * t) * o,
  ]
}
const line = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => on(flat[i * 2], flat[i * 2 + 1]))

type Solid = [name: string, outline: [Vec2, Vec2, Vec2, Vec2], height: number]
/** An upright box with its long side along the heading u, v. */
const block = (name: string, [x, z]: Vec2, w: number, d: number, h: number, u = 0.4766, v = 0.8796): Solid => [
  name,
  [
    [x - (u * w - v * d) / 2, z - (v * w + u * d) / 2],
    [x + (u * w + v * d) / 2, z + (v * w - u * d) / 2],
    [x + (u * w - v * d) / 2, z + (v * w + u * d) / 2],
    [x - (u * w + v * d) / 2, z - (v * w - u * d) / 2],
  ],
  h,
]

// Street furniture as distance along the road and offset.
export const lamps = [line(4.9, 7), line(41.5, 6.8), line(62.8, 6.1), line(88.6, 5.9)].flat()
export const eastLamps = [line(22.1, -4.9), line(56, -5), line(84, -5.1)].flat()
export const signals = line(-6.3, 6.3, -11, -4.05, 109.4, 5.6, 113.6, -4.8)
export const shelter = on(66, 8.25)
export const pillarBox: Vec2 = [859.5, 839]
export const phoneBox: Vec2 = [850.1, 857.7]
export const lantern: Vec2 = [848.3, 857.8]

export const steps: Vec2[] = [
  [835.5, 830.35],
  [846.7, 851.25],
]
export const ramp: Vec2[] = [
  [843, 853.9],
  [846.7, 851.95],
]
/** Raised lawn in front of Charter House. The first five points carry its brick wall. */
export const lawn: Vec2[] = [
  [846.6, 858],
  [851.5, 859.6],
  [859, 872.5],
  [857.1, 875.5],
  [841, 878.2],
  [840.4, 877.3],
  [852.6, 870],
]
export const railings: Vec2[][] = [
  [[860.6, 887.9], [861.5, 886.7], [867.2, 886], on(54.5, 9.3), on(73.4, 9.3), on(73.4, 14.2)],
  [on(77.2, 14.2), on(77.2, 8.1), on(90.6, 8.1), [878.6, 924.1], [877.7, 922.2]],
]
/** Brick planter along Bateman Street. */
export const planter: Vec2[] = [
  [846.6, 926.75],
  [861.1, 925],
]
export const yardWall: Vec2[] = [
  [834.5, 891],
  [845.4, 889.6],
]
export const guard: Vec2[] = [
  [891.2, 931.6],
  [893.9, 930.8],
  [897.8, 934.8],
]
/** Beds along the north front of Bateman House, either side of the car entrance. */
export const beds: Vec2[][] = [
  [
    [886.9, 933.8],
    [876.4, 939.3],
    [869, 940.5],
  ],
  [
    [860.6, 941.9],
    [857.6, 942.4],
  ],
]
export const forecourt = line(114.6, 9.6, 117.4, 9)

/** Privet along the front gardens at Nos 57 to 63, with a gap at each path. */
export const privet: Vec2[][] = [
  [
    [856, 937.3],
    [848.5, 938.1],
  ],
  [
    [847, 938.3],
    [844.2, 938.6],
    [833.4, 940.2],
  ],
  [
    [831.8, 940.4],
    [819.2, 942.3],
  ],
  [
    [817.7, 942.5],
    [812.6, 943.2],
  ],
]
/** Low walls between the front gardens, then taller ones behind. */
export const plots: Vec2[][] = [
  [
    [843, 946.6],
    [841.9, 939.2],
  ],
  [
    [827.9, 948.9],
    [826.8, 941.4],
  ],
]
export const backs: Vec2[][] = [
  [
    [857.6, 956.6],
    [861, 973.8],
    [812, 980.8],
  ],
  [
    [843, 958.6],
    [845.6, 976],
  ],
  [
    [828.3, 960.6],
    [830.9, 978],
  ],
]
/** Railings before the terrace in Norwich Street, one length to each house. */
export const railed: Vec2[][] = [
  [
    [826.4, 890.3],
    [821.2, 891.2],
  ],
  [
    [817.8, 891.7],
    [814.9, 892.2],
  ],
  [
    [812.9, 892.6],
    [808.3, 893.4],
  ],
  [
    [806.3, 893.8],
    [803.7, 894.2],
  ],
  [
    [801.7, 894.6],
    [797.4, 895.3],
  ],
]
export const cars: [at: Vec2, paint: number][] = [
  [[858.6, 933.6], 2],
  [[852.9, 934.2], 5],
  [[847.3, 934.8], 1],
]
const close = (name: string, lines: Vec2[][], depth: number, height: number) =>
  lines.map((l, i): [string, Vec2[], number, number] => [name + i, l, depth, height])

export default {
  bounds: [796, 809, 926, 982],
  homes: ['w169855813', 'w172026952', 'w172026856', 'w172026855', 'w172026871', 'w172026943'],
  ways: ['w903246070', 'w44367576', 'w1105794250'],
  unraised: ['w903246070', 'w44367576', 'w1105794250'],
  // Norwich Street, Bateman Street, Glisson Road and Highsett
  mouths: { w4040799: 1.8, w3244947: 1.2, w4235450: 0.3, w4235429: 0.3 },
  // The wing of Three Crowns House stands over this drive, so the building blocks it.
  closed: ['w903232502'],
  trees: [
    [856.4, 871.6, 11, 9, 'Acer'],
    [844.9, 876.1, 8, 9, 'Acer'],
    [885, 917.9, 17, 12, 'Tilia'],
    [876.9, 903.9, 6.5, 5.5, 'Taxus'],
    [900, 945, 8, 6, 'Taxus'],
    [905, 956.2, 6, 5],
    [878.6, 935.4, 7.5, 3.4, 'Carpinus'],
    [869.4, 938.2, 6, 3.6],
    [857.7, 940.1, 6, 3.6],
    [814, 946.9, 6, 5],
    [822.6, 945.4, 5, 4],
    [829.3, 944.6, 6, 5],
    [836.4, 943.1, 5, 4],
    [852.9, 965, 10, 10],
    [817.9, 977, 8, 8],
  ],
  walls: [
    ['steps', steps, 1.15, 0.6],
    ['ramp', ramp, 1.3, 0.8],
    ['lawn', lawn.slice(0, 5), 0.25, 0.55],
    ...close('railings', railings, 0.1, 1.1),
    ['planter', planter, 1.5, 1.2],
    ['yard', yardWall, 0.25, 1.9],
    ['guard', guard, 0.1, 1.05],
    ...close('bed', beds, 1.1, 0.9),
    ['forecourt', forecourt, 0.8, 0.9],
    ...close('privet', privet, 0.7, 1),
    ...close('plot', plots, 0.5, 0.9),
    ...close('back', backs, 0.22, 1.8),
    ...close('railed', railed, 0.2, 1),
  ],
  solids: [
    ['lawn-east', [lawn[0], lawn[1], lawn[2], lawn[6]], 0.3],
    ['lawn-west', [[840.6, 877.7], lawn[6], lawn[2], lawn[3]], 0.3],
    block('shelter', shelter, 4, 1.4, 2.4),
    block('phone', phoneBox, 0.95, 0.95, 2.4),
    block('post', pillarBox, 0.46, 0.46, 1.6),
    block('lantern', lantern, 0.3, 0.3, 3),
    ...[...lamps, ...eastLamps].map((p, i) => block('lamp-' + i, p, 0.2, 0.2, 9)),
    ...cars.map(([p], i) => block('car-' + i, p, 4.3, 1.8, 1.45, -0.9945, 0.1042)),
  ],
} satisfies PlacePlan
