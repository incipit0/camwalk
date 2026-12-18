import * as T from 'three'
import type { Vec2 } from '../geo'

// A single-channel, city-wide map of sheltered edges. Streets and paths
// share this so dirt gathers along the actual gutters and wall bases even
// when UVs are rotated or a road is split across several OSM ways.
// 2048² × 1 byte. Derive it once from the same geometry as the street.
export const shelter: { value: T.DataTexture | null } = { value: null }

export function makeShelter(paint: (line: (a: Vec2, b: Vec2, radius: number, weight: number) => void) => void) {
  if (shelter.value) return
  const n = 2048,
    pixels = n / 840
  const data = new Uint8Array(n * n)
  paint(([x, z], [u, v], radius, weight) => {
    const px = (x + 450) * pixels - 0.5,
      pz = (z + 450) * pixels - 0.5
    const dx = (u - x) * pixels,
      dz = (v - z) * pixels
    // The strongest stamp at a pixel is the nearest half-pixel sample.
    // Project onto the segment and round to the original discrete step,
    // including both endpoints. A point obstacle uses step zero.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) * 2))
    const project = steps / (dx * dx + dz * dz || 1)
    const r = Math.max(1.32, radius * pixels),
      scale = 1 / (r * r)
    const x0 = Math.max(0, Math.ceil(px + Math.min(0, dx) - r)),
      x1 = Math.min(n - 1, Math.floor(px + Math.max(0, dx) + r))
    const z0 = Math.max(0, Math.ceil(pz + Math.min(0, dz) - r)),
      z1 = Math.min(n - 1, Math.floor(pz + Math.max(0, dz) + r))
    // A stamp can only reach rows within r of its centre. Clip each
    // scanline to that strip to avoid scanning a long diagonal's whole box.
    const slope = Math.abs(dz) > r ? dx / dz : 0
    const reach = slope ? r * (1 + Math.abs(slope)) : Infinity
    for (let j = z0; j <= z1; j++) {
      const centre = px + (j - pz) * slope
      const left = Math.max(x0, Math.ceil(centre - reach)),
        right = Math.min(x1, Math.floor(centre + reach))
      for (let h = left; h <= right; h++) {
        const k = j * n + h
        if (data[k] >= weight) continue
        const i = Math.max(0, Math.min(steps, Math.round(((h - px) * dx + (j - pz) * dz) * project)))
        const a = px + (dx * i) / steps,
          b = pz + (dz * i) / steps
        const d2 = ((a - h) ** 2 + (b - j) ** 2) * scale
        if (d2 >= 1) continue
        const t = 1 - d2
        data[k] = Math.max(data[k], weight * (t * t * t))
      }
    }
  })
  const map = new T.DataTexture(data, n, n, T.RedFormat)
  map.userData.shared = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  shelter.value = map
}
