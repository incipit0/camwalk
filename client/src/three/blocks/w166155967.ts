import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { iron, leaded, stone } from './garretWindows'

// Great Court, south range. Gate and chimney stacks are on Trinity Lane's
// dogleg, not the separate monumental Great Gate on Trinity Street.
// https://historicengland.org.uk/listing/the-list/list-entry/1106371
// https://www.geograph.org.uk/photo/6913881
const wall = 'stock:#dfc399',
  chimney = 'brick:#d1a581',
  cap = 'stone:#d5c5aa'

function stack(k: Kit, x: number, h: number) {
  k.box(x, h / 2, 0.274, 1.322, h, 0.736, wall)
  k.box(x, h + 1.657, 0.145, 1.322, 3.384, 0.988, wall)
  for (const y of [0.604, 4.339, h + 2.825, h + 3.372]) k.box(x, y, 0.225, 1.537, 0.165, 1.074, cap)
  for (let j = -1; j <= 1; j++) {
    k.box(x + j * 0.45, h + 4.919, 0.091, 0.39, 3.062, 0.579, chimney)
    k.box(x + j * 0.45, h + 6.427, 0.091, 0.436, 0.196, 0.638, cap)
    k.box(x + j * 0.45, h + 6.614, 0.091, 0.404, 0.154, 0.604, chimney)
  }
}

function dormer(k: Kit, x: number, h: number) {
  k.box(x, h + 0.391, -0.461, 1.727, 1.878, 1.348, wall)
  k.at(x, 0, 0.216, 0, () => leaded(k, 0, h + 0.557, 1.409, 0.977, 3))
  k.tri([x - 0.863, h + 1.299, 0.215], [x + 0.863, h + 1.299, 0.215], [x, h + 2.149, 0.215], cap)
  for (const s of [-1, 1])
    k.box(x + s * 0.451, h + 1.735, -0.564, 1.414, 0.118, 1.832, 'slate:#898a89', 0, 0, -s * 0.796)
}

export default {
  id: 'w166155967',
  name: 'Trinity College · Queen’s Gate and Great Court',
  view: [-61.547, -265.18, -58.2, -269.676, 5.553],
  wall,
  facade(k, { w, h, yaw, z }) {
    if (Math.cos(yaw) < 0.83 || z < -272 || z > -266) return false
    if (w < 8) return true
    const bays = Math.max(1, Math.round(w / 10.2))
    const pitch = w / bays
    k.box(0, 0.386, 0.045, w, 0.804, 0.168, 'stock:#b9a384')
    k.box(0, h - 0.263, 0.077, w, 0.218, 0.247, iron)
    for (let i = 0; i < bays; i++) {
      const center = w * ((i + 0.5) / bays - 0.5)
      stack(k, center, h)
      for (const s of [-1, 1]) {
        const x = center + pitch * 0.263 * s
        for (const y of [2.281, 5.619]) leaded(k, x, y, Math.min(1.706, pitch * 0.232), 1.608, 3, cap)
      }
      if (i > 0) dormer(k, center - pitch * 0.5, h)
      if (i % 2 === 0) {
        k.rod(center - 0.868, 0, 0.119, center - 0.868, h, 0.119, 0.058, iron)
        k.rod(center - 0.868, 4.267, 0.23, center - 0.868, 4.267, 0.936, 0.029, iron)
        k.cyl(center - 0.868, 4.019, 0.917, 0.155, 0.102, 0.405, 'glass:#daceac', 6)
        k.cyl(center - 0.868, 4.264, 0.917, 0.068, 0.199, 0.158, iron, 6)
      }
    }
    return true
  },
  extra(k) {
    k.at(-58.311, 0, -269.686, -0.04, () => {
      k.box(0, 6.925, -2.091, 7.167, 13.855, 4.876, stone)
      for (const y of [0.472, 4.859, 9.379, 13.881]) k.box(0, y, -1.834, 7.631, 0.209, 4.659, cap)
      for (const s of [-1, 1]) {
        k.cyl(3.242 * s, 7.898, 0, 1.256, 1.296, 15.806, stone, 8)
        for (const y of [0.676, 4.858, 9.377, 13.924, 15.633])
          k.cyl(3.242 * s, y, 0, 1.359, 1.379, 0.222, cap, 8)
        for (let j = 0; j < 8; j++)
          k.at(3.242 * s, 0, 0, (j * Math.PI) / 4, () => {
            k.box(0, 16.073, 1.074, 0.473, 0.806, 0.35, stone)
          })
      }
      for (let i = -3; i <= 3; i++) k.box(i * 0.862, 14.287, 0.161, 0.463, 0.863, 0.431, stone)
      for (const y of [6.991, 11.565])
        for (const s of [-1, 1]) k.at(0, 0, 0.333, 0, () => leaded(k, 0.936 * s, y, 1.292, 2.656, 3, cap))
      k.box(0, 1.574, 0.466, 3.58, 3.166, 0.176, '#382f24')
      k.cyl(0, 3.027, 0.466, 1.796, 1.796, 0.174, '#382f24', 26, Math.PI / 2)
      for (let i = -10; i <= 10; i++) {
        const x = 0.166 * i
        const h = 3.046 + Math.sqrt(1.715 ** 2 - x * x)
        k.box(x, h / 2, 0.584, 0.038, h, 0.098, iron)
      }
      for (const y of [0.465, 2.542, 3.033]) k.box(0, y, 0.597, 3.528, 0.057, 0.079, iron)
    })
  },
} satisfies BuildingDetail
