import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Market Street, looking south from the former WHSmith. Seven bays at 19–21.
// https://historicengland.org.uk/listing/the-list/list-entry/1268373
// https://www.greatercambridgeplanning.org/media/uezg0gez/st-mary-s-street-market-street.pdf#page=5
// https://www.geograph.org.uk/photo/7247233
// https://commons.wikimedia.org/wiki/File:12_Market_Hill,_Cambridge.jpg
const milk = '#f4eee1'
const reveal = '#c6bcaa'
const iron = '#242125'
const blue = '#188ad6'
const merlot = '#802439'
const oak = '#693d25'
const carving = '#ae7444'
const bronze = 'metal:#cea267'
const sides = [-1, 1]

function sash(k: Kit, x: number, base: number, h: number, arched: boolean, blind = false) {
  const y = base + h / 2
  const top = base + h
  k.box(x, y, 0.086, 1.42, h, 0.06, blind ? 'stock:#e6ddcb' : '#433f3e')
  if (!blind) {
    k.box(x, y, 0.129, 1.245, h - 0.09, 0.03, y < 6 ? 'glass:#4e5354' : 'glass:#72808a')
    for (const dx of [-0.633, 0.633]) k.box(x + dx, y, 0.165, 0.073, h, 0.059, milk)
    for (const dy of [-1, 0, 1]) k.box(x, y + (dy * (h - 0.07)) / 2, 0.174, 1.31, 0.077, 0.065, milk)
    k.box(x, y + h / 4, 0.161, 0.036, h / 2, 0.04, milk)
  }
  k.box(x, base - 0.06, 0.164, 1.696, 0.12, 0.31, reveal)
  if (arched) {
    for (const s of sides) {
      k.box(x + s * 0.739, y, 0.134, 0.132, h, 0.14, milk)
      k.box(x + s * 0.744, top - 0.03, 0.151, 0.216, 0.124, 0.23, milk)
    }
    for (let i = -4; i <= 4; i++) {
      const rise = 0.136 - 0.007 * i * i
      k.box(x + i * 0.176, top + rise, 0.141, 0.184, 0.219, 0.175, milk, 0, 0, -i * 0.079)
    }
    k.box(x, top + 0.129, 0.198, 0.157, 0.282, 0.129, reveal)
  } else {
    for (let i = -5; i <= 5; i++)
      k.box(
        x + i * 0.137,
        top + 0.129,
        0.11,
        0.129,
        0.249,
        0.102,
        i % 2 ? '#aa7055' : '#b88063',
        0,
        0,
        -i * 0.048
      )
  }
}

function upper(k: Kit, w: number, h: number, bays: number, painted: boolean, end = false) {
  const tint = painted ? 'stock:#fff9eb' : 'brick:#d4ae95'
  k.box(0, (h + 3.49) / 2, 0.023, w, h - 3.49, 0.101, tint)
  for (const y of [5.52, 8.11]) k.box(0, y, 0.089, w + 0.05, 0.096, 0.119, painted ? milk : '#b48468')
  for (let i = 0; i < bays; i++) {
    const x = ((i + 0.5) / bays - 0.5) * w
    sash(k, x, 3.89, 1.67, painted)
    sash(k, x, 6.54, 1.61, painted, end || (painted && i === 2))
  }
  for (const [dy, depth, height] of [
    [-0.32, 0.184, 0.084],
    [-0.204, 0.25, 0.16],
    [-0.081, 0.33, 0.095],
  ])
    k.box(0, h + dy, depth / 2, w + 0.04, height, depth, painted ? reveal : '#b38a70')
  k.box(0, h, 0.117, w + 0.031, 0.083, 0.363, '#82796d')
}

