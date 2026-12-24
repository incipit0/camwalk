import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { foundationLevel } from '../foundations'
import { walkHeight } from '../walkHeight'
import { length, yawOf } from '../streetPlan'
import { displayCase, glazedEntrance } from './shopDisplays'

// 62–74 Burleigh Street, south side. The Environment Agency metre survey
// puts the low leading edge near 11.2 m. The deeper roofs alternate in
// height, with a small 19.3 m upstand behind the entrance. The local high
// spot is separate from the 17.1 m bulk ridge in the footprint summary.
// https://www.primark.com/en-gb/stores/cambridge/62-74-burleigh-st
// https://www.accessable.co.uk/primark/access-guides/primark-cambridge
// https://www.geograph.org.uk/photo/5997116
// https://www.geograph.org.uk/photo/1569107
// https://democracy.cambridge.gov.uk/Data/Planning/20081008/Agenda/Item%204.2%20-%2062-74%20Burleigh%20Street%20Cambridge%20Cambridgeshire.pdf#page=3
// The brick piers, light panels, sign positions and visible goods are
// approximations. No panorama, photographed sign or interior is required.
const brick = 'brick:#dba693',
  seam = 'metal:#51595b',
  silver = 'metal:#c8cac3'
const cladding = '#d4d0c2',
  dark = 'metal:#2c363b',
  lintel = 'stone:#e4dfce'
const masonry = 'brick:#d59378'
const tower = -5.36
const glass = 'glass:#678794'
const letters = '#26bcce'

// Seven-metre changes in the DSM across the street elevation. Samples at
// about 4 m and 12 m behind the face distinguish the rising roof from a
// set of flat sheds. End the deeper return before the notch in the plan.
function roofBay(k: Kit, w: number, tall: boolean, rear: boolean) {
  const low = tall ? 15.45 : 14.32
  const high = tall ? 17.28 : 16.12
  const span = 9.12
  const pitch = Math.atan2(high - low, span)
  k.box(0, (11.12 + low) / 2, -8.68, w, low - 11.12, 12.46, 'metal:#959b99')
  k.box(
    0,
    (low + high) / 2 - 0.12,
    -7.45,
    w - 0.025,
    0.27,
    Math.hypot(span, high - low),
    'metal:#848b8c',
    pitch
  )
  // Close the sides of each stepped vault and the high rear face.
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.019)
    k.tri([x, low - 0.19, -2.89], [x, low - 0.19, -12.05], [x, high - 0.037, -12.05], seam)
    k.box(x, (low + high) / 2 + 0.034, -7.45, 0.066, 0.086, Math.hypot(span, high - low), silver, pitch)
  }
  k.box(0, (low + high) / 2 - 0.054, -12.02, w, high - low + 0.13, 0.115, seam)
  k.box(0, high, -12.02, w, 0.095, 0.19, silver)
  if (rear) k.box(0, 12.56, -19.3, w - 0.12, 3.03, 11.52, 'metal:#96948b')
}

function marker(k: Kit, x: number) {
  for (const y of [4.94, 7.39]) k.box(x, y, 0.58, 0.079, 0.071, 1.31, seam)
  k.box(x, 6.17, 1.013, 0.167, 3.08, 0.784, dark)
  for (const s of [-1, 1])
    k.sign(x + s * 0.09, 6.17, 1.013, 3.064, 0.766, 'PRIMARK', '#253138', letters, (s * Math.PI) / 2, {
      vertical: true,
      font: 'Arial,sans-serif',
      weight: 500,
      border: false,
      height: 0.65,
      tracking: 0.112,
    })
}

function entry(k: Kit, step: number) {
  k.at(tower, 0, 0, 0, () => {
    k.box(0, 15.11, -6.17, 3.59, 8.23, 3.97, 'metal:#697675')
    k.box(0, 19.22, -6.17, 3.75, 0.204, 4.16, silver)
    k.box(0, 12.86, -2.91, 6.06, 4.18, 5.54, seam)
    k.box(0, 9.09, 0.096, 6.08, 11.58, 0.24, 'glass:#7599a3')
    for (let j = -2; j <= 2; j++) k.box(j * 1.48, 9.11, 0.223, 0.098, 11.67, 0.163, silver)
    for (let j = 0; j <= 5; j++) k.box(0, 5.73 + j * 1.803, 0.24, 6.11, 0.102, 0.192, seam)
    k.box(0, 14.96, -2.84, 6.39, 0.24, 6.48, silver)
    for (const s of [-1, 1]) {
      k.box(s * 3.162, 7.32, 0.063, 0.312, 14.91, 0.542, lintel)
      k.box(s * 3.162, 14.79, 0.091, 0.364, 0.42, 0.604, silver)
    }
    // Level access with paired automatic leaves and sidelights.
    k.at(0, step, 0, 0, () => {
      k.box(0, 1.708, 0.046, 6.073, 3.46, 0.104, 'glass:#304850')
      for (const s of [-1, 1]) {
        k.at(s * 0.77, 0, 0.041, 0, () => glazedEntrance(k, 1.45, 2.68, dark, true))
        k.box(s * 2.244, 1.393, 0.131, 1.318, 2.768, 0.035, 'glass:#44585f')
        k.box(s * 2.244, 1.174, 0.159, 1.321, 0.087, 0.025, '#c3d0c8')
      }
      for (let j = -2; j <= 2; j++) k.box(j * 1.48, 1.68, 0.175, 0.086, 3.432, 0.127, dark)
      k.box(0, 2.754, 0.176, 6.04, 0.11, 0.136, dark)
    })
    k.box(0, 3.57, 0.905, 7.044, 0.18, 2.073, silver)
    k.box(0, 3.634, 1.921, 7.053, 0.23, 0.112, dark)
    for (const x of [-2.67, 2.67]) k.rod(x, 5.25, 0.253, x, 3.701, 1.78, 0.042, silver, 6)
    k.box(0, 4.703, 0.305, 5.96, 1.396, 0.162, '#233840')
    k.sign(0, 4.708, 0.397, 5.91, 1.224, 'PRIMARK', 'transparent', letters, 0, {
      raised: true,
      font: 'Arial,sans-serif',
      border: false,
      weight: 500,
      height: 0.702,
      tracking: 0.097,
      pixelsPerMetre: 196,
    })
  })
}

