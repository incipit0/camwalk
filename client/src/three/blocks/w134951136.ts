import { iron, ivory, sans, slate } from '../regional/millCoopShops'
import type { Kit } from '../kit'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The projecting shop cuts across the old cinema. Its two oblique edges
// turn into Covent Garden well before the gable of the auditorium.
// https://capturingcambridge.org/mill-road-area/mill-road/44amillroad/
// https://www.rightmove.co.uk/properties/773401063556017
const wall = 'stock:#d3d0bc',
  cladding = 'metal:#525b69',
  frame = '#272c32'
function auditorium(k: Kit) {
  const left = -5.362,
    right = 9.812,
    ridge = (left + right) / 2
  k.box(ridge, 6.52, -17.201, right - left, 1.736, 20.6, 'plaster:#bcbab2')
  for (const z of [-6.901, -27.501]) {
    k.tri([left, 7.388, z], [right, 7.388, z], [ridge, 9.873, z], 'plaster:#bcbab2')
    for (const x of [left, right]) k.rod(x, 7.388, z, ridge, 9.873, z, 0.093, iron)
  }
  for (const s of [-1, 1])
    k.box(ridge + (s * (right - left)) / 4, 8.631, -17.201, 8.024, 0.138, 20.704, slate, 0, 0, -s * 0.316)
  k.rod(ridge, 9.902, -6.834, ridge, 9.902, -27.558, 0.094, iron)
}
function glazing(k: Kit, x: number, w: number, count: number) {
  const boxes = ['#c1bf82', '#d39d61', '#a6bda7', '#cb7763', '#e2d5b5', '#84a7aa']
  // Shallow shelving behind the continuous pane. Keep the mullions in
  // front of the packages and the horizontal safety strip on the glass.
  k.box(x, 1.447, 0.029, w, 2.819, 0.066, '#655d50')
  k.box(x, 2.521, 0.065, w, 0.731, 0.037, '#a69b84')
  const shelf = w / count
  for (let i = 0; i < count; i++) {
    const centre = x - w / 2 + (i + 0.5) * shelf
    k.box(centre, 2.593, 0.096, shelf * 0.78, 0.068, 0.037, '!#f3eacb')
    k.box(centre, 0.387, 0.095, shelf - 0.125, 0.52, 0.066, '#414a47')
    for (let j = 0; j < 4; j++) {
      const y = 0.631 + j * 0.378
      k.box(centre, y, 0.118, shelf - 0.086, 0.061, 0.136, '#dbd2b9')
      if (j === 3) continue
      for (let col = 0; col < 7; col++) {
        const px = centre + ((col - 3) * (shelf - 0.103)) / 7,
          idx = i + j * 2 + col
        const h = 0.241 + 0.032 * (idx % 3)
        k.box(px, y + 0.032 + h / 2, 0.114, (shelf - 0.229) / 7, h, 0.081, boxes[idx % boxes.length])
        k.box(px, y + h * 0.624, 0.159, (shelf - 0.573) / 7, 0.058, 0.023, '#f1e0b8')
      }
    }
  }
  k.box(x, 1.459, 0.204, w - 0.047, 2.817, 0.016, 'plateGlass:#c4d6d3')
  for (let i = 0; i <= count; i++) k.box(x - w / 2 + i * shelf, 1.447, 0.176, 0.061, 2.916, 0.183, frame)
  k.box(x, 0.061, 0.174, w, 0.172, 0.196, frame)
  k.box(x, 1.411, 0.218, w - 0.105, 0.074, 0.021, '#d7dbc9')
}
const model: BuildingDetail = {
  id: 'w134951136',
  name: 'Co-op Food',
  aliases: ['44A Mill Road', 'Co-op Mill Road', 'Playhouse Cinema, Mill Road'],
  view: [1195.63, 334.83, 1190.45, 344.65, 3.85],
  wall,
  eaves: 5.787,
  roofRise: 0,
  roof: slate,
  facade(k, { a, w }) {
    const street = near(a, 1195.6, 347.3),
      splay = near(a, 1185.3, 342),
      atm = near(a, 1181.9, 343.6)
    if (street || splay || atm) {
      k.box(0, 4.364, 0.064, w, 2.834, 0.159, cladding)
      const ribs = Math.ceil(w / 0.176)
      for (let i = 0; i < ribs; i++)
        k.box(((i + 0.5) / ribs - 0.5) * w, 4.591, 0.15, 0.027, 2.245, 0.054, 'metal:#272e36')
      for (const y of [2.916, 3.455, 5.779]) k.box(0, y, 0.122, w + 0.154, 0.112, 0.328, frame)
      k.box(0, 3.187, 0.146, w + 0.084, 0.464, 0.172, frame)
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.122), 1.454, 0.053, 0.25, 2.96, 0.224, cladding)
      if (street) {
        auditorium(k)
        k.sign(0.372, 4.621, 0.192, w * 0.54, 1.055, 'Co-op Food', 'transparent', ivory, 0, {
          ...sans,
          raised: true,
        })
        k.sign(1.3, 3.179, 0.252, 4.37, 0.4, 'Welcome to Mill Road', 'transparent', ivory, 0, sans)
        glazing(k, -1.644, w - 3.748, 3)
        const x = w / 2 - 1.875
        k.box(x, 1.404, 0.026, 3.223, 2.934, 0.077, '#1d2424')
        for (const s of [-1, 1]) {
          k.box(x + s * 0.781, 1.269, 0.102, 1.475, 2.403, 0.059, 'glass:#90a5a6')
          k.box(x + s * 0.777, 1.324, 0.142, 1.471, 0.082, 0.025, ivory)
          k.box(x + s * 0.777, 0.083, 0.149, 1.51, 0.158, 0.069, iron)
          const mark = x + s * 0.352
          k.cyl(mark, 1.324, 0.163, 0.146, 0.146, 0.024, '#327982', 14, Math.PI / 2)
          for (const d of [-1, 1])
            k.rod(mark + s * 0.047, 1.324, 0.182, mark - s * 0.027, 1.324 + d * 0.064, 0.182, 0.015, ivory, 6)
        }
        k.box(x, 2.707, 0.126, 3.145, 0.276, 0.163, iron)
        k.ball(x, 2.65, 0.229, 0.119, 0.072, 0.11, frame)
      } else if (splay) glazing(k, 0, w - 0.426, 2)
      else {
        glazing(k, -0.897, w - 2.248, 1)
        const x = w / 2 - 1.131
        k.box(x, 1.403, 0.078, 1.754, 2.882, 0.17, cladding)
        k.box(x, 1.247, 0.192, 1.235, 1.649, 0.141, 'metal:#949894')
        k.box(x, 1.312, 0.266, 0.895, 1.156, 0.075, iron)
        k.box(x - 0.121, 1.513, 0.315, 0.509, 0.402, 0.058, '!#6ca4a7')
        k.box(x + 0.303, 1.468, 0.312, 0.157, 0.059, 0.064, '#84be88')
        k.box(x, 1.107, 0.358, 0.857, 0.092, 0.247, 'metal:#a9aaa5')
        k.box(x, 0.895, 0.317, 0.498, 0.069, 0.101, '#161819')
        k.box(x, 2.125, 0.267, 1.372, 0.1, 0.468, iron)
      }
    } else if (near(a, 1178, 345.2)) {
      // The coin marks at child height survive beside the former cinema.
      const edge = -w / 2
      for (const [d, y] of [
        [1.914, 1.012],
        [2.049, 1.134],
        [2.164, 0.999],
        [2.281, 0.884],
        [2.391, 1.007],
      ])
        k.cyl(edge + d, y, 0.012, 0.029, 0.034, 0.026, '#584d41', 8, Math.PI / 2)
      k.box(0, 0.189, 0.039, w, 0.432, 0.081, 'brick:#655d54')
      k.box(0, 5.76, 0.056, w, 0.148, 0.158, iron)
      for (const x of [edge + 0.357, edge + 7.763, w / 2 - 0.455]) {
        k.cyl(x, 2.86, 0.097, 0.07, 0.07, 5.824, iron, 9)
        for (const y of [0.616, 3.178, 5.48]) k.cyl(x, y, 0.097, 0.09, 0.09, 0.073, iron, 9)
      }
      k.box(w / 2 - 2.714, 1.178, 0.065, 2.321, 2.426, 0.139, iron)
      for (const s of [-1, 1])
        k.box(w / 2 - 2.714 + s * 0.542, 1.145, 0.149, 1.043, 2.28, 0.062, 'metal:#777977')
      for (let i = 0; i < 8; i++)
        k.box(w / 2 - 5.907, 2.21 + i * 0.093, 0.054, 1.452, 0.081, 0.141, 'metal:#666562', 0.34)
    }
    return true
  },
}
export default model
