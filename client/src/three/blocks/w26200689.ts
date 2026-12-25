import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  brick,
  coping,
  glassDoors,
  level,
  pierced,
  quad,
  side,
  study,
  within,
} from '../regional/churchillGlass'
import type { BuildingDetail } from './types'

// Pavilion and Gym. South front, verandah and deck:
// https://www.geograph.org.uk/photo/3108978 (26 August 2012)
// https://www.geograph.org.uk/photo/7819024 (6 July 2024)
// Glass ridge, porch and brown brick: https://www.geograph.org.uk/photo/3108989 (26 August 2012)
// Section of the ridge and the verandah: DSDHA, 2007.
// https://dsdha.co.uk/projects/the-moller-centre
// Heights: 1 m lidar, about December 2019. The Study Centre stands against the
// north wall and shares the ridge, which this block draws whole.
// Estimated: the end walls and the position of the glazed doors.
const timber = 'matte:#3a302a',
  stained = 'matte:#96603a',
  steel = 'metal:#c3c8c9',
  bars = 'matte:#eef1f0',
  blue = 'plateGlass:#a9c4d2'
const top = 3.75,
  front = 14, // South wall, behind the verandah
  edge = 15.7,
  long = 54

/** Glass ridge on white bars over the shared wall. It runs on past the west entrance. */
function ridge(k: Kit) {
  const [from, to] = [8, 55.5],
    half = 1.535,
    foot = 3.97,
    apex = 5.5,
    n = 24,
    pitch = (to - from) / n
  level(k, [from, 51.7], [-half, half], top - 0.14, 'matte:#c4c9c6')
  for (const s of [-1, 1]) {
    const z = s * half
    const glass = (a: number, b: number) => {
      const ring: [number, number, number][] = [
        [a, foot, z],
        [b, foot, z],
        [b, apex, 0],
        [a, apex, 0],
      ]
      // Both faces, so that the far slope shows through the near one
      for (let i = 0; i < 2; i++, ring.reverse()) {
        k.tri(ring[0], ring[1], ring[2], blue)
        k.tri(ring[0], ring[2], ring[3], blue)
      }
    }
    glass(from, to)
    for (let i = 0; i < n; i++) {
      const u = from + i * pitch
      k.rod(u, foot, z, u + pitch / 2, apex, 0, 0.026, bars, 4)
      k.rod(u + pitch / 2, apex, 0, u + pitch, foot, z, 0.026, bars, 4)
    }
    // Upstand on the roofs, then a gutter that carries on as a beam over the porch
    k.box((from + 51.7) / 2, (foot + 3.2) / 2, z * 0.97, 51.7 - from, foot - 3.2, 0.1, 'metal:#a9aeae')
    k.box((from + to) / 2, foot - 0.02, z, to - from + 0.2, 0.12, 0.14, steel)
  }
  k.rod(from, apex + 0.02, 0, to, apex + 0.02, 0, 0.045, bars, 6)
  for (const [u, face] of [
    [from, -1],
    [to, 1],
  ]) {
    for (const s of [-1, 1]) k.rod(u, foot, s * half, u, apex, 0, 0.03, bars, 4)
    k.at(u, 0, 0, (face * Math.PI) / 2, () => {
      if (face < 0) k.tri([-half, foot, 0], [half, foot, 0], [0, apex, 0], blue)
    })
  }
  k.cyl(30, apex + 0.2, 0, 0.3, 0.3, 0.5, steel, 12)
  k.cyl(30, apex + 0.52, 0, 0.12, 0.44, 0.16, steel, 12)
}

