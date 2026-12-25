import type { Feature, Vec2 } from '../../geo'
import type { Elevation } from '../blocks/types'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Shared shell of the St Edmund's College models. The ranges, courts and
// cycle shelters all follow one grid, 18.9 degrees clockwise of the map
// axes. Ridge and eaves heights come from the 1 m survey described in
// tools/heights/README.md, registered to the outlines within about 70 cm.
export type P3 = [number, number, number]
/** Local X runs along the south ranges (east-south-east), local Z towards the drive. */
export const collegeYaw = Math.atan2(-0.324, 0.946)

/**
 * A lamplit interior. The shared light finish has one colour day and night,
 * so this passes for a dark room by day and a dim glow after dark. Cover
 * only part of a pane, with glass around it.
 */
export const lamplit = 'light:#2b2218'

export type Wall = Elevation & {
  /** Edge from site.points[i] to the next point, in the original order. */
  i: number
  /** Foot and highest ground along the wall, relative to the floor. */
  low: number
  high: number
}

/** Visit every wall with +X to the viewer's right and +Z facing outdoors. */
export function walls(k: Kit, site: Feature, h: number, paint: (face: Wall) => void, points = site.points) {
  const level = foundationLevel(site)
  const area = points.reduce((s, [x, z], i) => {
    const [u, v] = points[(i + 1) % points.length]
    return s + x * v - z * u
  }, 0)
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]
    const [a, b] = area > 0 ? [q, p] : [p, q]
    const w = length(a, b)
    if (w < 0.01) return
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      yaw = yawOf(a, b)
    const ground = k.scope === 'building' ? { base: -0.12, high: 0 } : wallProfile(a, b, level, -0.12)
    k.at(x, 0, z, yaw, () => paint({ a, b, w, h, x, z, yaw, i, low: ground.base, high: ground.high }))
  })
}

/** Convex face from a fan. UVs run along the first edge and up the slope, in metres. */
export function panel(k: Kit, ring: P3[], finish: string, origin: Vec2 = [0, 0]) {
  const [o, p] = ring
  const along = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]
  const d = Math.hypot(...along)
  const u = along.map((v) => v / d)
  const uv = ring.map((q): Vec2 => {
    const r = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]
    const s = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]
    return [origin[0] + s, origin[1] + Math.sqrt(Math.max(0, r[0] ** 2 + r[1] ** 2 + r[2] ** 2 - s * s))]
  })
  for (let i = 2; i < ring.length; i++) k.tri(o, ring[i - 1], ring[i], finish, [uv[0], uv[i - 1], uv[i]])
}
