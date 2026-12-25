import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import type { Plan } from '../regional/conduitShell'
import { on, shell, windows } from '../regional/huntingdonShell'
import { pave, sheet, type P3 } from '../regional/placeParts'
import { canopy, columns, forecourt, totem } from '../regional/places/plans/thorntonSouth'
import type { BuildingDetail } from './types'

// Canopy, pumps, shop front and brick, 29 June 2013: https://www.geograph.org.uk/photo/3536623
// Car wash, price sign, hedge and board, 9 May 2010: https://www.geograph.org.uk/photo/1849525
// Name and canopy outline: https://www.openstreetmap.org/way/171753909 and /171753913
// Heights: Environment Agency 1 m lidar, flight date not established.
// The shop has traded under several names, so its sign only says what it is, and
// the brand roundels are left out. The board named the business behind in 2010.
// Its words here are not from a photograph. Clear height, pumps, goods, doors at
// the rear and the inside of the wash bay are estimates.
const brick = 'brick:#c2a492',
  white = '#eeeeea',
  cream = 'enamel:#e2dfd2',
  green = 'enamel:#0f8a5f',
  leaf = 'enamel:#7fae2c',
  blue = 'enamel:#24458a',
  dark = 'metal:#2c3032',
  felt = 'matte:#77756f',
  glass = 'glass:#48555c',
  roller = 'metal:#b9bcba'
const lettering = { font: 'Arial,sans-serif', weight: 700, border: false }

const shop: Plan = [-8.04, 8.2, -6.3, 0],
  wash: Plan = [-16.95, -8, -6.5, 3.4]
const clear = 4.28,
  top = 5.2
// The canopy in the frame of the shop front, from its west corner. The last
// two corners touch the shop.
const deck: Vec2[] = [
  [-5.68, 16.27],
  [11.02, 21.55],
  [15.3, 6.58],
  [7.35, 3.99],
  [8.04, 0.05],
  [-0.33, 0.05],
]

/** Upright face between two corners of the canopy, a little outside its edge. */
function fascia(k: Kit, a: Vec2, b: Vec2, y: number, Y: number, out: number, finish: string) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    k.box(0, (y + Y) / 2, out / 2 - 0.06, d + out * 2, Y - y, out + 0.12, finish)
  )
}

function roof(k: Kit) {
  const level = (y: number, ring = deck) => ring.map(([x, z]): P3 => [x, y, z])
  // Split at the inner corner, so that each part is convex.
  for (const part of [
    [0, 1, 2, 3, 5],
    [3, 4, 5],
  ]) {
    const ring = part.map((i) => deck[i])
    sheet(k, level(top - 0.06, ring), felt)
    sheet(k, level(clear, ring).reverse(), '!#b9b7b0')
  }
  deck.forEach((a, i) => {
    if (i === 4) return
    const b = deck[(i + 1) % deck.length]
    fascia(k, a, b, clear - 0.02, top, 0, white)
    fascia(k, a, b, top - 0.5, top - 0.1, 0.09, green)
    fascia(k, a, b, clear + 0.02, clear + 0.09, 0.03, '#c9cbc6')
  })
  k.at(2.67, 0, 18.91, -0.3065, () => {
    for (const x of [-6.4, 0, 6.4])
      for (const z of [-2.2, -7.5, -12.4]) {
        k.box(x, clear - 0.03, z, 1.3, 0.06, 0.34, '#d9d9d2')
        k.box(x, clear - 0.065, z, 1.16, 0.02, 0.24, '!#efeee6')
      }
  })
}

/** One dispenser against the long side of a column. +Z faces the car. */
function pump(k: Kit) {
  k.box(0, 0.88, 0.17, 0.98, 1.52, 0.34, '#d7d8d2')
  k.box(0, 1.42, 0.35, 0.86, 0.34, 0.02, '#2b3032')
  k.box(-0.2, 1.45, 0.364, 0.32, 0.18, 0.01, '#a9b89a')
  k.box(0.24, 1.45, 0.364, 0.26, 0.18, 0.01, '#c9ccc4')
  k.box(0, 0.4, 0.35, 0.9, 0.42, 0.02, leaf)
  for (const [i, tint] of ['#1f2223', '#1f2223', '#2f7a4f'].entries()) {
    const x = (i - 1) * 0.27
    k.box(x, 1.02, 0.38, 0.09, 0.22, 0.09, tint)
    k.rod(x + 0.06, 0.95, 0.4, x + 0.1, 0.42, 0.46, 0.014, '#1f2223', 5)
    k.rod(x + 0.1, 0.42, 0.46, x + 0.12, 1.26, 0.36, 0.014, '#1f2223', 5)
  }
}

