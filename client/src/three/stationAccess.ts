import type { Feature, Vec2 } from '../geo'
import { region } from '../geo/region'

// The surveys follow the upper storeys. At street level the glass and doors
// are set back behind the supports. Mirror the dimensions in the two block
// models without loading their rendering code into the navigation grid.
export const stationEntrances = new Map<Feature, Vec2[]>()
export const stationPiers = new Map<Feature, Vec2[][]>()
export const stationFurniture: (Feature & { height: number })[] = []
export const stationThresholds: [Vec2, Vec2][] = []

for (const f of region.buildings) {
  if (f.id !== 'w915481006' && f.id !== 'w455715705') continue
  const outline: Vec2[] = [],
    piers: Vec2[][] = []
  for (const [i, a] of f.points.entries()) {
    outline.push(a)
    const b = f.points[(i + 1) % f.points.length]
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dx = (b[0] - a[0]) / w,
      dz = (b[1] - a[1]) / w
    // Along the surveyed edge, then inward from the face of the colonnade.
    const at = (u: number, d: number): Vec2 => [a[0] + u * dx + d * dz, a[1] + u * dz - d * dx]
    const box = (x: number, half: number, front: number, back: number) => [
      at(x - half, front),
      at(x - half, back),
      at(x + half, back),
      at(x + half, front),
    ]
    function furniture(points: Vec2[], height: number) {
      stationFurniture.push({ id: f.id + '-seat-' + stationFurniture.length, points, tags: {}, height })
    }
    function doorway(x: number, depth: number, glass: number) {
      stationThresholds.push([at(x, 0), at(x, depth - 0.55)])
      return box(x, 0.99, glass, depth)
    }
    if (f.id === 'w915481006') {
      // Four has a colonnade on every side but only two signed entrances.
      // The gap between the projecting trim and glass is narrower than the
      // capsule. Keep the bays separate and stop them at each corner bisector
      // so the two inset faces never cross at an acute corner.
      const door = a[0] === 1282.7 && a[1] === 1116 ? 1 : a[0] === 1271.1 && a[1] === 1080.3 ? 2 : -1
      const corner = (from: Vec2, to: Vec2, sign: number) => {
        const x = to[0] - from[0],
          z = to[1] - from[1]
        return (1.41 * (x * dz - z * dx)) / (Math.hypot(x, z) - sign * (x * dx + z * dz))
      }
      const start = corner(a, f.points.at(i - 1)!, 1),
        end = w - corner(b, f.points[(i + 2) % f.points.length], -1)
      const count = Math.max(1, Math.round(w / 6.85)),
        step = w / count
      for (let j = 0; j < count; j++) {
        const left = j * step + 0.636,
          right = (j + 1) * step - 0.636
        outline.push(at(left, 0), at(Math.max(left, start + 0.04), 1.41))
        if (j === door) outline.push(...doorway((j + 0.5) * step, 1.2, 1.41))
        outline.push(at(Math.min(right, end - 0.04), 1.41), at(right, 0))
      }
    } else if (a[0] === 1307.3 && a[1] === 1060.5) {
      // One's eight shops share a continuous walk behind the columns.
      const step = (w - 5.8) / 8
      outline.push(at(3.8, 0), at(3.8, 2.42))
      for (let j = 0; j <= 8; j++) {
        const x = 3.8 + step * j
        piers.push(box(x, 0.39, -0.09, 0.625))
        // Station Square seats run along the outside of five columns.
        if ([2, 3, 5, 6, 7].includes(j)) furniture(box(x, 2.18, -0.96, -0.16), 0.49)
        const centre = x + step / 2
        if ([0, 2, 4, 5, 7].includes(j)) outline.push(...doorway(centre, 2.28, 2.42))
        // Two café tables per bay, each with a chair at either end.
        if (j < 2) for (const side of [-1, 1]) furniture(box(centre + side * 2.32, 0.865, 0.89, 1.61), 0.89)
      }
      outline.push(at(w - 2, 2.42), at(w - 2, 0))
    } else if (a[0] === 1273.1 && a[1] === 1053.2) {
      // Station Road lobby and flanking windows.
      outline.push(
        at(0.85, 0),
        at(0.85, 1.74),
        ...doorway(w / 2, 1.54, 1.74),
        at(w - 2.6, 1.74),
        at(w - 2.6, 0)
      )
      for (const j of [1, 2]) piers.push(box((j * w) / 3, 0.345, -0.1, 0.816))
    }
  }
  stationEntrances.set(f, outline)
  if (piers.length) stationPiers.set(f, piers)
}
