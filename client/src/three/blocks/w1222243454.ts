import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// 14 King's Parade. The fluted frieze sits below the parapet of the 1787 house.
// https://historicengland.org.uk/listing/the-list/list-entry/1331881
// https://byardart.co.uk/contact/
// https://byardart.co.uk/wp-content/uploads/2025/10/byard-art-gallery-front.jpeg
const stone = '#d1c3ab'
const white = '#faf7eb'
const slate = '#393b40'
const steel = 'metal:#cdc9be'
const sides = [-1, 1]

function upper(k: Kit, w: number, h: number) {
  for (const [base, height] of [
    [4.07, 2.064],
    [7.289, 1.982],
    [10.364, 1.734],
    [13.192, 1.388],
  ]) {
    k.box(0, base - 0.193, 0.061, w, 0.127, 0.202, stone)
    for (const s of sides) {
      const x = s * 1.185
      const y = base + height / 2
      k.box(x, y, 0.041, 1.755, height, 0.117, 'brick:#bd7958')
      k.box(x, y, 0.112, 1.393, height, 0.068, 'glass:#49525b')
      for (let i = -5; i <= 5; i++) {
        k.box(
          x + i * 0.153,
          base + height + 0.144,
          0.078,
          0.148,
          0.275,
          0.105,
          i % 2 ? '#a25f47' : '#b97352',
          0,
          0,
          -i * 0.042
        )
      }
      k.box(x, base - 0.057, 0.114, 1.627, 0.118, 0.295, white)
      for (const dx of sides) {
        k.box(x + dx * 0.677, y, 0.168, 0.081, height, 0.073, white)
        k.box(x + dx * 0.225, y, 0.169, 0.028, height, 0.05, white)
      }
      for (let j = -3; j <= 3; j++) {
        k.box(x, y + (j * height) / 6, 0.178, 1.388, j % 3 ? 0.028 : 0.071, 0.068, white)
      }
    }
  }
  k.box(0, h - 0.901, 0.055, w, 0.352, 0.158, stone)
  for (let i = -20; i <= 20; i++) k.box((i * w) / 41, h - 0.901, 0.155, 0.051, 0.289, 0.07, white)
  for (const y of [h - 1.126, h - 0.684, h]) k.box(0, y, 0.094, w, 0.118, 0.314, stone)
}

// Framed prints hang clear of the ceramics on the stepped white plinths.
function display(k: Kit, x: number, span: number) {
  const dusk = x < 0
  k.box(x, 0.291, 0.181, span, 0.58, 0.365, slate)
  k.box(x, 0.633, 0.179, span, 0.117, 0.39, white)
  k.box(x, 1.964, 0.105, 1.321, 1.069, 0.066, dusk ? '#735544' : slate)
  k.box(x, 1.964, 0.142, 1.255, 0.999, 0.032, white)
  k.box(x, 1.964, 0.164, 1.054, 0.791, 0.027, dusk ? '#ef9872' : '#a2ced9')
  k.ball(x - 0.224, 2.142, 0.183, 0.109, 0.109, 0.013, dusk ? '#ffe699' : white)
  k.tri(
    [x - 0.527, 1.764, 0.187],
    [x + 0.527, 2.061, 0.187],
    [x + 0.527, 1.764, 0.187],
    dusk ? '#854468' : '#537f73'
  )
  k.tri(
    [x - 0.527, 2.005, 0.193],
    [x - 0.527, 1.731, 0.193],
    [x + 0.527, 1.731, 0.193],
    dusk ? '#4f3b61' : '#225f65'
  )
  k.box(x, 1.673, 0.196, 1.054, 0.207, 0.024, dusk ? '#403557' : '#5d99b2')
  for (const i of [-1, 0, 1]) {
    const u = x + i * 0.451
    const base = i === 0 ? 0.936 : 0.746
    const glaze = i === 0 ? '#269595' : i < 0 ? '#dc7249' : '#e8c573'
    k.box(u, (base + 0.67) / 2, 0.201, 0.38, base - 0.67, 0.284, white)
    k.ball(u, base + 0.147, 0.216, 0.148, 0.166, 0.122, glaze)
    k.cyl(u, base + 0.319, 0.216, 0.052, 0.077, 0.103, glaze)
    k.box(u + 0.144, base + 0.044, 0.321, 0.085, 0.064, 0.015, white, -0.233)
  }
  k.box(x, 2.798, 0.198, span - 0.26, 0.038, 0.075, '!#ffe5b7')
}

export default {
  id: 'w1222243454',
  name: 'Byard Art · 14 King’s Parade',
  view: [14.15, -72.67, 19.58, -72.03, 3.14],
  wall: 'brick:#bca48b',
  facade(k, { w, h, x }) {
    if (x > 20) return false
    upper(k, w, h)
    k.box(0, 1.471, 0.014, w, 2.942, 0.089, 'shopWindow:#d9d6cc')
    k.box(0, 3.301, 0.185, w, 0.742, 0.382, slate)
    k.sign(0, 3.301, 0.388, 3.013, 0.648, 'byard art', slate, white, 0, {
      font: 'Arial, sans-serif',
      weight: 400,
      height: 0.948,
      border: false,
    })
    for (const y of [2.907, 3.703]) k.box(0, y, 0.22, w, 0.086, 0.451, slate)
    k.box(0, 1.463, 0.082, 1.241, 2.855, 0.041, 'glass:#64615e')
    for (const y of [0.106, 2.431]) k.box(0, y, 0.128, 1.221, 0.073, 0.102, steel)
    k.box(0, 0.044, 0.213, 1.417, 0.088, 0.457, stone)
    k.rod(-0.442, 0.902, 0.22, -0.442, 1.653, 0.22, 0.021, steel)
    for (const y of [0.973, 1.581]) k.box(-0.442, y, 0.161, 0.04, 0.042, 0.132, steel)
    for (const s of sides) {
      const span = w / 2 - 0.82
      display(k, s * (0.675 + span / 2), span)
      k.box(s * (w / 2 - 0.079), 1.477, 0.183, 0.158, 2.954, 0.392, slate)
      k.box(s * 0.632, 1.471, 0.187, 0.096, 2.942, 0.38, slate)
    }
    return true
  },
} satisfies BuildingDetail
