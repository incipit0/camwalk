import type { Vec2 } from '../../geo'

// West side of Hills Road. The ends of the curved footway w148114002
// meet the college boundary 12.83 m apart. Keep both ends and the
// driveway w4235900 clear. Wall setbacks and tree spacings are estimates.
const origin: Vec2 = [1416.035, 2072.735]
const yaw = Math.atan2(11.97, -4.61)
const at = (u: number, d: number): Vec2 => [
  origin[0] + u * Math.cos(yaw) + d * Math.sin(yaw),
  origin[1] - u * Math.sin(yaw) + d * Math.cos(yaw),
]

// Share the same runs between the visual model, walking grid and Rapier
// without importing the deferred building pack at startup.
export const homertonRails = [
  [-47, -8.1],
  [-4.7, 4.7],
  [8.1, 12.4],
  [19, 48],
].map(([a, b], i) => {
  const sign = a < 0 && b > 0
  const d = sign ? -1.28 : -0.35
  const front = sign ? d + 0.47 : d + 0.16
  return {
    id: 'homerton-rail-' + i,
    tags: {},
    points: [at(a, front), at(a, d - 0.16), at(b, d - 0.16), at(b, front)],
    height: 1.45,
    centre: at((a + b) / 2, d),
    yaw,
    width: b - a,
    sign,
  }
})

export const homertonLimes = [-43, -32, -21, -10.8, 10, 21, 33, 45].map((u) => at(u, -2.8))
