import type { Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../roadPlan'
import type { BuildingDetail } from './types'

// University of Cambridge Primary School. Three teaching clusters and early
// years wrap around a single open court. The street hall is w501347031.
// https://marksbarfield.com/projects/cambridge-primary-school/ (opened 2015)
// https://commercial.velux.co.uk/case-studies/university-cambridge-school
// EA 2022 composite, 4.1–6.7 m. Rooflight stations and colour are estimates.
const brick = 'stock:#f8e6cb'
const frame = 'metal:#514e49'
const zinc = 'metal:#a09e97'
const height = 4.1
type Point = [number, number, number]

// A common five degree module keeps the seams of the two roof slopes and
// lanterns aligned, independent of the unequal chords of the surveyed walls.
function spoke(i: number, r: number, y: number): Point {
  const angle = (i * Math.PI) / 36
  return [-1938.9 + r * Math.cos(angle), y, -1766.4 + r * Math.sin(angle)]
}

function skin(k: Kit, a: Point, b: Point, c: Point, d: Point, colour: string) {
  k.tri(a, b, c, colour)
  k.tri(a, c, d, colour)
}

function roof(k: Kit, outside: Vec2[], court: Vec2[]) {
  // Continue the slope under the taller hall, with a mid-point inside its
  // walls. At the projecting classroom returns ribs meet at a single joint.
  const outer: Vec2[] = [...outside.slice(0, 59), [-1980.6, -1776.8], outside[66]]
  const offsets: Record<number, number> = { 9: 25, 20: 11, 21: 11, 40: -11, 41: -11, 45: -14, 46: -14 }
  function slope(points: Vec2[], dir: number, r: number, h: number) {
    const ribs = points.map(([x, z], i) => {
      if (dir < 0 && offsets[i] !== undefined) return offsets[i]
      return Math.round((Math.atan2(z + 1766.4, x + 1938.9) * 36) / Math.PI)
    })
    for (const [i, [x, z]] of points.entries()) {
      const next = (i + 1) % points.length
      const b: Point = [points[next][0], height, points[next][1]]
      const rib = ribs[i],
        count = ((ribs[next] - rib) * dir + 72) % 72
      k.tri([x, height, z], b, spoke(rib, r, h), zinc)
      for (let j = 0; j < count; j++) {
        const start = rib + dir * j
        k.tri(b, spoke(start + dir, r, h), spoke(start, r, h), zinc)
      }
    }
  }
  slope(outer, -1, 38.04, 4.74)
  slope(court, 1, 30.1, 6.04)
  // Nine runs of tapered rooflights above the learning streets. Each has
  // a raised back over the outer slope, with a dark ventilation slot.
  const lanterns = [-27, -20, -13, -6, 1, 8, 15, 22, 29]
  for (let i = -36; i < 36; i++) {
    const lit = lanterns.some((start) => i >= start && i < start + 3)
    const left = spoke(i, 30.1, 6.04),
      right = spoke(i + 1, 30.1, 6.04)
    const peak = spoke(i, 34, 6.7),
      end = spoke(i + 1, 34, 6.7)
    skin(k, left, right, end, peak, lit ? 'glass:#637785' : zinc)
    skin(k, peak, end, spoke(i + 1, 34, 6.13), spoke(i, 34, 6.13), lit ? frame : zinc)
    // The broad outer sheet is duller than the upstand. Give the fold a
    // continuous rolled edge and run the standing seams down to the eaves.
    const lip = spoke(i, 34, 6.13),
      next = spoke(i + 1, 34, 6.13)
    const foot = spoke(i, 38.04, 4.74)
    skin(k, lip, next, spoke(i + 1, 38.04, 4.74), foot, 'matte:#817e75')
    k.rod(...lip, ...next, 0.048, frame, 5)
    if (i < 3 || i > 30) k.rod(...lip, ...foot, 0.036, frame, 4)
    if (lit) {
      k.rod(...left, ...peak, 0.061, frame, 4)
      k.rod(...peak, ...end, 0.062, zinc, 4)
      if (lanterns.includes(i - 2)) k.rod(...right, ...end, 0.061, frame, 4)
    }
    // Two rows of modules, confined to the south-facing arc.
    if (i < 3 || i > 30) continue
    for (const r of [34.23, 36.13]) {
      const high = 6.23 - ((r - 34) * 1.39) / 4.04
      for (const from of [i + 0.02, i + 0.52]) {
        const to = from + 0.46,
          low = high - (1.72 * 1.39) / 4.04
        skin(
          k,
          spoke(from, r, high),
          spoke(to, r, high),
          spoke(to, r + 1.72, low),
          spoke(from, r + 1.72, low),
          'glass:#354957'
        )
      }
    }
  }
}

// Pave beneath the covered outdoor teaching spaces, continuously round
// the projecting rooms. A narrow edge course meets the planted beds.
// Two tight re-entrant corners need shorter mitres to avoid a folded face.
function apron(k: Kit, outside: Vec2[]) {
  const path = [outside[66], ...outside.slice(0, 59)]
  function normal(a: Vec2, b: Vec2): Vec2 {
    const d = length(a, b)
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  const edge = path.map((p, i): Vec2 => {
    const a = i ? normal(path[i - 1], p) : normal(p, path[1])
    const b = i + 1 < path.length ? normal(p, path[i + 1]) : a
    const width = i === 5 || i === 6 ? 1.84 : i === 45 || i === 46 ? 1.53 : 2.46
    const m = width / (1 + a[0] * b[0] + a[1] * b[1])
    return [p[0] + (a[0] + b[0]) * m, p[1] + (a[1] + b[1]) * m]
  })
  const inset = edge.map(([x, z], i): Vec2 => [x + 0.063 * (path[i][0] - x), z + 0.063 * (path[i][1] - z)])
  terrain(k, () => {
    for (let i = 1; i < path.length; i++) {
      k.convexGround([path[i - 1], inset[i - 1], inset[i], path[i]], -0.026, 'flags:#d9cdb6')
      k.convexGround([inset[i - 1], edge[i - 1], edge[i], inset[i]], -0.026, 'pavers:#917d6c')
    }
  })
}

function classroom(k: Kit, w: number, sill: number, door: boolean, inside: boolean) {
  const width = w - (inside ? 0.34 : 0.71)
  const lights = Math.max(2, Math.round(width / 1.19))
  k.box(0, (3.08 + sill) / 2, 0.015, width + 0.148, 3.25 - sill, 0.098, '#494b46')
  k.box(0, (3.08 + sill) / 2, 0.073, width, 3.08 - sill, 0.049, inside ? 'glass:#5c6b6c' : 'glass:#4e6068')
  for (let i = 0; i <= lights; i++) {
    const x = width * (i / lights - 0.5)
    k.box(x, (3.08 + sill) / 2, 0.104, 0.066, 3.18 - sill, 0.121, frame)
  }
  k.box(0, 2.4, 0.123, width + 0.11, 0.077, 0.101, frame)
  k.box(0, sill - 0.075, 0.106, width + 0.194, 0.095, 0.253, 'stone:#cec3b2')
  if (door) {
    const leaf = width / lights
    k.box((leaf - width) / 2, 1.01, 0.124, leaf, 0.068, 0.092, frame)
    k.box(leaf - width / 2 - 0.14, 1.1, 0.207, 0.038, 0.41, 0.06, 'metal:#c8bca8')
  }
}

function cloister(k: Kit, court: Vec2[]) {
  // A continuous roof and fascia with mitred corners. Use varying glass
  // colours in place of the photographic artwork on the actual canopy.
  const glazing = ['glass:#8099a8', 'glass:#b4bfc0', 'glass:#708b9e', 'glass:#b7c7cb']
  const edge = court.map(([x, z]): Vec2 => [-1938.9 + (x + 1938.9) * 0.88, -1766.4 + (z + 1766.4) * 0.88])
  for (const [i, a] of court.entries()) {
    const j = (i + 1) % court.length,
      b = court[j],
      c = edge[j],
      d = edge[i]
    skin(k, [d[0], 3.01, d[1]], [c[0], 3.01, c[1]], [b[0], 3.23, b[1]], [a[0], 3.23, a[1]], glazing[i % 4])
    k.rod(a[0], 3.2, a[1], d[0], 2.98, d[1], 0.079, frame, 4)
    k.rod(d[0], 2.99, d[1], c[0], 2.99, c[1], 0.086, frame, 4)
    k.cyl(d[0], 1.34, d[1], 0.062, 0.062, 3.33, frame, 6)
    if (k.scope !== 'building') terrain(k, () => k.convexGround([d, c, b, a], -0.036, 'flags:#cbbfa9'))
  }
}

const model: BuildingDetail = {
  id: 'r5507184',
  name: 'University of Cambridge Primary School (classroom ring)',
  partOf: 'w501347031',
  view: [-1989.5, -1806.8, -1970.3, -1801.2, 3.52],
  eaves: height,
  roofRise: 2.6,
  wall: brick,
  roof: zinc,
  mass(k, site) {
    const court = site.holes?.[0]
    if (!court) return false
    const level = foundationLevel(site)
    const returns = new Set([5, 9, 18, 20, 29, 33, 36, 40, 43, 45, 47, 50, 58])
    const doors = new Set([1, 6, 11, 14, 17, 21, 23, 26, 28, 30, 34, 39, 42, 46, 49, 52, 54, 56])
    for (const points of [site.points, court]) {
      const inside = points === court
      for (const [i, a] of points.entries()) {
        const b = points[(i + 1) % points.length],
          w = length(a, b)
        const low = k.scope === 'building' ? -0.12 : wallFooting(a, b, level, -0.12)
        if (!inside && i >= 59 && i <= 65) continue
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
          k.box(0, (height + low) / 2, -0.107, w + 0.041, height - low, 0.214, brick)
          k.box(0, height - 0.095, 0.012, w + 0.099, 0.19, 0.38, zinc)
          if (!inside && returns.has(i)) return
          const door = inside ? i % 3 === 0 : doors.has(i)
          classroom(k, w, door ? 0.15 : 0.59, door, inside)
          if (inside) return
          const depth = door ? 1.97 : 0.44
          k.box(0, 3.31, depth / 2 - 0.055, w + 0.084, 0.145, depth, 'metal:#b5ada1')
          if (door) {
            k.box(0, 3.302, depth - 0.055, w + 0.09, 0.207, 0.093, 'metal:#d7d1c6')
            for (const side of [-1, 1]) {
              const x = side * (w / 2 - 0.33)
              k.box(x, 3.95, 0.127, 0.17, 0.186, 0.132, frame)
              k.rod(x, 3.95, 0.155, x, 3.33, depth - 0.2, 0.036, frame, 5)
              k.box(x, 3.237, depth / 2 - 0.026, 0.081, 0.114, depth - 0.098, frame)
            }
          }
        })
      }
    }
    roof(k, site.points, court)
    cloister(k, court)
    if (k.scope === 'district') apron(k, site.points)
    return true
  },
}
export default model
