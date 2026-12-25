import type { Vec2 } from '../../geo'
import { fan, inCollege, sash, wall } from '../regional/hughesHall'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Hughes Hall dining and meeting pavilion by Lyster, Grillet and Harding, 1987.
// Front, roof and lantern: Cambridge 2000, photograph of 11 August 2000.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8112039.html
// The other slopes: aerial photograph, Feilden Fowles, Hughes Hall.
// https://www.feildenfowles.co.uk/projects/hughes-hall/
// Four gables carry a pyramid of four folded slopes, which also covers the splayed
// corners. Its heights fit Environment Agency 1 m lidar. Side windows are estimates.
const brick = 'brick:#c8a78c',
  pale = 'brick:#d6b89c',
  metal = 'metal:#aab3aa',
  seam = 'metal:#c3cac3',
  edge = 'metal:#6d7678',
  glass = 'glass:#54626a'
const centre: Vec2 = [68.66, -5.47],
  half: Vec2 = [4.8, 5.28],
  crown = 8.6,
  fall = 2.25
/** Roof height over a point in college metres. */
const over = (u: number, v: number) =>
  crown - fall * (Math.abs(u - centre[0]) / half[0] + Math.abs(v - centre[1]) / half[1])

const model: BuildingDetail = {
  id: 'w136176025',
  name: 'Pavilion Room, Hughes Hall',
  partOf: 'w135921496',
  view: [1097, 411, 1106.7, 401.2, 3.5],
  wall: brick,
  roof: metal,
  eaves: 4.6,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 14) return false
    inCollege(k, () => {
      const ring: Vec2[] = [
        [63.58, -11.96],
        [65.39, -10.75],
        [71.91, -10.75],
        [73.22, -12.32],
        [75.05, -10.72],
        [73.46, -9.14],
        [73.46, -3.2],
        [74.97, -2.06],
        [73.48, -0.04],
        [64.26, -0.35],
        [62.19, -1.75],
        [63.86, -3.31],
        [63.86, -8.83],
        [62.19, -10.11],
      ]
      const gables = [1, 5, 8, 11]
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          face = gables.indexOf(i)
        wall(k, a, b, (w) => {
          const top: Vec2[] = [[w, over(...b) - 0.03]]
          if (face >= 0) {
            // The gable peaks where the wall crosses the middle of the room.
            const axis = face % 2 ? 1 : 0,
              t = (centre[axis] - a[axis]) / (b[axis] - a[axis])
            top.push([w * t, over(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) - 0.03])
          }
          fan(k, [[0, -0.35], [w, -0.35], ...top, [0, over(...a) - 0.03]], 0, brick)
          if (face === 0)
            for (const s of [-1, 0, 1]) {
              const x = w / 2 + s * 2.2
              sash(k, x, 0.04, 1.6, 2.85, { rise: 0.74, rows: 3, head: pale, sill: 'stone:#b9b1a2' })
              k.box(x, 2.08, 0.045, 1.5, 0.1, 0.06, '#f0ede3')
              k.box(x, 1.05, 0.045, 0.13, 2, 0.06, '#f0ede3')
              k.box(x + 0.09, 1.05, 0.09, 0.03, 0.26, 0.04, 'metal:#a9adad')
            }
          else if (face === 1 || face === 3)
            sash(k, w / 2, 0.75, 2.3, 2.4, { lights: 4, rows: 3, rise: 0.8, head: pale })
          // The corner store beside the front faces the drive.
          else if (i === 3) {
            k.box(w / 2, 1.05, 0.02, 1.5, 2.1, 0.05, '#dedbd0')
            k.box(w / 2, 1.05, 0.05, 0.04, 2.1, 0.02, '#a9a69c')
          }
        })
      })

      // One slope between each two gables. It runs down to the splayed corner.
      const out = 1.025,
        lift = (u: number, v: number, y = 0): P3 => [u, over(u, v) + y, -v]
      const wide = ring.map(
        ([u, v]): Vec2 => [centre[0] + (u - centre[0]) * out, centre[1] + (v - centre[1]) * out]
      )
      const eaves: P3[][] = gables.map((at, g) => {
        const middle = (i: number): Vec2 => {
          const flip = i % 2 ? 0 : 1,
            p: Vec2 = [...centre]
          p[flip] += half[flip] * out * [-1, 1, 1, -1][i]
          return p
        }
        const next = gables[(g + 1) % 4]
        const corner: Vec2[] = []
        for (let i = at + 1; i !== (next + 1) % 14; i = (i + 1) % 14) corner.push(wide[i])
        return [middle(g), ...corner, middle((g + 1) % 4)].map(([u, v]) => lift(u, v))
      })
      const apex: P3 = [centre[0], crown, -centre[1]]
      eaves.forEach((line, g) => {
        for (let i = 1; i < line.length; i++) {
          const [p, q] = [line[i - 1], line[i]]
          k.tri(apex, p, q, metal)
          const low = (a: P3): P3 => [a[0], a[1] - 0.18, a[2]]
          k.tri(low(p), low(q), q, edge)
          k.tri(low(p), q, p, edge)
        }
        // Raised seams follow the fall from the ridges to the eaves.
        const su = g === 0 || g === 1 ? 1 : -1,
          sv = g === 0 || g === 3 ? -1 : 1
        const point = (p: number, q: number, y = 0.035): P3 =>
          lift(centre[0] + su * half[0] * p, centre[1] + sv * half[1] * q, y)
        const face = (a: P3, b: P3, c: P3, d: P3, tint: string) => {
          const up = su * sv < 0
          for (const [m, n] of [
            [b, c],
            [c, d],
          ])
            k.tri(a, up ? m : n, up ? n : m, tint)
        }
        const line2 = (p: number, q: number, P: number, Q: number) =>
          face(
            point(p + 0.005, q - 0.005),
            point(P + 0.005, Q - 0.005),
            point(P - 0.005, Q + 0.005),
            point(p - 0.005, q + 0.005),
            seam
          )
        for (let i = 1; i < 10; i++) {
          const t = i / 10
          line2(0.005, t, 1 - t, 1)
          line2(t, 0.005, 1, 1 - t)
        }
        line2(0.1, 0.1, 1.22, 1.22)
        // Ridge roll down to each gable, and one rooflight on each open slope.
        const [a, b] = [point(0, 0.12, 0.02), point(0, 1.02, 0.02)]
        if (g === 0 || g === 2) k.rod(...a, ...b, 0.06, seam, 6)
        const [c, d] = [point(0.12, 0, 0.02), point(1.02, 0, 0.02)]
        if (g === 0 || g === 2) k.rod(...c, ...d, 0.06, seam, 6)
        if (g !== 1)
          for (const [r, y, tint] of [
            [0, 0.07, edge],
            [0.018, 0.085, glass],
          ] as const)
            face(
              point(0.4 + r, 0.22 + 2 * r, y),
              point(0.68 - 2 * r, 0.5 - r, y),
              point(0.5 - r, 0.68 - 2 * r, y),
              point(0.22 + 2 * r, 0.4 + r, y),
              tint
            )
      })

      // Glazed octagonal lantern with a metal cap and a ball.
      k.at(centre[0], 0, -centre[1], Math.PI / 8, () => {
        k.cyl(0, 8.1, 0, 0.92, 0.98, 0.5, edge, 8)
        k.cyl(0, 8.8, 0, 0.8, 0.8, 0.95, glass, 8)
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          k.rod(
            0.84 * Math.sin(a),
            8.3,
            0.84 * Math.cos(a),
            0.84 * Math.sin(a),
            9.28,
            0.84 * Math.cos(a),
            0.05,
            edge,
            5
          )
        }
        k.cyl(0, 9.3, 0, 1, 1, 0.1, edge, 8)
        k.cyl(0, 9.62, 0, 0.05, 1, 0.56, metal, 8)
        k.cyl(0, 10, 0, 0.03, 0.06, 0.3, edge, 6)
        k.ball(0, 10.2, 0, 0.1, 0.1, 0.1, 'metal:#d2d6d2')
      })
    })
    return true
  },
}
export default model
