import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// 6 Peas Hill. The separate St Edward's Passage entrance is in w134519979.
// https://www.artstheatre.co.uk/your-visit/
// https://historicengland.org.uk/listing/the-list/list-entry/1331900
// Philip Vile, new timber shopfront and illuminated lettering
// https://www.ianchalkarchitects.com/work/the-arts-theatre-cambridge
const id = 'w165500554'
const stone = 'portland:#e2d6c0'
const sill = 'portland:#c1b59e'
const oak = '#945732'
const rail = '#bf8757'
const dark = '#442d26'
const brass = 'metal:#deb774'
const paint = '#f6f1e5'
const sides = [-1, 1]

// Individual warm white channel letters, supported by the oak fascia.
const strokes: Record<string, number[][]> = {
  T: [
    [0, 8, 6, 8],
    [3, 8, 3, 0],
  ],
  H: [
    [0, 0, 0, 8],
    [6, 0, 6, 8],
    [0, 4, 6, 4],
  ],
  E: [
    [6, 8, 0, 8, 0, 0, 6, 0],
    [0, 4, 5, 4],
  ],
  A: [
    [0, 0, 3, 8, 6, 0],
    [1, 2.7, 5, 2.7],
  ],
  R: [
    [0, 0, 0, 8, 4.5, 8, 6, 7, 6, 5, 4.5, 4, 0, 4],
    [3, 4, 6, 0],
  ],
  S: [[6, 7, 4.5, 8, 1.5, 8, 0, 7, 0, 5.7, 1, 4.7, 5, 3.3, 6, 2.3, 6, 1, 4.5, 0, 1.5, 0, 0, 1]],
}

function lettering(k: Kit) {
  let start = -2.426
  for (const letter of 'THE ARTS THEATRE') {
    for (const path of strokes[letter] ?? []) {
      for (let i = 2; i < path.length; i += 2) {
        const x = start + path[i - 2] * 0.037
        const y = 3.006 + path[i - 1] * 0.047
        const dx = (path[i] - path[i - 2]) * 0.037
        const dy = (path[i + 1] - path[i - 1]) * 0.047
        const angle = Math.atan2(dy, dx)
        const len = Math.hypot(dx, dy) + 0.026
        k.box(x + dx / 2, y + dy / 2, 0.359, len, 0.054, 0.086, brass, 0, 0, angle)
        k.box(x + dx / 2, y + dy / 2, 0.407, len, 0.047, 0.014, '!#fff2c7', 0, 0, angle)
      }
    }
    start += letter === ' ' ? 0.176 : 0.329
  }
}

function sash(k: Kit, x: number, bottom: number, height: number, rows: number) {
  const y = bottom + height / 2
  const top = bottom + height
  k.box(x, y, 0.065, 1.51, height, 0.137, '#3e3936')
  k.box(x, y, 0.145, 1.334, height - 0.095, 0.04, rows === 4 ? 'glass:#71818b' : 'glass:#536069')
  for (const side of sides) {
    k.box(x + side * 0.665, y, 0.182, 0.078, height - 0.046, 0.07, paint)
    k.box(x + side * 0.218, y, 0.186, 0.029, height - 0.046, 0.044, paint)
  }
  for (let i = 0; i <= rows; i++) {
    const broad = i % (rows / 2) === 0
    k.box(x, bottom + 0.041 + ((height - 0.082) * i) / rows, 0.196, 1.35, broad ? 0.081 : 0.03, 0.049, paint)
  }
  k.box(x, bottom - 0.062, 0.176, 1.685, 0.123, 0.249, stone)
  k.box(x, top + 0.163, 0.065, 1.621, 0.326, 0.136, '#847360')
  for (let j = -6; j <= 6; j++)
    k.box(
      x + j * 0.123,
      top + 0.166,
      0.143,
      0.114,
      0.307,
      0.045,
      j % 3 ? '#b59d7b' : '#c4ac8b',
      0,
      0,
      -j * 0.033
    )
}

function lightbox(k: Kit, x: number, side: number) {
  // Small abstract playbills in contrasting inks behind brass-edged cases.
  const colour = side > 0 ? '#10716e' : '#ad4034'
  k.box(x, 1.478, 0.189, 1.077, 1.594, 0.104, brass)
  k.box(x, 1.478, 0.248, 1.007, 1.532, 0.032, '#23222c')
  k.box(x, 1.478, 0.27, 0.944, 1.457, 0.021, colour)
  k.cyl(x, 1.537, 0.292, 0.351, 0.351, 0.014, '!#edbc74', 28, Math.PI / 2)
  k.cyl(x + side * 0.106, 1.576, 0.308, 0.277, 0.277, 0.015, colour, 24, Math.PI / 2)
  for (let i = -3; i <= 3; i++)
    k.box(x + i * 0.096, 1.16, 0.329, 0.062, 0.212 + Math.abs(i) * 0.089, 0.018, '#29202a')
  for (const y of [0.859, 0.925, 1.973, 2.077])
    k.box(x, y, 0.297, y > 2 || y < 0.9 ? 0.426 : 0.699, y > 1 ? 0.052 : 0.024, 0.017, '!#ffe5ac')
}

