import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'

// Draw a building with several roofs in the plan of one surveyed edge:
// u metres along that edge and d metres behind it. Inside the frame local X
// is u and local Z is -d, so the edge itself still faces positive Z.
export type Plan = [u: number, d: number]
export type Grade = (x: number) => number
export type Wall = (
  from: Plan,
  to: Plan,
  paint: (w: number, base: number, grade: Grade) => void,
  foot?: number
) => void

export function surveyFrame(
  k: Kit,
  site: Feature,
  edge: number,
  paint: (wall: Wall, ground: (u: number, d: number) => number) => void
) {
  const a = site.points[edge],
    b = site.points[(edge + 1) % site.points.length]
  const span = length(a, b),
    U = [(b[0] - a[0]) / span, (b[1] - a[1]) / span]
  const map = ([u, d]: Plan): Vec2 => [a[0] + u * U[0] + d * U[1], a[1] + u * U[1] - d * U[0]]
  const level = foundationLevel(site)
  const district = k.scope !== 'building'
  const ground = (u: number, d: number) => (district ? walkHeight(...map([u, d])) - level : 0)
  // Walls run left to right as seen from outside. Those that rise from a
  // lower roof start at a given height instead of following the ground.
  const wall: Wall = (from, to, paint, foot) => {
    const p: Vec2 = [from[0], -from[1]],
      q: Vec2 = [to[0], -to[1]],
      w = length(p, q)
    const base = foot ?? (district ? wallProfile(map(from), map(to), level, -0.12).base : -0.12)
    // Thresholds meet the pavement half a metre in front of the wall.
    const n = [((to[1] - from[1]) / w) * 0.5, ((from[0] - to[0]) / w) * 0.5]
    const grade = (x: number) => {
      const f = x / w + 0.5
      return ground(from[0] + f * (to[0] - from[0]) + n[0], from[1] + f * (to[1] - from[1]) + n[1])
    }
    k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => paint(w, base, grade))
  }
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(wall, ground))
}

/** A roof slope as one slab, from the eaves (z, y) up to the ridge (Z, Y). */
export function slope(
  k: Kit,
  left: number,
  right: number,
  [z, y]: [number, number],
  [Z, Y]: [number, number],
  tint: string,
  thick = 0.12
) {
  const run = Math.hypot(Z - z, Y - y),
    angle = z > Z ? Math.atan2(Y - y, z - Z) : -Math.atan2(Y - y, Z - z)
  const nz = Math.sin(angle),
    ny = Math.cos(angle)
  k.box(
    (left + right) / 2,
    (y + Y) / 2 - (ny * thick) / 2,
    (z + Z) / 2 - (nz * thick) / 2,
    right - left,
    thick,
    run,
    tint,
    angle
  )
}
