import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'

// Frame-and-pier ranges around the postwar campus courts. Walls follow
// the footprint, storeys stay level, each bay groups several opening lights.
// Count bays from the left when facing the elevation from outdoors.
type Wing = {
  bays: number
  solid?: number[]
  lobby?: number
  height?: number
  storeys?: number
  lights?: number
}
type Range = {
  brick: string
  height: number
  storeys: number
  corners?: Vec2[]
  sides: (Wing | null)[]
  entrance?: (k: Kit, width: number, step: number) => void
}
const bronze = '#483c35'
const sill = 'stone:#c6bbab'

function lights(k: Kit, w: number, h: number, count: number, shade: number) {
  // A deep dark reveal runs behind the head, mullions and sloping sill.
  k.box(0, 0, 0.024, w + 0.16, h + 0.178, 0.082, bronze)
  k.box(0, 0, 0.079, w, h, 0.05, shade === 0 ? 'glass:#566470' : 'glass:#354451')
  for (let i = 0; i <= count; i++) k.box(w * (i / count - 0.5), 0, 0.115, 0.065, h + 0.066, 0.087, bronze)
  k.box(0, h * 0.194, 0.124, w, 0.059, 0.08, bronze)
  k.box(0, h / 2 + 0.064, 0.097, w + 0.16, 0.143, 0.215, 'metal:#67594e')
  k.box(0, -h / 2 - 0.078, 0.103, w + 0.204, 0.104, 0.253, sill, 0.089)
}

export function academicRange(k: Kit, site: Feature, spec: Range) {
  const level = foundationLevel(site)
  const { brick } = spec
  const corners = spec.corners ?? site.points
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length],
      w = length(a, b)
    const yaw = yawOf(a, b),
      x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const face = spec.sides[i]
    const low = k.scope === 'building' ? -0.12 : wallFooting(a, b, level, -0.12)
    const h = face?.height ?? spec.height
    k.at(x, 0, z, yaw, () => {
      k.box(0, (h + low) / 2, -0.102, w + 0.04, h - low, 0.204, brick)
      if (!face) return
      const floors = face.storeys ?? spec.storeys,
        dy = h / floors
      const n = face.bays,
        step = (w - 0.346) / n
      k.box(0, h - 0.094, 0.043, w + 0.067, 0.188, 0.274, 'metal:#a7a199')
      if (!n) return
      for (let j = 0; j <= n; j++) {
        const u = (j - n / 2) * step
        k.box(u, (h + low - 0.127) / 2, 0.077, 0.348, h - low - 0.127, 0.22, brick)
        k.box(u, h - 0.175, 0.152, 0.423, 0.135, 0.223, sill)
      }
      for (let j = 0; j < n; j++) {
        if (face.solid?.includes(j)) continue
        const u = (j + 0.5 - n / 2) * step
        for (let storey = 0; storey < floors; storey++) {
          if (storey === 0 && face.lobby === j && spec.entrance) {
            const threshold =
              k.scope === 'building'
                ? 0
                : walkHeight(
                    x + u * Math.cos(yaw) + 0.34 * Math.sin(yaw),
                    z - u * Math.sin(yaw) + 0.34 * Math.cos(yaw)
                  ) - level
            const draw = spec.entrance
            k.at(u, 0, 0, 0, () => draw(k, step - 0.32, threshold))
            continue
          }
          const wh = dy * (storey === 0 ? 0.493 : 0.58)
          const y = dy * (storey + 0.531)
          k.at(u, y, 0, 0, () => lights(k, step - 0.69, wh, face.lights ?? 3, (j + storey) % 3))
          if (storey > 0) k.box(u, dy * storey, 0.04, step - 0.26, 0.202, 0.134, brick)
        }
      }
    })
  })
}

type Point = [number, number, number]
function along(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

// A continuous standing-seam roof, optionally with a glazed band down
// the north slope. Follow both end walls, even on a tapered plan.
export function campusRoof(
  k: Kit,
  corners: Vec2[],
  wall: string,
  h: number,
  top: number,
  ridge: number,
  skylight = false
) {
  const [a, b, c, d] = corners.map(([x, z]): Point => [x, h, z])
  const l = along(a, d, ridge),
    r = along(b, c, ridge)
  l[1] = r[1] = top
  const sheet = 'metal:#aeaead',
    flashing = 'metal:#94928d'
  function panel(p: Point, q: Point, s: Point, t: Point, tint: string) {
    const w = Math.hypot(q[0] - p[0], q[2] - p[2]),
      slope = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2])
    k.tri(p, q, s, tint, [
      [0, 0],
      [w, 0],
      [w, slope],
    ])
    k.tri(p, s, t, tint, [
      [0, 0],
      [w, slope],
      [0, slope],
    ])
  }
  // Along-wall distance keeps brick courses intact on north-south ends.
  const west = length(corners[0], corners[3]),
    east = length(corners[1], corners[2])
  k.tri(a, l, d, wall, [
    [0, h],
    [west * ridge, top],
    [west, h],
  ])
  k.tri(c, r, b, wall, [
    [0, h],
    [east * (1 - ridge), top],
    [east, h],
  ])
  panel(a, b, r, l, sheet)
  const u = along(l, d, skylight ? 0.193 : 0),
    v = along(r, c, skylight ? 0.193 : 0)
  if (skylight) panel(l, r, v, u, 'glass:#637580')
  panel(u, v, c, d, sheet)
  const n = Math.ceil(length(corners[0], corners[1]) / 1.34)
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const high = along(l, r, t)
    const radius = i === 0 || i === n ? 0.108 : 0.034
    k.rod(...along(a, b, t), ...high, radius, flashing, 4)
    k.rod(...high, ...along(d, c, t), radius, flashing, 4)
  }
  k.rod(...l, ...r, 0.111, flashing, 6)
  if (skylight) k.rod(...u, ...v, 0.077, flashing, 6)
  k.rod(...a, ...b, 0.131, flashing, 6)
  k.rod(...d, ...c, 0.131, flashing, 6)
}
