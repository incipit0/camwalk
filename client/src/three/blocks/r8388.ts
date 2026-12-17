import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { forecourt, near } from './regionalDetails'

// RMJM's west front, photographed from across J J Thomson Avenue. The two
// entrances flank the cycle compound. Keep the two mapped courtyards open.
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/
// https://www.cl.cam.ac.uk/newlabphotos/WGBJune.2006/index.html
// https://www.cst.cam.ac.uk/maps/gates1.pdf
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-computer-science-and-technology-william-s-gates-building
const frame = 'metal:#394349',
  silver = 'metal:#c6c9c9',
  glass = 'glass:#69889a',
  brick = 'brick:#bf775c',
  timber = '#ad7244'

function entrance(k: Kit, x: number) {
  k.box(x, 1.52, 0.176, 4.3, 3.06, 0.22, frame)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.592, 1.296, 0.301, 1.117, 2.45, 0.066, 'glass:#304956')
    k.box(x + s * 1.625, 1.531, 0.308, 0.842, 2.89, 0.052, glass)
    k.box(x + s * 0.585, 1.162, 0.349, 1.127, 0.078, 0.036, silver)
    k.cyl(x + s * 0.154, 1.136, 0.408, 0.023, 0.023, 0.88, silver, 8)
  }
  k.box(x, 2.789, 0.32, 2.273, 0.332, 0.049, glass)
}

// The glazed gallery runs behind the clay-coloured north volume, pale
// horizontal boarding opposite the bikes and a second solid bay at the café.
function gallery(k: Kit, w: number, h: number) {
  const step = w / 15
  k.box(0, h / 2, 0.018, w, h, 0.057, glass)
  for (const y of [3.06, 4.18, 6.96, 7.62, 10.54]) k.box(0, y, 0.089, w, 0.09, 0.103, frame)
  for (let j = 0; j <= 45; j++) {
    const x = (j / 3 - 7.5) * step
    k.box(x, h / 2, 0.077, 0.064, h, 0.094, frame)
    if (j % 3) continue
    k.cyl(x, h / 2, 2.23, 0.121, 0.139, h, silver, 10)
    k.box(x, h - 0.203, -9.11, 0.217, 0.519, 27.28, timber)
  }
  k.box(0, h + 0.126, -9.18, w + 5.62, 0.307, 27.33, '#976139')
  k.box(0, h + 0.311, -9.18, w + 5.74, 0.083, 27.47, 'metal:#696565')
  k.box(-33.6, 4.582, 0.218, w - 67.2, 9.244, 0.29, brick)
  // Three pairs of projecting terracotta screens across the lecture rooms.
  for (let i = 0; i < 3; i++) {
    const x = -39.31 + i * 5.91
    for (const y of [3.11, 6.69]) {
      k.box(x, y, 0.422, 3.58, 2.336, 0.176, 'glass:#382d2b')
      for (let j = -2; j <= 2; j++)
        k.box(x + 0.73 * j, y, 0.875 - j * j * 0.065, 0.758, 2.228, 0.116, '#b76950', 0, j * 0.166)
    }
  }
  k.box(2.28, 3.883, 0.626, 30.02, 7.82, 1.103, '#afa08c')
  for (let i = 0; i < 29; i++)
    k.box(2.28, 0.122 + 0.266 * i, 1.19, 30.02, 0.251, 0.047, i % 3 ? '#c7b7a2' : '#bfad96')
  k.box(21.82, 3.824, 0.27, 9.08, 7.71, 0.342, brick)
  k.box(34.62, 3.824, 0.27, 7.48, 7.71, 0.342, brick)
  entrance(k, -18.43)
  entrance(k, 28.63)
  // Continue the two paths either side of the cycle park to the doors.
  // Keep the cycleway and longitudinal footway above these aprons.
  forecourt(k, -w / 2, w / 2, 5.3)
  k.at(0, 0, 5.3, 0, () => {
    forecourt(k, -29.9, -12.18, 17.08)
    forecourt(k, 27.15, 40.56, 13.04)
  })
}

const model: BuildingDetail = {
  id: 'r8388',
  name: 'William Gates Building',
  aliases: ['Computer Laboratory', 'Department of Computer Science and Technology'],
  view: [-1788, -804, -1772.4, -793.1, 4.8],
  wall: brick,
  roof: 'metal:#8a8780',
  eaves: 11.56,
  roofRise: 0,
  // The mapped western edge is the outer column line. Set the gallery back
  // into the footprint, leaving the columns inside that collision line.
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) =>
        near([x, z], -1765.6, -818.5) || near([x, z], -1788.8, -732.3) ? [x + 2.2, z + 0.59] : [x, z]
      ),
    }
  },
  facade(k, { a, w, h }) {
    if (w > 80) {
      gallery(k, w, h)
      return true
    }
    if (near(a, -1786.6, -731.71)) {
      k.box(0, h / 2, 0.035, w, h, 0.086, glass)
      for (let i = 0; i <= 13; i++) k.box(w * (i / 13 - 0.5), h / 2, 0.11, 0.085, h, 0.117, frame)
      for (const y of [3.06, 4.18, 6.96, 7.62, 10.54]) k.box(0, y, 0.127, w, 0.084, 0.13, frame)
      entrance(k, 3.96)
      return true
    }
    k.box(0, h - 0.04, 0.037, w, 0.17, 0.19, frame)
    if (w < 3) return true
    const n = Math.max(1, Math.round(w / 3.24))
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      for (const y of [1.97, 5.52, 9.07]) {
        k.box(x, y, 0.032, 1.417, 1.846, 0.12, '#dfd6c1')
        k.box(x, y, 0.109, 1.209, 1.674, 0.051, 'glass:#4d6572')
        k.box(x, y - 0.89, 0.152, 1.43, 0.08, 0.141, silver)
      }
    }
    return true
  },
}

export default model
