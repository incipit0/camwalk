import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { marketSash } from './marketJoinery'

// White-painted four-storey pair. The right-hand unit has 7.3 m gross
// frontage, a 5.5 m shop window and a separate door next to Scribbler.
// https://www.hrhretail.com/wp-content/uploads/2020/08/Cambridge-3-4-Market-Street-Particulars-1.pdf
// https://commons.wikimedia.org/wiki/File:2,_Market_Street.jpg
// https://www.twkeil.com/wp-content/uploads/2024/05/cambridge-7-8-market-street-image.png
const sides = [-1, 1]
const white = '#faf8f2'
const enamel = '#706e72'
const trim = '#918b8c'
const wine = '#83273d'
const navy = '#293657'
const violet = '#793e9e'
const sans = { font: 'Arial, sans-serif', weight: 600, height: 0.85, border: false }

function upstairs(k: Kit, w: number, gifts: boolean) {
  for (const side of sides) {
    const x = side * w * 0.239
    marketSash(k, x, 9.43, 1.475, gifts ? 2 : 3)
    marketSash(k, x, 6.959, 1.631, gifts ? 1 : 3)
    if (gifts) {
      marketSash(k, x, 4.411, 1.624, 1)
      k.box(x, 7.369, 0.126, 0.037, 0.779, 0.056, white)
      for (let i = -4; i <= 4; i++) {
        const rise = 0.15 - i * i * 0.009
        k.box(x + i * 0.148, 8.689 + rise, 0.088, 0.154, 0.239, 0.15, '#e6e3dd', 0, 0, -i * 0.107)
      }
    } else {
      marketSash(k, x, 4.59, 1.43, 4, 2.373)
    }
  }
}

function doors(k: Kit, w: number, paint: string) {
  k.box(0, 1.594, 0.046, w, 3.188, 0.107, 'shopWindow:#ded4c6')
  k.box(0, 0.086, 0.205, w, 0.171, 0.422, '#bebbb4')
  k.box(0, 1.54, 0.121, 1.715, 2.977, 0.071, 'glass:#4c494b')
  for (const s of sides) {
    k.box(s * (w / 2 - 0.143), 1.559, 0.203, 0.286, 3.118, 0.421, paint)
    k.box(s * 0.871, 1.559, 0.196, 0.084, 3.118, 0.403, paint)
    k.box(s * 0.02, 1.247, 0.22, 0.037, 2.483, 0.093, paint)
    k.rod(s * 0.131, 0.956, 0.317, s * 0.131, 1.647, 0.317, 0.022, 'metal:#dfd7bd')
    for (const y of [1.02, 1.58]) k.box(s * 0.131, y, 0.238, 0.047, 0.046, 0.158, paint)
  }
  k.box(0, 2.517, 0.23, 1.75, 0.085, 0.129, paint)
  k.box(0, 3.045, 0.212, w, 0.102, 0.444, paint)
}

// Period frontage, before the closure of the UK stores.
// https://www.cambridge.co.uk/listings/3390/
// https://find-and-update.company-information.service.gov.uk/company/16202455/filing-history/MzU0MDE0NTc2MWFkaXF6a2N4/document#page=10
function accessories(k: Kit, w: number) {
  doors(k, w, white)
  k.box(0, 3.563, 0.184, w, 0.964, 0.394, white)
  k.box(0, 4.074, 0.213, w, 0.086, 0.464, '#b6b4ad')
  k.sign(0, 3.57, 0.399, 2.964, 0.819, 'claire’s', white, violet, 0, { ...sans, weight: 400, height: 1.01 })
  // The photographed store has since closed. Keep its fascia and shut the
  // grille until a new tenant can be placed at this address.
  k.box(0, 1.53, 0.359, w - 0.235, 3.06, 0.052, 'metal:#544f51')
  for (let n = 0; n < 35; n++) k.box(0, 0.066 + n * 0.0855, 0.396, w - 0.237, 0.057, 0.031, 'metal:#9e9998')
  for (const side of sides) k.box(side * (w / 2 - 0.091), 1.542, 0.408, 0.126, 3.085, 0.098, 'metal:#ded8ce')
  k.box(0, 0.074, 0.417, w - 0.24, 0.094, 0.055, 'metal:#464444')
}

