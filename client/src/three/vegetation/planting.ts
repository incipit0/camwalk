import { terrainHeight } from '@camwalk/shared'
import { inCam } from '../terrainMesh'

// The open cylinder flares to about twice the nominal trunk radius. Bury
// the downhill edge and allow for its tilted cross-section. Only the foot
// changes so a slope does not move the surveyed crown or its branches.
export function trunkFoot(x: number, z: number, radius: number, lean: number) {
  const r = radius * 2
  return (
    Math.min(
      terrainHeight(x, z),
      terrainHeight(x - r, z),
      terrainHeight(x + r, z),
      terrainHeight(x, z - r),
      terrainHeight(x, z + r)
    ) -
    0.125 -
    r * lean
  )
}

export function willowClearance(id: string, x: number, z: number) {
  if (inCam(x, z)) return 0.3
  // Leave space for a third-person camera on the path to the memorial.
  return terrainHeight(x, z) + (id === 't1836' && x < -249.4 ? 4.2 : 0.3)
}
