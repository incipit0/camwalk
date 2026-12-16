import type { Kit } from '../kit'

type V = [number, number, number]
const foliage = ['#334b22', '#203d28', '#466334', '#638340', '#354c31', '#809249']

// Folded leaves in one batch with the surrounding masonry. Use a constant
// golden angle so each trail keeps its silhouette when the block reloads.
export function spray(k: Kit, x: number, y: number, z: number, size: number, bloom?: string) {
  const phase = 27.6 * x + y * 9.16
  const root: V = [x, y, z]
  for (let i = 0; i < 13; i++) {
    const theta = phase + 2.39996 * i
    const radius = size * (0.75 + 0.23 * Math.cos(i * 6.71 + phase))
    const dx = Math.sin(theta) * radius,
      dy = Math.cos(theta) * radius
    const tip: V = [x + dx, y + dy - 0.041, z + radius * (0.39 + 0.32 * Math.sin(theta * 5))]
    const fold: V = [x + dx * 0.56, y + dy * 0.56, z + radius * 0.55]
    for (const s of [-1, 1]) {
      const point: V = [x + 0.5 * dx + s * 0.292 * dy, y + 0.5 * dy - s * 0.292 * dx, z + 0.31 * radius]
      const ink = foliage[(i + (s > 0 ? 1 : 0)) % foliage.length]
      k.tri(root, point, fold, ink)
      k.tri(fold, point, tip, ink)
    }
  }
  if (bloom)
    for (let i = 0; i < 5; i++) {
      const theta = phase + i * 2.51
      const u = x + 0.055 * Math.cos(theta),
        v = y + 0.052 * Math.sin(theta)
      k.ball(u, v, z + size * 0.67, 0.039, 0.025, 0.027, bloom)
      k.ball(u + 0.008, v + 0.012, z + size * 0.67 + 0.012, 0.017, 0.014, 0.022, '#f6c688')
    }
}
