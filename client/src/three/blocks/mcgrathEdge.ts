import type { Vec2 } from '../../geo'

// Along the cobbled verge beside King's Lane. The low coping is distinct
// from the setback service wing recorded in the main building outline.
export const mcgrathEdge: Vec2[] = [
  [-85.3, 63.67],
  [-73.27, 61.95],
  [-68.01, 59.89],
]
export const mcgrathObstacles = mcgrathEdge.slice(1).flatMap(([u, v], i) => {
  const [x, z] = mcgrathEdge[i]
  const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.34)
  return Array.from({ length: steps + 1 }, (_, j) => ({
    pos: [x + ((u - x) * j) / steps, z + ((v - z) * j) / steps] as Vec2,
    r: 0.19,
    h: 0.94,
  }))
})