function pumps(k: Kit, foot: (u: number, v: number) => number) {
  k.at(2.67, 0, 18.91, -0.3065, () => {
    columns.forEach(([x, z], i) => {
      const y = foot(...canopy(x, z))
      k.at(x, y, z, 0, () => {
        k.box(0, 0, 0, 3.3, 0.26, 1.42, 'stone:#b9b4a8')
        k.box(0, (clear - y) / 2, 0, 0.98, clear - y, 0.64, cream)
        // Printed panel over the pumps, on both long sides
        for (const side of [0, Math.PI])
          k.at(0, 0, 0, side, () => {
            k.box(0, 3.02, 0.325, 0.84, 1.5, 0.012, leaf)
            k.box(0, 2.24, 0.332, 0.9, 0.24, 0.014, blue, 0, 0, 0.3)
            k.box(0, 2, 0.329, 0.84, 0.3, 0.014, cream)
            k.at(0, 0, 0.32, 0, () => pump(k))
          })
        for (const s of [-1, 1]) {
          k.sign(
            s * 0.496,
            1.95,
            0,
            0.24,
            0.3,
            String(i * 2 + (s > 0 ? 2 : 1)),
            '#2f62ad',
            '#f5f5f0',
            (s * Math.PI) / 2,
            {
              ...lettering,
              height: 0.74,
            }
          )
          k.cyl(s * 1.45, 0.55, 0, 0.055, 0.055, 0.9, '#d9b23a', 10)
        }
        k.box(-1.1, 0.42, 0, 0.4, 0.62, 0.4, '#3f4446')
      })
    })
  })
}

function shopFront(k: Kit) {
  shell(k, shop, 3.98, brick, ['front', 'right', 'back'])
  k.box(0.08, 4, -3.15, 16.5, 0.2, 6.56, white)
  k.box(0.08, 4.09, -3.15, 16.3, 0.06, 6.36, felt)
  k.box(-3, 4.5, -4, 1.6, 0.8, 0.9, 'metal:#b6b8b4')
  k.box(3.4, 4.42, -4.4, 1.1, 0.64, 0.8, 'metal:#a9acab')
  // Deep white fascia with its thin red line, then the lower one below the canopy
  k.box(-4.2, 3.44, 0.12, 7.6, 1.14, 0.24, white)
  k.box(-4.2, 2.98, 0.245, 7.6, 0.17, 0.02, 'enamel:#c33a36')
  k.box(2.65, 3.3, 0.06, 6.1, 1.3, 0.12, '#d9dad5')
  k.box(2.65, 2.75, 0.125, 6.1, 0.17, 0.02, 'enamel:#c33a36')
  k.box(3.3, 3.32, 0.15, 2.5, 0.62, 0.08, 'enamel:#c33a36')
  k.sign(3.3, 3.32, 0.195, 2.4, 0.54, 'SHOP', 'transparent', '#f7f5ee', 0, {
    ...lettering,
    height: 0.72,
    tracking: 0.08,
  })
  // Shop windows below a small white awning
  k.box(-4.2, 1.42, 0.03, 7, 2.5, 0.06, white)
  for (let i = 0; i < 4; i++) {
    k.box(-6.8 + i * 1.73, 1.62, 0.07, 1.6, 1.9, 0.03, glass)
    if (i % 2) k.box(-7.1 + i * 1.73, 1.45, 0.09, 0.55, 0.8, 0.01, ['#e8c84a', '#d9e2e4'][i >> 1])
  }
  k.box(-4.2, 2.66, 0.62, 7.4, 0.03, 1.12, '#f2f1ec', 0.3)
  k.box(-4.2, 2.42, 1.16, 7.4, 0.2, 0.02, '#e9e8e2')
  // Sliding doors, a tall window and the brick pier
  k.box(1.5, 1.32, 0.04, 2.5, 2.7, 0.08, '#dfe0dc')
  for (const s of [-1, 1]) k.box(1.5 + s * 0.56, 1.28, 0.09, 1.04, 2.32, 0.03, glass)
  k.box(1.5, 1.28, 0.11, 0.07, 2.4, 0.03, '#dfe0dc')
  k.box(4.2, 1.32, 0.04, 2.3, 2.7, 0.08, '#dfe0dc')
  k.box(4.2, 1.5, 0.09, 2.1, 2.1, 0.03, glass)
  k.box(3.7, 1.4, 0.11, 0.6, 0.85, 0.01, '#d9e2e4')
  k.box(6.1, 1.36, 0.08, 0.7, 1.7, 0.14, '#3c4b8c')
  k.box(6.1, 1.5, 0.155, 0.46, 0.34, 0.02, '#1f2629')
  // Trays of plants and logs below the awning
  for (let i = 0; i < 7; i++) {
    const x = -7 + i * 0.93
    k.box(x, 0.36, 0.56, 0.86, 0.1, 0.7, '#8d9292')
    k.box(x, 0.14, 0.56, 0.7, 0.4, 0.5, ['#4b5557', '#7a5a41', '#4b5557'][i % 3])
    k.ball(x - 0.18, 0.5, 0.56, 0.22, 0.17, 0.27, ['#cf5f6a', '#e0b53c', '#7f9a4a', '#c9c5e0'][i % 4])
    k.ball(x + 0.2, 0.49, 0.5, 0.2, 0.15, 0.26, 'grass:#6f8c46')
  }
  // Ice and gas stores against the end wall
  k.box(8.74, 0.86, -2.1, 0.84, 1.72, 1.2, '#dcdedb')
  k.box(9.17, 0.9, -2.1, 0.02, 1.4, 1, '#8fb0c4')
  k.box(8.74, 0.8, -3.7, 0.84, 1.6, 1.3, 'metal:#8c9192')
  for (let i = 0; i < 6; i++) k.box(9.17, 0.8, -4.2 + i * 0.2, 0.02, 1.5, 0.03, dark)
  windows(k, shop, 'back', { frame: '#dcdcd6' }, [-3, 2.4, 1.2, 0.6, 2], [4.4, 2.4, 1.2, 0.6, 2])
  on(k, shop, 'back', 0.6, () => k.box(0, 1.05, 0.03, 1, 2.1, 0.06, 'matte:#59625f'))
}