function entrance(k: Kit, w: number, drop: number) {
  k.box(0, 1.845 + drop / 2, 0.048, w, 3.69 + drop, 0.192, dark)
  k.box(0, 0.059, 0.172, w, 0.117, 0.392, sill)
  k.box(0, 1.408 + drop / 2, 0.154, 3.145, 2.608 + drop, 0.043, 'shopWindow:#ba9d84')
  for (const side of sides) {
    const x = side * 2.199
    k.box(x, 1.429 + drop / 2, 0.125, 1.222, 2.61 + drop, 0.101, oak)
    for (const u of [1.566, 2.853]) {
      k.box(side * u, 1.458 + drop / 2, 0.214, 0.204, 2.715 + drop, 0.255, oak)
      k.box(side * u, 1.49 + drop / 2, 0.332, 0.125, 2.652 + drop, 0.042, rail)
      k.box(side * u, 0.237, 0.218, 0.245, 0.246, 0.298, dark)
    }
    lightbox(k, x, side)
    for (const u of [0.044, 1.023, 1.451])
      k.box(side * u, 1.407 + drop / 2, 0.204, 0.084, 2.598 + drop, 0.087, rail)
    for (const y of [0.203, 1.013, 2.273, 2.653 + drop])
      k.box(side * 0.753, y, 0.203, 1.457, y < 0.3 ? 0.18 : 0.082, 0.093, oak)
    k.rod(side * 0.161, 0.818, 0.339, side * 0.161, 1.581, 0.339, 0.024, brass)
    for (const y of [0.884, 1.509]) k.box(side * 0.16, y, 0.273, 0.048, 0.045, 0.152, brass)
  }
}

function fascia(k: Kit, w: number) {
  k.box(0, 3.189, 0.157, w, 0.887, 0.301, oak)
  for (let i = -19; i <= 19; i++) k.box(i * 0.155, 3.193, 0.31, 0.011, 0.806, 0.012, dark)
  for (const y of [2.758, 3.627]) k.box(0, y, 0.235, w, 0.094, 0.424, rail)
  k.box(0, 3.722, 0.25, w, 0.116, 0.592, dark)
  k.box(0, 2.705, 0.317, 5.67, 0.027, 0.082, '!#ffdea0')
  lettering(k)
}

export default {
  id,
  name: 'The Arts Theatre Cambridge',
  view: [103.9, -37.22, 92.38, -36.905, 5.47],
  wall: 'stock:#e6dac4',
  roof: 'slate:#aca9a6',
  facade(k, face) {
    const { x, w, h } = face
    // The neck to Peas Hill shares its 6.07 m end with the mapped house
    // and hostel. All other elevations back onto neighbours or service yards.
    if (x < 91) return true
    k.box(0, h / 2, 0.035, w, h, 0.127, 'stock:#eee1c8')
    // Bed the stone about 40 mm into the Peas Hill flags to cover the
    // crossfall. Take up the drop in the fanlight below the fixed fascia.
    const bed = k.scope === 'district' ? 0.04 : 0
    const drop = bed - streetThreshold(k, id, face, 0, 0.368)
    k.at(0, -drop, 0, 0, () => entrance(k, w, drop))
    fascia(k, w)
    for (const [bottom, height, rows] of [
      [4.205, 2.217, 6],
      [7.462, 1.848, 6],
      [10.407, 1.41, 4],
    ]) {
      k.box(0, bottom - 0.125, 0.119, w, 0.188, 0.21, sill)
      k.box(0, bottom - 0.052, 0.132, w, 0.074, 0.251, stone)
      for (const side of sides) sash(k, side * 1.343, bottom, height, rows)
    }
    for (const [y, depth, size] of [
      [12.41, 0.222, 0.121],
      [12.553, 0.286, 0.17],
      [12.687, 0.393, 0.103],
      [h, 0.264, 0.123],
    ])
      k.box(0, y, depth / 2, w + 0.045, size, depth, stone)
    const pipe = w / 2 - 0.177
    k.cyl(pipe, 8.142, 0.317, 0.048, 0.048, 8.703, 'metal:#383537')
    for (const y of [4.5, 7.75, 10.68, 12.14]) k.box(pipe, y, 0.289, 0.164, 0.056, 0.186, '#423e3d')
    return true
  },
} satisfies BuildingDetail
