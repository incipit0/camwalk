import type { BuildingDetail } from './types'
import { marketSash } from './marketJoinery'
import type { Kit } from '../kit'

// The flank of 13 Trinity Street has a pale arched entrance and a second
// display facing the passage. Retain the original projection above the shop.
// https://www.geograph.org.uk/photo/5484200
// https://greatercambridgeplanning.org/media/iqkh5sid/green-street.pdf#page=1
// https://capturingcambridge.org/centre/trinity-street/13-trinity-street/
const cream = '#e3dcd0',
  iron = 'metal:#242625',
  sill = 'portland:#b6a791'

function shop(k: Kit, w: number, n: number, depth: number) {
  const cell = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * cell - w / 2
    const door = i === 1 && n === 5
    const base = door ? 0.035 : 0.481
    const height = 3.63 - base
    k.box(x, base + height * 0.5, depth, cell, height, 0.105, door ? 'glass:#504a45' : 'shopWindow:#b7a995')
    k.box(x, base * 0.5, depth + 0.087, cell, base, 0.266, sill)
    k.box(x, base + 0.065, depth + 0.149, cell, 0.111, 0.206, cream)
    for (const t of [-1, 1]) {
      k.box(x + t * (cell / 2 - 0.058), 1.992, depth + 0.116, 0.131, 3.486, 0.291, cream)
      for (const y of [0.357, 3.433, 3.547])
        k.box(x + t * (cell / 2 - 0.058), y, depth + 0.145, 0.212, 0.069, 0.338, cream)
      k.box(x + (t * cell) / 6, base + height * 0.5, depth + 0.119, 0.024, height, 0.05, cream)
    }
    for (let j = 1; j < 5; j++) k.box(x, base + (height * j) / 5, depth + 0.125, cell, 0.034, 0.071, cream)
    if (door) k.rod(x + 0.445, 1.03, depth + 0.226, x + 0.445, 1.64, depth + 0.226, 0.022, 'metal:#d8b977')
    if (!door) {
      for (let row = 0; row < 2; row++) {
        const y = 0.721 + row * 0.637
        k.box(x, y, depth + 0.084, cell - 0.25, 0.045, 0.116, 'metal:#b39966')
        for (let j = 0; j < 7; j++) {
          const u = x + ((j - 3) * (cell - 0.39)) / 7
          k.box(
            u,
            y + 0.164,
            depth + 0.082,
            0.129,
            0.287 - (j % 3) * 0.044,
            0.066,
            ['#f7e7cb', '#cdbbaf', '#a68260', '#faf5eb'][(i + j + row) % 4]
          )
          k.box(u, y + 0.142, depth + 0.116, 0.093, 0.069, 0.006, j % 2 ? '#eadcce' : '#51443a')
        }
      }
    }
  }
  k.box(0, 3.784, depth + 0.116, w, 0.425, 0.27, cream)
  for (const y of [3.615, 4.004]) k.box(0, y, depth + 0.125, w + 0.08, 0.071, 0.42, cream)
  k.sign(0, 3.804, depth + 0.269, 2.069, 0.357, 'SPACE NK', cream, '#302d2c', 0, {
    font: 'Arial',
    tracking: 0.11,
    weight: 500,
    height: 0.71,
  })
}

export default {
  id: 'w1288648583',
  name: 'Space NK',
  aliases: ['SpaceNK', '13 Trinity Street'],
  view: [48.92, -283.66, 52.99, -280.9, 3.28],
  wall: 'stock:#b89a80',
  facade(k, { x, z, w, h, yaw }) {
    if (Math.sin(yaw) < -0.84 && x < 55) {
      shop(k, w, 5, 0.31)
      k.box(-w / 2 + 0.753, 4.984, 0.694, 0.08, 0.823, 1.075, cream)
      k.box(-w / 2 + 0.753, 5.512, 0.608, 0.061, 0.049, 1.23, iron)
      for (const side of [-1, 1])
        k.sign(
          -w / 2 + 0.753 + side * 0.046,
          4.984,
          0.694,
          0.884,
          0.32,
          'SPACE NK',
          cream,
          '#302d2c',
          (side * Math.PI) / 2,
          { font: 'Arial', weight: 500, tracking: 0.064 }
        )
      return true
    }
    if (z < -278 || Math.cos(yaw) < 0.85) return false
    k.box(0, 0.267, 0.02, w, 0.531, 0.138, 'stock:#968372')
    if (x < 59) {
      // The western return is blind at its corner, with three sashes
      // above the white arched service entrance.
      const u = 1.758
      k.box(u, 1.26, 0.083, 1.38, 2.5, 0.139, '#635c4e')
      k.cyl(u, 2.42, 0.101, 0.688, 0.688, 0.128, 'glass:#524f4d', 30, Math.PI / 2)
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * (i + 0.5)) / 14
        k.box(u + 0.748 * Math.cos(a), 2.452 + 0.748 * Math.sin(a), 0.161, 0.122, 0.184, 0.208, cream, 0, 0, a)
      }
      for (const s of [-1, 1]) {
        k.box(u + s * 0.748, 1.229, 0.154, 0.133, 2.463, 0.206, cream)
        for (const y of [0.808, 1.982]) k.box(u + s * 0.328, y, 0.162, 0.487, 0.772, 0.065, '#4c4e48')
        k.rod(u, 2.437, 0.173, u + s * 0.467, 2.908, 0.173, 0.022, cream)
      }
      k.box(u, 2.423, 0.164, 1.418, 0.097, 0.125, cream)
      k.box(u, 0.044, 0.199, 1.724, 0.094, 0.414, sill)
      k.sign(-1.855, 3.613, 0.078, 1.651, 0.236, 'GREEN STREET', '#282622', '#f1e9d3', 0, {
        border: true,
        font: 'Georgia',
        height: 0.72,
      })
      k.cyl(-2.76, h / 2, 0.111, 0.052, 0.062, h, iron)
    } else shop(k, w, 4, 0.06)
    for (const base of [4.833, 7.668, 10.672]) {
      const count = x < 59 ? 1 : 3
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 1.758 : (i - 1) * 2.478
        marketSash(k, u, base, base > 9 ? 1.53 : 1.854)
        k.box(u, base + (base > 9 ? 1.66 : 1.99), 0.078, 1.414, 0.183, 0.138, 'brick:#b87c5b')
      }
    }
    k.box(0, h - 0.126, 0.067, w, 0.148, 0.227, sill)
    return true
  },
} satisfies BuildingDetail