function front(k: Kit, w: number, step: number) {
  const edges = [-w / 2, -30.57, -23.21, -15.93, -8.73, -1.99, 5.43, 12.79, 20.14, 27.48, 34.35, w / 2]
  for (let i = 0; i < edges.length - 1; i++) {
    if (i === 4) continue
    const x = (edges[i] + edges[i + 1]) / 2
    const span = edges[i + 1] - edges[i]
    const tall = i % 2 === 1
    k.at(x, 0, 0, 0, () => {
      if (i < 9) roofBay(k, span, tall, i !== 8 && i !== 2)
      const top = tall ? 12.696 : 11.356
      k.box(0, (top + 3.58) / 2, -0.048, span, top - 3.58, 0.217, tall ? masonry : cladding)
      k.box(0, top, -0.381, span, 0.18, 1.32, silver)
      for (const s of [-1, 1]) {
        const u = s * (span / 2 - 0.214)
        k.box(u, top / 2 - 0.071, 0.099, 0.425, top + 0.175, 0.38, brick)
        k.box(u, 3.62, 0.16, 0.46, 0.25, 0.47, lintel)
        k.box(u, 0.191, 0.137, 0.451, 0.695, 0.39, 'stone:#736d61')
      }
      const width = span - 0.89
      for (const y of [5.576, 8.573]) {
        k.box(0, y, 0.083, width, 2.092, 0.118, tall ? glass : 'glass:#586e78')
        for (let j = -1; j <= 1; j++) k.box((j * width) / 4, y, 0.16, 0.091, 2.179, 0.115, seam)
        k.box(0, y + 0.501, 0.158, width, 0.062, 0.106, silver)
        k.box(0, y - 1.087, 0.122, width, 0.157, 0.274, lintel)
        k.box(0, y + 1.092, 0.11, width, 0.143, 0.226, seam)
      }
      if (tall)
        for (let j = -2; j <= 2; j++) k.box(j * 1.163, 11.033, 0.132, 0.811, 0.688, 0.167, 'grate:#867266')
      k.box(0, 3.786, 0.143, span, 0.54, 0.401, seam)
      k.box(0, 4.101, 0.174, span, 0.116, 0.447, silver)
      k.box(0, step - 0.171, 0.146, width, 0.356, 0.29, dark)
      k.at(0, step, 0, 0, () => displayCase(k, width, 3.392, dark, tall ? 'fashion' : 'folds', i))
    })
  }
  entry(k, step)
  marker(k, -23.22)
  marker(k, 20.15)
}

const model: BuildingDetail = {
  id: 'w104591113',
  name: 'Primark',
  aliases: ['62–74 Burleigh Street'],
  view: [1009.64, -261.48, 1004.16, -255.69, 4.34],
  wall: brick,
  eaves: 11.2,
  roofRise: 0,
  roof: 'metal:#90918b',
  extra(k, site) {
    const a = site.points[5],
      b = site.points[6]
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const yaw = yawOf(a, b)
    const step =
      k.scope === 'building'
        ? 0
        : walkHeight(
            x + tower * Math.cos(yaw) + 0.24 * Math.sin(yaw),
            z - tower * Math.sin(yaw) + 0.24 * Math.cos(yaw)
          ) - foundationLevel(site)
    k.at(x, 0, z, yaw, () => front(k, length(a, b), step))
  },
  facade(k, { w, h }) {
    if (w > 70) return true
    k.box(0, h - 0.051, 0.022, w, 0.134, 0.256, seam)
    for (let i = 1; i < w / 4; i++) k.box(-w / 2 + 4 * i, h / 2, 0.029, 0.327, h, 0.146, masonry)
    if (w > 25) {
      k.box(0, 1.849, 0.071, 4.92, 3.944, 0.151, 'grate:#666963')
      k.box(0, 3.947, 0.18, 5.066, 0.24, 0.384, lintel)
    }
    return true
  },
}
export default model
