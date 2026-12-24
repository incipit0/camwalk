import type { Feature } from '../../geo'
import { foundationLevel, roofProfiles } from '../foundations'
import type { Kit } from '../kit'
import { slate, type Point } from './botolphMasonry'

export type Pitch = [Point, Point, Point]

// The simple building height would hide sky over a low wing or yard.
// Use the same roof triangles for sight lines as for the street.
export function roofHeight(level: number, pitches: Pitch[], gap?: number) {
  return (x: number, z: number) => {
    for (const [a, b, c] of pitches) {
      const dx = x - a[0],
        dz = z - a[2]
      const u = b[0] - a[0],
        v = b[2] - a[2],
        s = c[0] - a[0],
        t = c[2] - a[2]
      const det = u * t - v * s
      const f = (dx * t - dz * s) / det,
        g = (dz * u - dx * v) / det
      if (f >= -1e-6 && g >= -1e-6 && f + g <= 1.000001)
        return level + a[1] + f * (b[1] - a[1]) + g * (c[1] - a[1])
    }
    return gap === undefined ? undefined : level + gap
  }
}

export function pitchedRoof(k: Kit, site: Feature, pitches: Pitch[]) {
  for (const [a, b, c] of pitches) k.tri(a, b, c, slate)
  if (k.scope === 'district') roofProfiles.set(site, roofHeight(foundationLevel(site), pitches))
}
