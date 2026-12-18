import { Frustum, Matrix4, PerspectiveCamera, type Camera } from 'three'
import { city } from '../geo'

export const river = city.water.filter((f) => f.tags.name === 'River Cam' || f.tags.name === 'Mill Pond')
export const mirrorDistance = 75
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

// A body and its reflection across the Cam fit in the same sphere centred at
// pavement level. Reflector swaps left and right and changes the depth planes
// to clip against the water. Keep the four shared sides where the mirror can
// run, independent of when River updates its visibility in the frame.
export class StreetFrustum extends Frustum {
  private readonly projection = new Matrix4()

  update(camera: Camera) {
    this.setFromProjectionMatrix(
      this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    )
    if (nearRiver(camera)) {
      this.planes[4].constant = this.planes[5].constant = Infinity
    }
  }
}
