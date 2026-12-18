import type { Kit } from '../kit'
import { rng } from '../../art/pixel'
import { spray } from '../XuGarden'
import { homertonRails } from '../regional/homerton'
import { panel } from '../regional/stationJoinery'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail, Elevation } from './types'

// Mary Allan Building, Hills Road. Existing entrance and sign photographs
// in the site record, excluding the proposed competition replacement.
// The footprint fixes the curve and the footway fixes the lodge doorway.
// Three floors per AccessAble. Eaves, bays and stone courses are estimated.
const masonry = 'brick:#c58a71'
const stone = 'portland:#ebdfc9'
const frame = 'metal:#424746'
const iron = 'metal:#262c2b'

function library(k: Kit, { a, b, w, h, x }: Elevation) {
  for (const y of [0.53, 3.78, 7.43, h - 0.32]) {
    k.box(0, y, 0.018, w + 0.042, 0.185, 0.093, stone)
    k.box(0, y - 0.125, 0.014, w + 0.035, 0.035, 0.062, 'portland:#978675')
  }
  k.box(0, h, 0, w + 0.066, 0.105, 0.31, frame)
  k.box(0, 0.168, 0.018, w, 0.45, 0.115, 'brick:#916758')
  // The entrance spans two adjoining wall segments at the inside corner.
  if (near(b, 1371.2, 2087.1) || w < 2.38) return true
  const inset = near(a, 1371.2, 2087.1) ? 3.2 : 0
  const curved = x > 1390
  const span = w - inset
  const count = Math.max(1, Math.round(span / (curved ? 2.7 : 3.08)))
  const step = span / count
  const width = Math.min(1.68, step * (curved ? 0.63 : 0.52))
  for (let i = 0; i < count; i++) {
    const u = -w / 2 + inset + (i + 0.5) * step
    for (let j = 0; j < 3; j++) {
      const y = 2.13 + 3.65 * j
      const tint = ['glass:#546065', 'glass:#4c555b', 'glass:#414950'][(i + j) % 3]
      k.box(u, y, 0.028, width + 0.12, 2.66, 0.088, frame)
      panel(k, u, y, 0.08, width, 2.52, tint)
      panel(k, u, y, 0.09, 0.052, 2.6, frame)
      panel(k, u, y + 0.67, 0.09, width, 0.058, frame)
      for (const side of [-1, 1])
        k.box(u + side * (width / 2 + 0.12), y, 0.069, 0.13, 2.7, 0.19, 'brick:#c99374')
      k.box(u, y - 1.36, 0.105, width + 0.47, 0.105, 0.26, stone)
    }
  }
  return true
}

function lodge(k: Kit) {
  // Local +Z faces along the approach w148114066 towards Hills Road.
  k.at(1371.2, 0, 2087.1, Math.atan2(26.9, -8.5), () => {
    forecourt(k, -2.85, 4.1, 6.15)
    k.box(0, 5.48, 0.079, 5.69, 10.96, 0.23, frame)
    for (let i = -2; i <= 2; i++) {
      for (const y of [5.72, 9.37]) panel(k, i * 1.103, y, 0.2, 1.035, 3.38, 'glass:#53656a')
      panel(k, i * 1.103, 1.49, 0.205, 1.038, 2.896, 'glass:#3a4749')
      panel(k, i * 1.103, 1.007, 0.21, 1.038, 0.048, '#bcc3ba')
    }
    for (const side of [-1, 1]) {
      k.box(side * 2.927, 5.44, 0.123, 0.293, 11, 0.415, stone)
      k.box(side * 0.13, 1.08, 0.266, 0.048, 0.64, 0.08, 'metal:#dac7a1')
      k.cyl(side * 1.65, 0.443, 2.98, 0.068, 0.068, 0.93, frame)
      k.cyl(side * 1.65, 0.835, 2.98, 0.07, 0.07, 0.062, '#ece3c6')
    }
    k.box(0, 1.47, 0.22, 0.049, 2.94, 0.047, frame)
    k.box(0, 3.62, 0.86, 5.7, 0.132, 1.55, frame)
    k.box(0, 3.235, 0.198, 5.49, 0.534, 0.16, stone)
    k.sign(0, 3.235, 0.293, 5.24, 0.46, 'MARY ALLAN BUILDING  MAIN ENTRANCE', 'transparent', '#302d28', 0, {
      height: 0.44,
      font: 'Arial, sans-serif',
    })
  })
}

function apron(k: Kit) {
  // Fill the gap between the two arms of the footway and the cycle lane.
  // The mapped path and the tarmac sit above this bed of setts.
  const y = -0.032
  const surface = 'setts:#c1b6a7'
  k.tri([-8.2, y, 0], [-8.2, y, 6.7], [8.2, y, 6.7], surface)
  k.tri([-8.2, y, 0], [8.2, y, 6.7], [8.2, y, 0], surface)
  for (const side of [-1, 1]) {
    k.box(side * 8.24, -0.048, 3.35, 0.095, 0.039, 6.7, stone)
    k.box(side * 3.28, -0.009, 0.498, 2.74, 0.057, 0.683, 'aggregate:#554638')
    k.box(side * 3.28, 0.018, 0.88, 2.75, 0.112, 0.087, 'portland:#b4aa91')
  }
  const random = rng(148113995)
  const palette = ['#c7d8a7', '#a2c492', '#6b975a', '#a5b568']
  for (const side of [-1, 1])
    for (let i = 0; i < 14; i++) {
      const x = side * (2.02 + 0.19 * i)
      spray(k, random, [x, 0.036, 0.34 + random(0.27)], 0.28 + random(0.21), palette, 12)
    }
}

function frontage(k: Kit) {
  for (const {
    centre: [x, z],
    yaw,
    width,
    sign,
  } of homertonRails) {
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.084, 0, width, 0.275, 0.278, masonry)
      k.box(0, 0.244, 0, width, 0.068, 0.316, stone)
      for (const y of [0.368, 1.242, 1.32]) k.box(0, y, 0, width, 0.047, 0.058, iron)
      const bays = Math.ceil(width / 2.5)
      for (let i = 0; i <= bays * 14; i++) {
        const u = width * (i / (14 * bays) - 0.5)
        const post = i % 14 === 0
        const side = post ? 0.074 : 0.022
        k.box(u, 0.844, 0, side, post ? 1.276 : 1.158, side, iron)
        if (post) k.box(u, 1.47, 0, 0.106, 0.055, 0.106, iron)
      }
      if (!sign) return
      apron(k)
      k.box(0, 0.25, 0.253, 3.58, 0.61, 0.41, masonry)
      k.box(0, 0.55, 0.253, 3.63, 0.082, 0.44, 'portland:#a59782')
      k.box(0, 0.86, 0.258, 3.54, 0.562, 0.375, 'portland:#d4c6a9')
      k.sign(0, 0.851, 0.45, 3.23, 0.359, 'HOMERTON COLLEGE', 'transparent', '#413c31', 0, {
        font: 'Georgia, serif',
        weight: 600,
        tracking: 0.067,
      })
    })
  }
}

const model: BuildingDetail = {
  id: 'w148113995',
  name: 'Homerton College',
  view: [1420.3, 2073.1, 1371.2, 2087.1, 4.7],
  wall: masonry,
  eaves: 11.42,
  roofRise: 0,
  facade: library,
  extra(k) {
    lodge(k)
    frontage(k)
  },
}
export default model