// https://towncentre.app/cambridge/shops/gifts-books-and-hobbies
// The earlier Britannia fit-out has diagonal stripes continuing over the
// narrow stair door. Use the mapped name and keep the grey joinery.
function souvenirs(k: Kit, width: number) {
  const w = 5.938
  const door = width - w
  doors(k, w, enamel)
  k.box(w / 2 + door / 2, 1.563, 0.147, door, 3.126, 0.319, enamel)
  for (const y of [0.848, 2.237]) {
    k.box(w / 2 + door / 2, y, 0.307, door - 0.264, 1.24, 0.063, trim)
    k.box(w / 2 + door / 2, y, 0.346, door - 0.352, 1.149, 0.045, enamel)
  }
  for (const s of sides) {
    k.box(w / 2 + door / 2, 1.571 + 0.747 * s, 0.387, 1.376, 0.143, 0.034, '#b7afad', 0, 0, -s * 0.437)
    const x = s * (w / 4 + 0.316)
    const span = w / 2 - 1.194
    k.box(x, 0.256, 0.243, span, 0.29, 0.29, enamel)
    for (let i = 0; i < 3; i++) {
      const y = 0.419 + 0.273 * i
      k.box(x, y, 0.233, span, 0.046, 0.259, '#ceab81')
      for (let j = -3; j <= 3; j++) {
        const u = x + (j * span) / 7
        const colour = [wine, white, navy][(j + i + 3) % 3]
        k.cyl(u, y + 0.121, 0.222, 0.079, 0.069, 0.184, colour)
        k.ball(u + 0.082, y + 0.125, 0.221, 0.034, 0.051, 0.019, colour)
        k.box(u, y + 0.121, 0.304, 0.064, 0.079, 0.012, colour === white ? wine : white)
      }
    }
    const colour = s < 0 ? wine : navy
    k.box(x, 1.888, 0.238, 0.811, 0.969, 0.117, colour)
    k.ball(x, 2.364, 0.206, 0.324, 0.218, 0.085, colour)
    for (const d of sides) k.box(x + d * 0.46, 1.892, 0.229, 0.231, 0.95, 0.095, colour, 0, 0, d * 0.202)
    k.sign(x, 2.039, 0.313, 0.807, 0.155, 'CAMBRIDGE', colour, white, 0, { border: false })
    k.box(x, 1.799, 0.311, 0.159, 0.196, 0.026, '#ce9b49')
    for (const angle of [0, Math.PI / 2]) k.box(x, 1.8, 0.33, 0.043, 0.15, 0.015, white, 0, 0, angle)
  }
  k.box(door / 2, 3.556, 0.193, width, 0.952, 0.393, enamel)
  for (const y of [3.149, 3.955, 4.078]) k.box(door / 2, y, 0.218, width, 0.082, 0.491, trim)
  k.sign(0, 3.563, 0.409, 5.501, 0.567, 'CAMBRIDGE GIFT SHOP', enamel, '#ffdfaa', 0, {
    tracking: 0.083,
    border: false,
    height: 0.805,
  })
}

export default {
  id: 'w1288730355',
  name: 'Cambridge Gift Shop · 3–6 Market Street',
  view: [192.39, -230.01, 188.53, -238.55, 3.93],
  wall: 'stock:#fffdf7',
  roof: 'slate:#86858a',
  facade(k, { a, b, w, h }) {
    if (a[0] !== 182.33 || b[0] !== 194.73) return false
    const gift = 7.3
    k.at(-gift / 2, 0, 0, 0, () => {
      upstairs(k, w - gift, false)
      accessories(k, w - gift)
    })
    k.at((w - gift) / 2, 0, 0, 0, () => {
      upstairs(k, gift, true)
      k.at((5.938 - gift) / 2, 0, 0, 0, () => souvenirs(k, gift))
    })
    k.box(0, h - 0.079, 0.046, w, 0.171, 0.373, '#d7d6cd')
    k.cyl(w / 2 - gift, (h + 4.1) / 2, 0.115, 0.056, 0.056, h - 4.1, '#aba9a4')
    return true
  },
} satisfies BuildingDetail
