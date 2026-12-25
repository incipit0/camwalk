import type { Vec2 } from '../../geo'
import { edge, iron, outset, pitch, wall, type Point } from '../regional/magdaleneVillage'
import type { BuildingDetail } from './types'

// A plain store behind the Northampton Street gardens. The 2019 surface
// is only 1.6 to 2.5 m above the ground here. The boards, doors and felt
// roof are inferred, because no photograph shows this outline clearly.
const brick = 'stock:#cdbb9f',
  board = '#4a4239'
export const front = 2.05,
  back = 2.5

const model: BuildingDetail = {
  id: 'w137983102',
  name: 'Low garden store',
  partOf: 'w137983085',
  view: [-205, -699, -205.4, -707.2, 1.5],
  wall: brick,
  roof: '#55534f',
  eaves: front,
  roofRise: back - front,
  mass(k, site) {
    const p = site.points
    wall(k, site, p[0], p[1], front, board, [], (_, w, base, grade) => {
      const n = 7,
        bay = w / n
      for (let i = 0; i <= n; i++)
        k.box((i / n - 0.5) * w * 0.995, (base + front) / 2, 0.02, 0.12, front - base, 0.07, '#393229')
      for (let i = 0; i < n * 11; i++)
        k.box(
          ((i + 0.5) / (n * 11) - 0.5) * w,
          (base + front) / 2,
          0.004,
          0.016,
          front - base,
          0.012,
          '#342e27'
        )
      for (const i of [1, 4]) {
        const x = (i + 0.5) * bay - w / 2,
          step = Math.max(0.03, grade(x)) + 0.03
        for (const s of [-1, 1]) {
          k.box(x + s * 0.52, step + 0.93, 0.045, 1, 1.86, 0.05, '#554c41')
          for (const y of [0.3, 1.5]) k.box(x + s * 0.52, step + y, 0.075, 0.9, 0.09, 0.03, '#41392f')
        }
        k.box(x + 0.08, step + 0.98, 0.09, 0.05, 0.16, 0.03, iron)
      }
      k.box(0, base + 0.12, 0.03, w, 0.3, 0.06, brick)
    })
    wall(k, site, p[2], p[3], back, brick)
    // The end walls rise with the single slope of the roof.
    wall(k, site, p[1], p[2], front, brick, [], (_, w) =>
      k.tri([-w / 2, front, 0], [w / 2, front, 0], [w / 2, back, 0], brick)
    )
    wall(k, site, p[3], p[0], front, brick, [], (_, w) =>
      k.tri([-w / 2, front, 0], [w / 2, front, 0], [-w / 2, back, 0], brick)
    )
    const out = outset(p, [0.22, 0.12, 0.12, 0.12])
    const at = ([x, z]: Vec2, y: number): Point => [x, y, z]
    const rim = [
      at(out[0], front + 0.02),
      at(out[1], front + 0.02),
      at(out[2], back + 0.05),
      at(out[3], back + 0.05),
    ]
    pitch(k, rim, '#55534f', '#3a352f')
    rim.forEach((q, i) => edge(k, q, rim[(i + 1) % 4], 0.045, i ? '#3a3631' : iron))
    return true
  },
}
export default model