function casework(k: Kit, w: number, paint: string, fascia: string) {
  k.box(
    0,
    1.524,
    0.023,
    w,
    3.048,
    0.09,
    paint === oak ? 'cafeWindow:#99775d' : fascia === iron ? 'phoneWindow:#b4c7d5' : 'restaurantWindow:#bf9882'
  )
  k.box(0, 0.058, 0.183, w, 0.116, 0.394, reveal)
  for (const s of sides) {
    const x = s * (w / 2 - 0.114)
    k.box(x, 1.748, 0.196, 0.228, 3.496, 0.392, paint)
    k.box(x, 0.192, 0.239, 0.251, 0.364, 0.48, paint)
    k.box(x, 3.192, 0.285, 0.234, 0.629, 0.403, paint, 0.16)
  }
  k.box(0, 3.183, 0.178, w, 0.658, 0.366, fascia)
  for (const y of [2.842, 3.536]) k.box(0, y, 0.189, w, 0.089, 0.465, paint)
}

function door(k: Kit, x: number, w: number, paint: string, double = false) {
  k.box(x, 1.492, 0.098, w, 2.75, 0.055, 'glass:#534e4b')
  for (const s of sides) {
    if (double && s < 0 && x > 0) continue
    k.box(x + (s * w) / 2, 1.47, 0.205, 0.086, 2.744, 0.248, paint)
  }
  for (const y of [0.192, 2.344]) k.box(x, y, 0.17, w, 0.128, 0.097, paint)
  const pull = x + (double && x > 0 ? -1 : 1) * (w / 2 - 0.152)
  k.rod(pull, 0.82, 0.314, pull, 1.57, 0.314, 0.022, bronze)
  for (const y of [0.888, 1.502]) k.box(pull, y, 0.245, 0.042, 0.045, 0.157, bronze)
}

function pendant(k: Kit, x: number) {
  k.cyl(x, 2.591, 0.195, 0.012, 0.012, 0.566, iron)
  k.cyl(x, 2.281, 0.195, 0.052, 0.169, 0.158, 'metal:#bf8054')
  k.ball(x, 2.19, 0.195, 0.087, 0.079, 0.087, '!#ffda95')
}

// https://www.pret.com/en-GB/shop-finder/l/cambridge/22-market-street/10882
// https://www.loopnet.com/Listing/23-Market-St-Cambridge/25366671/
function pret(k: Kit, w: number, h: number) {
  upper(k, w, h, 3, false)
  k.box(0, h + 0.227, -0.035, w, 0.48, 0.332, 'brick:#d4ae95')
  k.box(0, h + 0.498, -0.035, w + 0.02, 0.096, 0.409, reveal)
  casework(k, w, iron, merlot)
  k.sign(0, 3.183, 0.373, 5.341, 0.594, '★  PRET A MANGER  ★', merlot, '#fff5dd', 0, {
    height: 0.75,
    tracking: 0.09,
    border: false,
  })
  for (const s of sides) {
    door(k, s * 0.508, 1.016, iron, true)
    const span = w / 2 - 1.25
    const x = s * (1.02 + span / 2)
    k.box(x, 0.249, 0.166, span, 0.319, 0.277, iron)
    k.box(x, 1.04, 0.19, span, 0.09, 0.357, '#b37b50')
    k.box(x, 1.57, 0.32, 0.06, 2.384, 0.057, iron)
    k.box(x, 2.357, 0.318, span, 0.066, 0.069, iron)
    for (const d of sides) {
      const u = x + (d * span) / 4
      pendant(k, u)
      k.box(u, 0.742, 0.135, 0.663, 0.502, 0.103, '#983941')
      k.cyl(u + 0.16, 1.18, 0.228, 0.083, 0.06, 0.19, merlot)
      k.cyl(u + 0.16, 1.281, 0.228, 0.085, 0.087, 0.022, milk)
      k.box(u - 0.143, 1.23, 0.145, 0.243, 0.288, 0.119, '#c59867')
      k.box(u - 0.143, 1.278, 0.208, 0.084, 0.091, 0.015, merlot)
    }
  }
}

