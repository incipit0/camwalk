import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { drain, iron, leaded, stone } from './garretWindows'
import { courtWindow, laneLamp } from './laneWindows'

// Great Court, south range. Gate and chimney stacks are on Trinity Lane's
// dogleg, not the separate monumental Great Gate on Trinity Street.
// https://historicengland.org.uk/listing/the-list/list-entry/1106371
// https://www.geograph.org.uk/photo/6913881
const wall = 'stock:#dfc399',
  cap = 'stone:#d5c5aa'

// The paired lane views show a lighter rubble wall all the way down
// to the worn plinth. Only the upper part of each stack stands proud.
// https://theedkins.co.uk/jo/walks/latrinity4b.jpg
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf#page=4
function stack(k: Kit, x: number, h: number) {
  const stock = 'stock:#d9c5a9'
  k.box(x, h + 0.665, -0.341, 2.09, 2.483, 0.937, 'brick:#c9987e')
  k.box(x, h + 2.263, -0.32, 2.069, 1.36, 0.966, stock)
  for (const y of [h + 1.648, h + 2.976]) k.box(x, y, -0.291, 2.185, 0.128, 1.078, 'stock:#bfa282')
  for (let i = -1; i <= 1; i++) {
    const u = x + i * 0.571
    k.box(u, h + 4.64, -0.344, 0.549, 3.28, 0.725, stock)
    k.cyl(u, h + 6.496, -0.332, 0.152, 0.175, 0.51, 'brick:#cb9b70', 8)
    k.box(u, h + 6.55, -0.178, 0.101, 0.167, 0.031, '#463830')
  }
  k.box(x, h + 6.248, -0.341, 1.918, 0.215, 0.932, 'stock:#baa082')
}

// The smaller stones are laid in shallow courses. Run the texture
// through the darker band over the footway without a horizontal seam.
function rubble(k: Kit, w: number, h: number) {
  const x = w / 2 + 0.002,
    z = 0.022
  const tint = 'rubble:#ffebc8'
  function course(y: number, top: number, lower: number, upper: number) {
    const l = -1.52 * x,
      r = 1.52 * x,
      a = 1.92 * y,
      b = 1.92 * top
    k.tri(
      [-x, y, z],
      [x, y, z],
      [x, top, z],
      tint,
      [
        [l, a],
        [r, a],
        [r, b],
      ],
      [lower, lower, upper]
    )
    k.tri(
      [-x, y, z],
      [x, top, z],
      [-x, top, z],
      tint,
      [
        [l, a],
        [r, b],
        [l, b],
      ],
      [lower, upper, upper]
    )
  }
  course(-0.292, 1.46, 0.46, 1)
  course(1.46, h, 1, 0.92)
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
    const bays = Math.round(w / 7.5)
    const pitch = w / bays
    rubble(k, w, h)
    k.box(0, 0.197, 0.038, w, 0.824, 0.141, 'stock:#ad9378')
    k.box(0, 0.616, 0.054, w, 0.091, 0.177, 'stone:#b9ac8c', 0.193)
    k.box(0, h - 0.203, 0.059, w, 0.146, 0.224, iron)
    for (let i = 0; i < bays; i++) {
      const u = (i + 0.5) * pitch - w / 2
      stack(k, u, h)
      if (i) dormer(k, u - pitch / 2, h)
      drain(k, u - 1.107, h - 0.14)
      if (i % 3 === 0) laneLamp(k, u + 0.68, 4.17)
      // The lights vary in width and grouping between stacks. Preserve
      // the small single lights and alternate pairs below the attic.
      courtWindow(k, u - pitch * 0.298, 1.52, 1.62, 2, 0.538)
      courtWindow(k, u + pitch * 0.282, 1.444, 1.705, i % 2 ? 1 : 2, 0.572)
      courtWindow(k, u - pitch * 0.302, h - 2.633, 1.806, 2, 0.569)
      courtWindow(k, u + pitch * 0.258, h - 2.643, 1.813, i % 2 ? 3 : 2, 0.586)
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
