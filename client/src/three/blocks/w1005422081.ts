import type { Kit } from '../kit'
import { terrain } from '../kit'
import { band, casement, panel, pierced } from '../regional/libraryParts'
import { boardFence, sheet, shrub } from '../regional/placeParts'
import type { Vec2 } from '../../geo'
import type { BuildingDetail } from './types'

// The hall of the community centre, by Allies and Morrison and Rock Townsend,
// opened in 2022 to 2023. The flats and the street entrance are in w1005422080.
// Plan, section and views of September 2023:
//   https://www.rocktownsend.co.uk/community-projects/mill-road-community-centre-cambridge
// Glazed front square on, 20 May 2023:
//   https://www.cambridge2000.com/cambridge2000/html/2023/P5203147o.html
// The drawn hall is 14.9 by 11.6 m. OpenStreetMap maps 19.7 by 12.9 m, so the hall
// stands against the west edge and its fenced yard fills the rest. Heights are
// scaled from the section, to about 0.3 m.
const brick = 'stock:#b9a48e',
  zinc = 'metal:#b9bdc1',
  frame = 'metal:#aeb1ae',
  dark = 'metal:#4b5054'
const long = 14.9,
  deep = 11.6,
  eaves = 2.8,
  top = 6.7,
  over = 0.16

/** One slope, with its eave along local X at z = 0 and its face to +Z. */
function slope(k: Kit, w: number, run: number, seam: number) {
  const n = w / 2,
    cap = 0.8,
    rise = top - eaves
  sheet(
    k,
    [
      [-n, eaves, 0],
      [n, eaves, 0],
      [cap, top, -run],
      [-cap, top, -run],
    ],
    zinc
  )
  if (!seam) return
  const count = Math.floor(n / seam),
    pitch = Math.atan2(rise, run)
  for (let i = -count; i <= count; i++) {
    const t = Math.min(1, (n - Math.abs(i * seam) - 0.02) / (n - cap))
    if (t < 0.05) continue
    k.box(
      i * seam,
      eaves + (t * rise) / 2 + 0.012,
      (-t * run) / 2,
      0.028,
      0.05,
      t * Math.hypot(run, rise),
      'metal:#a7acb1',
      pitch
    )
  }
}

/** Glazed front with two pairs of doors, facing local +Z. North is on the left. */
function front(k: Kit) {
  const w = deep / 2,
    l = -4.36,
    r = 4.27,
    head = 2.62
  pierced(k, [-w, w], [-0.35, eaves], [[l, r, 0.02, head]], brick)
  panel(k, l, r, 0, head, 'glass:#46525a', -0.12)
  for (const x of [-4.33, -3.53, -2.63, -0.9, -0.3, 0.28, 0.88, 2.6, 3.4, 4.24])
    k.box(x, head / 2, -0.07, 0.07, head, 0.12, frame)
  for (const y of [head - 0.03, head - 0.45, 0.05]) k.box((l + r) / 2, y, -0.07, r - l, 0.07, 0.11, frame)
  for (const x of [-1.765, 1.74]) {
    // Doors with pale stiles, a rail and pull handles
    for (const u of [-0.77, -0.06, 0.06, 0.77]) k.box(x + u, 1.1, -0.06, 0.09, 2.1, 0.09, '#d8dad6')
    for (const y of [0.12, 2.1]) k.box(x, y, -0.06, 1.6, 0.12, 0.085, '#d8dad6')
    for (const u of [-0.42, 0.42]) k.box(x + u, 1.15, -0.1, 0.62, 0.08, 0.02, '#e8eae6')
    for (const u of [-0.16, 0.16]) k.box(x + u, 1.1, 0, 0.03, 0.36, 0.05, 'metal:#9a9d9c')
  }
  for (const x of [-4.95, 4.95]) {
    k.cyl(x, 2.12, 0.05, 0.17, 0.17, 0.1, '#eceee9', 14, Math.PI / 2)
    k.cyl(x, 2.12, 0.035, 0.19, 0.19, 0.06, '#5b5f5e', 14, Math.PI / 2)
  }
  k.box(-5.7, 1.35, 0.06, 0.09, 2.9, 0.09, '#d3d5d2')
}

