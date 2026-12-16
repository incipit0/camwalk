import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { pettyCuryTerrace } from './pettyCuryStone'

// The stone dressings continue over the next shop at No. 36.
// https://www.love-cambridge.com/wp-content/uploads/2025/12/Petty-Cury-scaled.jpg
// https://www.greatercambridgeplanning.org/media/4trlgflb/petty-cury.pdf#page=3
// https://www.trailfinders.com/travel-centre/cbg
const iron = '#25242a'
const ivory = '#fff8e7'
const stone = '#e1bd88'
const sides = [-1, 1]

function travelPoster(k: Kit, x: number, y: number, sea: boolean) {
  k.box(x, y, 0.188, 0.532, 0.734, 0.041, ivory)
  k.box(x, y + 0.049, 0.217, 0.487, 0.577, 0.019, sea ? '#66c4d5' : '#f5b879')
  k.ball(x + 0.129, y + 0.223, 0.232, 0.057, 0.057, 0.009, '!#fff2b5')
  for (const s of sides) {
    const u = x + s * 0.087
    k.tri(
      [u - 0.154, y - 0.109, 0.244],
      [u + 0.153, y - 0.109, 0.244],
      [u - 0.048, y + (s < 0 ? 0.185 : 0.079), 0.244],
      sea ? '#468679' : '#a9543c'
    )
  }
  k.box(x, y - 0.149, 0.249, 0.485, 0.184, 0.012, sea ? '#2481ab' : '#cc8147')
  for (const dy of [-0.274, -0.309]) k.box(x, y + dy, 0.223, 0.353, 0.014, 0.01, '#4b4242')
}

function plane(k: Kit, x: number, y: number) {
  k.cyl(x, y, 0.434, 0.251, 0.251, 0.044, '!#f69813', 32, Math.PI / 2)
  k.box(x, y, 0.464, 0.38, 0.046, 0.022, ivory)
  k.ball(x + 0.176, y, 0.465, 0.041, 0.025, 0.015, ivory)
  for (const s of sides) {
    k.box(x + 0.015, y + s * 0.098, 0.465, 0.048, 0.186, 0.022, ivory, 0, 0, s * 0.36)
    k.box(x - 0.148, y + s * 0.041, 0.465, 0.026, 0.085, 0.022, ivory, 0, 0, s * 0.46)
  }
}

export default {
  id: 'w1211951047',
  name: '37–38 Petty Cury · Trailfinders',
  view: [158.32, -118.27, 159.97, -125.12, 3.22],
  wall: 'brick:#d79e82',
  roof: 'slate:#939299',
  facade(k, { w, z }) {
    if (z < -126) return false
    pettyCuryTerrace(k, w, 3)
    const edge = w / 2
    k.cyl(edge - 0.074, 6.8, 0.248, 0.066, 0.066, 6.54, iron)
    for (const y of [4.62, 5.24, 7.09, 8.91]) k.cyl(edge - 0.074, y, 0.248, 0.087, 0.087, 0.083, iron)
    k.box(0, 1.45, 0.031, w, 2.9, 0.103, 'glass:#353335')
    k.box(0, 0.055, 0.186, w, 0.106, 0.411, '#c9bca3')
    k.box(0, 3.247, 0.181, w, 0.792, 0.404, iron)
    for (const y of [2.873, 3.651]) k.box(0, y, 0.211, w, 0.084, 0.475, iron)
    k.sign(-0.29, 3.254, 0.398, 3.579, 0.455, 'TRAILFINDERS', iron, ivory, 0, {
      font: '"Arial Black", Arial, sans-serif',
      weight: 900,
      height: 0.98,
      border: false,
    })
    plane(k, 1.817, 3.254)
    for (const x of [-edge + 0.136, edge - 1.206, edge - 0.136]) {
      k.box(x, 1.729, 0.181, 0.259, 3.458, 0.394, iron)
      k.box(x, 0.217, 0.228, 0.283, 0.421, 0.475, '#c2b291')
      k.box(x, 3.114, 0.289, 0.284, 0.632, 0.329, iron, 0.19)
      k.box(x, 1.639, 0.392, 0.146, 2.139, 0.043, '#3d3940')
    }
    // Separate narrow door beside the right display window.
    k.box(edge - 0.66, 1.47, 0.113, 0.86, 2.804, 0.099, iron)
    k.box(edge - 0.66, 1.59, 0.166, 0.624, 1.94, 0.044, 'glass:#28282b')
    k.rod(edge - 0.411, 0.846, 0.243, edge - 0.411, 1.473, 0.243, 0.019, 'metal:#c1baa8')
    const entry = -0.54
    for (const s of sides) {
      const jamb = entry + s * 0.957
      const span = edge - 1.764
      const x = jamb + (s * span) / 2
      k.box(x, 0.284, 0.166, span, 0.423, 0.331, iron)
      k.box(x, 0.501, 0.191, span, 0.051, 0.371, '#71675e')
      k.box(x, 2.631, 0.148, span - 0.12, 0.047, 0.112, '!#ffeabc')
      k.box(x, 1.644, 0.211, 0.084, 2.432, 0.146, iron)
      for (const d of sides) {
        const u = x + (d * span) / 4
        for (const off of [-0.24, 0.24])
          k.rod(u + off, 0.52, 0.174, u + off, 2.61, 0.174, 0.008, 'metal:#bdac8c')
        travelPoster(k, u, 0.994, s !== d)
        travelPoster(k, u, 1.812, s === d)
      }
      k.box(jamb, 1.458, 0.162, 0.126, 2.841, 0.315, iron)
      k.box(entry + s * 0.462, 1.27, 0.104, 0.876, 2.198, 0.037, 'glass:#494348')
      k.box(entry + s * 0.036, 1.26, 0.141, 0.063, 2.29, 0.114, iron)
      for (const y of [0.157, 2.412]) k.box(entry + s * 0.472, y, 0.164, 0.946, 0.105, 0.101, iron)
      k.rod(entry + s * 0.141, 0.826, 0.224, entry + s * 0.141, 1.436, 0.224, 0.019, 'metal:#dbcdab')
    }
    return true
  },
} satisfies BuildingDetail
