import type { Kit } from '../kit'
import { sidgwickWall } from './sidgwickWall'

// The ground ribbon supplies terrain placement, including the change
// of level between the two ends of each masonry panel.
export function sidgwickBoundary(k: Kit, index: number) {
  for (const {
    centre: [x, z],
    width: w,
    yaw,
    height: h,
    segment,
    first,
    last,
  } of sidgwickWall) {
    if (index !== segment) continue
    k.at(x, 0, z, yaw, () => {
      const stock = 'brick:#b48570'
      k.box(0, h / 2 - 0.18, 0, w + 0.046, h + 0.144, 0.254, stock)
      k.box(0, h - 0.147, 0, w, 0.162, 0.282, 'brick:#996955')
      k.box(0, h - 0.048, 0, w + 0.016, 0.097, 0.309, 'stone:#c9b39a')
      const pier = (u: number, gate: boolean) => {
        const y = gate ? h + 0.313 : h + 0.054,
          s = gate ? 0.478 : 0.349
        k.box(u, (y - 0.22) / 2, 0, s, y + 0.22, s, stock)
        k.box(u, y - 0.084, 0, s + 0.048, 0.102, s + 0.052, 'brick:#855d4d')
        k.box(u, y + 0.049, 0, s + 0.092, 0.102, s + 0.088, 'stone:#cfbda4')
      }
      pier(-w / 2 + (first ? 0.212 : 0), first)
      if (last) pier(w / 2 - 0.212, true)
      if (segment === 1 && last) {
        const a = w / 2 - 1.697
        k.box(a, 1.316, 0.152, 1.991, 0.581, 0.08, 'metal:#2a414a')
        k.sign(a, 1.407, 0.196, 1.809, 0.261, 'SIDGWICK SITE', 'transparent', '#f0efdf', 0, {
          tracking: 0.06,
          weight: 600,
          height: 0.777,
          font: 'Arial,sans-serif',
        })
        k.sign(a, 1.177, 0.196, 1.808, 0.158, 'University of Cambridge', 'transparent', '#e3e4dc', 0, {
          weight: 600,
          height: 0.793,
        })
      }
    })
  }
}
