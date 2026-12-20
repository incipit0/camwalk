import { Frustum, Matrix4, PerspectiveCamera, Sphere, type Camera } from 'three'
import { city } from '../geo'

export const river = city.water.filter((f) => f.tags.name === 'River Cam' || f.tags.name === 'Mill Pond')
export const mirrorDistance = 75
export const mirrorLevel = -0.011

// A bend in the Cam crosses x = 0. Bound the actual bank edges in
// short north–south strips, including the closing edge of each outline.
// At each strip the closest possible Z gap limits the remaining X reach.
const strip = 16
const stripAt = (z: number) => Math.floor(z / strip) * strip
const banks = new Map<number, { west: number; east: number }>()
for (const { points } of river) {
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i]
    const [u, v] = points[i ? i - 1 : points.length - 1]
    const north = Math.min(z, v),
      south = Math.max(z, v)
    for (let at = stripAt(north - mirrorDistance); at <= south + mirrorDistance; at += strip) {
      const gap = Math.max(0, north - at - strip, at - south)
      const reach = Math.sqrt(Math.max(0, mirrorDistance ** 2 - gap ** 2))
      const west = Math.min(x, u) - reach,
        east = Math.max(x, u) + reach
      const bank = banks.get(at)
      if (bank) {
        bank.west = Math.min(bank.west, west)
        bank.east = Math.max(bank.east, east)
      } else banks.set(at, { west, east })
    }
  }
}

// Walkers, birds and the mirror share this conservative check. Only the
// mirror needs the exact distance to hundreds of bank segments.
export function nearRiver(camera: Camera) {
  if (!(camera instanceof PerspectiveCamera)) return false
  const { x, z } = camera.position
  const bank = banks.get(stripAt(z))
  return !!bank && x >= bank.west && x <= bank.east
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
