import { landingHeight, terrainHeight, type Pose } from '@camwalk/shared'
import { anchorSteps, camDeckHeight } from './bridgeProfile'
import { pavementLift } from './pavementHeight'
import { pembrokeLift } from './pembrokePlan'
import { regionalDeckHeight } from './regional/bridgeDecks'
import { axisHeight } from './motor'
import { southApronHeight } from './southLanding'

// Absolute metres above the Cam. A bridge replaces the terrain beneath
// it. Keep painted road markings and the like as small local offsets.
// A map pin defaults to the upper level. For a known pose, check
// clearance. Vehicles and cycles can also identify their mapped route.
export function regionalFloor(x: number, z: number, feet?: number, route?: ReadonlySet<string>) {
  return regionalDeckHeight(x, z, feet === undefined ? undefined : feet + 2 * axisHeight, route)
}
export function roadDeckHeight(x: number, z: number, route?: ReadonlySet<string>, feet?: number) {
  return regionalFloor(x, z, feet, route) ?? camDeckHeight(x, z)
}

export function roadHeight(x: number, z: number, feet?: number) {
  return roadDeckHeight(x, z, undefined, feet) ?? terrainHeight(x, z)
}

// The same support surfaces as CitySurface, without a physics query.
// The stairs overlap the edge of both the pavement and the landing.
export function walkHeight(x: number, z: number, feet?: number) {
  return (
    anchorSteps.heightAt(x, z) ??
    landingHeight(x, z) ??
    regionalFloor(x, z, feet) ??
    (camDeckHeight(x, z) ?? southApronHeight(x, z, terrainHeight(x, z))) +
      Math.max(pavementLift(x, z), pembrokeLift(x, z))
  )
}

// Shared spawns include the terrain and bridges. A raised pavement can
// still be a few centimetres higher than the bare surface at that slot.
export function initialHeight(p: Pose) {
  return p.punt || p.seated ? p.y : Math.max(p.y, walkHeight(p.x, p.z, p.y))
}
