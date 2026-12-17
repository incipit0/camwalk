import type { Kit } from '../kit'
import { highSash, iron, ivory, millShop, sans, slate, stone } from '../regional/millCoopShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The Dutch gable, keystones around the oculus and two oriels belong to
// one building. The two present shops meet underneath the central sash.
// https://capturingcambridge.org/mill-road-area/mill-road/54-mill-road/
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=78
const stock = 'stock:#d6bd95',
  cream = '#f4e9d3',
  green = '#345047',
  wine = '#7c302a'
function gable(k: Kit, w: number) {
  const contour = [
    [w / 2, 6.343],
    [3.693, 6.343],
    [3.658, 6.932],
    [3.387, 6.99],
    [3.194, 7.157],
    [3.091, 7.456],
    [2.013, 7.456],
    [1.908, 7.87],
    [1.732, 8.214],
    [1.416, 8.552],
    [1.053, 8.797],
    [0.569, 8.971],
    [0, 9.029],
  ]
  for (const s of [-1, 1]) {
    for (let i = 1; i < contour.length; i++) {
      const [a, y] = contour[i - 1],
        [b, h] = contour[i]
      for (const z of [0, -0.31]) {
        k.tri([s * a, y, z], [s * b, h, z], [s * b, 6.31, z], stock)
        k.tri([s * a, y, z], [s * b, 6.31, z], [s * a, 6.31, z], stock)
      }
      k.box(
        (s * (a + b)) / 2,
        (y + h) / 2,
        -0.155,
        Math.hypot(a - b, y - h) + 0.039,
        0.135,
        0.52,
        stone,
        0,
        0,
        -s * Math.atan2(h - y, a - b)
      )
    }
    k.box(s * 1.819, 6.994, -4.24, 3.926, 0.108, 7.912, slate, 0, 0, -s * 0.357)
  }
  k.rod(0, 7.728, -0.278, 0, 7.728, -8.201, 0.071, iron)
  k.tri([-3.638, 6.315, -8.194], [0, 7.674, -8.194], [3.638, 6.315, -8.194], stock)
  k.cyl(0, 7.469, 0.049, 0.533, 0.528, 0.163, 'brick:#ac7855', 22, Math.PI / 2)
  k.cyl(0, 7.469, 0.139, 0.373, 0.39, 0.062, 'glass:#786e63', 22, Math.PI / 2)
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2
    k.box(-Math.sin(t) * 0.517, 7.469 + Math.cos(t) * 0.517, 0.152, 0.182, 0.31, 0.151, stone, 0, 0, t)
  }
}
function oriel(k: Kit, x: number) {
  k.at(x, 0, 0, 0, () => {
    k.box(0, 4.941, 0.292, 1.535, 2.151, 0.611, cream)
    for (const s of [-1, 1]) {
      k.at(s * 1.009, 0, 0.292, s * 0.911, () => {
        k.box(0, 4.941, 0, 0.795, 2.163, 0.1, cream)
        k.box(0, 4.946, 0.066, 0.586, 1.838, 0.057, 'glass:#a5b4b6')
        k.box(0, 4.961, 0.105, 0.616, 0.073, 0.053, cream)
        for (const y of [3.886, 5.974]) k.box(0, y, 0.066, 0.884, 0.124, 0.21, stone)
      })
      k.box(s * 0.722, 4.949, 0.601, 0.115, 2.082, 0.159, cream)
      k.box(s * 0.569, 3.686, 0.238, 0.21, 0.229, 0.467, stone)
      k.box(s * 0.45, 6.188, 0.304, 1.008, 0.076, 0.876, iron, 0, 0, -s * 0.289)
    }
    k.tri([-0.972, 6.031, 0.628], [0.972, 6.031, 0.628], [0, 6.327, 0.628], stone)
    k.box(0, 4.941, 0.614, 1.237, 1.846, 0.056, 'glass:#97a7ad')
    k.box(0, 4.966, 0.672, 1.284, 0.074, 0.08, cream)
    for (const y of [3.886, 5.974]) k.box(0, y, 0.473, 1.76, 0.132, 0.552, stone)
  })
}
function terrace(k: Kit, x: number) {
  k.cyl(x, 0.713, 0.787, 0.315, 0.315, 0.044, '#bd996c', 14)
  k.cyl(x, 0.336, 0.787, 0.031, 0.048, 0.727, iron)
  k.cyl(x, 0.009, 0.787, 0.207, 0.239, 0.054, iron)
  for (const s of [-1, 1]) {
    k.at(x + s * 0.529, 0, 0.779, -s * 1.334, () => {
      k.box(0, 0.423, 0, 0.367, 0.041, 0.386, green)
      for (const d of [-1, 1]) {
        k.rod(d * 0.151, -0.04, 0.168, d * 0.151, 0.823, -0.217, 0.018, iron)
        k.rod(d * 0.151, -0.04, -0.164, d * 0.151, 0.428, 0.169, 0.018, iron)
      }
      for (const y of [0.711, 0.815]) k.box(0, y, -0.193, 0.387, 0.083, 0.039, green)
    })
  }
}
const model: BuildingDetail = {
  id: 'w135033205',
  name: 'Mr Ho and Misù',
  aliases: ['54 Mill Road', '54A Mill Road', 'Mr Ho', 'Mr Ho Chinese Restaurant', 'Misù', 'Misu'],
  view: [1234.61, 361.4, 1228.6, 368.05, 4.02],
  ...millShop([1232.2, 370.5], stock, 6.329, (k, w) => {
    gable(k, w)
    highSash(k, 0, 4.942, 0.877, 1.789)
    for (const s of [-1, 1]) {
      oriel(k, s * 2.199)
      const cafe = s < 0,
        paint = cafe ? green : wine
      k.at((s * w) / 4, 0, 0, 0, () =>
        shopfront(k, w / 2, paint, 0, (span) => {
          shopDoor(k, -s * (span / 2 - 0.721), 1.033, paint)
          const x = 0.516 * s,
            pane = span - 1.461
          display(k, x, pane, paint, cafe ? 'cafeWindow:#c5a784' : 'restaurantWindow:#bd9c83', 0.652)
          k.box(x, 2.273, 0.155, pane, 0.076, 0.104, paint)
          for (const side of [-1, 1]) {
            k.box(x + (side * pane) / 6, 1.674, 0.157, 0.064, 2.067, 0.113, paint)
            k.box(
              x + (side * pane) / 4,
              0.343,
              0.163,
              pane / 2 - 0.176,
              0.39,
              0.07,
              cafe ? '#496253' : '#983e32'
            )
          }
          if (cafe) {
            k.box(0, 3.121, 0.26, span - 0.451, 0.555, 0.053, cream)
            k.sign(0, 3.127, 0.302, 2.391, 0.517, 'Misù', 'transparent', green, 0, { height: 0.813 })
            terrace(k, x)
          } else {
            k.sign(0, 3.122, 0.27, 2.491, 0.488, 'MR HO', 'transparent', '#efcf84', 0, {
              ...sans,
              tracking: 0.12,
            })
            for (const i of [-1, 1]) {
              k.ball(x + i * 0.851, 1.977, 0.167, 0.137, 0.148, 0.07, '#c63525')
              k.cyl(x + i * 0.851, 1.978, 0.172, 0.059, 0.059, 0.356, '#cc984c', 8)
            }
            k.box(x, 1.469, 0.235, pane - 0.102, 1.576, 0.013, 'plateGlass:#cbd8d8')
            k.box(x + 0.941, 1.247, 0.257, 0.422, 0.538, 0.03, ivory)
            for (let i = 0; i < 6; i++) k.box(x + 0.941, 1.104 + i * 0.058, 0.28, 0.304, 0.022, 0.024, wine)
          }
        })
      )
    }
  }),
}
export default model
