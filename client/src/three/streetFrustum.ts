import { Frustum, Matrix4, PerspectiveCamera, Sphere, type Camera } from 'three'
import { city } from '../geo'

export const river = city.water.filter((f) => f.tags.name === 'River Cam' || f.tags.name === 'Mill Pond')
export const mirrorDistance = 75
export const mirrorLevel = -0.011
const banks = river.map(({ points }) => {
  const x = points.map(([x]) => x)
  const z = points.map(([, z]) => z)
  return {
    west: Math.min(...x) - mirrorDistance,
    east: Math.max(...x) + mirrorDistance,
    north: Math.min(...z) - mirrorDistance,
    south: Math.max(...z) + mirrorDistance,
  }
})

// Cheap, conservative bounds shared by the walkers, birds and mirror pass.
// Only the mirror needs the exact distance to hundreds of bank segments.
export function nearRiver(camera: Camera) {
  const { x, z } = camera.position
  if (x >= 0 || !(camera instanceof PerspectiveCamera)) return false
  for (const b of banks) if (x >= b.west && x <= b.east && z >= b.north && z <= b.south) return true
  return false
}

// Reflector changes the depth planes to clip against the water. Keep the
// four shared sides near the river, independent of when River updates.
export class StreetFrustum extends Frustum {
  private readonly projection = new Matrix4()
  private readonly image = new Sphere()
  private mirror = false

  update(camera: Camera) {
    this.setFromProjectionMatrix(
      this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    )
    this.mirror = nearRiver(camera)
    if (this.mirror) {
      this.planes[4].constant = this.planes[5].constant = Infinity
    }
  }

  override intersectsSphere(body: Sphere) {
    if (super.intersectsSphere(body)) return true
    if (!this.mirror) return false
    // A high bank or bridge can be out of frame while its reflection
    // remains visible. Mirror the bounds only on a miss, without allocating.
    this.image.copy(body).center.y = 2 * mirrorLevel - body.center.y
    return super.intersectsSphere(this.image)
  }
}
