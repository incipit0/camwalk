import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from './index'
import { axisHeight } from '../three/motor'
import { forEachRegionalDeck, placedFloors, regionalDeckHeight } from '../three/regional/bridgeDecks'
import { onRailwayBelowDeck } from '../three/regional/railBoundary'
import { nearest, onWater } from '../three/streetPlan'

// The ordinary grid follows the top surface. A second node at the same
// map position represents an accessible towpath, road or yard underneath.
// Keep the extra data local to the few tiles actually crossed by a deck.
export const deck = 256,
  underneath = 512,
  raised = 1024,
  guard = 2048,
  tracks = 4096,
  slender = 8192
const guardDistance2 = 0.41 ** 2
type Point = [number, number, number]
type Section = {
  x0: number
  z0: number
  x1: number
  z1: number
  rails: [Point, Point][]
  lane?: [Vec2, Vec2, number]
  // The rails of a raised square stand overhead, clear of the paving beside it.
  high: boolean
}
const squares = new Set(placedFloors.flatMap(({ way, soffit }) => (soffit === undefined ? [] : [way])))
// The low byte stores crossings of guard rails. Its bit order matches
// the four cardinal and four diagonal steps of the navigation grid.
export const directions = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
] as const

export function bridgeRoutes(
  side: number,
  cols: number,
  step: number,
  cell: (x: number) => number,
  world: (i: number) => number,
  centres: Map<number, Vec2>
) {
  const pending = new Map<number, Section[]>()
  const tiles = new Map<number, Uint16Array>()
  forEachRegionalDeck((a, b, c, d, way, rails) => {
    const bounds: Section = {
      x0: cell(Math.min(a[0], b[0], c[0], d[0])) - 2,
      z0: cell(Math.min(a[2], b[2], c[2], d[2])) - 2,
      x1: cell(Math.max(a[0], b[0], c[0], d[0])) + 2,
      z1: cell(Math.max(a[2], b[2], c[2], d[2])) + 2,
      rails: [],
      high: squares.has(way.id),
    }
    if (rails & 1) bounds.rails.push([a, d])
    if (rails & 2) bounds.rails.push([b, c])
    if (rails & 4) bounds.rails.push([a, b])
    const width = Math.hypot(a[0] - b[0], a[2] - b[2])
    if ((rails & 3) === 3 && width < 3.5)
      bounds.lane = [
        [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2],
        [(c[0] + d[0]) / 2, (c[2] + d[2]) / 2],
        width * 0.5,
      ]
    for (let z = Math.floor(bounds.z0 / side); z <= Math.floor(bounds.z1 / side); z++)
      for (let x = Math.floor(bounds.x0 / side); x <= Math.floor(bounds.x1 / side); x++) {
        const n = z * cols + x
        if (!pending.has(n)) pending.set(n, [])
        pending.get(n)!.push(bounds)
      }
  })
  return (n: number) => {
    const sections = pending.get(n)
    if (!sections) return tiles.get(n)
    const flags = new Uint16Array(side * side)
    const baseX = (n % cols) * side,
      baseZ = Math.floor(n / cols) * side
    for (const section of sections) {
      const lo = Math.max(baseX, section.x0),
        hi = Math.min(baseX + side - 1, section.x1)
      const top = Math.max(baseZ, section.z0),
        bottom = Math.min(baseZ + side - 1, section.z1)
      for (let row = top; row <= bottom; row++)
        for (let col = lo; col <= hi; col++) {
          const j = (row - baseZ) * side + col - baseX
          const x = world(col),
            z = world(row)
          if (!(flags[j] & deck)) {
            const y = regionalDeckHeight(x, z)
            if (onRailwayBelowDeck(x, z, 0.5)) flags[j] |= tracks
            if (y === undefined) continue
            flags[j] |= deck
            const floor = terrainHeight(x, z)
            if (y - floor > 0.85) flags[j] |= raised
            if (
              !(flags[j] & tracks) &&
              regionalDeckHeight(x, z, floor + 2 * axisHeight + 0.08) === undefined &&
              !onWater(x, z, 0.6)
            )
              flags[j] |= underneath
          }
          if (section.lane) {
            const [a, b, r] = section.lane
            const dx = b[0] - a[0],
              dz = b[1] - a[1]
            const t = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)
            if (t < 0 || t > 1) continue
            const p: Vec2 = [a[0] + t * dx, a[1] + t * dz]
            if (Math.hypot(x - p[0], z - p[1]) > r + 0.06) continue
            flags[j] |= slender
            centres.set(row * side * cols + col, p)
          }
        }
      // A rail can pass between two apparently clear points. Block just
      // those directed steps on the upper surface, leaving the lower lane open.
      for (const [a, b] of section.rails) {
        const p: Vec2 = [a[0], a[2]],
          q: Vec2 = [b[0], b[2]]
        const dx = q[0] - p[0],
          dz = q[1] - p[1]
        for (let row = top; row <= bottom; row++)
          for (let col = lo; col <= hi; col++) {
            const x = world(col),
              z = world(row),
              dist = nearest(x, z, p, q)
            if (dist > 2 * step * step + guardDistance2) continue
            const j = (row - baseZ) * side + col - baseX
            if (dist < guardDistance2 && (!section.high || regionalDeckHeight(x, z) !== undefined))
              flags[j] |= guard
            for (let i = 0; i < directions.length; i++) {
              const vx = directions[i][0] * step,
                vz = directions[i][1] * step
              // A turn on the bank may miss the rail line yet catch the
              // capsule on its end. Check only dry links. The narrow deck
              // itself uses the projected centreline, not the raw grid.
              if (section.lane && !(flags[j] & deck)) {
                const start: Vec2 = [x, z],
                  end: Vec2 = [x + vx, z + vz]
                if (
                  (nearest(...p, start, end) < guardDistance2 || nearest(...q, start, end) < guardDistance2) &&
                  regionalDeckHeight(...end) === undefined
                )
                  flags[j] |= 1 << i
              }
              const det = vx * dz - vz * dx
              if (Math.abs(det) < 1e-9) continue
              const t = ((p[0] - x) * dz - (p[1] - z) * dx) / det
              const u = ((p[0] - x) * vz - (p[1] - z) * vx) / det
              if (t >= 0 && t <= 1 && u >= 0 && u <= 1) flags[j] |= 1 << i
            }
          }
      }
    }
    pending.delete(n)
    tiles.set(n, flags)
    return flags
  }
}
