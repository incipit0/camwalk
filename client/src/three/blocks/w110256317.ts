import type { Kit } from '../kit'
import { chestertonApron } from '../regional/chestertonRoad'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Chesterton Road, next to the blue Tivoli cinema. CAMRA, 18 September 2023,
// shows the black paint, planters, paired lamps and doorway in the long wing.
// Earlier views show the pub window rhythm and crossed oars on the west gable.
// https://camra.org.uk/pubs/boathouse-cambridge-131389
// https://www.geograph.org.uk/photo/6830058
// https://thebestpubs.co.uk/pub/the-boathouse-cambridge
// https://www.greeneking.co.uk/pubs/cambridgeshire/boathouse/find-us
const paint = '#2a2b33',
  chalk = 'plaster:#f9f5ee',
  slate = 'slate:#7a797b',
  iron = 'metal:#303132',
  gold = 'metal:#c9a66b'

function upper(k: Kit, x: number, width = 1.12) {
  k.box(x, 4.691, 0.043, width + 0.127, 1.732, 0.114, paint)
  k.box(x, 4.691, 0.109, width, 1.61, 0.04, 'glass:#849297')
  k.box(x, 4.73, 0.146, width, 0.061, 0.051, paint)
  const bars = width > 1.6 ? 3 : 2
  for (let i = 1; i < bars; i++) k.box(x + width * (i / bars - 0.5), 4.69, 0.141, 0.043, 1.62, 0.053, paint)
  k.box(x, 3.793, 0.087, width + 0.282, 0.127, 0.281, paint)
}

function pub(k: Kit) {
  k.box(7.35, 1.8, 0.075, 14.67, 3.65, 0.165, paint)
  // Two panes, a narrow door and five tall windows separated by fluted posts.
  for (const [i, x] of [1.19, 2.95, 4.69, 6.41, 8.14, 9.86, 11.58, 13.34].entries()) {
    const base = i === 2 ? 0.148 : 0.737
    k.box(
      x,
      (2.89 + base) / 2,
      0.164,
      1.496,
      2.89 - base,
      0.087,
      i < 2 ? 'glass:#7b8589' : 'restaurantWindow:#807766'
    )
    k.box(x, 1.718, 0.234, 1.508, 0.106, 0.113, paint)
    k.box(x, base, 0.223, 1.563, 0.132, 0.184, paint)
    if (i === 2) k.cyl(x + 0.528, 1.115, 0.274, 0.021, 0.021, 0.343, gold, 8)
    else k.box(x, 0.352, 0.171, 1.303, 0.478, 0.042, '#3b3c43')
  }
  for (const x of [0.229, 3.809, 5.57, 10.73, 14.39]) {
    k.box(x, 1.575, 0.192, 0.356, 3.15, 0.279, paint)
    for (const s of [-1, 1]) k.box(x + s * 0.11, 1.504, 0.342, 0.044, 2.434, 0.052, '#44414a')
    k.box(x, 2.881, 0.233, 0.521, 0.211, 0.359, gold)
    k.box(x, 2.98, 0.211, 0.588, 0.085, 0.446, paint)
  }
  k.box(7.33, 3.42, 0.212, 14.674, 0.864, 0.456, paint)
  k.box(7.33, 3.867, 0.201, 14.717, 0.094, 0.522, iron)
  k.sign(7.32, 3.421, 0.457, 7.79, 0.726, 'THE BOATHOUSE', 'transparent', '#fef9ed', 0, {
    font: 'Arial',
    tracking: 0.05,
    weight: 500,
    height: 1.04,
    raised: true,
  })
  for (let i = 0; i < 6; i++) {
    const x = 1.31 + 2.389 * i
    k.box(x, 3.988, 0.282, 2.231, 0.221, 0.301, paint)
    k.box(x, 4.173, 0.286, 2.16, 0.33, 0.289, '#41583b')
  }
  for (const x of [3.809, 10.73]) {
    k.rod(x, 3.397, 0.408, x, 3.481, 0.829, 0.033, iron)
    k.cyl(x, 3.128, 0.801, 0.166, 0.102, 0.38, '#f5dcb0', 6)
    k.cyl(x, 3.389, 0.801, 0.044, 0.213, 0.15, iron, 6)
    k.cyl(x, 2.876, 0.801, 0.105, 0.039, 0.121, iron, 6)
  }
}

