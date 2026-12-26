import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Stanley Road w1113762770, from Oyster Row to Riverside. Metres along
// each straight, then to the right. The back of the pavement is at 4.43 m.
const road: Vec2[] = [
  [1932, -1079.1],
  [1867.9, -1136.2],
  [1847.1, -1155.8],
  [1829.2, -1171.5],
]
const sections = road.slice(1).map(([a, b], i) => {
  const [x, z] = road[i],
    yaw = Math.atan2(z - b, a - x),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, v: number): Vec2 => [x + c * u + s * v, z - s * u + c * v]
  return { at, yaw }
})
const { at } = sections[0]

// Regatta Court, w137334537. The September 2020 view from Stanley Road
// shows the hedge on the pavement edge. EA TL4555 P_10771 (11 Dec 2019)
// has returns around 2.5 m by the path, falling to 1.3 m beyond the drive.
// Estimate the lower stretches under tree cover and the depth of the hedge.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
// https://www.google.com/maps/@?api=1&map_action=pano&pano=gJDy7QihxjRzqvU_NMtaBw&heading=311.72
const walls: NonNullable<PlacePlan['walls']> = [
  ['corner', [at(7.75, 5.67), at(9.1, 5.24), at(14.86, 5.16), at(16.2, 5.62)], 1.08, 1.76],
  ['low', [at(17.8, 5.24), at(20.6, 5.02), at(23.9, 5.4)], 0.86, 1.24],
  ['green', [at(27.54, 5.6), at(29.78, 5.19), at(38.9, 5.25), at(40.58, 5.94), at(41.86, 5.94)], 1.16, 1.74],
  // Turn the two ends back from the concrete path w137334532.
  ['path', [at(41.8, 5.94), at(42.29, 5.94), at(43.36, 5.2), at(48.94, 5.15), at(49.6, 5.72)], 1.12, 2.38],
  ['island', [at(52.72, 5.61), at(53.17, 5.12), at(54.88, 5.17), at(55.76, 5.87)], 0.98, 1.93],
  // Beyond w120447074 the privet and side wall of w137334541 start at 69 m.
  ['drive', [at(62.84, 5.95), at(64.34, 5.16), at(68.94, 5.04)], 0.94, 1.33],
]

// Keep the five estimated lamp stations. Set the slim columns 20 cm
// behind the kerb so the path is clear along the hedge and the parked cars.
export const lamps = [
  [0, 19, 3.15],
  [0, 47, -3.15],
  [0, 70, 3.15],
  [1, 19, -3.15],
  [2, 12, 3.15],
].map(([i, u, v]) => {
  const { at, yaw } = sections[i]
  const base: [Vec2, Vec2, Vec2, Vec2] = [
    at(u - 0.1, v - 0.1),
    at(u - 0.1, v + 0.1),
    at(u + 0.1, v + 0.1),
    at(u + 0.1, v - 0.1),
  ]
  return { point: at(u, v), yaw: yaw + (v > 0 ? Math.PI : 0), base }
})

export default {
  bounds: [1839, -1167, 1931, -1087],
  walls,
  solids: lamps.map(({ base }, i): NonNullable<PlacePlan['solids']>[number] => ['lamp-' + i, base, 3]),
} satisfies PlacePlan
