import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// 175 and 189 Hills Road. U runs south along each front, V east to
// the garden. OSM 16 December 2026 edge 7 of each outline fixes the
// frames. The gate widths, wall runs, bays and stack depths are estimates.
function at(x: number, z: number, dx: number, dz: number) {
  const length = Math.hypot(dx, dz)
  return (u: number, v: number): Vec2 => [x + (u * dx + v * dz) / length, z + (u * dz - v * dx) / length]
}
export const rathmore = at(1351.4, 1831.9, 3.5, 9.3)
export const hartington = at(1394.4, 1928.7, 2.6, 7)
const a = rathmore,
  b = hartington
export const northWall = [a(-0.45, -7.04), a(13.93, -7.04), a(15.1, -5.77), a(15.1, 5.35)]
export const northHedge = [a(15.1, 7.51), a(15.1, 20.18)]
export const southWall = [b(-2.41, -11.58), b(0.39, -11.58)]
export const southHedge = [b(2.62, -11.57), b(13.76, -11.57), b(15.06, -10.19), b(15.06, 16.72)]
type Solid = NonNullable<PlacePlan['solids']>[number]
const bay = (name: string, p: typeof a, l: number, r: number, f: number, k: number, h: number): Solid => [
  name,
  [p(l, f), p(r, f), p(r, k), p(l, k)],
  h,
]
export default {
  bounds: [1343, 1832, 1417, 1948],
  homes: ['w172139887', 'w172152133'],
  walls: [
    ['rathmore-wall', northWall, 0.23, 0.86],
    ['rathmore-hedge', northHedge, 0.51, 1.46],
    ['hartington-wall', southWall, 0.23, 0.91],
    ['hartington-hedge', southHedge, 0.55, 1.36],
  ],
  solids: [
    bay('rathmore-bay', a, 0.66, 4.7, -1.06, 0.04, 7.55),
    bay('rathmore-stack', a, 9.9, 10.53, 8.34, 10.05, 10.67),
    bay('turret-front', a, 8.19, 9.65, -0.8, 0.12, 7.89),
    ['turret-corner', [a(9.65, -0.8), a(10.71, 0.25), a(10.71, 1.73), a(9.34, 0.86)], 7.89],
    ['turret-left', [a(7.25, 0.13), a(8.19, -0.8), a(8.19, 0.12), a(7.25, 0.21)], 7.89],
    ['turret-return', [a(9.86, 0.55), a(10.71, 1.1), a(10.71, 1.73), a(9.86, 2.58)], 7.89],
    ['hartington-bay', [b(3.04, 0), b(3.89, -1.05), b(5.87, -1.05), b(6.72, 0)], 7.36],
    ['hartington-return', [b(7.49, 2.82), b(8.56, 3.68), b(8.56, 5.68), b(7.53, 6.54)], 3.46],
  ],
} satisfies PlacePlan
