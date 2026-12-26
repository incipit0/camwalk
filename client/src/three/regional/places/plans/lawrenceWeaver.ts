import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Distances along the straights in the December 2026 map, then right.
// w155192041 points south. The rest run towards Darwin Green Plaza.
function line([x, z]: Vec2, [a, b]: Vec2) {
  const yaw = Math.atan2(z - b, a - x)
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, v: number): Vec2 => [x + u * c + v * s, z - u * s + v * c]
  return { at, yaw }
}
const approach = line([-1390.7, -2171.3], [-1431.1, -2122])
const gate = line([-1390.7, -2171.3], [-1383.7, -2179.9])
const field = line([-1383.7, -2179.9], [-1323.8, -2247.6])
const darwin = line([-1312.4, -2257.2], [-1278.2, -2277.8])
const randal = line([-1278.2, -2277.8], [-1248.7, -2301.2])
const plaza = line([-1231.5, -2315.5], [-1184.9, -2354.1])

// Low beds and young trees at the campus entrance in April 2026. Leave
// the two paths w993665355 and w261889886 open, then turn back on either
// side of w777140723. The planting and lamp positions, heights, species
// and limits of the railings are estimates.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=rN2Sgfs_130lhO_CMPydUQ&heading=41.5
// Two timber rails north of Galton Road, October 2024.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=FD4JP_Yq_IRdYdOjtwyqzw&heading=50.27
const walls: NonNullable<PlacePlan['walls']> = [
  ['court', [approach.at(18, -7.6), approach.at(20, -6.8), approach.at(26, -6.8)], 1.17, 0.78],
  ['beds', [approach.at(6.4, 6.78), gate.at(0, -6.78), gate.at(5, -6.78), gate.at(6.8, -8.1)], 1.15, 0.72],
  ['drive', [field.at(3.7, -8.7), field.at(5.4, -6.85), field.at(16.9, -6.85)], 1.21, 0.84],
  ['field', [field.at(2.7, 8.65), field.at(74, 8.65)], 0.13, 1.12],
  ['timber', [plaza.at(1, -5.6), plaza.at(43, -5.6)], 0.19, 1.18],
]

const trees: NonNullable<PlacePlan['trees']> = [
  [...approach.at(44.8, -7.15), 5.3, 2.9],
  [...approach.at(16.1, -7.3), 5.8, 3.3],
  [...gate.at(0.8, -8.2), 5.8, 3.6],
  [...field.at(10, -8.3), 5.1, 3.2],
  [...field.at(13.3, 7.05), 5.5, 3.3],
  [...field.at(36.4, 7.05), 5.7, 3.6],
  [...field.at(53.3, 7.05), 5.2, 3.1],
  [...field.at(71.05, 7.05), 5.6, 3.6],
  [...field.at(37.4, -7.45), 4.8, 2.9],
  [...field.at(56, -7.6), 5.2, 3.2],
  [...field.at(69.2, -7.43), 5.4, 3.1],
  [...darwin.at(12.15, 6.64), 4.3, 2.65],
  [...randal.at(8.55, 7.03), 5.6, 3.2],
  [...randal.at(22.5, 6.93), 5.1, 2.9],
]

// Keep columns behind the pavement so they leave the full 1.48 m clear.
function lamp({ at, yaw }: ReturnType<typeof line>, u: number, v: number) {
  const base: [Vec2, Vec2, Vec2, Vec2] = [
    at(u - 0.1, v - 0.1),
    at(u - 0.1, v + 0.1),
    at(u + 0.1, v + 0.1),
    at(u + 0.1, v - 0.1),
  ]
  return { point: at(u, v), yaw: yaw + (v > 0 ? Math.PI : 0), base }
}
export const lamps = [
  lamp(approach, 37.3, -6.15),
  lamp(gate, 4.8, 6.17),
  lamp(field, 42.1, -6.14),
  lamp(field, 81, 6.17),
  lamp(darwin, 27.7, -6.15),
  lamp(randal, 27, 6.13),
  lamp(plaza, 10, -4.83),
  lamp(plaza, 45.6, -4.83),
]

export default {
  ways: ['w155192041', 'w656658121', 'w999743746', 'w999743747'],
  bounds: [-1411, -2349, -1198, -2138],
  trees,
  walls,
  solids: lamps.map(({ base }, i): NonNullable<PlacePlan['solids']>[number] => ['lamp-' + i, base, 3]),
} satisfies PlacePlan
