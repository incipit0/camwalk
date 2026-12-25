import { city, type Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { footWidth, profiles, streets } from '../regional/roadSection'
import { nearest, roadWidth } from '../streetPlan'

// The carriageway or path, then any raised footways beside it.
type Strip = { a: Vec2; b: Vec2; half: number; edge: number; road: boolean }
const cell = 24
let strips: Map<number, Strip[]> | undefined

function lay() {
  const grid = new Map<number, Strip[]>()
  // The regional streets with raised footways have a profile. In the centre nearly all have them.
  const paved = new Set([...city.roads, ...profiles.keys()])
  for (const f of [...city.roads, ...region.roads]) {
    if (f.tags.tunnel === 'yes') continue
    const road = streets.has(f.tags.highway),
      half = roadWidth(f) / 2,
      edge = road && paved.has(f) ? half + footWidth(f) : half
    for (let i = 1; i < f.points.length; i++) {
      const a = f.points[i - 1],
        b = f.points[i],
        strip = { a, b, half, edge, road }
      const right = Math.floor((Math.max(a[0], b[0]) + edge + 1) / cell),
        front = Math.floor((Math.max(a[1], b[1]) + edge + 1) / cell)
      for (let x = Math.floor((Math.min(a[0], b[0]) - edge - 1) / cell); x <= right; x++)
        for (let z = Math.floor((Math.min(a[1], b[1]) - edge - 1) / cell); z <= front; z++) {
          const list = grid.get(x * 65536 + z)
          if (list) list.push(strip)
          else grid.set(x * 65536 + z, [strip])
        }
    }
  }
  return grid
}

/**
 * Height to keep free over a mapped way at this point, in metres, or zero away
 * from them. A walker and the camera behind need 3 m. Traffic needs more.
 */
export function clearHeight(x: number, z: number, margin = 0) {
  strips ??= lay()
  let height = 0
  for (const { a, b, half, edge, road } of strips.get(Math.floor(x / cell) * 65536 + Math.floor(z / cell)) ??
    []) {
    const d = nearest(x, z, a, b)
    if (d < (edge + margin) ** 2) height = Math.max(height, road && d < (half + margin) ** 2 ? 4.2 : 3)
  }
  return height
}

/** What a branch of this reach passes over: the height to keep free, and the distance to the first path. */
export function headroom(x: number, z: number, angle: number, reach: number) {
  let height = 0,
    free = reach
  for (let r = 0.4; r < reach; r += 0.5) {
    const h = clearHeight(x + Math.sin(angle) * r, z + Math.cos(angle) * r, Math.min(1, reach * 0.2))
    if (h) free = Math.min(free, r)
    height = Math.max(height, h)
  }
  return { height, free }
}
