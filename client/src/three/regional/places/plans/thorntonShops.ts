import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Metres along wall 6 of w171572753, from No. 8 to No. 2, then outward
// across the forecourt towards the road. The opposite way leads to the yard.
const dx = -0.70179707,
  dz = 0.71237692
export const yaw = Math.atan2(-dz, dx)
export const at = (u: number, v: number): Vec2 => [-1626.9 + u * dx - v * dz, -2579.3 + u * dz + v * dx]
export const bayLine = (i: number) => 3.18 + i * 2.57
export const cars = [
  { centre: at(bayLine(1.5), 5.96), yaw: yaw + Math.PI, paint: 4, scale: 0.96, height: 1 },
  { centre: at(bayLine(5.5), 5.84), yaw, paint: 3, scale: 0.93, height: 1.02 },
]
export const stands = [22.42, 23.54, 24.66]
export const box: Vec2 = [-1647.99, -2576.42]

type Ring = [Vec2, Vec2, Vec2, Vec2]
const outline = ([x, z]: Vec2, wide: number, deep: number): Ring => {
  const corner = (s: number, t: number): Vec2 => [
    x + (dx * s * wide - dz * t * deep) / 2,
    z + (dz * s * wide + dx * t * deep) / 2,
  ]
  return [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]
}
export default {
  bounds: [-1655, -2594, -1618, -2535],
  solids: [
    ['post-box', outline(box, 0.48, 0.48), 1.52],
    ['cycles', outline(at(23.54, 3.79), 2.52, 1.76), 1.06],
    ...cars.map(({ centre, scale }, i): [string, Ring, number] => [
      'car-' + i,
      outline(centre, 1.79, 4.4 * scale),
      1.45,
    ]),
  ],
} satisfies PlacePlan
