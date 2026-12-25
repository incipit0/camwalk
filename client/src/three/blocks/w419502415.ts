import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { yawOf } from '../streetPlan'
import { pitch } from '../regional/groveJudgeParts'
import { block, deck, face, onSide, rect } from '../regional/judgeParts'
import { bays, elevation, felt, hallDoor, sill, type Light, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// James Dyson Building of the Department of Engineering, by Nicholas Hare
// Architects, 2014 to 2016. The practice's project sheet, published photographs
// and Cambridge 2000 P6066865m (6 June 2016) show pale brick, the louvred front to
// The Fen Causeway with cut lettering, the glazed north front with the entrance, a
// dark glazed link to the Baker Building and north lights on the roof. The 1 m
// survey gives every height. The east side is an estimate.
// https://cdn.nicholashare.co.uk/uploads/downloads/The-James-Dyson-Building-Dyson-Centre-for-Engineering-Design_University-of-Cambridge.pdf
// https://www.cambridge2000.com/cambridge2000/html/2016/P6066865m.html
const brick = 'stock:#ead9d3',
  black = '#2a2d31',
  fin = 'metal:#4a4640',
  glass = 'glass:#38444f'
const skin: Skin = { wall: brick, dress: black, bars: black }
const top = 16.1

/** Horizontal blades before dark glass. */
function louvres(k: Parameters<typeof rect>[0], [x, X]: Vec2, [y, Y]: Vec2, step: number, posts: number) {
  rect(k, x, X, y, Y, -0.32, glass)
  for (let v = y + step; v < Y - 0.1; v += step)
    block(k, [x, X], [v - 0.09, v + 0.04], [-0.24, -0.05], fin, 'ftu')
  for (const u of bays(x, X, posts)) rect(k, u - 0.03, u + 0.03, y, Y, -0.25, black)
}

export default {
  id: 'w419502415',
  name: 'James Dyson Building',
  aliases: ['Dyson Building', 'Department of Engineering, James Dyson Building'],
  view: [264.2, 717, 261.7, 707.3, 8],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10 || !near(p[0], 243.6, 705.1) || !near(p[4], 259.8, 667.7)) return false
    const level = foundationLevel(site)
    // Front to The Fen Causeway
    onSide(k, p[2], p[3], (w) => {
      const [l, r, y, Y] = [6.3, w - 0.55, 0.9, 15.2]
      rect(k, 0, l, -0.5, top, 0, brick)
      rect(k, r, w, -0.5, top, 0, brick)
      rect(k, l, r, -0.5, y, 0, brick)
      rect(k, l, r, Y, top, 0, brick)
      louvres(k, [l, r], [y, Y], 0.55, 7)
      for (const [x, s] of [
        [l, 1],
        [r, -1],
      ])
        block(k, [Math.min(x, x + s * 0.09), Math.max(x, x + s * 0.09)], [y, Y], [-0.32, 0.05], black, 'flr')
      block(k, [l, r], [Y - 0.09, Y], [-0.32, 0.05], black, 'fu')
      block(k, [l, r], [y - 0.1, y + 0.05], [-0.32, 0.08], black, 'ft')
      const letters = { font: 'Arial,sans-serif', weight: 600, border: false }
      for (const [text, v, h, wide] of [
        ['The', 14.35, 0.62, 1.1],
        ['James Dyson', 13.6, 0.72, 4.3],
        ['Building', 12.85, 0.72, 2.7],
        ['Department of Engineering', 12.15, 0.44, 4.6],
      ] as const)
        k.sign(0.75 + wide / 2, v, 0.02, wide, h, text, 'transparent', '#35363a', 0, {
          ...letters,
          height: 0.8,
        })
      face(
        k,
        [
          [0.8, 11.5, 0.02],
          [0.8, 10.9, 0.02],
          [1.3, 10.35, 0.02],
          [1.8, 10.9, 0.02],
          [1.8, 11.5, 0.02],
        ],
        '#3b3d40'
      )
      for (const [a, b, c, d] of [
        [1.25, 1.35, 10.5, 11.46],
        [0.84, 1.76, 11.02, 11.12],
      ])
        rect(k, a, b, c, d, 0.03, '#d7d2c6')
    })
    // Return with two columns of windows
    const slot = (at: number[], w = 1): Light[] =>
      [1.2, 5, 8.8, 12.6].map((y) => ({ y, h: 2.55, w, at, depth: 0.3, plain: true }))
    onSide(k, p[1], p[2], (w) => elevation(k, [0, w], [-0.5, top], slot([1.9, 4.6], 1.25), skin))
    // Dark glazed link beside the Baker Building
    onSide(k, p[0], p[1], (w) => {
      rect(k, 0, w, -0.5, 0.4, 0, brick)
      rect(k, 0, 3.2, 0.4, 17.4, -0.05, glass)
      for (let i = 0; i <= 3; i++) rect(k, i * 1.05, i * 1.05 + 0.07, 0.4, 17.4, -0.02, black)
      for (let y = 0.4; y < 17.4; y += 1.7) rect(k, 0, 3.2, y, y + 0.09, -0.015, black)
      rect(k, 3.2, 3.9, -0.5, 17.4, 0, black)
      rect(k, w - 0.4, w, -0.5, 17.4, 0, black)
      louvres(k, [3.9, w - 0.4], [0.6, 17], 0.55, 4)
      rect(k, 0, w, 17, 17.5, 0.01, black)
    })
    onSide(k, p[9], p[0], (w) => rect(k, 0, w, -0.5, 17.5, 0, black))
    // North front: curtain wall, a narrow column of windows and the entrance
    onSide(k, p[4], p[5], (w) => {
      const [l, r, y, Y] = [0.7, 9.7, 5.1, 15.3]
      for (const [a, b, c, d] of [
        [0, l, 4.3, top],
        [r, 10.6, 4.3, top],
        [11.5, w, 4.3, top],
        [l, r, 4.3, y],
        [l, r, Y, top],
        [10.6, 11.5, 4.3, 5.4],
        [10.6, 11.5, 14.9, top],
      ])
        rect(k, a, b, c, d, 0, brick)
      rect(k, l, r, y, Y, -0.14, 'glass:#4d6076')
      for (let i = 0; i <= 5; i++) {
        const x = l + ((r - l) * i) / 5
        rect(k, Math.max(l, x - 0.04), Math.min(r, x + 0.04), y, Y, -0.1, black)
      }
      for (let i = 0; i <= 10; i++) {
        const v = y + ((Y - y) * i) / 10
        rect(k, l, r, v - 0.03, v + 0.03, -0.095, i % 4 ? black : '#4b4f54')
      }
      block(k, [l - 0.05, r + 0.05], [y - 0.12, y], [-0.14, 0.08], black, 'ft')
      block(k, [l - 0.05, r + 0.05], [Y, Y + 0.12], [-0.14, 0.08], black, 'fu')
      for (const v of [5.4, 8.8, 12.2]) {
        rect(k, 10.6, 11.5, v, v + 2.7, -0.2, glass)
        if (v < 12) rect(k, 10.6, 11.5, v + 2.7, v + 3.4, 0, brick)
        rect(k, 10.6, 10.68, v, v + 2.7, -0.02, black)
        rect(k, 11.42, 11.5, v, v + 2.7, -0.02, black)
      }
      // Ground floor
      elevation(
        k,
        [0, 10.2],
        [-0.5, 4.3],
        [{ y: 1, h: 2.8, w: 2.3, at: [2, 8.3], lights: 2, depth: 0.25, plain: true }],
        skin
      )
      rect(k, 10.2, 10.8, -0.5, 4.3, 0, brick)
      rect(k, 15.4, w, -0.5, 4.3, 0, brick)
      rect(k, 10.8, 15.4, 3.7, 4.3, 0, brick)
      block(k, [10.8, 15.4], [3.55, 3.7], [-1.4, 0.06], black, 'fu')
      rect(k, 10.8, 15.4, -0.5, 3.7, -1.4, black)
      k.at(13.1, 0, -1.4, 0, () => hallDoor(k, 0, Math.max(0, sill(k, 0, level)), 3.8, 2.9, black))
      for (const [x, s] of [
        [10.8, 1],
        [15.4, -1],
      ])
        k.box(x + s * 0.02, 1.6, -0.7, 0.04, 4.2, 1.4, '#7c5f47')
      k.sign(4.8, 2.9, 0.02, 2.6, 0.5, 'James Dyson Building', 'transparent', '#4b4a48', 0, {
        font: 'Arial,sans-serif',
        weight: 400,
        height: 0.5,
        border: false,
      })
    })
    // Long sides
    onSide(k, p[3], p[4], (w) => elevation(k, [0, w], [-0.5, top], slot(bays(1.5, w - 1.5, 8), 1.2), skin))
    onSide(k, p[5], p[6], (w) => elevation(k, [0, w], [-0.5, top], slot([3, 7, 11], 1.2), skin))
    for (const [a, b] of [
      [p[6], p[7]],
      [p[7], p[8]],
      [p[8], p[9]],
    ])
      onSide(k, a, b, (w) => {
        rect(k, 0, w, -0.5, 17.5, 0, black)
        if (w > 5) louvres(k, [0.6, w - 0.6], [4, 17], 0.55, 4)
      })

    // Roofs
    const main = [p[2], p[3], p[4], p[5]]
    deck(k, main, top - 0.25, felt)
    main.forEach((a, i) =>
      onSide(k, a, main[(i + 1) % 4], (w) => {
        block(k, [0, w], [top, top + 0.08], [-0.35, 0.04], '#5a5c5e', 'ftb')
        rect(k, 0, w, top - 0.25, top, -0.34, brick)
      })
    )
    deck(k, [p[0], p[1], [247.7, 686.3], p[7], p[8], p[9]], 17.5, felt)
    const yaw = yawOf(p[2], p[3])
    k.at(p[2][0], 0, p[2][1], yaw, () => {
      // Five north lights, glazed on the steep side
      for (let i = 0; i < 5; i++) {
        const north = -37.6 + i * 7.1,
          crown = north + 1.6,
          south = crown + 4.3,
          [x, X] = [0.7, 15.6],
          low = top - 0.2,
          high = 18.2
        pitch(
          k,
          [
            [x, high, crown],
            [X, high, crown],
            [X, low, south],
            [x, low, south],
          ],
          '#3b4450'
        )
        pitch(
          k,
          [
            [x, low, north],
            [X, low, north],
            [X, high, crown],
            [x, high, crown],
          ],
          'glass:#5f7488'
        )
        for (const [u, s] of [
          [x, -1],
          [X, 1],
        ]) {
          const side: [number, number, number][] = [
            [u, low, south],
            [u, low, north],
            [u, high, crown],
          ]
          face(k, s > 0 ? side : side.reverse(), 'metal:#8f979c')
        }
        k.rod(x, high, crown, X, high, crown, 0.07, 'metal:#8f979c', 5)
      }
      // Plant above the link
      k.box(-4.6, 19.3, -13.5, 5, 3.6, 11.5, 'metal:#9ba1a4')
    })
    return true
  },
} satisfies BuildingDetail
