import type { Kit } from '../kit'
import { doorway, goods, glazing, panel, quad, room, run, threshold } from '../regional/millTenisonShops'
import { terraceShop } from '../regional/millTenisonTerrace'
import type { BuildingDetail } from './types'

// 96 Mill Road. White glazed brick piers, blue window frames and a deep
// green signboard, from Keith Edkins' photograph of 25 December 2020. The
// strip of product photographs and the window posters are plain bands here.
// https://www.geograph.org.uk/photo/6713620
const blue = '#2a72b5',
  tile = 'paintedStock:#efeee8',
  grocery = ['#b4402f', '#d6a33c', '#5b7d45', '#e6dfcd', '#7d5134', '#3f6484']

function shelves(k: Kit) {
  goods(k, -1.72, -0.75, 1.6, 4, grocery)
  goods(k, 1.8, -0.8, 1.4, 4, grocery, 4)
  goods(k, 0.2, -2.45, 4.6, 5, grocery, 7)
  // Crates of fruit in the left window.
  for (const [i, x] of [-2.25, -1.72, -1.19].entries()) {
    k.box(x, 0.66, -0.3, 0.48, 0.2, 0.36, '#a37b4a')
    for (let j = 0; j < 10; j++)
      k.ball(
        x - 0.18 + (j % 5) * 0.09,
        0.79,
        -0.38 + Math.floor(j / 5) * 0.16,
        0.05,
        0.05,
        0.05,
        ['#d8792d', '#7f9c3b', '#b8392d'][i]
      )
  }
  for (const x of [-1.7, 1.7]) k.box(x, 2.6, -0.9, 1.4, 0.035, 0.08, 'light:#fff6df')
}

const model: BuildingDetail = {
  id: 'w135028963',
  name: 'International Food Store',
  aliases: ['96 Mill Road'],
  view: [1353.15, 439.1, 1349.1, 445.45, 3.4],
  ...terraceShop(
    {
      front: 3,
      single: 1.7,
      triple: -1,
      frame: '#b9c3c7',
      dormer: ['#33322f', '#efeee9'],
      curtain: 0.7,
      stacks: ['left'],
      pots: [3, 1],
      rear: (site, main) => [site.points[1], main[2], site.points[5], site.points[0]],
      form: 'right',
      rearLights: [
        [],
        [[0.9, 0.95, 0.9, 1.25]],
        [
          [-1.6, 0.95, 0.9, 1.25],
          [1.5, 0.95, 0.9, 1.25],
        ],
      ],
    },
    (k, w) => {
      const l = -w / 2,
        r = w / 2 - 0.2
      const left = l + 0.6,
        right = r - 0.42
      room(k, { l: left, r: right, depth: 2.7, head: 2.62, tint: '#c4c1b4', floor: '#a9a397' })
      shelves(k)
      for (const [a, b] of [
        [l + 0.02, left],
        [right, r],
      ]) {
        k.box((a + b) / 2, 1.72, -0.04, b - a, 3.44, 0.14, tile)
        k.box((a + b) / 2, 0.16, 0.0, b - a, 0.34, 0.09, '#24262a')
      }
      const light = (span: number) => {
        k.box(0, 0.24, -0.05, span, 0.5, 0.14, '#202226')
        glazing(k, span, 0.5, 2.62, blue, { stile: 0.1, rail: 0.1 })
        k.box(0, 2.4, 0.01, span - 0.18, 0.34, 0.05, '#d8e6ea')
      }
      const lobby: [number, number][] = [
        [-0.88, 0],
        [-0.72, -0.75],
        [0.66, -0.75],
        [0.94, 0],
      ]
      run(k, [left, 0], lobby[0], light)
      run(k, lobby[0], lobby[1], light)
      run(k, lobby[2], lobby[3], light)
      run(k, lobby[3], [right, 0], light)
      run(k, lobby[1], lobby[2], (span) =>
        doorway(k, 0, span, 2.62, '#e9e9e6', { double: true, transom: 2.12, kick: 0.3 })
      )
      threshold(k, lobby[0][0], lobby[3][0], 0)
      const floor = lobby.map(([x, z]): [number, number, number] => [x, 0.032, z])
      quad(k, floor[0], floor[3], floor[2], floor[1], '#8e8a81')
      const top = lobby.map(([x, z]): [number, number, number] => [x, 2.61, z])
      quad(k, top[0], top[1], top[2], top[3], '#dedbd2')
      // Two-tier box sign, brought forward of the old fascia.
      const x = (left + right) / 2,
        span = right - left + 0.24
      k.box(x, 3.03, 0.05, span, 0.86, 0.2, '#e9ebe6')
      k.box(x, 3.21, 0.06, span - 0.06, 0.44, 0.22, '#17723a')
      k.box(x, 2.9, 0.06, span - 0.06, 0.16, 0.22, '#1c62ad')
      k.box(x, 3.5, 0.06, span + 0.08, 0.06, 0.34, '#bdb7a4')
      k.sign(x, 3.21, 0.176, span - 0.16, 0.42, 'INTERNATIONAL FOOD STORE', 'transparent', '#f7f8f2', 0, {
        font: 'Impact,"Arial Narrow",Arial,sans-serif',
        weight: 700,
        height: 0.72,
        border: false,
        pixelsPerMetre: 300,
      })
      k.sign(x, 2.9, 0.176, span - 0.5, 0.15, 'OFF-LICENCE   EUROPEAN PRODUCTS', 'transparent', '#f4f6f4', 0, {
        font: 'Arial,sans-serif',
        weight: 700,
        height: 0.74,
        border: false,
        pixelsPerMetre: 400,
      })
      k.box(l + 0.4, 2.72, 0.07, 0.18, 0.2, 0.09, '#d9a62f')
      for (const u of [-1.6, 1.85]) panel(k, u, 0.24, 0.024, 0.32, 0.09, '#8c8f90')
      k.box(l + 0.09, 1.7, 0.05, 0.05, 3.4, 0.05, '#e7e5dc')
    }
  ),
}
export default model
