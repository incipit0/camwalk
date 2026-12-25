import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { Plan } from '../regional/conduitShell'
import { framed, on, saddle, shell, step } from '../regional/huntingdonShell'
import { glazed } from '../regional/placeParts'
import { archedWall, dormer, joints, quad } from '../regional/storeysWayParts'
import type { BuildingDetail } from './types'

// Pinchin Riley House, 64 Storey's Way, rooms of Churchill College, by Project 5
// Architecture, 2013 to 2014.
// Boarding, render, dormers, porch and openings: Geograph 5521861 by Ben Harris,
//   2 September 2017, https://www.geograph.org.uk/photo/5521861, a view of about
//   6 April 2015, https://www.cambridge2000.com/cambridge2000/html/2015/P40619151.html,
//   and the Storey's Way Photographic Survey, 6 April 2016.
// Eaves, ridge, the hipped west end and the rear gable: Environment Agency 1 m
//   lidar, 11 December 2019.
// Estimated: the back, both ends below the gable and the sizes of all openings.
const render = 'matte:#f0eee8',
  board = 'matte:#2b2f35',
  groove = '#15181b',
  zinc = 'matte:#6a757e',
  frame = '#2c3136',
  pane = 'glass:#66747f',
  tile = 'slate:#d68e70'
const line = 2.7,
  eaves = 5.3

/** Dark window in a deep frame. The first light can be fixed and wider. */
function light(k: Kit, x: number, y: number, w: number, h: number, bars: number[] = []) {
  k.box(x, y + h / 2, 0.02, w, h, 0.08, frame)
  const cuts = [0, ...bars, 1]
  cuts.slice(1).forEach((b, i) => {
    const l = x + (cuts[i] - 0.5) * w,
      r = x + (b - 0.5) * w
    quad(k, l + 0.05, r - 0.05, y + 0.07, y + h - 0.07, 0.064, pane)
  })
  k.box(x, y - 0.02, 0.07, w + 0.1, 0.05, 0.14, frame)
}

