import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { ivory, pale, iron } from './blocks/regionalDetails'

// Enclosed Gothic crossing at St John's, viewed from Wren Bridge. The
// gallery and its roof share a rigid datum across both pieces of the path.
// https://www.visitbritain.com/de/reiseziele/england/cambridge
export function sighs(k: Kit, a: Vec2, b: Vec2, half: number) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1])
  const n = Math.round(length / 3.12),
    pitch = length / n
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    k.box(0, 4.375, 0, length, 0.33, half * 2 + 0.56, 'slate:#907d6d')
    for (const s of [-1, 1]) {
      const z = s * (half + 0.18)
      k.box(0, 0.428, z, length, 0.924, 0.361, pale)
      k.box(0, 0.943, z, length, 0.177, 0.459, ivory)
      k.box(0, 4.286, z, length, 0.668, 0.381, pale)
      k.box(0, 4.615, z, length, 0.165, 0.523, ivory)
      for (let i = 0; i < n; i++) {
        const x = pitch * (i + 0.5) - length / 2
        for (const u of [-1, 1]) {
          const t = x + pitch * u * 0.5
          k.box(t, 2.567, z, 0.411, 5.192, 0.573, pale)
          k.box(t, 5.201, z, 0.512, 0.15, 0.614, ivory)
          k.cyl(t, 5.487, z, 0.041, 0.246, 0.47, pale, 4)
          k.box(x + u * pitch * 0.217, 4.811, z, pitch * 0.207, 0.329, 0.36, pale)
          const arc = (p: number): [number, number, number] => [
            x + u * (pitch * 0.5 - 0.19) * Math.sin(p),
            2.64 + 1.338 * Math.cos(p),
            z,
          ]
          for (let j = 0; j < 8; j++) {
            const p = arc((j * Math.PI) / 16),
              q = arc(((j + 1) * Math.PI) / 16)
            k.rod(...p, ...q, 0.115, ivory, 6)
            k.tri(p, q, [t, 4.105, z], pale)
            k.rod(p[0], 1.021, z, p[0], p[1], z, 0.021, iron, 5)
          }
        }
        for (const j of [-1, 0, 1]) k.box(x + j * pitch * 0.207, 1.945, z, 0.094, 2.083, 0.132, ivory)
      }
    }
  })
}
