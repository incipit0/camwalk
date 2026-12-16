import type { BuildingDetail } from './types'
import { sash } from './trumpingtonSashes'
import { drain } from './garretWindows'

// Both shop entrances are in the same surveyed footprint. Current bookshop
// paint and sign from its own site, espresso bar position from the archive.
// https://bodiesinthebookshop.co.uk/
// https://britishlistedbuildings.co.uk/101126256-1-1a-and-1b-botolph-lane-cambridge-market-ward
export default {
  id: 'w149032875',
  name: 'Bodies in the Bookshop · Botolph Lane',
  aliases: ['Espresso Lane'],
  view: [49.55, 187.17, 44.94, 194.79, 2.382],
  wall: 'plaster:#ebe8dc',
  facade(k, { w, x, z, h }) {
    if (x < 43 || x > 46 || z < 193 || z > 194) return false
    drain(k, -w / 2 + 0.11, h)
    for (const x of [-4.65, -1.015, 3.978]) sash(k, x, 4.338, 1.357, 1.948)
    k.box(0, h - 0.12, 0.178, w, 0.172, 0.411, '#393933')
    const blue = '#2e4959',
      black = '#302925'
    for (const [u, s, color] of [
      [-2.077, 6.793, blue],
      [4.081, 4.366, black],
    ] as const) {
      k.box(u, 1.516, 0.096, s, 3.022, 0.224, color)
      k.box(u, 2.833, 0.221, s, 0.594, 0.236, color)
      k.box(u, 3.136, 0.238, s + 0.133, 0.087, 0.395, '#252426')
      k.box(u - s / 2 + 0.725, 1.473, 0.239, 1.083, 1.926, 0.102, 'glass:#4f4532')
      k.rod(u - s / 2 + 1.151, 0.921, 0.354, u - s / 2 + 1.151, 1.361, 0.354, 0.021, 'metal:#b5985a')
      k.box(
        u + 0.612,
        1.536,
        0.212,
        s - 1.638,
        1.877,
        0.091,
        color === blue ? 'shopWindow:#a8926a' : 'cafeWindow:#ab9164'
      )
      k.box(u + 0.591, 0.523, 0.231, s - 1.327, 0.087, 0.374, color)
      const cols = Math.round((s - 1.65) / 1.194)
      for (let i = 0; i < cols; i++)
        k.box(
          u + 0.571 + (s - 1.67) * ((i + 0.5) / cols - 0.5),
          0.253,
          0.208,
          (s - 1.67) / cols - 0.107,
          0.338,
          0.071,
          color
        )
      k.sign(
        u,
        2.824,
        0.348,
        s - 0.392,
        0.49,
        color === blue ? 'BODIES IN THE BOOKSHOP' : 'ESPRESSO LANE',
        color,
        color === blue ? '#efc181' : '#f3eee2',
        0,
        { height: 0.704, border: false, weight: 500 }
      )
    }
    for (let j = 0; j < 3; j++) {
      k.box(-1.485, 0.642 + j * 0.32, 0.318, 5.067, 0.051, 0.116, blue)
      for (let i = 0; i < 24; i++) {
        const cover = ['#a5482a', '#e0d7bb', '#255568', '#c78834', '#243735', '#733342'][
          (i * 7 + j * 5 + Math.floor(i / 4)) % 6
        ]
        const x = -3.804 + i * 0.202,
          y = 0.795 + j * 0.32
        k.box(x, y, 0.323, 0.181, 0.256, 0.067, cover, -0.16)
        k.box(x, y + 0.069, 0.359, 0.126, 0.021, 0.016, i % 3 ? '#e9daae' : '#342e26')
      }
    }
    return true
  },
} satisfies BuildingDetail
