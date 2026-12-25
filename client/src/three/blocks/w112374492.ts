import type { Vec2 } from '../../geo'
import { cheek, pane, shelf } from '../regional/lasdunRange'
import { sheet, walls } from '../regional/placeParts'
import { climber, pierced, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Squash courts and gym of Fitzwilliam College, David Roberts, 1981. East side:
// Cambridge 2000, about 22 August 2000. Roof section and its place on the plan:
// 1 m lidar, December 2019. The window in the street gable is in the view of
// Gatehouse Court of 17 November 2007. The west side was not seen: its high
// window strip repeats the east side.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8222142.html
// https://www.geograph.org.uk/photo/614332
const brick = 'stock:#b3a28a',
  tiles = 'slate:#7d7c75',
  timber = '#5a2f26',
  black = 'metal:#262829',
  dark = 'glass:#3a4245'
/** Depth from the west wall, then height. The clerestory stands between the third and the fourth. */
const section: Vec2[] = [
  [0, 6.3],
  [5.6, 8.3],
  [12.3, 5.75],
  [12.3, 4.7],
  [15.3, 2.75],
]

const model: BuildingDetail = {
  id: 'w112374492',
  name: 'Squash Courts, Fitzwilliam College',
  partOf: 'w112374510',
  view: [-880, -1163, -890, -1169, 3],
  wall: brick,
  roof: tiles,
  eaves: 6.3,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6) return false
    walls(k, site, 6.3, ({ w }, base, i) => {
      k.at(-w / 2, 0, 0, 0, () => {
        const strip = (n: number, y: number, Y: number): Hole[] =>
          Array.from({ length: n }, (_, j) => ({
            l: 1 + (j * (w - 1.4)) / n,
            r: 0.4 + ((j + 1) * (w - 1.4)) / n,
            y,
            Y,
            deep: 0.14,
          }))
        const lights = (holes: Hole[]) => {
          for (const { l, r, y, Y } of holes) {
            pane(k, l, r, y, Y, -0.14, timber)
            for (const s of [0, 1]) {
              const a = l + ((r - l) * s) / 2
              pane(k, a + 0.05, a + (r - l) / 2 - 0.05, y + 0.06, Y - 0.05, -0.125, dark)
            }
          }
        }
        /** Gable wall. `at` turns a depth into a distance along the wall. */
        const gable = (at: (t: number) => number, light: boolean) => {
          for (const [a, b] of [
            [0, 1],
            [1, 2],
            [3, 4],
          ]) {
            const [q, r] = [section[a], section[b]].sort((m, n) => at(m[0]) - at(n[0]))
            const [l, x] = [at(q[0]), at(r[0])]
            sheet(
              k,
              [
                [l, base, 0],
                [x, base, 0],
                [x, r[1], 0],
                [l, q[1], 0],
              ],
              brick
            )
          }
          if (!light) return
          const x = at(6)
          k.box(x, 6.9, 0.02, 0.8, 0.8, 0.05, timber)
          k.box(x, 6.9, 0.045, 0.64, 0.64, 0.03, dark)
        }
        if (i === 4) {
          const holes = strip(8, 5.45, 6.05)
          pierced(k, [0, w], [base, 6.32], holes, brick)
          lights(holes)
        } else if (i === 5) gable((t) => t, true)
        else if (i === 3) {
          gable((t) => w - t, false)
          pane(k, 0, w - 15.3, base, 2.55, 0, brick)
        } else if (i === 0) {
          const holes = strip(8, 2.05, 2.55)
          pierced(k, [0, w], [base, 2.72], holes, brick)
          lights(holes)
        } else pane(k, 0, w, base, 2.55, 0, brick)
      })
    })
    // Roof, along the building from its north end
    const [a, b] = [p[4], p[5]],
      long = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const [l, r] = [-0.12, long + 0.12]
      const at = ([t, y]: Vec2, x: number): [number, number, number] => [x, y, -t]
      const slope = (from: Vec2, to: Vec2, over: number) => {
        // `to` is the eaves and `from` the top of each slope.
        const n = Math.hypot(to[0] - from[0], to[1] - from[1]),
          eave: Vec2 = [to[0] + ((to[0] - from[0]) * over) / n, to[1] + ((to[1] - from[1]) * over) / n],
          west = to[0] < from[0]
        const face = [at(eave, l), at(eave, r), at(from, r), at(from, l)]
        sheet(k, west ? face : [face[1], face[0], face[3], face[2]], tiles)
        // Soffit, gutter and pipe
        const back = west ? 0 : -to[0]
        shelf(k, l, r, eave[1] - 0.04, Math.max(-eave[0], back), Math.min(-eave[0], back), -1, timber)
        k.box(long / 2, eave[1] - 0.03, -eave[0] + (west ? 0.05 : -0.05), r - l, 0.11, 0.11, black)
        // Both verges
        const pitch = Math.atan2(from[1] - eave[1], eave[0] - from[0])
        for (const x of [l, r])
          k.box(
            x,
            (from[1] + eave[1]) / 2 - 0.07,
            -(from[0] + eave[0]) / 2,
            0.05,
            0.16,
            Math.hypot(from[0] - eave[0], from[1] - eave[1]),
            timber,
            -pitch
          )
      }
      slope(section[1], section[0], 0.35)
      slope(section[1], section[2], 0.5)
      slope(section[3], section[4], 0.4)
      k.box(long / 2, 8.33, -5.6, r - l, 0.09, 0.26, 'slate:#6b6a65')
      // Timber clerestory: pairs of louvred lights between boarded panels
      k.at(long, 0, -12.3, Math.PI, () => {
        pane(k, 0, long, 4.6, 5.75, 0, timber)
        for (let i = 0; i < 8; i++)
          for (const s of [0, 1]) {
            const x = 0.55 + (i * (long - 0.7)) / 8 + s * 0.98
            k.box(x + 0.43, 5.2, 0.015, 0.92, 0.86, 0.03, '#6f3b30')
            pane(k, x + 0.06, x + 0.8, 4.84, 5.56, 0.035, '#4d5350')
            for (let j = 0; j < 6; j++)
              pane(k, x + 0.06, x + 0.8, 4.87 + j * 0.12, 4.94 + j * 0.12, 0.045, '#8b918a')
          }
        k.box(long / 2, 4.74, 0.06, long, 0.08, 0.14, black)
      })
      for (const x of [6.8, 13.7]) k.box(x, 5.15, -12.42, 0.09, 1.2, 0.09, black)
      // Low roof over the lobby at the north end
      const [m, n] = [-15.3, -18.5]
      shelf(k, -0.2, 2.2, 2.6, m, n, 1, 'matte:#6d6d69')
      k.box(1, 2.55, n - 0.02, 2.44, 0.22, 0.06, timber)
      k.box(2.22, 2.55, (m + n) / 2, 0.06, 0.22, m - n, timber)
      k.box(-0.2, 2.55, (m + n) / 2, 0.06, 0.22, m - n, timber)
      cheek(k, 0, 2.5, 4.7, -12.3, -12.4, -1, brick)
    })
    // Climbers over much of the wall by the car park
    if (k.scope === 'district') {
      const [q, s] = [p[0], p[1]],
        w = Math.hypot(s[0] - q[0], s[1] - q[1])
      k.at((q[0] + s[0]) / 2, 0, (q[1] + s[1]) / 2, Math.atan2(q[1] - s[1], s[0] - q[0]), () => {
        for (const [l, r, y, Y] of [
          [-w / 2 + 0.3, -4.2, -0.1, 2.5],
          [-4.2, 0.6, -0.1, 2.4],
          [2, 6.2, -0.1, 2.6],
          [7, w / 2 - 0.2, -0.1, 2.5],
        ])
          climber(k, [l, r], [y, Y], { seed: l, thick: 0.08, leaves: 6, size: 0.46 })
      })
    }
    return true
  },
}
export default model
