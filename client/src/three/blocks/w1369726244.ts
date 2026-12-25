import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coping, felt, frame, glass, level, light, pane } from '../regional/girtonGreen'
import { sheet } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Girton Green, the round lounge between the two ranges, with its links.
// Plan: OpenStreetMap contributors. Height: Environment Agency 1 m LiDAR, 11
// December 2019. The garden side was seen in the operator's courtyard and aerial
// views, read 25 December 2026. The side towards the turning circle repeats it.
// https://www.abbeyfieldliving.org.uk/independent-living/girton-green-in-cambridge-at-cb3-0gq/
const centre: Vec2 = [-1871.9, -2948.4],
  radius = 4.75,
  top = 9.6,
  facets = 36,
  clad = 'metal:#a3b0a8',
  seam = 'metal:#8d9a92',
  render = 'matte:#e9e7e0',
  cap = 'metal:#b9bec0'
// Turns local +Z towards the middle of the garden.
const garden = Math.atan2(0.75, 0.66)

/** Curved glazing between two angles from the garden axis. */
function curved(k: Kit, from: number, to: number, y: number, h: number, rows: number[]) {
  const n = Math.max(1, Math.round((to - from) / 0.19)),
    step = (to - from) / n,
    r = radius + 0.05,
    w = 2 * r * Math.tan(step / 2)
  for (let i = 0; i < n; i++)
    k.at(0, 0, 0, from + (i + 0.5) * step, () =>
      k.at(0, 0, r, 0, () => {
        pane(k, 0, y + h / 2, 0, w, h, frame)
        const ends = [0, ...rows, 1]
        ends.slice(1).forEach((t, j) => {
          const a = y + ends[j] * h + 0.04,
            b = y + t * h - 0.04
          pane(k, 0, (a + b) / 2, 0.014, w - 0.08, b - a, glass)
        })
      })
    )
}

/** White link from the lounge into a range: outer wall faces and a flat roof. */
function link(k: Kit, faces: [Vec2, Vec2][], roof: Vec2[]) {
  level(k, roof, top - 0.18, felt)
  for (const [a, b] of faces) {
    const w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, top / 2 - 0.2, -0.1, w, top + 0.2, 0.2, render)
      k.box(0, top + 0.04, -0.06, w + 0.04, 0.12, 0.4, cap)
    })
  }
}
/** Point between two corners, `more` metres beyond the second. */
const past = (a: Vec2, b: Vec2, more: number): Vec2 => {
  const t = 1 + more / length(a, b)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
/** Windows on the open part of a link wall, and the cap that rises over the eaves. */
function openings(k: Kit, a: Vec2, b: Vec2, wing: -1 | 1) {
  const w = length(a, b)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    const x = -wing * 0.1,
      s = Math.min(2.2, w - 0.8)
    light(k, x, 0.06, s, 2.35, 3, [0.78], false)
    for (const y of [3.45, 6.5]) light(k, x, y, s, 1.6, 3, [0.33, 0.66])
    k.box(wing * (w / 2 + 0.55), top + 0.28, -0.06, 1.7, 0.12, 0.44, cap, 0, 0, wing * 0.3)
  })
}

const model: BuildingDetail = {
  id: 'w1369726244',
  name: 'Girton Green, round lounge',
  partOf: 'w375554327',
  view: [-1886, -2958, -1875.4, -2951.4, 5],
  eaves: top,
  roofRise: 0,
  mass(k, { points: p }) {
    if (p.length !== 24) return false
    // Run each wall into the lounge at one end and through the eaves at the other.
    const south: [Vec2, Vec2] = [past(p[2], p[1], 2.1), past(p[1], p[2], 0.9)],
      west: [Vec2, Vec2] = [past(p[23], p[22], 0.9), past(p[22], p[23], 2.1)],
      east: [Vec2, Vec2] = [past(p[12], p[11], 0.9), past(p[11], p[12], 2.1)],
      north: [Vec2, Vec2] = [past(p[15], p[14], 2.1), past(p[14], p[15], 0.9)]
    link(k, [south, west], [south[0], south[1], west[0], west[1]])
    link(k, [east, north], [east[0], east[1], north[0], north[1]])
    openings(k, p[1], p[2], -1)
    openings(k, p[22], p[23], 1)
    openings(k, p[11], p[12], 1)
    openings(k, p[14], p[15], -1)
    k.at(centre[0], 0, centre[1], garden, () => {
      k.cyl(0, top / 2 - 0.2, 0, radius, radius, top + 0.4, clad, facets)
      const chord = 2 * radius * Math.tan(Math.PI / facets)
      for (let i = 0; i < facets; i++)
        k.at(0, 0, 0, ((i + 0.5) * 2 * Math.PI) / facets, () => {
          k.box(0, top / 2, radius, 0.035, top, 0.05, seam)
          k.box(0, top + 0.12, radius - 0.1, chord * 1.02, 0.36, 0.34, cap)
        })
      level(
        k,
        Array.from({ length: facets }, (_, i): Vec2 => {
          const a = (i * 2 * Math.PI) / facets
          return [Math.sin(a) * (radius - 0.2), Math.cos(a) * (radius - 0.2)]
        }),
        top + 0.03,
        felt
      )
      k.box(1.6, top + 0.2, -1.2, 1.1, 0.35, 0.9, 'metal:#dfe1e0')
      for (const turn of [0, Math.PI])
        k.at(0, 0, 0, turn, () => {
          for (const s of [-1, 1]) {
            const [a, b] = s < 0 ? [-1.02, -0.32] : [0.32, 1.02]
            curved(k, a, b, 3.4, 1.8, [0.34])
            curved(k, a, b, 6.42, 1.8, [0.34])
            curved(k, a, b, 0.08, 2.3, [0.3, 0.78])
          }
          curved(k, -0.3, 0.3, 0.04, 2.34, [0.8])
          k.at(0, 0, radius + 0.08, 0, () => {
            for (const s of [-1, 1]) k.box(s * 0.09, 1.05, 0.03, 0.03, 0.5, 0.05, coping)
          })
        })
    })
    // Keep both ends of the link roofs shut above the range roofs.
    for (const [a, b] of [
      [west[1], south[0]],
      [north[0], east[1]],
    ] as [Vec2, Vec2][])
      sheet(
        k,
        [
          [a[0], 8.2, a[1]],
          [b[0], 8.2, b[1]],
          [b[0], top, b[1]],
          [a[0], top, a[1]],
        ],
        render
      )
    return true
  },
}
export default model