function carWash(k: Kit) {
  const [l, r, b, f] = wash,
    pier = -13.55,
    head = 3.35
  shell(k, wash, 4, brick, ['left', 'right', 'back'])
  k.box((l + r) / 2, 4.66, (b + f) / 2, r - l - 0.1, 0.06, f - b - 0.1, felt)
  // Brick beside the open bay, with a small room behind it
  k.box((pier + r) / 2, 1.55, f - 0.1, r - pier, 4.9, 0.2, brick)
  k.box(l + 0.2, 1.55, f - 0.1, 0.4, 4.9, 0.2, brick)
  k.box(pier + 0.1, 1.55, (b + f) / 2 - 0.1, 0.2, 4.9, f - b - 0.3, '#c9ccc8')
  k.box(l + 0.24, 1.55, (b + f) / 2 - 0.1, 0.06, 4.9, f - b - 0.3, '#c9ccc8')
  k.box((l + pier) / 2, 1.55, b + 0.24, pier - l, 4.9, 0.06, roller)
  k.box((l + pier) / 2, 3.9, (b + f) / 2, pier - l, 0.08, f - b - 0.3, '#7f8482')
  k.box((l + pier) / 2, head + 0.32, f - 0.12, pier - l - 0.4, 0.64, 0.2, roller)
  for (const s of [-1, 1]) {
    k.cyl((l + pier) / 2 + s * 1.05, 1.2, 0.4, 0.34, 0.34, 2.8, '#2f5f9e', 12)
    k.box((l + pier) / 2 + s * 1.38, 1.35, 0.4, 0.14, 3.5, 0.5, '#d8dad6')
  }
  k.box((l + pier) / 2, 3.05, 0.4, 2.9, 0.3, 0.5, '#d8dad6')
  // Green band with a yellow line, on every side that shows
  const ring: Vec2[] = [
    [l, f],
    [r, f],
    [r, b],
    [l, b],
  ]
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % 4]
    fascia(k, a, c, 3.92, 4.72, 0.14, i === 2 ? white : green)
    fascia(k, a, c, 3.86, 3.95, 0.16, i === 2 ? white : 'enamel:#d8c63a')
    fascia(k, a, c, 4.7, 4.78, 0.17, '#e9e9e4')
  })
  k.sign(-12.7, 4.32, f + 0.15, 6.6, 0.62, 'car wash', 'transparent', '#f4f5ef', 0, {
    ...lettering,
    height: 0.86,
    tracking: 0.3,
  })
  on(k, wash, 'front', 0, () => {
    for (const x of [-10.6, -9.4]) {
      k.box(x, 3.3, 0.02, 0.5, 0.62, 0.05, white)
      k.box(x, 3.3, 0.05, 0.38, 0.5, 0.02, '#2f3436')
    }
    k.box(-11.95, 0.98, 0.03, 0.98, 2.15, 0.06, '#d5d9d8')
    k.box(-11.62, 1, 0.07, 0.05, 0.14, 0.04, 'metal:#8d9292')
    for (const [x, tint] of [
      [-13, '#8c9fc0'],
      [-10.75, '#cf8493'],
      [-9.4, '#3f9a72'],
    ] as const) {
      k.box(x, 1.35, 0.03, 0.92, 1.4, 0.05, white)
      k.box(x, 1.35, 0.06, 0.78, 1.24, 0.012, tint)
    }
  })
}

