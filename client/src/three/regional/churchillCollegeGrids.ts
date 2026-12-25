import type { Vec2 } from '../../geo'

// Positions shared by the models and the grounds of Churchill College. This file has data
// only, because navigation reads it without the renderer.

/** u runs along the ranges towards Storey's Way and v runs south. */
export type Grid = { at: Vec2; yaw: number }
export const on = ({ at: [x, z], yaw }: Grid, u: number, v: number): Vec2 => [
  x + u * Math.cos(yaw) + v * Math.sin(yaw),
  z - u * Math.sin(yaw) + v * Math.cos(yaw),
]
/** The two ranges. The grid starts at the north-west corner of the southern one. */
export const ranges: Grid = { at: [-999.8, -991.5], yaw: -0.3657 }
/** Library, Wolfson Hall and Archives Centre, from the south wall between them. */
export const library: Grid = { at: [-1040.3, -924.2], yaw: -0.3657 }

/** Covered way in the grid of the ranges. */
export type Cover = {
  /** Middle of the way at both ends. It runs along u or along v. */
  from: Vec2
  to: Vec2
  /** Level of the ground at its higher end, in metres above datum. */
  level: number
  /** Posts to leave out, counted from the start, on the left and on the right. */
  skip?: [left: number[], right: number[]]
}
/** Distance from the middle to the posts on each side. */
export const spread = 1.5
export function posts({ from, to, skip = [[], []] }: Cover) {
  const along = Math.abs(to[0] - from[0]) > Math.abs(to[1] - from[1]) ? 0 : 1,
    d = Math.abs(to[along] - from[along]),
    n = Math.max(1, Math.round((d - 0.6) / 3.7)),
    list: Vec2[] = []
  for (let i = 0; i <= n; i++) {
    const t = from[along] + Math.sign(to[along] - from[along]) * (0.3 + ((d - 0.6) * i) / n)
    for (const s of [0, 1]) {
      if (skip[s].includes(i)) continue
      const side = from[1 - along] + (s ? spread : -spread)
      list.push(along ? [side, t] : [t, side])
    }
  }
  return list
}
/** Rectangle on the map from its limits in a grid. */
export const box = (grid: Grid, u: number, v: number, U: number, V: number): [Vec2, Vec2, Vec2, Vec2] => [
  on(grid, u, v),
  on(grid, U, v),
  on(grid, U, V),
  on(grid, u, V),
]
