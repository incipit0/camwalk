import type { Pose } from '@camwalk/shared'
import { roadDeckHeight } from '../walkHeight'

// The live listener is a player pose. A spectator can be a camera instead.
export type StreetObserver = { x: number; z: number; y?: number; punt?: Pose['punt'] }

/** A walker on the bridge and one on the road below block different lanes. */
export function onStreet(walker: StreetObserver, route?: ReadonlySet<string>) {
  if (walker.punt) return false
  if (walker.y === undefined) return true
  const deck = roadDeckHeight(walker.x, walker.z)
  if (deck === undefined) return true
  const above = walker.y >= deck - 0.5
  return route && roadDeckHeight(walker.x, walker.z, route) === undefined ? !above : above
}