function wing(k: Kit) {
  k.box(21.096, 4.097, 0.021, 12.8, 0.98, 0.057, paint)
  for (const x of [16.09, 19.666, 23.27, 26.436]) upper(k, x)
  for (const x of [18.1, 21.49, 24.98]) {
    k.rod(x, 5.056, 0, x, 5.056, 0.619, 0.018, iron)
    k.rod(x, 5.056, 0.568, x, 4.501, 0.568, 0.012, iron)
    k.cyl(x, 4.246, 0.56, 0.287, 0.098, 0.244, paint, 10)
    k.ball(x, 4.441, 0.56, 0.382, 0.181, 0.347, '#496038')
    for (const j of [-1, 0, 1])
      k.ball(x + 0.225 * j, 4.406, 0.813, 0.079, 0.086, 0.078, j ? '#ae4457' : '#e3b253')
  }
  k.box(15.989, 1.201, 0.047, 1.815, 2.436, 0.089, paint)
  k.box(15.989, 1.124, 0.117, 1.59, 2.256, 0.058, 'glass:#3f4143')
  k.box(15.989, 1.124, 0.178, 0.079, 2.256, 0.114, iron)
  k.sign(15.989, 2.58, 0.145, 2.172, 0.424, 'THE BOATHOUSE', '#282931', '#f6f4eb', 0, { font: 'Arial' })
  k.box(18.14, 1.74, 0.068, 1.513, 1.073, 0.106, iron)
  k.box(18.14, 1.74, 0.127, 1.411, 0.964, 0.026, '#e4d6bf')
  for (let i = 0; i < 4; i++)
    k.box(18.14, 2.053 - i * 0.211, 0.152, 1.209, 0.128, 0.03, i % 2 ? '#598184' : '#8a5344')
  // S-shaped wall ties survive on the unfenestrated ground floor.
  for (const x of [20.136, 22.984, 26.681])
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const point = (j: number) => {
          const t = -Math.PI / 2 - j * 0.577
          return [x + s * 0.154 * Math.cos(t), 1.945 + s * 0.182 * (1 + Math.sin(t)), 0.074] as const
        }
        k.rod(...point(i), ...point(i + 1), 0.023, iron, 5)
      }
  k.sign(24.867, 2.164, 0.089, 2.968, 0.348, 'RIVERSIDE GARDEN', 'transparent', '#27272c', 0, { font: 'Arial' })
  k.sign(24.867, 1.806, 0.089, 2.711, 0.348, 'FUNCTION ROOM', 'transparent', '#27272c', 0, { font: 'Arial' })
  k.box(14.936, 5.37, 0.859, 0.146, 0.161, 1.751, iron)
  k.box(14.936, 4.56, 0.972, 0.121, 1.356, 1.232, paint)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) k.box(14.936 + s * 0.074, 4.708, 0.972, 0.028, 0.045, 0.946, gold, j * 0.329)
    k.sign(
      14.936 + s * 0.079,
      4.247,
      0.972,
      1.109,
      0.29,
      'BOATHOUSE',
      'transparent',
      '#fcf6ea',
      (s * Math.PI) / 2,
      {}
    )
  }
}

// Keep the transverse ridge over the historic street range. The narrower
// riverside projections have their own flat caps from the footprint.
function roof(k: Kit, w: number, h: number) {
  const a: [number, number, number] = [0, h, 0.142],
    b: [number, number, number] = [w, h, 0.142],
    c: [number, number, number] = [w - 0.132, h + 1.792, -3.194],
    d: [number, number, number] = [0.19, h + 1.792, -3.194],
    e: [number, number, number] = [w - 0.26, h, -6.5],
    f: [number, number, number] = [0.376, h, -6.3]
  k.tri(a, b, c, slate)
  k.tri(a, c, d, slate)
  k.tri(d, c, e, slate)
  k.tri(d, e, f, slate)
  k.tri(b, e, c, chalk)
  k.rod(...d, ...c, 0.092, slate)
  k.box(3.447, 7.347, -2.627, 0.807, 2.85, 0.79, 'stock:#9f8f76')
  k.box(3.447, 8.731, -2.627, 0.945, 0.225, 0.93, 'stock:#93846b')
  for (const s of [-1, 1]) k.cyl(3.447 + s * 0.2, 8.983, -2.627, 0.124, 0.155, 0.368, '#925844', 8)
}

const model: BuildingDetail = {
  extra: chestertonApron,
  id: 'w110256317',
  name: 'The Boathouse',
  aliases: ['14 Chesterton Road'],
  view: [404.1, -1097.8, 410.25, -1082.9, 3.6],
  eaves: 5.967,
  wall: chalk,
  roof: slate,
  roofRise: 0,
  facade(k, { a, w, h }) {
    if (near(a, 426.5, -1077.8)) return true
    k.box(0, 0.222, 0.052, w, 0.486, 0.127, paint)
    if (near(a, 423, -1088.1)) {
      k.at(-w / 2, 0, 0, 0, () => {
        roof(k, w, h)
        k.box(w / 2, h - 0.071, 0.076, w, 0.151, 0.219, iron)
        upper(k, 1.672, 1.927)
        for (const x of [5.986, 9.274, 12.383]) upper(k, x)
        pub(k)
        wing(k)
      })
    } else if (near(a, 397.5, -1077.7)) {
      k.sign(0, 5.991, 0.114, 4.7, 0.656, 'THE BOATHOUSE', 'transparent', '#806143', 0, {
        font: 'Arial',
        tracking: 0.068,
      })
      for (const s of [-1, 1]) {
        k.rod(-2 * s, 4.421, 0.104, 2 * s, 5.366, 0.104, 0.045, paint)
        k.box(s * 1.644, 5.293, 0.11, 0.965, 0.213, 0.059, paint, 0, 0, s * 0.232)
      }
    } else if (w > 4) {
      const count = Math.round(w / 3.225)
      for (let i = 0; i < count; i++) {
        const x = w * ((i + 0.5) / count - 0.5)
        upper(k, x)
        k.box(x, 1.633, 0.049, w / count - 0.461, 2.53, 0.118, paint)
        k.box(x, 1.656, 0.128, w / count - 0.632, 2.321, 0.056, 'glass:#859596')
        k.box(x, 1.666, 0.171, 0.09, 2.374, 0.072, paint)
      }
    }
    return true
  },
}
export default model
