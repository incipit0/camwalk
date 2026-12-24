import { terrainHeight } from '@camwalk/shared'
import type { Elevation } from '../blocks/types'
import type { wallProfile } from '../foundations'
import { walkHeight } from '../walkHeight'

export type StreetElevation = Elevation & {
  ground?: ReturnType<typeof groundFloor>
  /** Reuse this opening plan with modelled glazing on all returns. */
  joinery?: boolean
}

// Keep the upper storeys and lintels level. Only shorten a ground-floor
// light where the hill would reach its sill. Set out the sill in whole
// masonry courses so adjacent windows take small, regular steps.
export function groundFloor(
  { x, z, yaw }: Elevation,
  level: number,
  profile: ReturnType<typeof wallProfile>,
  minimumRelief = 0.25
) {
  const { low, high, base } = profile
  // Include the reference floor in the range. A short downhill return
  // can meet a steep wall even when its own centre is near the floor.
  // Door thresholds also meet raised pavements on nearly flat land.
  if (high - low < minimumRelief) return
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const grade = (u: number) => terrainHeight(x + c * u + s * 0.16, z - s * u + c * 0.16) - level
  return {
    // Extend the projecting course down to the same footing as the shell.
    plinth: base,
    low,
    threshold(u: number) {
      return walkHeight(x + c * u + s * 0.25, z - s * u + c * 0.25) - level
    },
    sill(u: number, width: number) {
      const d = width / 2 + 0.12
      const rise = Math.max(grade(u - d), grade(u), grade(u + d))
      return Math.ceil((rise + 0.37) / 0.075) * 0.075
    },
  }
}