// https://www.benscookies.com/stores/cambridge-city-centre/
// https://uk.tortoisepath.com/place/bens-cookies-cambridge/
function cookies(k: Kit, w: number) {
  casework(k, w, oak, iron)
  door(k, 0, 1.232, oak)
  k.sign(0, 3.183, 0.374, w - 0.8, 0.558, 'Ben’s Cookies', iron, '#fff6d6', 0, {
    font: 'Georgia, serif',
    height: 0.88,
    border: false,
  })
  for (const s of sides) {
    const span = w / 2 - 0.853
    const x = s * (0.62 + span / 2)
    pendant(k, x)
    k.box(x, 0.556, 0.163, span, 0.937, 0.261, oak)
    k.box(x, 0.549, 0.303, span - 0.108, 0.721, 0.034, carving)
    k.box(x, 0.549, 0.329, span - 0.179, 0.655, 0.035, oak)
    for (const y of [1.037, 1.373]) {
      k.box(x, y, 0.222, span, 0.052, 0.336, milk)
      for (let i = -3; i <= 3; i++) {
        const u = x + (i * span) / 7
        k.ball(u, y + 0.119, 0.221, 0.093, 0.077, 0.056, i % 2 ? '#db9e53' : '#995535')
        for (const d of sides)
          k.ball(u + d * 0.032, y + 0.12 + d * 0.018, 0.273, 0.016, 0.014, 0.009, '#44241a')
      }
    }
    for (let i = 0; i < 4; i++) {
      const y = 1.466 + i * 0.097
      k.box(x + s * 0.444, y, 0.151, 0.379, 0.091, 0.128, '#c12629')
      k.box(x + s * 0.444, y + 0.026, 0.22, 0.228, 0.018, 0.013, milk)
    }
    // Pairs of curling carved stems flank a flower on each open transom.
    k.box(x, 2.382, 0.281, span, 0.07, 0.127, oak)
    for (const d of sides) {
      const u = x + (d * span) / 4
      for (const side of sides) {
        const offset = (side * span) / 4
        k.rod(u + offset, 2.792, 0.302, u, 2.407, 0.302, 0.039, oak)
        k.rod(u + offset, 2.403, 0.297, u, 2.667, 0.297, 0.033, carving)
        k.ball(u + 0.41 * offset, 2.493, 0.339, 0.084, 0.042, 0.025, carving)
      }
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3
        k.ball(
          u + 0.082 * Math.sin(angle),
          2.659 + 0.082 * Math.cos(angle),
          0.333,
          0.049,
          0.049,
          0.028,
          carving
        )
      }
      k.ball(u, 2.659, 0.355, 0.054, 0.054, 0.033, bronze)
    }
  }
}

// https://www.imobile.co.uk/stores/cambridge
function phones(k: Kit, x: number, w: number, columns: number) {
  const colours = ['#e6dedb', '#757f9d', '#183a56', '#c18f76', '#8bb6cb', '#303136']
  k.box(x, 1.486, 0.082, w, 2.694, 0.111, 'phoneWindow:#8798aa')
  k.box(x, 0.204, 0.174, w, 0.318, 0.307, iron)
  k.box(x, 2.568, 0.207, w, 0.052, 0.114, '!#defaff')
  for (let j = 0; j < 5; j++) {
    const y = 0.41 + 0.416 * j
    k.box(x, y, 0.208, w, 0.04, 0.202, '#e1e5eb')
    for (let i = 0; i < columns; i++) {
      const u = x + ((i + 0.5) / columns - 0.5) * w
      k.box(u, y + 0.155, 0.194, 0.146, 0.27, 0.053, colours[(j * 3 + i * 5) % colours.length])
      k.box(u, y + 0.071, 0.226, 0.114, 0.045, 0.015, milk)
    }
  }
  for (const s of sides) k.box(x + (s * w) / 2, 1.456, 0.276, 0.055, 2.668, 0.113, '#c3c4bf')
}

const logo = { font: 'Arial', weight: 900, height: 0.9, border: false }