/** Price sign beside the drive. The figures were not legible. */
function priceSign(k: Kit) {
  const [u, v] = totem
  k.at(u, 0, v, 0.9, () => {
    for (const side of [0, Math.PI])
      k.at(0, 0, 0, side, () => {
        k.box(0, 2.35, 0.1, 1.5, 4.9, 0.2, cream)
        k.box(-0.06, 3.96, 0.21, 0.98, 0.98, 0.02, green)
        k.box(-0.06, 3.96, 0.222, 0.6, 0.6, 0.012, leaf, 0, 0, Math.PI / 4)
        k.box(-0.08, 1.72, 0.21, 1.24, 2.5, 0.02, 'enamel:#12584a')
        for (const [i, name] of ['SHOP', 'UNLEADED', 'DIESEL', 'CAR WASH'].entries()) {
          const y = 2.68 - i * 0.56
          k.sign(
            i % 3 ? -0.32 : -0.08,
            y,
            0.225,
            i % 3 ? 0.66 : 1.1,
            i ? 0.24 : 0.4,
            name,
            i ? '#12584a' : '#f1f0ea',
            i ? '#f1f0ea' : '#b5322f',
            0,
            {
              ...lettering,
              height: 0.66,
            }
          )
          if (i % 3) k.box(0.3, y, 0.225, 0.42, 0.3, 0.012, '#0d2a25')
        }
      })
  })
}

/** Tarmac, workshop board and yard fittings, in map coordinates. */
function yard(k: Kit) {
  const line = (...flat: number[]) =>
    Array.from({ length: flat.length / 2 }, (_, i) => forecourt(flat[i * 2], flat[i * 2 + 1]))
  // Worn tarmac out to the footway, round the shop and up to the workshop
  pave(
    k,
    line(
      ...[
        -17.9, 10.9, -12.2, 12.9, -12, 13.7, 19.2, 23.2, 20.6, 14, 22, 0, 26.6, -31.9, 21.2, -31.9, 16.6, -23,
      ],
      ...[16.2, -12, 8.6, -8, -7, -12.6, -17.6, -7.2]
    ),
    -0.015,
    'asphalt:#a19d96'
  )
  // Paler concrete below the canopy
  pave(
    k,
    [canopy(-8.6, -0.3), canopy(8.6, -0.3), canopy(8.6, -15.2), canopy(-6.6, -15.2), canopy(-8.6, -13.4)],
    -0.009,
    'asphalt:#d2ccbf'
  )
  terrain(k, () => {
    // Board of the workshop behind, at the end of the hedge
    const [x, z] = forecourt(-13.6, 11.5)
    k.at(x, 0, z, 0.25, () => {
      for (const s of [-1, 1]) k.box(s * 0.62, 0.95, 0, 0.09, 2.1, 0.09, white)
      k.box(0, 1.72, 0.06, 1.5, 0.66, 0.04, '#24453a')
      k.sign(0, 1.84, 0.085, 1.4, 0.3, 'GIRTON GARAGE', '#24453a', '#f0eee4', 0, {
        ...lettering,
        height: 0.62,
      })
      k.sign(0, 1.56, 0.085, 1.1, 0.16, 'MOTORCYCLES', '#24453a', '#f0eee4', 0, {
        ...lettering,
        height: 0.62,
      })
    })
    // Air and water point by the hedge
    const [u, v] = forecourt(-16.6, 8.6)
    k.box(u, 0.68, v, 0.5, 1.4, 0.4, '#d9dbd6', 0, -0.4)
    k.box(u, 1.2, v, 0.52, 0.24, 0.42, blue, 0, -0.4)
  })
}

const model: BuildingDetail = {
  id: 'w171753909',
  name: 'Girton Service Station',
  aliases: ['Girton filling station', 'Girton petrol station'],
  view: [-1869, -2262, -1882.3, -2305, 2.4],
  eaves: 4,
  roofRise: 0,
  mass(k, site) {
    const a = site.points[1],
      b = site.points[2]
    const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => {
      shopFront(k)
      carWash(k)
      roof(k)
      pumps(k, () => 0.05)
      priceSign(k)
    })
    if (k.scope === 'district') yard(k)
    return true
  },
}
export default model
