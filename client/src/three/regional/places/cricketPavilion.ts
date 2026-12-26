import type { Feature, Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { glazed, sheet, stack, walls, type P3 } from '../placeParts'

// The old Christ's and Sidney Sussex pavilion facing the former playing
// field. The two angled changing rooms and timber lantern are described
// in the 18 January 2021 Savills particulars. The illustration there is
// a proposal. Use the mapped single storey and hips, the boarded-up
// condition, worn tiles and white stacks in the February 2025 photograph.
// https://assets.savills.com/properties/GB0400S12617/b4a88fbb1465d1a03cd53396bcc6f810.pdf
// https://www.cowpergriffith.co.uk/latest/2025/2/12/pavilion-transformation-submitted-for-planning
// No completed extension established for 25/00287/FUL. The EA range
// includes a large roof and small tower. Their split, cupola, lights and
// stack positions are estimated. External stair and temporary fencing
// omitted as their present positions are unclear.
const wall = 'paintedStock:#d4ccad'
const wood = 'wood:#54483e'
const trim = '#e7e3d4'
const lead = 'metal:#696963'
const tiles = coat('plain:#795444').tint
const eaves = 3.07
const ridge = 7.82

function boarded(k: Kit, x: number, w: number, door = false) {
  const h = door ? 2.4 : 1.69
  const y = 2.51 - h / 2
  k.box(x, y, 0.034, w + 0.16, h + 0.15, 0.09, wood)
  k.box(x, y, 0.088, w, h, 0.035, 'wood:#8c7a5e')
  for (const s of [-1, 1]) {
    k.box(x, y + s * h * 0.32, 0.125, w + 0.06, 0.12, 0.055, wood)
    k.box(x + s * w * 0.48, y, 0.13, 0.05, h, 0.06, lead)
  }
  k.box(x, y, 0.137, 0.035, h, 0.05, wood)
}

function cupola(k: Kit) {
  const foot = 7.12
  const centre = 9.04
  k.box(0, foot + 0.68, 0, 1.22, 1.36, 1.22, wood)
  k.box(0, 8.45, 0, 1.49, 0.2, 1.49, lead)
  k.box(0, centre, 0, 1.11, 1.14, 1.11, 'glass:#465461')
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      for (const x of [-0.54, 0, 0.54]) k.box(x, centre, 0.564, x ? 0.115 : 0.054, 1.14, 0.1, trim)
      k.box(0, centre + 0.56, 0.59, 1.33, 0.12, 0.13, trim)
      k.box(0, centre - 0.56, 0.59, 1.33, 0.12, 0.13, trim)
      sheet(
        k,
        [
          [-0.8, 9.65, 0.8],
          [0.8, 9.65, 0.8],
          [0.52, 9.91, 0.52],
          [-0.52, 9.91, 0.52],
        ],
        lead
      )
      sheet(
        k,
        [
          [-0.52, 9.91, 0.52],
          [0.52, 9.91, 0.52],
          [0, 10.68, 0],
        ],
        lead
      )
    })
  k.cyl(0, 10.76, 0, 0.028, 0.046, 0.78, lead, 6)
  k.ball(0, 10.62, 0, 0.11, 0.11, 0.11, 'metal:#998055')
}

/** The two wings turn in plan through the width of the central range.
 * Draw each hip and facet back to one shared, bent ridge. */
function pavilion(k: Kit, site: Feature) {
  const p = site.points
  const mid = (a: number, b: number): Vec2 => [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2]
  const join = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const left = mid(1, 6),
    right = mid(2, 5)
  const centre = join(left, right, 0.5)
  const ends = [join(mid(0, 7), left, 0.31), left, right, join(mid(3, 4), right, 0.31)]
  const top = ends.map(([x, z]): P3 => [x, ridge, z])
  const hips = [0, 1, 2, 3, 3, 2, 1, 0]
  const corners = p.map(([x, z], i): P3 => {
    const prev = p[(i + 7) % 8],
      next = p[(i + 1) % 8]
    const side = (a: Vec2, b: Vec2): Vec2 => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        d = Math.hypot(dx, dz)
      return [-dz / d, dx / d]
    }
    const a = side(prev, p[i]),
      b = side(p[i], next)
    const scale = 0.52 / (1 + a[0] * b[0] + a[1] * b[1])
    return [x + scale * (a[0] + b[0]), eaves - 0.26, z + scale * (a[1] + b[1])]
  })
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    sheet(k, [corners[i], corners[j], top[hips[j]], top[hips[i]]], tiles)
    k.rod(...corners[i], ...corners[j], 0.094, lead, 7)
    if (i === 0 || i === 3 || i === 4 || i === 7) k.rod(...corners[i], ...top[hips[i]], 0.067, tiles, 6)
  }
  for (let i = 0; i < 3; i++) k.rod(...top[i], ...top[i + 1], 0.108, tiles, 7)
  k.at(centre[0], 0, centre[1], yawOf(p[5], p[6]), () => cupola(k))

  walls(k, site, eaves, ({ w }, base, i) => {
    k.box(0, (eaves + base) / 2, -0.102, w + 0.01, eaves - base, 0.21, wall)
    k.box(0, 0.25, 0.01, w + 0.02, 0.52, 0.08, 'brick:#9d775e')
    k.box(0, 2.78, 0.24, w + 0.12, 0.13, 0.62, wood)
    if (i === 5 || i === 1) {
      boarded(k, 0, 1.85, true)
      for (const s of [-1, 1]) glazed(k, s * w * 0.34, 1.02, 1.13, 1.45, { frame: trim, transom: 0.73 })
    } else if (i === 3 || i === 7) {
      for (const s of [-1, 1]) glazed(k, s * 1.97, 1.63, 1.8, 0.72, { frame: trim, lights: 3 })
    } else if (i === 4 || i === 6) {
      for (let j = 0; j < 5; j++) {
        const x = ((j - 2) * w) / 5
        if (j === 2) boarded(k, x, 1.28, true)
        else if (j === 1 || j === 4) glazed(k, x, 1.04, 1.67, 1.41, { frame: trim, lights: 3, transom: 0.69 })
        else boarded(k, x, 1.68)
      }
      for (let j = 0; j < 6; j++) k.box(((j - 2.5) * w) / 5.2, 1.49, 0.176, 0.13, 2.82, 0.18, wood)
      stack(k, 0, -4.61, 6.3, 8.73, wall, 2)
    } else {
      for (let j = 0; j < 5; j++) {
        const x = ((j - 2) * w) / 5
        if (j === 2) boarded(k, x, 1.04, true)
        else glazed(k, x, 1.66, 1.67, 0.77, { frame: trim, lights: 3 })
      }
    }
  })
}
export default { homes: { w161652151: pavilion } } satisfies Place
