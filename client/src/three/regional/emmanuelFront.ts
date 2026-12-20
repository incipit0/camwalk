import { rng } from '../../art/pixel'
import { rigid, terrain, type Kit } from '../kit'
import { spray } from '../XuGarden'
import { panel } from '../wallPanel'
import { emmanuelRails } from './emmanuelBoundary'

export const honey = 'portland:#e3cba4'
export const ashlar = 'portland:#f0dcba'
export const weathered = 'portland:#b39d7d'
export const iron = 'metal:#272722'
const frame = '#fff9e8'
const sides = [-1, 1]
const leaves = ['#92a681', '#c9d59b', '#99c28f', '#b5c990']

// The bare trees in the St Andrew’s Street appraisal, p. 2, have tiers
// of lateral shoots on wires. Estimate summer growth with small sprays
// of the existing branch cutout. Leave gaps over the hedge.
function trainedTrees(k: Kit) {
  const bark = '#665039'
  const random = rng(161131067)
  k.at(389.3, 0, 1.9, Math.atan2(-22.6, 12.2), () => {
    for (let i = 0; i < 6; i++) {
      const x = 0.8 + 4.68 * i
      k.box(x, 1.62, -1.63, 0.079, 3.341, 0.084, bark)
      if (i === 5) continue
      const u = x + 2.34,
        z = -1.84
      k.box(u, 2.93, -1.63, 4.68, 0.023, 0.028, iron)
      rigid(k, k.ground(u, z), () => {
        k.rod(u, -0.06, z, u, 3.08, z, 0.052, bark, 6)
        for (const s of sides) {
          for (let row = 0; row < 3; row++) {
            const seed = 7.5 * i + 2.31 * row + s
            const run = s * (1.73 - 0.35 * row + 0.15 * Math.sin(seed))
            const y = 2.11 + 0.47 * row,
              rise = 0.31 + 0.133 * Math.cos(seed)
            k.rod(u, y, z, u + run, y + rise, z + 0.18, 0.028, bark, 4)
            const buds = 8 - 2 * row
            for (let j = 0; j < buds; j++) {
              const t = (j + 0.75 + random(0.25)) / buds
              spray(k, random, [u + t * run, y + t * rise, z + 0.18 * t], 0.34 + random(0.21), leaves, 4)
            }
          }
        }
      })
    }
  })
}

// Front Court, St Andrew’s Street appraisal p2. The wall and the railings
// share the garden edge with the walking guard. Never export the pavement,
// hedge or fence as part of a standalone range.
export function slips(k: Kit, north: boolean) {
  if (k.scope === 'building') return
  terrain(k, () => {
    if (north) trainedTrees(k)
    const random = rng(161131138)
    for (const rail of emmanuelRails) {
      if (rail.north !== north) continue
      const {
        centre: [x, z],
        yaw,
        width,
        gate,
      } = rail
      k.at(x, 0, z, yaw, () => {
        k.box(0, 0.21, 0, width + 0.014, 0.7, 0.308, 'brick:#aa8a69')
        k.box(0, 0.596, 0, width + 0.017, 0.113, 0.36, 'stone:#c0b19b')
        if (north && z < 20) {
          k.box(0, 0.49, -0.47, width + 0.025, 1.12, 0.55, '#35482c')
          // Keep a solid centre and break just the clipped edge seen through the railings.
          for (let u = -width / 2 + 0.06; u < width / 2; u += 0.17) {
            rigid(k, k.ground(u, -0.28), () => spray(k, random, [u, 1, -0.28], 0.26, leaves, 2))
          }
        }
        for (const y of [0.736, 1.862]) k.box(0, y, 0, width + 0.025, 0.042, 0.051, iron)
        const bars = Math.round(width / 0.173)
        for (let i = 0; i < bars; i++) {
          const u = width * (i / bars - 0.5)
          if (gate && gate * u > width / 2 - 0.47) continue
          if (i === 0) {
            k.box(u, 1.358, 0, 0.057, 1.448, 0.059, iron)
            k.cyl(u, 2.102, 0, 0.006, 0.069, 0.154, iron, 4)
            k.box(u, 1.911, 0, 0.104, 0.059, 0.103, iron)
          } else k.box(u, 1.31, 0, 0.024, 1.356, 0.024, iron)
        }
        if (!gate) return
        const u = gate * (width / 2 - 0.23)
        k.box(u, 0.33, 0, 0.46, 0.81, 0.46, weathered)
        k.box(u, 0.759, 0, 0.513, 0.104, 0.51, ashlar)
        k.box(u, 1.363, 0, 0.075, 1.217, 0.075, iron)
        k.cyl(u, 2.019, 0, 0.009, 0.081, 0.168, iron, 4)
        if (north)
          k.sign(-0.22, 0.43, 0.17, 1.58, 0.17, 'ST ANDREW’S STREET', '#f2eee4', '#292823', 0, {
            border: false,
            font: 'Arial, sans-serif',
          })
      })
    }
  })
}

