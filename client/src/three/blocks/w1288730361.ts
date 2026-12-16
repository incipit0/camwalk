import { dressForm } from './displayForms'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { marketSash } from './marketJoinery'

// https://www.fatface.com/storelocator/cambridge-fatface/5437
// Two floors of glass, blue surround and the later straight, white logotype.
// https://www.bidwells.co.uk/services/capital-markets/completed-transactions/7-8-market-street/
// https://www.twkeil.com/wp-content/uploads/2024/05/cambridge-7-8-market-street-image.png
const navy = '#192c41'
const steel = 'metal:#25292d'
const cream = '#f8f4ec'
const sides = [-1, 1]
const logo = { font: 'Impact, Arial Narrow, sans-serif', weight: 800, height: 0.94, border: false }

function outfit(k: Kit, x: number, y: number, fabric: string, skirt: boolean) {
  dressForm(k, x, y, fabric, skirt ? 'skirt' : 'breton')
}

function display(k: Kit, w: number) {
  const colours = ['#ae5146', '#668fa5', '#eeaa49', '#f4e9d4', '#447d73', '#a63851']
  k.box(0, 2.89, 0.048, w, 5.78, 0.124, 'retailWindow:#a6978a')
  k.box(0, 0.137, 0.197, w, 0.269, 0.4, '#373741')
  for (const side of sides) {
    const end = side * (w / 2 - 0.243)
    k.box(end, 3.258, 0.205, 0.488, 6.516, 0.435, navy)
    k.box(side * 1.025, 1.429, 0.33, 0.083, 2.858, 0.153, steel)
    k.box(side * 0.513, 1.375, 0.147, 0.966, 2.663, 0.052, 'glass:#44484c')
    k.box(side * 0.023, 1.37, 0.263, 0.044, 2.74, 0.064, steel)
    k.rod(side * 0.127, 0.878, 0.356, side * 0.127, 1.57, 0.356, 0.023, 'metal:#d7d2bf')
    for (const y of [0.923, 1.528]) k.box(side * 0.127, y, 0.274, 0.038, 0.041, 0.167, steel)
    const x = side * 2.162
    k.box(x, 0.299, 0.247, 2.243, 0.086, 0.344, cream)
    outfit(k, x - 0.416, 0.342, side > 0 ? colours[0] : colours[1], false)
    outfit(k, x + 0.416, 0.342, side > 0 ? colours[4] : colours[2], true)
    for (const y of [2.63, 5.529]) k.box(x, y, 0.225, 1.71, 0.029, 0.143, '!#ffe4b6')
  }
  // Shirt rails and hanging clothes visible through the upstairs showroom.
  for (let i = -2; i <= 2; i++) {
    const x = (i * (w - 0.96)) / 5
    k.rod(x - 0.548, 4.984, 0.214, x + 0.548, 4.984, 0.214, 0.018, steel)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 0.197
      const cloth = colours[(i + j + 6) % 6]
      const hem = 4.164 + j * 0.064
      k.rod(u, 4.86, 0.219, u, hem, 0.231, 0.086, cloth)
      k.ball(u, 4.837, 0.219, 0.082, 0.067, 0.102, cloth)
      k.rod(u, 4.814, 0.263, u + 0.043, hem + 0.14, 0.32, 0.043, cloth)
      k.box(u, 4.915, 0.214, 0.026, 0.147, 0.033, cream)
    }
    if (i < 2) k.box(x + (w - 0.96) / 10, 4.697, 0.353, 0.048, 2.168, 0.082, steel)
  }
  k.box(0, 6.136, 0.19, w - 0.952, 0.802, 0.413, navy)
  k.box(0, 6.554, 0.211, w, 0.09, 0.539, steel)
  k.box(0, 3.18, 0.23, w - 0.93, 0.918, 0.405, navy)
  k.sign(0, 3.18, 0.443, 2.296, 0.799, 'FATFACE', navy, '#fffdf4', 0, logo)
}

export default {
  id: 'w1288730361',
  name: 'FatFace · 7–8 Market Street',
  aliases: ['Fat Face'],
  view: [181.8, -227.08, 178.805, -234.315, 3.86],
  wall: 'stock:#cebfa5',
  roof: 'slate:#868385',
  facade(k, { a, b, w, h }) {
    if (a[0] !== 175.28 || b[0] !== 182.33) return false
    display(k, w)
    for (const side of sides) {
      const x = side * w * 0.229
      marketSash(k, x, 6.913, 1.374)
      marketSash(k, x, h - 2.135, 1.283)
      k.box(side * 3.067, h - 0.899, 0.062, 0.607, 0.361, 0.109, cream)
      for (let j = -2; j <= 2; j++)
        k.box(side * 3.067, h - 0.899 + j * 0.057, 0.127, 0.522, 0.031, 0.023, steel)
    }
    k.box(0, h - 0.074, 0.053, w, 0.142, 0.311, '#8b8071')
    return true
  },
} satisfies BuildingDetail
