import { cityBoundary } from '@camwalk/shared'
import type { Feature, Vec2 } from '../geo'
import { rng } from '../art/pixel'
import type { Kit } from './kit'
import { length, nearest, occupies, roadWidth, streetClear, yawOf } from './streetPlan'
import { spray } from './XuGarden'

type Edge = [Vec2, Vec2]
type Context = {
  left: number
  right: number
  back: number
  forward: number
  spans: { f: Feature; index: number; rail: boolean }[]
  grass: Feature[]
}

// Use precisely the same seams for the low physical barrier and its visible
// cues. Keep the triangles short enough for the capsule at the city limits.
export const perimeter = cityBoundary.flatMap((a, i) => {
  const b = cityBoundary[(i + 1) % cityBoundary.length]
  const count = Math.ceil(length(a, b) / 24)
  let prev = a
  return Array.from({ length: count }, (_, j): Edge => {
    const t = (j + 1) / count
    const next: Vec2 = j + 1 === count ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    const segment: Edge = [prev, next]
    prev = next
    return segment
  })
})

type Stop = 'crossing' | 'pavement' | 'verge' | 'green' | 'field' | 'covered'

// These are cues for the extent of the playable streets, not surveyed
// street furniture. Classify at painting time only for resident edge tiles.
function sections([a, b]: Edge, cells: Iterable<Context>, draw: (x: number, d: number, kind: Stop) => void) {
  const left = Math.min(a[0], b[0]) - 11,
    right = Math.max(a[0], b[0]) + 11,
    back = Math.min(a[1], b[1]) - 11,
    forward = Math.max(a[1], b[1]) + 11
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    d = length(a, b)
  const ways: { p: Vec2; q: Vec2; half: number; cuts: boolean }[] = []
  const lawns: Feature[] = []
  for (const c of cells) {
    if (c.right < left || c.left > right || c.forward < back || c.back > forward) continue
    for (const { f, index, rail } of c.spans) {
      if (rail) continue
      const p = f.points[index],
        q = f.points[index + 1]
      if (
        Math.max(p[0], q[0]) < left ||
        Math.min(p[0], q[0]) > right ||
        Math.max(p[1], q[1]) < back ||
        Math.min(p[1], q[1]) > forward
      )
        continue
      const cross = Math.abs(dx * (q[1] - p[1]) - dz * (q[0] - p[0]))
      ways.push({ p, q, half: roadWidth(f) / 2, cuts: cross > d * length(p, q) * 0.28 })
    }
    for (const g of c.grass) if (g.tags.leisure || g.tags.landuse === 'grass') lawns.push(g)
  }
  const sample = (t: number): Stop => {
    const x = a[0] + dx * t,
      z = a[1] + dz * t
    // Building shells, fenced railway land and the Cam already stop a
    // walker. A bridge across the water remains an ordinary road here.
    if (!streetClear(x, z, 0)) return 'covered'
    let verge = false,
      pavement = false
    for (const { p, q, half, cuts } of ways) {
      const dist = nearest(x, z, p, q)
      if (cuts && dist < (half + 0.33) ** 2) return 'crossing'
      if (dist < (half + 2.15) ** 2) {
        verge = true
        if (!cuts && half >= 2.3 && half < 5) pavement = true
      }
    }
    if (pavement) return 'pavement'
    if (verge) return 'verge'
    return lawns.some((g) => occupies(x, z, g)) ? 'green' : 'field'
  }
  // Merge adjacent samples so a long verge uses just one pair of rails.
  const n = Math.ceil(d / 0.38)
  let kind = sample(0.5 / n),
    start = 0
  for (let i = 1; i <= n; i++) {
    const next = i === n ? 'covered' : sample((i + 0.5) / n)
    if (next === kind) continue
    if (kind !== 'covered') draw(start, (d * i) / n - start, kind)
    kind = next
    start = (d * i) / n
  }
}

const iron = 'metal:#323735'
function bollards(k: Kit, d: number) {
  const bays = Math.ceil(d / 1.77),
    step = d / bays
  for (let i = 0; i <= bays; i++) {
    const x = step * i
    k.cyl(x, 0.477, 0, 0.074, 0.093, 1.079, iron, 12)
    k.cyl(x, 0.088, 0, 0.119, 0.119, 0.229, iron, 12)
    k.cyl(x, 0.816, 0, 0.082, 0.082, 0.098, '#efeee1', 12)
    k.cyl(x, 0.94, 0, 0.095, 0.095, 0.044, 'metal:#c0a46e', 12)
    k.ball(x, 1.009, 0, 0.091, 0.072, 0.091, iron)
    if (!i) continue
    const height = (t: number) => 0.73 - 0.38 * step * t * (1 - t)
    for (let j = 0; j < 6; j++) {
      const a = j / 6,
        b = (j + 1) / 6
      k.rod(x - step * a, height(a), 0, x - step * b, height(b), 0, 0.017, iron, 6)
    }
  }
}

const leaf = ['#d8e7ad', '#bcdbac', '#849e85', '#9fb38d']
export function paintPerimeter(k: Kit, edges: Edge[], cells: Map<string, Context>) {
  for (const [a, b] of edges) {
    const r = rng(Math.round(a[0] * 13 + a[1] * 197))
    // Clockwise in map space: the playable side is +Z, leaving the shrubs
    // behind the rails, clear of a pedestrian walking along the verge.
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      sections([a, b], cells.values(), (start, d, kind) => {
        if (kind === 'crossing') return k.at(start, 0, 0, 0, () => bollards(k, d))
        const field = kind === 'field',
          verge = kind === 'verge' || kind === 'pavement'
        const paint = field ? '#81715b' : iron
        const bays = Math.ceil(d / (field ? 2.82 : 2.19)),
          step = d / bays
        if (verge) k.box(start + d / 2, 0.037, 0, d, 0.173, 0.226, 'pavement:#beb7a9')
        // Along a road like Cherry Hinton Road the rail can be right on
        // the kerb. Lay a walking strip on the inside, below all mapped
        // footways and intersecting roads so their surfacing takes priority.
        if (kind === 'pavement') {
          const end = start + d,
            y = -0.041,
            w = 2.37
          k.tri([start, y, 0], [start, y, w], [end, y, w], 'pavement:#cbc5b9')
          k.tri([start, y, 0], [end, y, w], [end, y, 0], 'pavement:#cbc5b9')
        }
        for (const y of [field ? 0.474 : 0.406, field ? 0.857 : 0.967]) {
          k.box(
            start + d / 2,
            y,
            field ? -0.049 : 0,
            d + 0.01,
            field ? 0.115 : 0.047,
            field ? 0.041 : 0.043,
            paint
          )
        }
        for (let i = 0; i <= bays; i++) {
          const x = start + i * step
          const width = field ? 0.119 : 0.068
          k.box(x, 0.486, 0, width, 1.12, width, paint)
          if (verge) k.box(x, 0.892, 0, width + 0.006, 0.056, width + 0.006, '#dedcd2')
          if (verge || i === bays || step < 1.2 || r() > (field ? 0.56 : 0.24)) continue
          const h = 0.49 + r(0.54)
          for (let j = 0; j < 5; j++) {
            const u = x + step * (0.16 + j * 0.16)
            spray(k, r, [u, -0.047, -0.29], h * (0.74 + r(0.41)), leaf, 12)
          }
        }
      })
    })
  }
}