// The white sashes have three panes across and two banks of three high.
// Flush glazing bars keep the distant wings inexpensive.
export function sash(k: Kit, x: number, sill: number, height: number, width = 1.19, tint = 'glass:#53616a') {
  const y = sill + height / 2
  k.box(x, y, 0.049, width + 0.24, height + 0.183, 0.148, weathered)
  panel(k, x, y, 0.128, width, height, tint)
  for (let i = 0; i <= 3; i++)
    panel(k, x + width * (i / 3 - 0.5), y, 0.137, i && i < 3 ? 0.022 : 0.066, height, frame)
  for (let i = 0; i <= 6; i++) panel(k, x, sill + (height * i) / 6, 0.139, width, i % 3 ? 0.021 : 0.053, frame)
  k.box(x, sill - 0.062, 0.141, width + 0.39, 0.112, 0.29, ashlar)
  for (const s of sides) k.box(x + s * (width / 2 + 0.099), y, 0.107, 0.118, height + 0.127, 0.117, honey)
  k.box(x, sill + height + 0.086, 0.106, width + 0.32, 0.126, 0.127, honey)
}

export function cornice(k: Kit, width: number, h: number, street: boolean) {
  const span = street ? width / 2 - 1.124 : width
  for (const x of street ? sides.map((s) => s * (1.124 + span / 2)) : [0]) {
    k.box(x, 0.088, 0.028, span, 0.49, 0.166, weathered)
    k.box(x, 0.357, 0.061, span, 0.094, 0.227, ashlar)
  }
  k.box(0, 3.393, 0.034, width, 0.083, 0.18, weathered)
  k.box(0, 3.494, 0.061, width, 0.127, 0.233, ashlar)
  k.box(0, h - 0.81, 0.09, width, 0.127, 0.36, weathered)
  k.box(0, h - 0.688, 0.125, width, 0.135, 0.417, ashlar)
  k.box(0, h - 0.052, 0.07, width, 0.113, 0.283, 'metal:#797770')
}

// Both footprints share the street wall between the Hall and Westmorland.
// The actual gate is 1.16 m in front of that wall at n1731266550.
export const frontYaw = Math.atan2(-28.7, 17.3)
export function front(k: Kit, paint: () => void) {
  k.at(423.05, 0, 45.45, frontYaw, paint)
}

type Point = [number, number, number]
export function arch(k: Kit, x: number, r: number, spring: number, door: boolean) {
  const fill = door ? '#191717' : 'glass:#56616b'
  const t = door ? 0.195 : 0.124
  const depth = door ? 0.39 : 0.25
  const base = door ? -0.112 : 0.52
  const y = (spring + base) / 2
  const radius = (i: number, radius: number, z: number): Point => [
    x + radius * Math.cos((i * Math.PI) / 16),
    spring + radius * Math.sin((i * Math.PI) / 16),
    z,
  ]
  // Unwrap both curved returns in metres. Near each spring the default
  // XY projection collapses the front and back edges onto the same line.
  const uv = (point: Point, i: number, size: number): [number, number] => [(i * Math.PI * size) / 16, point[2]]
  const outer = r + t
  k.box(x, y, 0.037, 2 * r, spring - base, 0.084, fill)
  for (let i = 0; i < 16; i++) {
    const j = i + 1
    const a = radius(i, r, 0.079),
      b = radius(j, r, 0.079)
    const c = radius(i, r, depth),
      d = radius(j, r, depth)
    const e = radius(i, outer, depth),
      f = radius(j, outer, depth)
    const g = radius(i, outer, 0),
      h = radius(j, outer, 0)
    k.tri([x, spring, 0.079], a, b, fill)
    k.tri(a, c, b, weathered, [uv(a, i, r), uv(c, i, r), uv(b, j, r)])
    k.tri(c, d, b, weathered, [uv(c, i, r), uv(d, j, r), uv(b, j, r)])
    k.tri(c, e, d, honey)
    k.tri(e, f, d, honey)
    k.tri(g, h, e, honey, [uv(g, i, outer), uv(h, j, outer), uv(e, i, outer)])
    k.tri(e, h, f, honey, [uv(e, i, outer), uv(h, j, outer), uv(f, j, outer)])
    k.rod(...e, ...f, 0.048, ashlar, 6)
  }
  for (const s of sides) {
    const u = x + s * (r + t / 2)
    k.box(u, y, depth / 2, t, spring - base, depth, honey)
    k.box(u, spring, depth / 2, t + 0.127, 0.124, depth + 0.121, ashlar)
    k.box(u, 0.205, depth / 2, t + 0.061, 0.43, depth + 0.08, weathered)
  }
  if (!door) {
    sash(k, x, 0.605, 1.86, 1.095)
    return
  }
  // A dark exterior threshold, with the leaves and fan of ironwork set back
  // from the stone reveal. The mapped private entrance remains closed.
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const u = s * (0.094 + 0.248 * i)
      k.box(u, 1.21, 0.108, 0.028, 2.514, 0.032, iron)
      k.rod(0, spring, 0.103, ...radius(8 + s * (i + 1) * 1.5, r, 0.103), 0.014, iron, 5)
    }
    k.box(s * 0.924, 0.976, 0.117, 0.183, 2.09, 0.074, '#40332a')
    k.box(s * 0.115, 1.036, 0.147, 0.032, 0.23, 0.05, 'metal:#aa8552')
  }
  k.box(0, spring, 0.119, 2 * r, 0.051, 0.04, iron)
}

export function lodge(k: Kit) {
  arch(k, 0, 1.052, 2.015, true)
  sash(k, 0, 4.116, 2.51, 1.24, 'glass:#4c5459')
}
