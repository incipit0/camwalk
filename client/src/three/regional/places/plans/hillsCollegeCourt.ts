import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// The school steps, visitor drive and walk in front of the college follow
// w346038948, w346038958 and w346038961. U runs north along the frontage
// from r2201037 vertex 31 and V out towards Hills Road.
export const yaw = Math.atan2(11.3, -4.3)
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const court = (u: number, v: number): Vec2 => [1272.1 + c * u + s * v, 1741.3 - s * u + c * v]

export const basement = [
  [court(-23.96, 0.69), court(-23.96, 1.697), court(-13.16, 1.178), court(-13.16, 0.09)],
  [court(0.54, 0.06), court(0.54, 1.187), court(3.84, 1.187), court(3.84, 0.06)],
  [court(8.25, 0.06), court(8.25, 1.187), court(11.49, 1.187), court(11.49, 0.06)],
]
export const borders = [
  [court(-23.56, 16.124), court(3.69, 16.124)],
  [court(8.66, 16.124), court(14.11, 16.124)],
]
export const piers = [court(4.03, 16.124), court(8.32, 16.124)]
export const hoops = [-42.136, -41.185, -40.234, -39.283, -38.332]
export const visitor = court(-38.37, 13.428)
export const light = court(-47.08, 6.4)
type Solid = NonNullable<PlacePlan['solids']>[number]
function post(name: string, [x, z]: Vec2, d: number, h: number): Solid {
  return [
    name,
    [
      [x - d, z - d],
      [x + d, z - d],
      [x + d, z + d],
      [x - d, z + d],
    ],
    h,
  ]
}
const tree = (u: number, v: number, h: number, w: number): [number, number, number, number] => [
  ...court(u, v),
  h,
  w,
]
export default {
  bounds: [1237, 1721, 1306, 1819],
  // OSM wood w346038937 occupies the lawn between the drive and lodge.
  // Position and size of these individual crowns are estimates.
  trees: [tree(-21.66, 9.97, 10.18, 6.76), tree(12.57, 10.905, 8.985, 5.87)],
  walls: [
    ['south-basin', basement[0], 0.059, 0.97],
    ['left-basin', basement[1], 0.059, 0.97],
    ['right-basin', basement[2], 0.059, 0.97],
    ['lawn-south', borders[0], 0.47, 0.735],
    ['lawn-north', borders[1], 0.47, 0.735],
  ],
  solids: [
    post('left-pier', piers[0], 0.228, 1.315),
    post('right-pier', piers[1], 0.228, 1.315),
    post('column', light, 0.09, 4.98),
    [
      'stands',
      [court(-42.47, -2.663), court(-37.99, -2.663), court(-37.99, -0.754), court(-42.47, -0.754)],
      1.06,
    ],
    ['car', [court(-39.29, 11.395), court(-37.45, 11.395), court(-37.45, 15.461), court(-39.29, 15.461)], 1.43],
  ],
} satisfies PlacePlan
