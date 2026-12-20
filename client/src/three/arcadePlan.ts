import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../geo'

// The main St Andrew’s Street entrance is a vertex of w273015950, on
// the pedestrian spur. Work along the adjacent 17.42 m shop elevation.
export const arcadeDoor: Vec2 = [358.36, -24.06]
export const arcadeYaw = Math.atan2(15.23, -8.45)
export const arcadePoint = (u: number, d: number): Vec2 => [
  arcadeDoor[0] + u * Math.cos(arcadeYaw) + d * Math.sin(arcadeYaw),
  arcadeDoor[1] - u * Math.sin(arcadeYaw) + d * Math.cos(arcadeYaw),
]
// The St Tibb's Row splitter projects into the street past the closed
// gates. Keep its nose and signpost on the same axis as the service bays.
export const arcadeGarage = {
  mouth: [299.49, 29.99] as Vec2,
  yaw: Math.atan2(4.49, 6.41),
  left: -1.617,
  right: 3.291,
}
export function garagePoint(u: number, v: number): Vec2 {
  const { mouth, yaw } = arcadeGarage
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  return [mouth[0] + u * cos + v * sin, mouth[1] - u * sin + v * cos]
}
export const garageSplitter = { u: (arcadeGarage.left + arcadeGarage.right) / 2, v: 0.179, r: 0.267 }

// Open the stone entrance as far as the glazed doors. Leave the mall
// interior closed and preserve the St Tibb's Row service entrance.
export const lobbyWidth = 3.61
export const lobbyDepth = 6.65
// The entrance shares a cornice with the retained shopfront. Take its
// datum on St Andrew’s Street, above the much lower service road.
export const arcadeShop: Vec2 = [13.689, -0.15]
export const arcadeFrontLevel = () => terrainHeight(...arcadePoint(...arcadeShop))
export const arcadeSoffit = 3.69
export const arcadeLip = 0.245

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
