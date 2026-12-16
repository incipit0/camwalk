import type { BuildingDetail } from './types'

// https://www.accessable.co.uk/university-of-cambridge/downing-site/access-guides/department-of-biochemistry-hopkins-building
// https://www.greatercambridgeplanning.org/media/tgnpsg3y/tennis-court-road.pdf#page=2
export default {
  id: 'w28342864',
  name: 'Hopkins Building',
  view: [251.31, 234.92, 258.87, 234.83, 6.19],
  wall: 'brick:#f99b80',
  roof: 'slate:#a4a5a3',
  facade(k, { x, w, h }) {
    if (x > 269) return false
    const stone = 'portland:#e3d6bc'
    for (const y of [0.61, 4.83, 5.323, 9.505, h - 0.38]) k.box(0, y, 0.106, w, 0.228, 0.265, stone)
    const n = Math.max(1, Math.round(w / 3.19))
    for (let i = 0; i < n; i++) {
      const p = w * ((i + 0.5) / n - 0.5)
      const span = Math.min(w / n - 0.53, 1.47)
      for (const y of [2.84, 7.41, 11.979]) {
        k.box(p, y, 0.042, span, 2.72, 0.072, 'glass:#4e5760')
        for (const s of [-1, 1]) {
          k.box(p + s * (span / 2 + 0.062), y, 0.103, 0.156, 2.839, 0.153, stone)
          k.box(p, y + s * 1.402, 0.154, span + 0.46, 0.154, 0.312, stone)
        }
        for (const j of [-1, 0, 1]) k.box(p + (j * span) / 4, y, 0.113, 0.038, 2.764, 0.077, '#efebdb')
        for (let j = -3; j <= 3; j++)
          k.box(p, y + j * 0.338, 0.107, span, j === 0 ? 0.082 : 0.031, 0.083, '#ece6d6')
      }
    }
    return true
  },
} satisfies BuildingDetail
