import type { BuildingDetail } from './types'

// Eric Parry, 1997. Three courses of tall paired lights facing the court,
// narrow recessed openings to the east overlooking Tennis Court Road.
// https://ericparryarchitects.co.uk/projects/pembroke-college-cambridge/
// https://www.greatercambridgeplanning.org/media/tgnpsg3y/tennis-court-road.pdf#page=5
const ashlar = 'portland:#e5d7bc'
export default {
  id: 'w140358944',
  name: 'Foundress Court, Pembroke College',
  view: [250.35, 232.72, 246.56, 232.8, 4.59],
  wall: ashlar,
  roof: 'metal:#828785',
  facade(k, { x, z, w, h }) {
    const street = x > 245 && z < 245
    const n = Math.max(1, Math.round(w / (street ? 2.71 : 3.69)))
    for (const y of [0.18, h / 3, (2 * h) / 3, h - 0.19]) {
      k.box(0, y, 0.039, w, 0.216, 0.144, ashlar)
      k.box(0, y - 0.12, 0.051, w, 0.021, 0.055, '#877e68')
    }
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      const width = street ? 0.529 : Math.min(1.99, w / n - 0.455)
      for (let j = 0; j < 3; j++) {
        const y = ((j + 0.51) * h) / 3
        k.box(u, y, 0.038, width + 0.129, 2.318, 0.069, '#635e51')
        k.box(u, y, 0.078, width, 2.21, 0.044, 'glass:#61717d')
        for (const s of [-1, 1]) k.box(u + s * (width / 2 + 0.095), y, 0.112, 0.145, 2.376, 0.241, ashlar)
        k.box(u, y - 1.162, 0.132, width + 0.293, 0.093, 0.282, '#d4c7ad')
        if (!street) k.box(u, y, 0.12, 0.069, 2.266, 0.064, '#d5cdbb')
      }
    }
    return true
  },
} satisfies BuildingDetail