const model: BuildingDetail = {
  id: 'w148247800',
  name: 'Pinchin Riley House',
  aliases: ['64 Storey’s Way'],
  view: [-1002, -1187, -1009, -1173, 3.5],
  wall: render,
  roof: tile,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    // X runs west along the street front from its east corner.
    framed(
      k,
      [
        [-1004, -1170.3],
        [-0.896, -0.444],
      ],
      () => {
        const body: Plan = [0, 14.6, -9.5, 0]
        shell(k, body, line, render, ['left', 'right', 'back'])
        shell(k, body, eaves, render, ['right', 'back'])
        const arch = {
          at: 4.2,
          w: 1.3,
          spring: 1.5,
          deep: 1,
          floor: 0.1,
          lining: render,
          step: 'stone:#a9a59b',
        }
        on(k, body, 'front', 0, () => {
          archedWall(k, [0, 11.5], [-0.9, line], arch, render)
          quad(k, 11.5, 14.6, -0.9, eaves, 0, render)
          // A faint moulding rounds the arch.
          for (let i = 0; i < 12; i++) {
            const [t, u] = [i, i + 1].map((j) => (Math.PI * j) / 12)
            const p = (a: number, r: number): [number, number, number] => [
              4.2 - r * Math.cos(a),
              1.5 + r * Math.sin(a),
              0.03,
            ]
            k.tri(p(t, 0.65), p(u, 0.65), p(u, 0.86), render)
            k.tri(p(t, 0.65), p(u, 0.86), p(t, 0.86), render)
          }
          for (const s of [-1, 1]) k.box(4.2 + s * 0.755, 0.8, 0.012, 0.21, 1.4, 0.04, render)
          k.at(4.2, 0, -0.98, 0, () => {
            k.box(-0.12, 1.15, 0.03, 0.96, 2.1, 0.06, '#33302f')
            quad(k, 0.42, 0.62, 0.15, 2.1, 0.03, frame)
            joints(
              k,
              [
                [-0.58, 0.15],
                [0.34, 0.15],
                [0.34, 2.15],
                [-0.58, 2.15],
              ],
              '#1d1b1a',
              0.15,
              0.065
            )
            k.box(0.22, 1.15, 0.09, 0.04, 0.5, 0.04, 'metal:#a9acab')
          })
          k.box(7.3, 0.05, 0.02, 14.6, 0.3, 0.04, 'matte:#3a3f44')
          // Boarding over the first floor
          k.box(5.75, (line + eaves) / 2, 0.03, 11.56, eaves - line, 0.08, board)
          joints(
            k,
            [
              [0.02, line],
              [11.5, line],
              [11.5, eaves],
              [0.02, eaves],
            ],
            groove,
            0.26,
            0.074
          )
          k.at(0, 0, 0.07, 0, () => {
            light(k, 2.5, 3.72, 2, 1.25, [0.34, 0.67])
            light(k, 6.4, 2.3, 0.78, 1.6, [0.5])
            light(k, 9, 3.85, 1.15, 1.1, [0.5])
            light(k, 11, 3.95, 0.62, 1)
          })
          light(k, 1.85, 0.75, 1.35, 1.5, [0.42])
          light(k, 6.4, 0.42, 0.95, 0.72, [0.45])
          light(k, 9, 1.05, 1.1, 1, [0.5])
          light(k, 11, 1.05, 0.65, 0.95)
          light(k, 13.1, 1.1, 0.95, 0.85, [0.5])
          light(k, 13.1, 3.8, 1, 1, [0.5])
          for (const x of [0.16, 11.6]) k.box(x, eaves / 2, 0.13, 0.08, eaves, 0.08, frame)
          // House plate beside the door
          k.box(5.55, 1.68, 0.02, 0.42, 0.42, 0.04, '#2a2d30')
          ;['PINCHIN', 'RILEY', 'HOUSE'].forEach((word, i) =>
            k.sign(5.55, 1.79 - i * 0.11, 0.044, 0.36, 0.1, word, '#2a2d30', '#dfe0dc', 0, {
              font: 'Arial,sans-serif',
              weight: 500,
              height: 0.7,
              border: false,
            })
          )
        })

        // The boarding runs up the whole of the east gable.
        const gable: Vec2[] = [
          [0, line],
          [9.5, line],
          [9.5, eaves],
          [4.3, 8.95],
          [0, eaves],
        ]
        on(k, body, 'left', -9.5, () => {
          const side = gable.map(([x, y]): Vec2 => [9.5 - x, y]).reverse()
          k.at(0, 0, 0.05, 0, () => {
            for (let i = 2; i < side.length; i++)
              k.tri([...side[0], 0], [...side[i - 1], 0], [...side[i], 0], board)
            joints(k, side, groove, 0.26, 0.004)
            light(k, 6.9, 3.5, 0.45, 1.5)
            light(k, 5.1, 6.1, 0.9, 1.1, [0.5])
          })
          quad(k, 0, 9.5, line - 0.06, line, 0.06, frame)
          k.box(8.1, 1.05, 0.02, 1, 2.1, 0.06, '#33363a')
          k.box(7.2, 2.05, 0.12, 0.16, 0.26, 0.2, frame)
          light(k, 4.6, 1.2, 0.8, 1, [0.5])
        })

        const roof = { finish: tile, wall: board, trim: '#2e3338', gutter: 'metal:#2f3437', over: 0.32 }
        saddle(k, body, { ...roof, ridge: [-4.3, 9], eaves, ends: ['gable', [eaves, 3.5]], from: eaves })
        saddle(k, [4, 9, -9.5, -4.3], {
          ...roof,
          wall: render,
          axis: 'z',
          ridge: [6.5, 8.7],
          eaves,
          ends: ['joined', 'gable'],
        })
        shell(k, [6.6, 9.2, -10.7, -9.5], 2.7, render, ['back', 'left', 'right'])
        k.box(7.9, 2.78, -10.1, 2.8, 0.16, 1.4, zinc)

        // Dormers in dark standing seam, each with its window in a deep frame
        const pitch = (9 - eaves) / 4.3
        for (const [x, w, low, top, bars] of [
          [2.1, 1.75, 6.75, 8.1, [0.5]],
          [6, 2.6, 6.05, 8.25, [0.34, 0.67]],
          [10, 1.3, 6.8, 7.95, [0.5]],
        ] as const)
          on(k, [0, 14.6, -9.5, (9 - low) / pitch - 4.3], 'front', x, () =>
            dormer(k, { w, low, top, pitch, side: zinc, roof: zinc, over: 0.16 }, () => {
              for (const s of [-1, 1]) {
                k.box(s * (w / 2 + 0.03), (low + top) / 2, 0.07, 0.1, top - low, 0.22, zinc)
                for (let z = -0.35; z > (low - top) / pitch + 0.15; z -= 0.4)
                  k.box(
                    s * (w / 2 + 0.015),
                    (top + low - z * pitch) / 2,
                    z,
                    0.03,
                    top - low + z * pitch,
                    0.025,
                    zinc
                  )
              }
              k.box(0, low + 0.03, 0.09, w + 0.14, 0.09, 0.24, zinc)
              light(k, 0, low + 0.1, w - 0.12, top - low - 0.12, [...bars])
            })
          )
        for (const x of [3.7, 7.7]) {
          k.box(x, 9.2, -4.3, 0.5, 0.75, 0.5, zinc)
          k.box(x, 9.62, -4.3, 0.62, 0.08, 0.62, zinc)
        }

        // The back is estimated.
        const dark = { frame, sill: '' }
        on(k, body, 'back', 0, () => {
          for (const [x, w] of [
            [-1.9, 1.5],
            [-11.6, 1.5],
          ])
            for (const y of [1, 3.7]) glazed(k, x, y, w, 1.25, { ...dark, lights: 2 })
          for (const y of [3.6, 6.3]) glazed(k, -6.5, y, 1.9, 1.35, { ...dark, lights: 3 })
          k.at(-4.6, 0, 0, 0, () => glazed(k, 0, step(k, site) + 0.08, 1.5, 2.1, { ...dark, lights: 2 }))
        })
        on(k, body, 'right', -4.7, () => {
          for (const y of [1, 3.7]) glazed(k, 0, y, 1.1, 1.2, { ...dark, lights: 2 })
        })
      }
    )
    return true
  },
}
export default model
