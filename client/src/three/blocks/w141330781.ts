import type { BuildingDetail } from './types'

// The western elevation of Downing Place URC, formerly St Columba's.
// https://www.greatercambridgeplanning.org/media/ambp0xt2/downing-place.pdf#page=1
export default {
  id: 'w141330781',
  name: 'Downing Place United Reformed Church',
  view: [346.61, 98.105, 353.194, 98.574, 4.506],
  wall: 'stock:#ead7b8',
  roof: 'slate:#978a7f',
  facade(k, { x, z, w, h }) {
    if (x > 358 || z < 85) return false
    const trim = 'portland:#d5c19e'
    k.box(0, 0.31, 0.093, w, 0.633, 0.18, 'stone:#87796c')
    if (w < 4) {
      k.box(0, 1.328, 0.118, 1.528, 2.656, 0.172, '#493c2f')
      for (let i = -3; i <= 3; i++) k.box(i * 0.205, 1.307, 0.214, 0.196, 2.59, 0.033, '#664634')
      k.box(0, 2.733, 0.114, 1.892, 0.177, 0.241, trim)
      return true
    }
    if (z > 96 && w > 10) {
      const u = w / 2 - 0.947
      k.box(u, 1.249, 0.209, 1.484, 2.498, 0.083, '#4b493e')
      k.box(u, 1.2, 0.255, 1.274, 2.382, 0.061, '#565949')
      for (const i of [-1, 1]) {
        k.box(u + i * 0.687, 1.238, 0.289, 0.077, 2.46, 0.068, '#777964')
        for (const y of [0.59, 1.746]) k.box(u + i * 0.291, y, 0.29, 0.465, 0.918, 0.038, '#41483c')
      }
      k.box(u + 0.486, 1.07, 0.348, 0.153, 0.046, 0.098, 'metal:#bcab79')
      k.box(u, 2.527, 0.172, 1.675, 0.153, 0.321, trim)
    }
    for (const i of [-1, 0, 1]) {
      const u = i * w * 0.264,
        base = 1.75,
        top = h - 3.165 + (i === 0 ? 1.023 : 0)
      k.box(u, (base + top) / 2, 0.055, 1.357, top - base, 0.096, 'glass:#343338')
      k.box(u, base, 0.151, 1.745, 0.163, 0.278, trim)
      for (const s of [-1, 1]) k.box(u + s * 0.762, (base + top) / 2, 0.097, 0.167, top - base, 0.258, trim)
      for (let j = 0; j < 15; j++) {
        const t = (Math.PI * (j + 0.5)) / 15
        const pt = (a: number): [number, number, number] => [
          u + 0.683 * Math.cos(a),
          top + 0.683 * Math.sin(a),
          0.104,
        ]
        k.tri([u, top, 0.104], pt((j * Math.PI) / 15), pt(((j + 1) * Math.PI) / 15), 'glass:#343338')
        k.box(u + 0.757 * Math.cos(t), top + 0.757 * Math.sin(t), 0.139, 0.173, 0.167, 0.251, trim, 0, 0, t)
      }
      for (let y = base + 0.67; y < top; y += 0.67) k.box(u, y, 0.127, 1.336, 0.035, 0.036, 'metal:#252927')
    }
    return true
  },
} satisfies BuildingDetail
