import { cityBounds } from '@camwalk/shared'
import { city } from '../geo'
import type { Kit } from './kit'

// Clipping a city-wide triangle at eye level can put it in front of
// nearby paving in the depth buffer. Kit batches these smaller faces
// by material and projects continuous UVs in world metres.
const span = 192

export function groundBase(k: Pick<Kit, 'tri'>) {
  // Extend grass beyond the playable boundary. Keep the stone infill
  // strictly inside the original central survey.
  const { west, north, east, south } = cityBounds
  const [[x, z], [u, v]] = city.bounds
  for (const [left, back, right, forward, y, base] of [
    [west - 410, north - 410, east + 410, south + 410, -0.1, 'grass:#84994d'],
    [x, z, u, v, -0.085, 'pavement:#dbd8cc'],
  ] as const) {
    for (let x0 = left; x0 < right; x0 += span) {
      const x1 = Math.min(x0 + span, right)
      for (let z0 = back; z0 < forward; z0 += span) {
        const z1 = Math.min(z0 + span, forward)
        k.tri([x0, y, z0], [x0, y, z1], [x1, y, z1], base)
        k.tri([x0, y, z0], [x1, y, z1], [x1, y, z0], base)
      }
    }
  }
}
