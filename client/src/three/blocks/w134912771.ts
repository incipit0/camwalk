import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { near } from './regionalDetails'
import { iron, rowRoof, slate } from '../regional/millNorth'

// The western plate glass, separate small lights and canopy doors follow
// the 18 July 2021 views on either side of the cemetery entrance.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=13
const wall = 'stock:#af9578',
  stucco = '#f4eee2',
  frame = '#41474b',
  trim = '#fff8e9'
function casement(k: Kit, x: number, y: number, open = false) {
  k.box(x, y, 0.042, 1.017, 1.688, 0.092, trim)
  k.box(x, y, 0.093, 0.909, 1.569, 0.039, 'glass:#68757b')
  k.box(x, y + 0.099, 0.126, 0.932, 0.049, 0.057, trim)
  k.box(x, y, 0.129, 0.029, 1.574, 0.036, trim)
  k.box(x, y + 0.889, 0.069, 1.189, 0.123, 0.193, trim)
  k.box(x, y - 0.892, 0.088, 1.161, 0.103, 0.241, 'stone:#d2c7b7')
  if (open) {
    k.box(x, y - 0.319, 0.275, 0.959, 0.839, 0.079, frame, -0.413)
    k.box(x, y - 0.307, 0.312, 0.856, 0.726, 0.052, 'glass:#7f9195', -0.413)
  }
}
function entry(k: Kit, x: number, canopy: boolean) {
  k.box(x, 1.184, 0.092, 1.349, 2.369, 0.192, frame)
  k.box(x, canopy ? 1.218 : 1.28, 0.209, 1.081, canopy ? 2.084 : 1.41, 0.062, 'glass:#4d6068')
  k.box(x, 0.838, 0.245, 1.169, 0.077, 0.044, frame)
  k.box(x + 0.487, 1.047, 0.302, 0.053, 0.566, 0.069, 'metal:#cec9b8')
  if (!canopy) return
  k.tri([x - 1.178, 2.442, 0.967], [x + 1.178, 2.442, 0.967], [x, 3.067, 0.967], frame)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.594, 2.766, 0.489, 1.399, 0.138, 1.052, slate, 0, 0, -s * 0.489)
    k.rod(x + s * 0.743, 1.953, 0.041, x + s * 0.743, 2.458, 0.809, 0.051, iron)
  }
}
// Two deep panes, glazing on each return, broad cream fascia and
// dark cornice in the undated exterior photograph on the branch page.
// https://www.pocock.co.uk/contact/cambridge/
function display(k: Kit, x: number) {
  const fascia = '#d9c4a4'
  k.box(x, 1.359, 0.25, 2.96, 2.441, 0.491, trim)
  for (const side of [-1, 1]) {
    const u = x + side * 0.721
    k.box(u, 1.353, 0.494, 1.311, 2.244, 0.047, 'shopWindow:#bdbaa2')
    k.box(x + side * 1.481, 1.353, 0.274, 0.036, 2.241, 0.344, 'glass:#65737a')
    k.box(u, 1.197, 0.537, 0.787, 1.376, 0.024, side > 0 ? frame : '#f1eee6')
    k.box(u, 1.612, 0.556, 0.695, 0.446, 0.022, side > 0 ? 'stock:#d2b684' : 'brick:#b38765')
    for (let j = 0; j < 4; j++)
      k.box(u, 1.236 - j * 0.115, 0.562, j === 3 ? 0.343 : 0.617, 0.031, 0.021, side > 0 ? trim : frame)
    k.box(u, 1.353, 0.597, 1.319, 2.239, 0.012, 'plateGlass:#d4dede')
  }
  for (const dx of [-1.437, 0, 1.437]) k.box(x + dx, 1.361, 0.554, 0.109, 2.397, 0.138, trim)
  k.box(x, 0.164, 0.271, 3.102, 0.134, 0.638, trim)
  k.box(x, 2.796, 0.303, 3.07, 0.602, 0.625, fascia)
  for (const s of [-1, 1]) k.box(x + s * 1.536, 2.796, 0.303, 0.156, 0.647, 0.623, fascia, 0, 0, -s * 0.298)
  k.box(x, 3.142, 0.302, 3.452, 0.094, 0.707, frame)
  k.sign(x, 2.894, 0.626, 2.703, 0.368, 'Pocock + Shaw', 'transparent', frame, 0, {
    font: 'Arial',
    weight: 700,
    height: 0.9,
  })
  k.sign(x, 2.627, 0.626, 1.326, 0.158, '45 Mill Road', 'transparent', frame, 0, {
    font: 'Arial',
    height: 0.91,
  })
}

