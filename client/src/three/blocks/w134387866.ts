import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// https://www.visitcambridge.org/app/uploads/2022/02/Benets-640x0-c-default.jpg
// https://www.tripadvisor.co.uk/Restaurant_Review-g186225-d3487552-Reviews-Benet_s_Cafe-Cambridge_Cambridgeshire_England.html
// https://historicengland.org.uk/listing/the-list/list-entry/1126178
const coffee = '#342622'
const walnut = '#574038'
const cream = '#fff0ce'
const gold = '#edc882'
const sides = [-1, 1]
const lettering = { font: 'Arial, sans-serif', weight: 900, border: false, height: 1, tracking: 0.06 }

function blade(k: Kit, x: number) {
  k.at(x, 0, 0.829, Math.PI / 2, () => {
    k.box(0.132, 3.849, 0, 1.417, 0.062, 0.065, coffee)
    k.rod(0.812, 4.263, 0, 0.113, 3.851, 0, 0.024, coffee)
    for (const s of sides) k.box(s * 0.21, 3.681, 0, 0.038, 0.316, 0.028, coffee)
    k.box(0, 3.085, 0, 0.81, 0.922, 0.093, coffee)
    for (const s of sides) {
      for (const [i, word] of ['BENETS', 'COFFEE', 'GELATO'].entries())
        k.sign(
          0,
          3.328 - i * 0.242,
          0.055 * s,
          0.692,
          0.184,
          word,
          coffee,
          i ? cream : gold,
          s < 0 ? Math.PI : 0,
          lettering
        )
    }
  })
}

export default {
  id: 'w134387866',
  name: '21 King’s Parade · Benets',
  view: [16.84, -111.93, 23.08, -109.97, 3.29],
  wall: 'stock:#c6af92',
  roof: 'slate:#787678',
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) > -0.9) return false
    for (const s of sides) {
      const x = s * 1.307
      for (const [y, height] of [
        [4.712, 1.782],
        [7.261, 1.634],
        [9.591, 1.315],
      ]) {
        k.box(x, y, 0.049, 1.39, height, 0.082, '#483f39')
        k.box(x, y, 0.099, 1.254, height - 0.073, 0.049, 'glass:#5f6465')
        for (const side of sides) k.box(x + side * 0.612, y, 0.128, 0.067, height, 0.07, cream)
        for (const f of [-0.48, 0, 0.48]) k.box(x, y + f * height, 0.145, 1.244, 0.075, 0.058, cream)
        k.box(x, y - height / 2 - 0.064, 0.12, 1.581, 0.13, 0.311, '#dbcdb8')
        for (let j = -5; j <= 5; j++)
          k.box(
            x + j * 0.136,
            y + height / 2 + 0.194 - 0.004 * j * j,
            0.067,
            0.132,
            0.213,
            0.093,
            '#af8f70',
            0,
            0,
            -0.063 * j
          )
      }
    }
    for (const y of [5.993, 8.525, h - 0.292]) k.box(0, y, 0.05, w, 0.075, 0.124, '#b39c7d')
    k.box(0, h - 0.046, 0.068, w, 0.132, 0.312, '#c9bca4')

    k.box(0, 1.374, 0.049, w, 2.754, 0.142, 'cafeWindow:#c8a67a')
    k.box(0, 3.016, 0.183, w, 0.638, 0.394, coffee)
    k.sign(0, 3.016, 0.391, 2.919, 0.502, 'BENETS', coffee, cream, 0, lettering)
    for (const y of [2.703, 3.342]) k.box(0, y, 0.235, w, 0.094, 0.483, walnut)
    for (let i = -10; i <= 10; i++) {
      const y = 2.557 + 0.009 * (i % 5) ** 2
      k.box(i * 0.242, y + 0.059, 0.447, 0.028, 0.162, 0.028, coffee)
      k.ball(i * 0.242, y, 0.447, 0.041, 0.054, 0.041, '!#ffdf8a')
    }
    for (const s of sides) {
      for (const u of [0.624, w / 2 - 0.103]) {
        k.box(s * u, 1.348, 0.208, 0.207, 2.702, 0.407, coffee)
        k.box(s * u, 2.478, 0.242, 0.258, 0.397, 0.412, walnut)
      }
      const x = s * 1.62
      k.box(x, 0.371, 0.197, 1.841, 0.747, 0.386, coffee)
      k.box(x, 0.764, 0.244, 1.841, 0.075, 0.482, walnut)
      for (const d of sides) {
        k.box(x + d * 0.741, 2.477, 0.251, 0.142, 0.534, 0.227, coffee, 0, 0, d * 0.723)
        const u = x + 0.556 * d
        k.cyl(u, 0.936, 0.266, 0.131, 0.092, 0.265, '#ab6140')
        for (let j = -2; j <= 2; j++)
          k.ball(
            u + 0.067 * j,
            1.202 - j * j * 0.027,
            0.252,
            0.089,
            0.189,
            0.093,
            j % 2 ? '#5e803e' : '#38593b'
          )
      }
    }
    k.sign(-1.62, 1.89, 0.183, 1.526, 0.31, 'This must be the place', '#442d27', '#ffbda5', 0, {
      font: '"Segoe Script", cursive',
      border: false,
      height: 0.76,
    })
    k.box(1.62, 1.017, 0.253, 0.655, 0.466, 0.163, walnut)
    k.sign(1.62, 1.017, 0.341, 0.579, 0.362, 'GELATO', '#252926', cream)
    k.box(0, 0.062, 0.238, 1.116, 0.124, 0.477, '#b8ad99')
    k.box(0, 2.231, 0.168, 1.119, 0.117, 0.114, walnut)
    k.rod(0.415, 0.793, 0.213, 0.415, 1.399, 0.213, 0.019, 'metal:#dfba82')
    blade(k, -w / 2 + 0.194)
    return true
  },
} satisfies BuildingDetail
