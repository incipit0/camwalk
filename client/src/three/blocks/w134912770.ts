import type { Kit } from '../kit'
import { attic, cream, fanlight, iron, sash, slate, stack, stoneBay } from '../regional/millNorth'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Palm Villa. The Guest Road photograph shows the blind corner, pale finish,
// tiny attic sash, oval porch, surgery fanlight and a lower roof to the rear.
// https://capturingcambridge.org/mill-road-area/mill-road/25-mill-road-palm-villa/
// https://www.petersfieldmedicalpractice.co.uk/contact-us
const wall = 'plaster:#b5cede',
  navy = '#293b51',
  white = '#e9e5d9'
function porch(k: Kit) {
  k.box(0, 1.172, 0.029, 1.421, 2.366, 0.064, '#514f4c')
  fanlight(k, 0, 2.344, 0.652, 'portland:#d6d6cf')
  k.sign(0, 2.516, 0.083, 0.988, 0.228, 'SURGERY', 'transparent', '#ebdab8')
  k.box(0, 1.234, 0.075, 1.066, 2.109, 0.055, navy)
  k.box(0, 1.668, 0.111, 0.863, 0.915, 0.041, 'glass:#525f62')
  k.box(0, 0.682, 0.111, 0.82, 0.607, 0.031, '#35485c')
  for (const s of [-1, 1]) {
    k.box(0.592 * s, 1.172, 0.148, 0.11, 2.337, 0.114, white)
    k.box(0.981 * s, 1.394, 0.089, 0.451, 0.674, 0.107, s === 1 ? white : 'metal:#af905a')
  }
  for (let i = 0; i < 4; i++) k.box(-0.984, 1.617 - i * 0.151, 0.15, 0.382, 0.095, 0.016, 'metal:#745838')
  k.box(0.98, 1.572, 0.151, 0.237, 0.06, 0.021, '#385484')
  k.rod(0.458, 0.943, 0.177, 0.458, 1.337, 0.177, 0.035, cream)
  k.box(0, 0.064, 0.17, 1.37, 0.144, 0.285, 'stone:#ded6bc', 0.201)
}
function board(k: Kit, x: number) {
  k.box(x, 4.476, 0.742, 0.067, 0.079, 1.578, iron)
  k.box(x, 3.996, 0.903, 0.084, 0.77, 1.184, navy)
  for (const s of [-1, 1]) {
    k.sign(x + s * 0.057, 4.136, 0.899, 1.097, 0.232, 'PETERSFIELD', navy, white, (s * Math.PI) / 2, {
      weight: 500,
    })
    k.sign(x + s * 0.057, 3.879, 0.899, 1.123, 0.179, 'MEDICAL PRACTICE', navy, white, (s * Math.PI) / 2, {
      weight: 500,
    })
  }
}
const model: BuildingDetail = {
  id: 'w134912770',
  name: 'Petersfield Medical Practice',
  aliases: ['25 Mill Road', 'Palm Villa', 'Petersfield Surgery'],
  view: [1136.7, 294.71, 1131.6, 285, 3.726],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.31,
  facade(k, { a, w, h }) {
    k.box(0, 0.146, 0.019, w, 0.355, 0.084, '#3e3e3e')
    k.box(0, 3.41, 0.044, w, 0.104, 0.142, white)
    if (near(a, 1127.6, 291.2)) {
      const left = -w / 2,
        ridge = left + 4.144,
        rear = left + 8.288
      // The long side of the OSM rectangle includes the two-storey rear wing.
      k.tri([left, h, 0], [rear, h, 0], [ridge, h + 2.847, 0], wall)
      for (const s of [-1, 1]) {
        k.box(ridge + 2.072 * s, h + 1.4235, -3.334, 5.166, 0.118, 6.718, slate, 0, 0, -s * 0.602)
        k.box((rear + w / 2) / 2, h + 0.485, -3.334 + s * 1.667, w - 8.263, 0.114, 3.557, slate, s * 0.284)
      }
      stack(k, ridge, h + 2.559, -0.439, wall, 3)
      stack(k, rear + 1.753, h + 1.536, -3.161, 'stock:#c4ae8d', 4)
      // The narrow painted trim above the street plate returns into the corner.
      k.box(left + 1.904, 4.742, 0.045, 0.096, 2.601, 0.085, white)
      k.box(left + 1.409, 6.012, 0.05, 1.09, 0.093, 0.087, white)
      k.box(0, 2.6, 0.05, 0.03, 5.18, 0.051, white)
      for (const offset of [6.136, 8.844, 11.914]) {
        sash(k, left + offset, 1.763, 0.787, 1.942, white)
        sash(k, left + offset - 0.02, 4.872, 0.759, 1.854, white)
      }
      sash(k, left + 5.472, h + 0.762, 0.614, 0.938, white)
      k.at(left + 10.367, 0, 0, 0, () => porch(k))
      k.sign(left + 1.127, 3.615, 0.07, 1.451, 0.208, 'GUEST ROAD', '#eee8df', '#403e37')
      k.cyl(w / 2 - 0.211, h / 2, 0.091, 0.066, 0.066, h, iron, 8)
      k.box((rear + w / 2) / 2, h, 0.08, w / 2 - rear, 0.121, 0.186, iron)
    } else if (near(a, 1122, 287.6)) {
      // A single dormer is visible above the Mill Road roof slope from Guest.
      attic(k, 1.247, h, white, wall, true)
      stoneBay(k, 1.247, 0.543, white, wall, h)
      for (const y of [1.774, 4.831]) sash(k, -1.352, y, 1.084, 1.814, white)
      k.box(0, h, 0.047, w, 0.123, 0.175, iron)
      board(k, w / 2 - 0.393)
    } else if (near(a, 1135, 279.8)) {
      k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + 0.972, 0], wall)
      for (const y of [1.773, 4.747]) sash(k, 0, y, 1.134, 1.62, white)
    }
    return true
  },
}
export default model