function mobile(k: Kit, w: number) {
  casework(k, w, iron, iron)
  door(k, -0.412, 1.46, iron)
  phones(k, -(w / 2 + 0.966) / 2, w / 2 - 1.422, 10)
  phones(k, (w / 2 + 0.347) / 2, w / 2 - 0.425, 14)
  k.sign(0.624, 3.183, 0.376, 2.873, 0.577, 'iMobile', iron, blue, 0, logo)
  k.sign(-2.317, 3.183, 0.376, 2.451, 0.335, 'REPAIRS  •  PHONES', iron, milk, 0, { ...logo, height: 0.56 })
}

// The two short returns meet at 129.89, -199.23. Round off the corner of
// the shopfront in front of the surveyed, polygonal upper storeys.
function corner(k: Kit, w: number, last: boolean) {
  const cut = 0.65
  const width = w - cut
  k.at(last ? cut / 2 : -cut / 2, 0, 0, 0, () => {
    phones(k, 0, width, last ? 5 : 8)
    k.box(0, 3.182, 0.174, width, 0.678, 0.36, iron)
    for (const y of [2.842, 3.536]) k.box(0, y, 0.189, width, 0.089, 0.465, iron)
    if (last) {
      k.sign(0, 3.183, 0.375, width - 0.09, 0.412, 'iMobile', iron, blue, 0, logo)
      k.box(width / 2 - 0.073, 1.462, 0.213, 0.146, 2.817, 0.423, iron)
    }
  })
  if (last) return
  const turn = Math.atan2(1.9, 0.33) - Math.atan2(1.53, 2.27)
  const r = cut / Math.tan(turn / 2)
  const step = turn / 8
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * step
    const x = w / 2 - cut + r * Math.sin(a)
    k.at(x, 0, r * (Math.cos(a) - 1), a, () => {
      const chord = (r + 0.435) * 2 * Math.tan(step / 2)
      k.box(0, 1.558, 0.164, chord, 2.541, 0.058, 'glass:#506572')
      k.box(0, 0.185, 0.2, chord, 0.361, 0.345, iron)
      k.box(0, 3.182, 0.188, chord, 0.678, 0.337, iron)
      for (const y of [2.842, 3.536]) k.box(0, y, 0.189, chord, 0.089, 0.465, iron)
      for (const y of [0.41, 0.826, 1.242]) {
        k.box(0, y, 0.234, chord, 0.036, 0.124, milk)
        k.box(0, y + 0.15, 0.224, 0.142, 0.258, 0.042, i % 2 ? '#999fb2' : '#2a3642')
      }
    })
  }
}

export default {
  id: 'w1211951046',
  name: '19–22 Market Street',
  view: [135.15, -211.35, 141.35, -205.36, 3.61],
  wall: 'stock:#fff9eb',
  roof: 'slate:#939398',
  facade(k, { w, h, x }) {
    if (w > 20) {
      const cafe = 9.13
      const bay = (w - cafe) / 5
      k.at((cafe - w) / 2, 0, 0, 0, () => pret(k, cafe, h))
      k.at(cafe / 2, 0, 0, 0, () => upper(k, bay * 5, h, 5, true))
      k.at(cafe + bay - w / 2, 0, 0, 0, () => cookies(k, 2 * bay))
      k.at((w - 3 * bay) / 2, 0, 0, 0, () => mobile(k, 3 * bay))
      k.cyl(cafe - w / 2, (h + 3.49) / 2, 0.261, 0.057, 0.057, h - 3.49, iron)
    } else if (x < 131.5) {
      upper(k, w, h, 1, true, x < 130)
      corner(k, w, x < 130)
    } else if (w > 11) {
      k.box(0, h / 2, 0.021, w, h, 0.077, 'brick:#d4ae95')
      k.box(0, 1.33, 0.097, w, 2.66, 0.091, '#514b46')
      door(k, -2.1, 1.134, iron)
    }
    // All shorter rear edges abut Market House.
    return true
  },
} satisfies BuildingDetail