function cantedBay(k: Kit, x: number) {
  const apex: [number, number, number] = [x, 3.022, -0.111]
  const rim: [number, number, number][] = [
    [x - 1.562, 2.529, 0],
    [x - 0.669, 2.529, 0.799],
    [x + 0.669, 2.529, 0.799],
    [x + 1.562, 2.529, 0],
  ]
  for (const [i, yaw] of [-0.677, 0, 0.677].entries()) {
    const s = i - 1
    k.at(x + s * 1.049, 0, s ? 0.327 : 0.649, yaw, () => {
      k.box(0, 1.209, -0.058, s ? 1.159 : 1.257, 2.565, 0.154, stucco)
      casement(k, 0, 1.438)
      k.box(0, 2.481, 0.055, 1.331, 0.104, 0.182, iron)
    })
    k.tri(rim[i], rim[i + 1], apex, slate)
    k.rod(...rim[i], ...apex, 0.036, iron)
  }
  k.rod(...rim[3], ...apex, 0.036, iron)
}
function hedge(k: Kit, x: number, w: number) {
  k.box(x, 0.211, 1.132, w, 0.487, 0.189, 'brick:#bf8d72')
  k.box(x, 0.471, 1.132, w + 0.039, 0.083, 0.255, 'stone:#d7c7b4')
  const n = Math.ceil(w / 0.165)
  for (let i = 0; i < n; i++) k.box(x + w * ((i + 0.5) / n - 0.5), 0.733, 1.125, 0.075, 0.509, 0.068, '#79634d')
  for (let i = 0; i < n - 2; i++) {
    const u = x + (w - 0.478) * (i / (n - 3) - 0.5)
    k.ball(
      u,
      0.747,
      0.739,
      0.321,
      0.626 + 0.151 * Math.sin(i * 0.963 + x),
      0.342,
      i % 3 ? 'grass:#60793e' : 'grass:#79904c'
    )
  }
}

const model: BuildingDetail = {
  id: 'w134912771',
  name: 'Pocock + Shaw · Home Instead',
  aliases: [
    '45 Mill Road',
    '45–53 Mill Road',
    'Pocock & Shaw',
    'Pocock + Shaw',
    'Home Instead',
    'Home Instead Cambridge',
  ],
  view: [1210.51, 356.25, 1217.24, 346.45, 4],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.18,
  extra(k, b, h) {
    rowRoof(k, b, h, wall, 2.946, [0.944, 12.358, 18.673], 3)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1208.3, 340.6)) {
      k.box(0, h / 2, 0.011, w, h, 0.026, stucco)
      k.box(0, 0.132, 0.036, w, 0.286, 0.051, frame)
      k.box(0, h - 0.112, 0.091, w, 0.157, 0.207, iron)
      k.box(0, h - 0.334, 0.071, w, 0.101, 0.126, trim)
      for (const x of [-10.423, -8.267, -6.111, -3.955, -0.968, 1.247, 3.462, 5.677, 8.679, 10.912])
        casement(k, x, 4.44, x === -3.955 || x === 5.677)
      for (const x of [-7.633, -2.022, 6.779, w / 2 - 0.128]) k.cyl(x, h / 2, 0.108, 0.059, 0.059, h, iron, 7)
      entry(k, -11.538, false)
      display(k, -9.298)
      // Low black through-rails stop at the opening to the branch door.
      for (let i = 0; i <= 6; i++) {
        const x = -10.474 + i * 1.396
        k.cyl(x, 0.491, 1.404, 0.038, 0.046, 1.034, iron, 8)
        k.ball(x, 1.045, 1.404, 0.063, 0.063, 0.063, iron)
      }
      for (const y of [0.271, 0.592, 0.913]) k.rod(-10.474, y, 1.404, -2.098, y, 1.404, 0.019, iron)
      for (const x of [-7.012, -5.647, 0.621, 2.043, 9.745, 11.173]) casement(k, x, 1.443)
      for (const x of [-3.427, 4.694]) cantedBay(k, x)
      for (const x of [-0.978, 7.952]) entry(k, x, true)
      k.sign(7.952, 2.625, 0.982, 1.398, 0.224, 'Home Instead', '#5e3953', '#fff9ed', 0, { font: 'Arial' })
      hedge(k, 1.435, 3.099)
      hedge(k, 10.57, 3.21)
    } else if (near(a, 1216, 330)) {
      k.cyl(w / 2 - 0.246, h / 2, 0.108, 0.065, 0.065, h, iron, 8)
    } else if (near(a, 1236.6, 343.4) || near(a, 1229.1, 354.2)) {
      k.box(0, h / 2, 0.011, w, h, 0.026, stucco)
      const n = w > 18 ? 8 : 3
      for (let i = 0; i < n; i++) for (const y of [1.53, 4.56]) casement(k, w * ((i + 0.5) / n - 0.5), y)
    }
    return true
  },
}
export default model
