import R from '@dimforge/rapier3d-compat'
import { cityCollision } from '../../client/src/three/CitySurface'
import { collegeGeometry } from '../../client/src/three/Pembroke'
import { gate, collegeYaw } from '../../client/src/three/pembrokePlan'

// Both audits need the same fixed terrain, bridge decks and walkways as play.
// Pembroke stores absolute heights but uses gate-relative plan coordinates.
export function attachWalkSurfaces(world: R.World) {
  cityCollision().attach(world, R)
  const college = collegeGeometry()
  world.createCollider(
    R.ColliderDesc.trimesh(
      Float32Array.from(college.getAttribute('position').array),
      Uint32Array.from(college.index!.array)
    )
      .setTranslation(gate[0], 0, gate[1])
      .setRotation({ x: 0, y: Math.sin(collegeYaw / 2), z: 0, w: Math.cos(collegeYaw / 2) })
  )
  college.dispose()
}
