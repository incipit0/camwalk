import { MathUtils, type Object3D } from 'three'
import type { Pose } from '@camwalk/shared'
import { anchorSteps } from './bridgeProfile'

type Legs = { hip: Object3D[]; knee: Object3D[] }

// The capsule uses one continuous incline. Keep it, the eyes and the
// network pose there. Shorten the visible stride to fit the stone steps.
export function fitStairFeet(
  legs: Legs,
  { x, y, z, seated, punt }: Pose,
  facing: number,
  walk: number,
  motion: number
) {
  if (seated || punt) return
  const { heightAt, rise, foot, run, climbYaw, treads, nosing } = anchorSteps
  const h = heightAt(x, z)
  if (h === undefined) return
  // Blend at both ends. The bottom of the capsule rests about 73 mm
  // above the ramp. As a jump leaves this support release the legs.
  const weight = MathUtils.smoothstep(Math.min(h - foot, rise - h, 0.27 - Math.abs(y - h)), 0, 0.16)
  if (!weight) return
  const along = Math.cos(climbYaw - facing)
  const across = Math.sin(climbYaw - facing)
  const up = (1 + along) / 2
  const slope = (rise - foot) / run
  const thigh = 0.16 + 0.1 * up
  const shin = -0.1 - 0.31 * up
  // As the walk stops, ease the rounded sole onto its tread. Project
  // the oval from shoe() onto the flight. One smooth wave per nosing
  // avoids snapping by an entire riser when turning in place.
  const rest = Math.max(0, 1 - 4 * motion)
  let contact = 0
  if (rest) {
    const offset = -0.36 * Math.sin(thigh) - 0.417 * Math.sin(shin) - 0.055 * Math.cos(shin)
    const reach = Math.hypot(0.096 * across, 0.162 * along * Math.cos(shin), 0.043 * along * Math.sin(shin))
    contact = (rise - h) / slope + along * offset - reach - nosing / 2
  }
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1
    const hip = legs.hip[i]
    const knee = legs.knee[i]
    const d = hip.position.x * across
    const lip = rest && rest * (0.02 + 0.048 * Math.sin((2 * Math.PI * treads * (contact + d)) / run))
    hip.position.y += weight * (0.016 + 0.04 * up * up - lip - slope * d)
    hip.rotation.x = MathUtils.lerp(hip.rotation.x, thigh + 0.17 * walk * side, weight)
    knee.rotation.x = MathUtils.lerp(knee.rotation.x, shin + 0.09 * walk * side, weight)
    knee.position.y = hip.position.y - 0.36 * Math.cos(hip.rotation.x)
    knee.position.z = -0.36 * Math.sin(hip.rotation.x)
  }
}
