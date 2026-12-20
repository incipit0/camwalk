import type { Elevation } from './blocks/types'
import { buildingLevel, wallProfile } from './foundations'
import type { Kit } from './kit'
import { groundFloor } from './regional/groundFloor'
import { walkHeight } from './walkHeight'

// Bespoke bays often project beyond the mapped wall to a raised footway.
// Measure in wall space and keep loose building exports on their own floor.
export function streetThreshold(
  k: Kit,
  id: string,
  { x, z, yaw }: Pick<Elevation, 'x' | 'z' | 'yaw'>,
  u: number,
  depth = 0.25
) {
  if (k.scope !== 'district') return 0
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return walkHeight(x + u * c + depth * s, z - u * s + depth * c) - buildingLevel(id)
}

export const doorWidth = (width: number, college: boolean) => Math.min(width - 0.38, college ? 2.15 : 1.23)

// Keep the floor bands level on either side of a doorway, even where
// the entrance drops below the plinth or rises through the first band.
export function coreFrontage(
  k: Kit,
  face: Elevation,
  level: number,
  axis: number | undefined,
  width: number,
  college: boolean
) {
  if (k.scope !== 'district') return
  // A raised footway can meet an otherwise level wall. Always check the
  // door. Away from openings one masonry course is a useful tolerance.
  const profile = wallProfile(face.a, face.b, level, 0)
  const ground = groundFloor(face, level, profile, axis === undefined ? 0.075 : 0)
  if (!ground) return
  // The stone projects 215 mm beyond each side of the door. Keep a
  // narrow lip at the uphill end of a wide threshold on a steep street.
  const edge = doorWidth(width, college) / 2 + 0.215
  const step =
    axis === undefined
      ? 0
      : Math.max(
          ground.threshold(axis),
          ground.threshold(axis - edge) - 0.08,
          ground.threshold(axis + edge) - 0.08
        )
  const crown = step + (college ? 3.07 : 2.54)
  const jamb = doorWidth(width, college) / 2 + 0.174
  return {
    step,
    plinth: ground.plinth,
    outlet(u: number) {
      return Math.min(face.h - 0.6, ground.threshold(u) - 0.025)
    },
    sill(u: number, w: number, overDoor: boolean) {
      return overDoor ? crown + 0.18 : ground.sill(u, w)
    },
    band(y: number, z: number, h: number, d: number, tint: string) {
      if (axis === undefined || y - h / 2 >= crown || y + h / 2 <= step) {
        k.box(0, y, z, face.w, h, d, tint)
        return
      }
      const half = face.w / 2
      const left = axis - jamb,
        right = axis + jamb
      if (left > -half) k.box((left - half) / 2, y, z, left + half, h, d, tint)
      if (right < half) k.box((right + half) / 2, y, z, half - right, h, d, tint)
    },
  }
}
