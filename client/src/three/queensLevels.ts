import { walkHeight } from './walkHeight'

// One footprint covers the two wings. The Lodge's river ridge is about
// 12.55 m above the Cam in the 1 m DSM. With the 3.40 m roof and a 2.22 m
// bridge sill this puts the river eave ~0.8 m below Cloister Court's.
export const courtEave = 7.771
export const riverDrop = 0.8

// The President’s Lodge keeps its arcade level as the lawn climbs from
// the bridge to the paved path. Distances run uphill along the wall.
export const arcade = { x: -158.35, z: 178.52, yaw: 0.37724 }
const { x, z, yaw } = arcade
const c = Math.cos(yaw),
  s = Math.sin(yaw)
function lawn(u: number) {
  return walkHeight(x + c * u + s * 0.35, z - s * u + c * 0.35)
}

export function courtBay(u: number, door: boolean, level?: number) {
  if (level === undefined) return { course: 0.148, lift: 0 }
  const step = lawn(u) - level
  // Cap the doorway under the brick arch. Keep 40 cm clear beneath
  // the uphill edge of each window sill without lifting the lintel.
  const fit = door ? { step, plinth: 0, head: Math.min(2.31, 2.37 - step) } : undefined
  const lift = door ? 0 : Math.max(0, lawn(u + 0.6) - level + 0.4 - 0.653)
  return { course: step + (door ? 0.06 : 0.148), fit, lift }
}
