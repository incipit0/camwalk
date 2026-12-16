import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// The King’s College footprint wraps around the parade. Only the four short
// returns face the church. Nos 12–15 are limewashed cottages with mansards.
// https://greatercambridgeplanning.org/media/k0jauivd/st-edward-s-passage.pdf#page=3
// https://theedkins.co.uk/jo/walks/laedward3b.jpg
const chalk = '#f3eee0',
  pipe = 'metal:#2c2c2d'
export function sash(k: Kit, x: number, y: number, w: number, frame: string) {
  k.box(x, y, 0.054, w + 0.143, 1.636, 0.083, frame)
  k.box(x, y, 0.119, w, 1.497, 0.052, 'glass:#53616b')
  for (const u of [-1, 1]) k.box(x + (u * w) / 6, y, 0.149, 0.025, 1.506, 0.028, chalk)
  for (let i = -2; i <= 2; i++) k.box(x, y + i * 0.249, 0.155, w + 0.031, i === 0 ? 0.061 : 0.027, 0.042, chalk)
  k.box(x, y - 0.846, 0.129, w + 0.227, 0.092, 0.227, frame)
}
export default {
  id: 'r14376982',
  name: '12–15 St Edward’s Passage',
  view: [52.5, -69, 50.76, -73.62, 2.16],
  facade(k, { x, z, yaw, w, h }) {
    if (x < 49 || z < -89 || z > -69 || Math.sin(yaw) < 0.9) return false
    const white = z < -80 ? 'plaster:#ece5cd' : z < -75 ? 'plaster:#f4ede3' : 'plaster:#dedacb'
    const frame = z < -80 ? '#84909a' : chalk
    k.box(0, 2.814, 0.002, w + 0.046, 5.63, 0.066, white)
    k.box(0, 0.102, 0.04, w, 0.204, 0.079, '#3c3831')
    k.box(0, 5.648, 0.135, w + 0.085, 0.158, 0.321, pipe)
    k.box(0, (h + 5.72) / 2, 0.066, w + 0.046, h - 5.72, 0.114, 'slate:#c1b2a9')
    k.cyl(w / 2 - 0.11, 2.846, 0.116, 0.056, 0.056, 5.692, pipe)
    for (const y of [0.35, 1.9, 3.37, 5.172]) k.cyl(w / 2 - 0.11, y, 0.116, 0.073, 0.073, 0.071, pipe)
    const n = w > 4.3 ? 2 : 1
    for (let i = 0; i < n; i++) sash(k, w * ((i + 0.5) / n - 0.5), 4.087, 1.019, frame)
    sash(k, w * 0.158, 1.581, 1.119, frame)
    const door = -w * 0.281
    k.box(door, 1.174, 0.045, 1.117, 2.348, 0.109, frame)
    // Wikimedia Commons, 12-15 St Edward's Passage, Cambridge.jpg
    k.box(door, 1.131, 0.119, 0.957, 2.263, 0.072, z < -81 ? '#343941' : '#244481')
    for (const s of [-1, 1])
      for (const y of [0.502, 1.59])
        k.box(door + s * 0.197, y, 0.162, 0.331, y > 1 ? 1.041 : 0.766, 0.023, z < -81 ? '#232830' : '#193970')
    k.box(door, 0.926, 0.198, 0.262, 0.059, 0.058, 'metal:#bd9964')
    k.ball(door + 0.356, 1.051, 0.206, 0.047, 0.047, 0.057, 'metal:#c2a275')
    return true
  },
} satisfies BuildingDetail
