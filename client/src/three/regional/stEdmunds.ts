import type { Kit } from '../kit'
import { sashWindow } from '../blocks/sashWindow'
import type { Elevation } from '../blocks/types'

// Shared elevation painter for the St Edmund's College buildings in w5n8.
// Storey count, bay pitch and sill style are estimates from the accommodation
// floor counts and the LiDAR eaves. Wall space: +Z faces outward, y from ground.
export type CollegeFace = {
  wall: string
  /** Storeys between plinth and eaves. */
  floors: number
  /** Target bay pitch in metres. */
  pitch: number
  /** Window width and height as a fraction of storey height. */
  glass?: [number, number]
  /** Stone string course and sills instead of painted joinery. */
  dressed?: boolean
  /** Ground-floor door in the first bay centred nearest the face midpoint. */
  door?: boolean
  paint?: string
}

const stone = 'stone:#d9cdb8'

export function collegeFace(k: Kit, face: Elevation, o: CollegeFace) {
  const { w, h } = face
  const bays = Math.max(1, Math.round((w - 1) / o.pitch))
  const pitch = (w - 1) / bays
  const dy = (h - 0.45) / o.floors
  const [gw, gh] = o.glass ?? [0.38, 0.5]
  // Plinth and eaves band keep the base and top legible at 4x zoom.
  k.box(0, 0.2, 0.03, w + 0.02, 0.4, 0.07, stone)
  k.box(0, h - 0.07, 0.06, w + 0.04, 0.14, 0.14, o.dressed ? stone : 'matte:#e4dfd2')
  const doorBay = o.door ? Math.floor(bays / 2) : -1
  for (let i = 0; i < bays; i++) {
    const x = -w / 2 + 0.5 + (i + 0.5) * pitch
    for (let s = 0; s < o.floors; s++) {
      const y = 0.45 + dy * (s + 0.55)
      if (s === 0 && i === doorBay) {
        k.box(x, 1.1, 0.04, 1.2, 2.2, 0.08, o.paint ?? 'enamel:#263731')
        k.box(x, 1.1, 0.09, 0.95, 2.05, 0.04, 'glass:#354153')
        k.box(x, 2.3, 0.1, 1.5, 0.12, 0.2, stone)
        continue
      }
      const ww = Math.min(pitch * 0.6, dy * gw * 2.2),
        wh = dy * gh * 1.2
      sashWindow(k, x, y, 0.0, ww, wh, ww > 1 ? 2 : 1, o.paint ?? '#ede7d8')
      k.box(x, y - wh / 2 - 0.05, 0.07, ww + 0.14, 0.08, 0.14, stone)
    }
  }
  return true
}
