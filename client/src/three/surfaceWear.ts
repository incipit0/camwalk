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
    const len = Math.hypot(dx, dz)
    // Sample the segment at half-pixel spacing and splat the profile into
    // a small neighbourhood. A maximum avoids seams at mitred junctions.
    const steps = Math.max(1, Math.ceil(len * 2))
    const r = Math.max(1.32, radius * pixels),
      scale = 1 / (r * r)
    for (let i = 0; i <= steps; i++) {
      const a = px + (dx * i) / steps,
        b = pz + (dz * i) / steps
      const x0 = Math.max(0, Math.ceil(a - r)),
        x1 = Math.min(n - 1, Math.floor(a + r))
      const z0 = Math.max(0, Math.ceil(b - r)),
        z1 = Math.min(n - 1, Math.floor(b + r))
      for (let j = z0; j <= z1; j++)
        for (let h = x0; h <= x1; h++) {
          const d2 = ((a - h) ** 2 + (b - j) ** 2) * scale
          if (d2 >= 1) continue
          const k = j * n + h
          data[k] = Math.max(data[k], weight * (1 - d2) ** 3)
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
