import type { Vec2 } from '../geo'

// The main St Andrew’s Street entrance is a vertex of w273015950, on
// the pedestrian spur. Work along the adjacent 17.42 m shop elevation.
export const arcadeDoor: Vec2 = [358.36, -24.06]
export const arcadeYaw = Math.atan2(15.23, -8.45)
export const arcadePoint = (u: number, d: number): Vec2 => [
  arcadeDoor[0] + u * Math.cos(arcadeYaw) + d * Math.sin(arcadeYaw),
  arcadeDoor[1] - u * Math.sin(arcadeYaw) + d * Math.cos(arcadeYaw),
]
// Open the stone entrance as far as the glazed doors. Leave the mall
// interior closed and preserve the St Tibb's Row service entrance.
export const lobbyWidth = 3.61
export const lobbyDepth = 6.65
export function arcadeEntrance(points: Vec2[]) {
  const i = points.findIndex(([x, z]) => x === arcadeDoor[0] && z === arcadeDoor[1])
  if (i < 0) return points
  return [
    ...points.slice(0, i),
    arcadePoint(lobbyWidth, 0),
    arcadePoint(lobbyWidth, -lobbyDepth),
    arcadePoint(-lobbyWidth, -lobbyDepth),
    arcadePoint(-lobbyWidth, 0),
    ...points.slice(i + 1),
  ]
}
