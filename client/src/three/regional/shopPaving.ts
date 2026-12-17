import { region } from '../../geo/region'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import { nearest, roadWidth, yawOf } from '../streetPlan'

// Only fill the setback of these surveyed frontages. At Hobson House the
// west pavement of St Andrew's Street continues along the inbound branch.
// Widths match the regional street ribbons. Slab colour, joints and the
// extent of private hardstanding beyond the road are estimates.
// https://democracy.cambridge.gov.uk/documents/s46351/181876FUL%20-%20Report.pdf
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf
function pavement(ids: string[], width: number) {
  return region.roads
    .filter((f) => ids.includes(f.id))
    .flatMap((f) => {
      const edge = roadWidth(f) / 2 + width
      return f.points.slice(1).map((q, i) => ({ p: f.points[i], q, edge }))
    })
}
const mill = pavement(['w1530338643'], 1.88)
const hills = pavement(['w894616968'], 1.88)
const sites = new Map([
  ['w191546289', pavement(['w147495430', 'w3986748'], 1.48)],
  ['w134636570', pavement(['w3987006'], 1.48)],
  ['w135037196', mill],
  ['w135037199', mill],
  ['w135037221', mill],
  ['w135037211', mill],
  ['w135037218', mill],
  ['w135037193', mill],
  ['w134808011', hills],
  ['w134808010', hills],
  ['w134808007', hills],
])
type Point = [number, number, number]
export function shopPaving(k: Kit, id: string, { x, z, yaw, w }: Elevation) {
  const segments = sites.get(id)
  if (!segments) return
  // Project neighbouring units along a common axis between the two ends
  // of the row. Otherwise small differences in wall angle open triangular
  // gaps in the pavement between shops that share a survey vertex.
  const direction =
    segments === mill
      ? yawOf([1090.8, 283.5], [1056.7, 261.4])
      : segments === hills
        ? yawOf([926.9, 960.9], [935.9, 977])
        : yaw
  const nx = Math.sin(direction),
    nz = Math.cos(direction)
  const side = Math.sin(direction - yaw),
    out = Math.cos(direction - yaw)
  // Measure the setback in short sections. At a bend use the
  // union of the two footways, tucking 15 cm under the first one reached.
  const reach = (u: number) => {
    const a = x + u * Math.cos(yaw),
      b = z - u * Math.sin(yaw)
    let best = Infinity
    for (const { p, q, edge } of segments) {
      const distance = (d: number) => nearest(a + d * nx, b + d * nz, p, q)
      if (distance(0) > (edge + 6.6) ** 2 || distance(1) >= distance(0)) continue
      let lo = 0,
        hi = 6.6
      if (distance(hi) > edge ** 2) continue
      for (let j = 0; j < 10; j++) {
        const mid = (lo + hi) / 2
        if (distance(mid) > edge ** 2) lo = mid
        else hi = mid
      }
      best = Math.min(best, hi + 0.15)
    }
    return best
  }
  const n = Math.ceil(w / 1.25)
  let left = -w / 2,
    d = reach(left)
  for (let i = 1; i <= n; i++) {
    const right = (i / n - 0.5) * w,
      e = reach(right)
    if (Number.isFinite(d) && Number.isFinite(e)) {
      const a: Point = [left, -0.041, 0],
        b: Point = [left + side * d, -0.041, out * d]
      const c: Point = [right + side * e, -0.041, out * e],
        end: Point = [right, -0.041, 0]
      k.tri(a, b, c, 'flags:#c3b9aa')
      k.tri(a, c, end, 'flags:#c3b9aa')
    }
    left = right
    d = e
  }
}