const model: BuildingDetail = {
  id: 'w26200689',
  name: 'Pavilion and Gym, Churchill College',
  view: [-1128, -1058, -1134, -1083, 1.8],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 7) return false
    within(k, study, () => {
      const wall = (a: Vec2, b: Vec2, row?: Parameters<typeof pierced>[5]) =>
        side(k, a, b, (w) => {
          if (row) pierced(k, w, -1.5, top, brick, row)
          else quad(k, 0, w, -1.5, top, 0, brick)
          k.box(w / 2, top + 0.025, -0.11, w + 0.05, 0.05, 0.27, coping)
        })
      wall([-0.3, front], [0, 0], { y: 2.2, Y: 2.9, holes: [[5.6, 8.2]] })
      wall([53.9, 3.3], [long, front], { y: 2.2, Y: 2.9, holes: [[0.9, 3.5]] })
      wall([51.7, 3.3], [53.9, 3.3])
      level(k, [-0.1, 51.7], [1.5, front], top - 0.1, 'matte:#6b6a67')
      level(k, [51.7, long - 0.05], [3.3, front], top - 0.1, 'matte:#6b6a67')
      level(k, [-0.1, 8], [0, 1.5], top - 0.1, 'matte:#6b6a67')
      k.box(4, top - 0.02, 0, 8, 0.3, 0.25, brick)

      // South front: a low brick sill, then dark windows for the whole length
      side(k, [long, front], [-0.3, front], (w) => {
        const pitch = w / 50.5,
          sill = 0.9,
          head = 2.5
        const doors = [12.5, 34.5].map((i) => i * pitch)
        quad(k, 0, w, head, top, 0, timber)
        k.box(w / 2, top + 0.025, -0.11, w + 0.05, 0.05, 0.27, coping)
        let x = 0
        for (const d of [...doors, w + 1]) {
          const end = Math.min(w, d - 1.02)
          quad(k, x, end, -0.1, sill, 0, brick)
          k.box((x + end) / 2, sill + 0.02, 0.03, end - x, 0.05, 0.12, timber)
          quad(k, x, end, sill, head, -0.06, 'glass:#2a3135')
          x = d + 1.02
        }
        for (const d of doors) glassDoors(k, d, 0.02, 1.95, 2.4, 'glass:#333d41')
        for (let i = 0; i <= 50; i++) {
          const u = Math.min(w - 0.04, 0.04 + i * pitch)
          if (doors.every((d) => Math.abs(d - u) > 1))
            k.box(u, (sill + head) / 2, 0, 0.07, head - sill, 0.12, timber)
        }
        k.box(w / 2, 2.12, -0.02, w, 0.05, 0.07, timber)

        // Lean-to roof on dark rafters. The outer strip is translucent.
        const deep = edge - front,
          tilt = 0.17
        k.box(w / 2, 3.03, 0.72, w + 0.1, 0.05, 1.46, timber, tilt)
        k.box(w / 2, 2.87, 1.65, w + 0.1, 0.035, 0.46, 'enamel:#eceff0', tilt)
        for (let i = 0; i <= 50; i++)
          k.box(0.05 + i * (w / 50.2), 2.86, deep / 2 + 0.05, 0.08, 0.2, deep + 0.1, timber, tilt)
        k.box(w / 2, 2.42, deep - 0.3, w, 0.24, 0.12, timber)
        // Daylight through the outer strip, seen over the beam from the field
        k.box(w / 2, 2.67, deep - 0.33, w, 0.26, 0.03, 'enamel:#eceff0')
        for (let i = 0; i <= 12; i++) {
          const u = 0.4 + (i * (w - 0.8)) / 12
          k.box(u, 1.17, deep - 0.3, 0.15, 2.3, 0.15, timber)
          k.box(u, 0.07, deep - 0.3, 0.19, 0.12, 0.19, steel)
        }

        // Deck at floor level, with a step down to the paving where the ground is near
        for (let i = 0; i < 12; i++)
          k.box(
            w / 2,
            0,
            (i + 0.5) * (deep / 12),
            w,
            0.05,
            deep / 12 - 0.012,
            i % 3 ? 'matte:#6f665a' : 'matte:#625a50'
          )
        quad(k, 0, w, -1.5, -0.14, deep - 0.05, brick)
        k.box(w / 2, -0.08, deep - 0.05, w, 0.13, 0.05, 'matte:#5d5349')
        for (const s of [0, w]) k.box(s, -0.7, deep / 2, 0.08, 1.4, deep - 0.1, 'matte:#5d5349')
        k.box(17.2, -0.45, deep + 0.15, 33.6, 0.6, 0.36, 'matte:#6a6156')
        const table = (u: number) =>
          k.at(u, 0.02, 0.85, 0, () => {
            const wood = 'matte:#85786a'
            for (const v of [-0.24, 0, 0.24]) k.box(0, 0.73, v, 1.7, 0.04, 0.22, wood)
            for (const s of [-1, 1]) {
              k.box(0, 0.44, s * 0.58, 1.7, 0.04, 0.22, wood)
              k.box(s * 0.58, 0.4, 0, 0.07, 0.09, 1.3, wood)
              for (const t of [-1, 1]) k.rod(s * 0.58, 0.71, t * 0.2, s * 0.58, 0, t * 0.55, 0.045, wood, 5)
            }
          })
        for (const u of [7.1, 24.9, 42.7]) table(u)
        for (const u of [16.2, 32.8]) {
          k.cyl(u, 0.47, 0.42, 0.24, 0.22, 0.9, 'matte:#4a4c4a', 12)
          k.cyl(u, 0.95, 0.42, 0.25, 0.25, 0.06, 'matte:#33342f', 12)
        }
      })

      ridge(k)
      // Porch below the end of the ridge, on a pair of stained posts
      const [u0, u1] = [51.7, 55.4]
      k.box((u0 + u1) / 2, 2.86, -1.65, u1 - u0, 0.42, 3.3, 'matte:#6e4527')
      k.box((u0 + u1) / 2, 3.09, -1.65, u1 - u0 + 0.06, 0.05, 3.36, coping)
      for (const u of [54.7, 55.12]) {
        k.box(u, 1.2, -0.16, 0.2, 2.7, 0.2, stained)
        for (const y of [0.05, 2.52]) k.box(u, y, -0.16, 0.24, 0.24, 0.24, steel)
        k.rod(u, 3.1, -0.16, u, 3.95, u < 55 ? 1.5 : -1.5, 0.03, steel, 6)
      }
    })
    return true
  },
}
export default model
