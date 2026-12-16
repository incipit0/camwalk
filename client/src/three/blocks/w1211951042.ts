import { dressForm } from './displayForms'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// https://stores.superdry.com/gb/cambridge/30-31-petty-cury
// https://www.hrhretail.com/wp-content/uploads/2019/10/Cambridge-30-31-Petty-Cury-FINAL-October-2019.pdf
// https://gcw.co.uk/investment/662/30-31-petty-cury-cambridge-cb2-3nb
// https://ameblo.jp/animawithbeasts/entry-12662806933.html
// https://www.love-cambridge.com/wp-content/uploads/2025/12/Petty-Cury-scaled.jpg
const stone = 'stone:#e4c79d'
const edge = '#b89a74'
const black = '#212126'
const gold = '#e6b86f'
const white = '#fffdf5'
const logo = { font: 'Arial, sans-serif', weight: 900, height: 0.93, border: false }
const type = { font: 'Georgia, serif', height: 0.966, border: false }
const sides = [-1, 1]

function gable(k: Kit, x: number, h: number) {
  const peak = h + 1.968
  k.tri([x - 1.526, h - 0.046, 0.078], [x, peak, 0.078], [x + 1.526, h - 0.046, 0.078], stone)
  for (const s of sides) {
    const side = x + s * 1.515
    k.tri([side, h - 0.04, 0.073], [x, peak, 0.073], [x, peak, -2.58], 'slate:#7a7673')
    k.box(x + s * 0.759, h + 0.979, 0.092, 2.538, 0.092, 0.245, edge, 0, 0, -s * 0.917)
    k.box(x + s * 0.204, h + 0.405, 0.148, 0.093, 0.916, 0.155, stone)
  }
  k.box(x, h + 0.406, 0.124, 0.316, 0.812, 0.049, 'glass:#556170')
  k.box(x, h + 0.811, 0.164, 0.414, 0.139, 0.178, edge)
  k.box(x, h + 0.424, 0.162, 0.312, 0.027, 0.031, white)
  // Three paired rows of leaded lights with deep stone transoms.
  for (const offset of [-0.7, 0, 0.7]) {
    const u = x + offset
    k.box(u, 5.533, 0.092, 0.599, 2.025, 0.064, 'glass:#59606a')
    for (const s of sides) k.box(u + s * 0.101, 5.53, 0.135, 0.016, 2, 0.028, '#37393a')
    for (let i = -3; i <= 3; i++) k.box(u, 5.53 + i * 0.241, 0.14, 0.608, 0.019, 0.027, '#37393a')
  }
  for (const u of [-1.05, -0.35, 0.35, 1.05]) k.box(x + u, 5.533, 0.145, 0.124, 2.115, 0.284, stone)
  for (const y of [4.508, 5.815, 6.56]) k.box(x, y, 0.166, 2.21, 0.118, 0.305, y > 5.8 ? edge : stone)
}

function jacket(k: Kit, x: number, tint: string) {
  k.box(x, 0.537, 0.194, 0.517, 0.071, 0.269, '#917150')
  dressForm(k, x, 0.573, tint, 'jacket')
}

function gildedWindow(k: Kit) {
  const x = 2.336
  const dark = '#332c29'
  k.sign(x, 2.837, 0.221, 1.488, 0.372, 'Dry & Co.', dark, white, 0, type)
  k.sign(x, 2.087, 0.227, 3.683, 0.925, 'SUPERDRY', dark, gold, 0, type)
  k.sign(x, 1.434, 0.233, 3.147, 0.342, 'RELIABLE CLOTHIER', white, dark, 0, type)
  k.sign(x, 1.033, 0.219, 2.792, 0.391, 'CAMBRIDGE', dark, gold, 0, { ...type, tracking: 0.059 })
  for (const s of sides) {
    for (let i = 0; i < 6; i++)
      k.box(
        x + s * (0.933 + i * 0.148),
        2.69 + i * 0.017,
        0.244,
        0.069,
        0.152 + 0.052 * i,
        0.028,
        gold,
        0,
        0,
        -s * 0.499
      )
    k.box(x + s * 1.688, 1.289, 0.173, 0.458, 0.301, 0.101, gold, 0, 0, -s * 0.339)
  }
}

