import type { Vec2 } from '../../geo'
import { terrain } from '../kit'
import { pitched, sheet } from '../regional/placeParts'
import { deck, fronted, wall } from '../regional/regentShopParts'
import { front, leaf, spread, type Floor } from '../regional/regentTerraceParts'
import { opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Hobbs Pavilion, the cricket pavilion of 1930 on Parker's Piece: a pantiled hip roof over an
// open veranda, a clock turret and two low wings.
// Outline: OpenStreetMap. Eaves and ridges: Environment Agency 1 m lidar, 11 December 2019.
// Front: cambridge2000.com P53115110, May 2004, Geograph 698969 and 1333287, about 2008.
// Use: https://www.cambridge.gov.uk/hobbs-pavilion-community-room
// Date: Historic Core Appraisal, Regent Terrace, 2016.
// Estimated: the turret above the roof, the back and its entrance, and sizes of the woodwork.
const brick = 'brick:#a97f74',
  pantile = 'pantile:#8a6a58',
  joinery = '#eceae2',
  oak = '#5c4636'
const block: BuildingDetail = {
  id: 'w109694359',
  name: 'Hobbs Pavilion',
  view: [612.6, 162.4, 597.2, 157.2, 3],
  eaves: 3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 20) return false
    fronted(k, site, 4, (r, foot, lift) => {
      const step = 0.42,
        back = -2.1,
        w = r[5][0]
      // Three shallow steps, then the veranda below the main roof
      for (let i = 0; i < 3; i++)
        k.box(
          w / 2,
          (foot + ((i + 1) * step) / 3) / 2,
          0.75 - i * 0.36,
          w - 1.2,
          ((i + 1) * step) / 3 - foot,
          0.38,
          '#b8b0a2'
        )
      k.box(w / 2, (foot + step) / 2, back / 2 - 0.08, w - 0.02, step - foot, -back - 0.1, '#b8b0a2')
      const doors = [4.9, 10, 15.1]
      wall(k, [0.4, back], [w - 0.4, back], [step, 3.4], brick, {
        holes: [
          ...doors.map((x) => opening(x - 0.4, 4.1, step, 2.75, 0.1)),
          opening(1, 0.95, step, 2.5, 0.1),
          opening(w - 1.8, 0.95, step, 2.5, 0.1),
        ],
        lining: joinery,
      })
      k.at(0, step, back, 0, () => {
        for (const x of doors) {
          // Five tall folding lights in each bay
          k.box(x, 1.17, -0.09, 4.1, 2.33, 0.02, 'glass:#3b4754')
          for (let i = 0; i <= 5; i++) k.box(x + (i / 5 - 0.5) * 4.02, 1.17, -0.05, 0.12, 2.33, 0.08, joinery)
          for (const y of [0.3, 2.25]) k.box(x, y, -0.05, 4.1, y < 1 ? 0.6 : 0.16, 0.07, joinery)
          for (let i = 0; i < 5; i++) k.box(x + (i / 5 - 0.4) * 4.02, 1.45, -0.06, 0.03, 1.6, 0.04, joinery)
        }
        for (const x of [1.4, w - 1.4]) leaf(k, opening(x, 0.95, 0, 2.08, 0.06), joinery)
      })
      for (const x of [0.25, 2.35, 7.45, 12.55, 17.65, w - 0.25]) {
        k.box(x, (step + 2.75) / 2, -0.12, 0.2, 2.75 - step, 0.2, oak)
        for (const s of [-1, 1])
          if (x + s > 0 && x + s < w) k.rod(x + s * 0.08, 2.1, -0.12, x + s * 0.65, 2.7, -0.12, 0.06, oak, 4)
      }
      k.box(w / 2, 2.8, -0.12, w, 0.18, 0.22, oak)
      for (const x of [0.02, w - 0.02])
        wall(k, x < 1 ? [x, back] : [x, 0], x < 1 ? [x, 0] : [x, back], [step, 1.2], brick)
      sheet(
        k,
        [
          [0, 2.95, back],
          [w, 2.95, back],
          [w, 2.95, 0],
          [0, 2.95, 0],
        ],
        '#d9d5c9'
      )

      // Main roof, wings and the hall behind
      const roofs: [
        x: number,
        z: number,
        half: number,
        deep: number,
        eaves: number,
        ridge: number,
        hip: Vec2,
        turn: number,
      ][] = [
        [w / 2, -6.65, w / 2, 6.65, 2.95, 6.05, [5.4, 5.4], 0],
        [-1.6, -6.3, 3.3, 3.2, 2.75, 4.5, [2.9, 0], 0],
        [w + 1.8, -6.7, 2.5, 3.1, 2.75, 4.5, [0, 2.5], 0],
        [11, -12.6, 4.5, 5.75, 2.8, 5, [3.6, 0], Math.PI / 2],
      ]
      for (const [x, z, half, deep, eaves, ridge, hips, turn] of roofs)
        k.at(x, 0, z, turn, () =>
          pitched(k, {
            w: half,
            d: deep,
            eaves,
            ridge,
            hips,
            finish: pantile,
            wall: brick,
            over: 0.4,
            trim: oak,
          })
        )
      const strip = (l: number): Floor[] =>
        l > 3
          ? [
              {
                at: spread(Math.round(l / 1.2), 0.4, l - 0.4),
                w: 1.05,
                sill: 2.05,
                head: 2.6,
                look: [1, 1],
                ledge: false,
              },
            ]
          : []
      const top = 2.85
      r.forEach((p, i) => {
        if (i === 4) return
        const q = r[(i + 1) % r.length],
          l = Math.hypot(q[0] - p[0], q[1] - p[1])
        const entry = i === 14
        front(k, p, q, [foot, top], brick, {
          lift,
          floors: entry
            ? [{ at: [1.8, 9.7], w: 1.6, sill: 1.1, head: 2.4, look: [3, 2] }]
            : i === 2 || i === 6 || i === 1 || i === 7
              ? strip(l)
              : l > 4
                ? [{ at: [l / 2], w: 1.4, sill: 1.1, head: 2.3, look: [2, 2] }]
                : [],
          doors: entry ? [{ x: 5.7, w: 1.6, paint: '#3f5a4d', head: 2.3 }] : [],
        })
      })
      // Stores at the back corners, under flat felt
      for (const ring of [
        [r[17], r[18], r[19], r[0], [2.9, -9.4]],
        [r[9], r[10], r[11], r[12], [17.9, -9.6]],
      ] as Vec2[][])
        deck(k, ring, top)

      // Clock turret astride the ridge
      k.at(w / 2, 0, -6.65, 0, () => {
        k.box(0, 6.35, 0, 1.5, 0.9, 1.5, pantile)
        k.box(0, 7.25, 0, 1.2, 1.3, 1.2, joinery)
        for (let i = 0; i < 4; i++)
          k.at(0, 7.25, 0, (i * Math.PI) / 2, () => {
            k.cyl(0, 0, 0.61, 0.42, 0.42, 0.04, '#f7f5ee', 16, Math.PI / 2)
            k.box(0, 0.13, 0.64, 0.035, 0.28, 0.02, '#23262a')
            k.box(0.1, 0, 0.64, 0.2, 0.035, 0.02, '#23262a')
            sheet(
              k,
              [
                [-0.85, 0.62, 0.85],
                [0.85, 0.62, 0.85],
                [0.06, 1.75, 0.06],
                [-0.06, 1.75, 0.06],
              ],
              pantile
            )
          })
        k.box(0, 7.88, 0, 1.6, 0.06, 1.6, joinery)
        k.rod(0, 8.9, 0, 0, 10, 0, 0.025, '#23262a', 5)
        k.box(0.05, 9.75, 0, 0.6, 0.14, 0.02, '#23262a')
        k.box(0, 9.35, 0, 0.5, 0.025, 0.025, '#23262a')
        k.box(0, 9.35, 0, 0.025, 0.025, 0.5, '#23262a')
      })
      // The cycle path passes at an angle, so the paving widens to meet it
      terrain(k, () =>
        k.at(0, -lift, 0, 0, () =>
          k.convexGround(
            [
              [0.6, 0.9],
              [0.6, 3],
              [w - 0.6, 2.2],
              [w - 0.6, 0.9],
            ],
            -0.012,
            'flags:#b9b4a8'
          )
        )
      )
    })
    return true
  },
}
export default block