const model: BuildingDetail = {
  id: 'w1005422081',
  name: 'Mill Road Community Centre',
  view: [1537.3, 502.6, 1551.9, 503.6, 2.6],
  wall: brick,
  eaves,
  roofRise: 0,
  mass(k, { points }) {
    if (points.length !== 4) return false
    // X runs east from the north-west corner and Z south.
    const [, [e, n], [x, z]] = points,
      yaw = Math.atan2(z - n, e - x)
    k.at(x, 0, z, yaw, () => {
      k.at(0, 0, deep / 2, -Math.PI / 2, () => front(k))
      k.at(long / 2, 0, deep, 0, () => {
        panel(k, -long / 2, long / 2, -0.35, eaves, brick)
        for (const s of [-long / 2 + 0.1, 0.05]) k.box(s, 1.35, 0.06, 0.09, 2.9, 0.09, '#c9ccc9')
      })
      k.at(long, 0, deep / 2, Math.PI / 2, () => {
        const holes: [number, number, number, number][] = [
          [-4.7, -3.9, 1.75, 2.4],
          [1.6, 2.4, 1.75, 2.4],
        ]
        pierced(k, [-deep / 2, deep / 2], [-0.35, eaves], holes, brick)
        for (const hole of holes) casement(k, hole, { frame, back: -0.08 })
        for (const s of [-3.1, 3.9]) {
          k.box(s, 1.03, 0.02, 0.96, 2.1, 0.05, frame)
          panel(k, s - 0.36, s + 0.36, 0.2, 1.95, 'glass:#4a565c', 0.05)
        }
      })
      // Only the part beside the store is clear of the flats.
      k.at(3.4, 0, 0, Math.PI, () => {
        panel(k, -3.4, 3.4, -0.35, eaves, brick)
        k.box(1.2, 1.05, 0.02, 1.02, 2.12, 0.05, 'metal:#8d9190')
      })

      const half = long / 4
      for (const mid of [half, 3 * half]) {
        const outer = mid === half ? -1 : 1
        // The roofs run over the outer walls and meet above a gutter.
        const n = deep / 2 + over,
          m = half + over / 2,
          cx = mid + (outer * over) / 2
        k.at(cx, 0, deep / 2 + n, 0, () => slope(k, 2 * m, n - 0.8, 0.53))
        k.at(cx, 0, deep / 2 - n, Math.PI, () => slope(k, 2 * m, n - 0.8, 1.06))
        k.at(cx + m, 0, deep / 2, Math.PI / 2, () => slope(k, 2 * n, m - 0.8, outer > 0 ? 0.53 : 0))
        k.at(cx - m, 0, deep / 2, -Math.PI / 2, () => slope(k, 2 * n, m - 0.8, outer < 0 ? 0.53 : 0))
        k.box(cx, top + 0.06, deep / 2, 1.76, 0.2, 1.76, dark)
        k.box(cx, top + 0.19, deep / 2, 1.45, 0.06, 1.45, 'glass:#8ea0a8')
        for (const s of [-1, 1]) {
          for (const t of [-1, 1])
            k.rod(
              cx + s * m,
              eaves + 0.02,
              deep / 2 + t * n,
              cx + s * 0.8,
              top,
              deep / 2 + t * 0.8,
              0.035,
              zinc,
              5
            )
          k.box(cx, eaves - 0.08, deep / 2 + s * n, 2 * m, 0.2, 0.05, zinc)
        }
        k.box(cx + outer * m, eaves - 0.08, deep / 2, 0.05, 0.2, 2 * n, zinc)
      }
      for (const s of [-1, 1]) {
        k.at(long / 2, 0, deep / 2 + (s * deep) / 2, s > 0 ? 0 : Math.PI, () =>
          band(k, -long / 2 - over, long / 2 + over, eaves - 0.17, eaves - 0.14, over, zinc)
        )
        k.at(long / 2 + (s * long) / 2, 0, deep / 2, (s * Math.PI) / 2, () =>
          band(k, -deep / 2 - over, deep / 2 + over, eaves - 0.17, eaves - 0.14, over, zinc)
        )
      }
    })
    if (k.scope !== 'district') return true
    const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)]
    const at = (u: number, v: number): Vec2 => [x + u * cos + v * sin, z - u * sin + v * cos]
    boardFence(
      k,
      [at(long + 0.06, deep), at(long + 0.06, 12.75), at(19.55, 12.75), at(19.55, 1.95)],
      1.8,
      '#8f7c66'
    )
    terrain(k, () => {
      k.convexGround([at(long, 0), at(long, 12.7), at(19.5, 12.7), at(19.5, 0)], -0.02, 'herringbone:#dbe3e2')
      k.convexGround([at(0, deep), at(0, 12.9), at(long, 12.9), at(long, deep)], -0.02, 'aggregate:#9c9280')
    })
    for (const [u, v, size, tint] of [
      [18.6, 11.6, 1.1, '#5d7f45'],
      [18.8, 9.4, 0.9, '#7a8f4d'],
      [18.7, 7, 1.2, '#56783f'],
      [18.8, 4, 0.8, '#7f9560'],
    ] as [number, number, number, string][])
      shrub(k, ...at(u, v), size, tint)
    return true
  },
}
export default model