export default {
  id: 'w1211951042',
  name: '30–31 Petty Cury · Superdry',
  view: [190.45, -126.96, 195.35, -132.75, 3.21],
  wall: stone,
  roof: 'slate:#716d6d',
  facade(k, { w, h, z }) {
    if (z < -134) return false
    k.box(0, h / 2, 0.001, w, h, 0.112, stone)
    k.box(0, h, 0.082, w, 0.101, 0.19, edge)
    for (const x of [-3.77, 0, 3.77]) gable(k, x, h)

    // Pointed entry to the separate upper-floor access at the Boots end.
    const passage = w / 2 - 1.062
    k.box(passage, 1.456, 0.092, 1.412, 2.911, 0.058, '#282124')
    k.tri([passage - 0.706, 2.909, 0.119], [passage, 3.266, 0.119], [passage + 0.706, 2.909, 0.119], '#282124')
    for (const s of sides) {
      k.box(passage + s * 0.749, 1.456, 0.138, 0.09, 2.937, 0.185, edge)
      k.box(passage + s * 0.369, 3.122, 0.138, 0.854, 0.103, 0.208, edge, 0, 0, -s * 0.466)
    }
    for (let i = -4; i <= 4; i++) k.box(passage + i * 0.142, 1.339, 0.154, 0.037, 2.678, 0.05, '#161516')

    k.box(-0.883, 1.626, 0.081, 11.03, 3.251, 0.04, 'retailWindow:#c5b5a7')
    k.box(-0.883, 3.815, 0.197, 11.03, 1.203, 0.406, black)
    for (let i = 0; i < 4; i++) k.box(-0.883, 4.174 + i * 0.083, 0.41, 11.03, 0.034, 0.057, '#434143')
    for (const x of [-6.324, -3.716, -0.149, 4.55])
      k.box(x, 1.623, 0.222, x > -4 && x < 0 ? 0.397 : 0.152, 3.256, 0.45, black)
    for (const [x, width] of [
      [-5.096, 2.395],
      [2.27, 4.524],
    ]) {
      k.box(x, 0.21, 0.218, width, 0.42, 0.362, black)
      k.box(x, 0.442, 0.21, width, 0.038, 0.333, '#bf9d72')
      for (const s of sides) {
        const u = x + (s * width) / 3
        k.rod(u, 3.238, 0.182, u, 2.887, 0.182, 0.016, black)
        k.ball(u, 2.843, 0.182, 0.061, 0.089, 0.061, '!#ffc275')
      }
    }
    jacket(k, -5.561, '#bc5031')
    jacket(k, -4.592, '#5d765a')
    gildedWindow(k)
    const door = -1.937
    k.box(door, 0.069, 0.215, 3.206, 0.137, 0.424, '#918a80')
    k.box(door, 1.649, 0.127, 3.186, 3.046, 0.042, 'retailWindow:#ab9684')
    for (const s of sides) {
      const x = door + s * 0.779
      for (const d of sides) {
        k.rod(x + d * 0.047, 0.296, 0.306, x + d * 0.047, 2.595, 0.306, 0.017, 'metal:#c0b6ac')
        k.box(x + d * 0.762, 1.46, 0.172, 0.026, 2.679, 0.049, '#847f7c')
      }
      for (let i = -3; i <= 3; i++) k.ball(x + i * 0.211, 1.541, 0.202, 0.046, 0.046, 0.012, '#a7a19a')
      k.box(x, 2.794, 0.18, 1.523, 0.036, 0.054, 'metal:#aba8a2')
    }
    k.sign(door, 3.715, 0.416, 3.397, 0.497, 'SUPERDRY® 冒険魂', black, white, 0, logo)
    k.at(4.396, 0, 0.85, Math.PI / 2, () => {
      k.box(0, 3.782, 0, 0.981, 1.021, 0.14, black)
      for (const s of sides) {
        const yaw = s < 0 ? Math.PI : 0
        k.sign(0, 4.017, s * 0.079, 0.878, 0.209, 'SUPERDRY', black, white, yaw, logo)
        k.sign(0, 3.765, s * 0.079, 0.217, 0.222, '®', black, white, yaw, logo)
        k.sign(0, 3.546, s * 0.079, 0.596, 0.223, '冒険魂', black, white, yaw, logo)
      }
    })
    return true
  },
} satisfies BuildingDetail
