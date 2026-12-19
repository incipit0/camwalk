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
const pane = 'plateGlass:#8da0a7'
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

function casework(k: Kit, w: number, paint: string, fascia: string, room: string, depth = 0.023) {
  k.box(0, 1.524, depth, w, 3.048, 0.09, room)
  k.box(0, 0.058, 0.183, w, 0.116, 0.394, reveal)
  for (const s of sides) {
    const x = s * (w / 2 - 0.114)
    k.box(x, 1.748, 0.196, 0.228, 3.496, 0.392, paint)
    k.box(x, 0.192, 0.239, 0.251, 0.364, 0.48, paint)
    k.box(x, 3.192, 0.285, 0.234, 0.629, 0.403, paint, 0.16)
  }
  k.box(0, 3.183, 0.178, w, 0.658, 0.366, fascia)
  for (const y of [2.842, 3.536]) k.box(0, y, 0.189, w, 0.089, 0.465, paint)
  k.box(0, 2.764, 0.207, w - 0.424, 0.071, 0.281, '#271d1a')
}

function door(k: Kit, x: number, w: number, paint: string, double = false) {
  // The same room supplies the reflection through both the door and bays.
  k.box(x, 0.122, 0.223, w, 0.024, 0.312, '#524b43')
  for (const s of sides) {
    if (double && s < 0 && x > 0) continue
    const centre = double && x < 0 && s > 0
    k.box(x + (s * w) / 2, 1.44, 0.144, 0.086, 2.638, centre || paint === oak ? 0.124 : 0.239, paint)
  }
  for (const y of [0.192, 2.344]) k.box(x, y, 0.127, w, 0.128, 0.098, paint)
  const pull = x + (double && x > 0 ? -1 : 1) * (w / 2 - 0.152)
  k.rod(pull, 0.82, 0.228, pull, 1.57, 0.228, 0.022, bronze)
  for (const y of [0.888, 1.502]) k.box(pull, y, 0.147, 0.042, 0.045, 0.165, bronze)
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
  casework(k, w, iron, merlot, 'restaurantWindow:#bf9882')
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
    k.box(x, 1.04, 0.192, span, 0.09, 0.26, '#b37b50')
    k.box(x, 1.576, 0.344, span, 2.349, 0.011, pane)
    k.box(x, 1.57, 0.365, 0.06, 2.384, 0.057, iron)
    k.box(x, 2.357, 0.36, span, 0.066, 0.069, iron)
    k.box(s * 1.041, 1.569, 0.308, 0.065, 2.389, 0.167, iron)
    for (const d of sides) {
      const u = x + (d * span) / 4
      pendant(k, u)
      k.box(u, 0.77, 0.15, 0.487, 0.1, 0.185, merlot)
      for (const edge of sides) k.box(u + edge * 0.185, 0.562, 0.163, 0.048, 0.326, 0.049, iron)
      if (s < 0 && d > 0) continue
      k.cyl(u + d * 0.177, 1.165, 0.215, 0.058, 0.042, 0.16, merlot)
      k.cyl(u + d * 0.177, 1.25, 0.215, 0.062, 0.062, 0.018, milk)
      if (s === d) {
        k.box(u - d * 0.131, 1.23, 0.171, 0.243, 0.288, 0.119, '#c59867')
        k.box(u - d * 0.131, 1.278, 0.234, 0.084, 0.091, 0.015, merlot)
      }
    }
  }
}

// The carved stallrisers and open transoms at no. 21. A simplified spray
// with faceted leaves repeats on the lower panels and over the doorway.
// https://buildingourpast.com/2018/06/24/spotting-historic-shopfronts-cambridge/
function spray(k: Kit, x: number, y: number, z: number, width: number) {
  for (const side of sides) {
    const reach = side * width
    let a = x
    let b = y
    for (const [u, v] of [
      [0.12, 0.135],
      [0.265, 0.174],
      [0.39, 0.229],
      [0.5, 0.38],
    ]) {
      const c = x + u * reach
      const d = y + v
      k.box(
        (a + c) / 2,
        (b + d) / 2,
        z,
        Math.hypot(c - a, d - b) + 0.014,
        0.049,
        0.046,
        oak,
        0,
        0,
        Math.atan2(d - b, c - a)
      )
      a = c
      b = d
    }
    const foot: [number, number, number] = [x + 0.082 * reach, y + 0.083, z + 0.02]
    const tip: [number, number, number] = [x + 0.44 * reach, y + 0.021, z + 0.02]
    k.tri(foot, tip, [x + 0.264 * reach, y + 0.133, z + 0.055], carving)
    k.tri(tip, foot, [x + 0.182 * reach, y + 0.006, z + 0.045], '#87522f')
  }
  k.box(x, y + 0.12, z, 0.044, 0.24, 0.046, oak)
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.71
    k.box(
      x + Math.sin(a) * 0.072,
      y + 0.221 + Math.cos(a) * 0.072,
      z + 0.022,
      0.051,
      0.116,
      0.04,
      carving,
      0,
      0,
      -a
    )
  }
  k.ball(x, y + 0.214, z + 0.05, 0.044, 0.048, 0.026, bronze)
}

// https://www.benscookies.com/stores/cambridge-city-centre/
// https://uk.tortoisepath.com/place/bens-cookies-cambridge/
function cookies(k: Kit, w: number) {
  // Give each café a different view of the shared interior.
  casework(k, w, oak, iron, 'cafeWindow:#99775d', 0.04)
  door(k, 0, 1.172, oak)
  k.box(0, 0.341, 0.131, 1.085, 0.419, 0.108, '#432618')
  spray(k, 0, 0.151, 0.198, 1.061)
  spray(k, 0, 2.413, 0.153, 1.13)
  k.sign(0, 3.183, 0.374, w - 0.8, 0.558, 'Ben’s Cookies', iron, '#fff6d6', 0, {
    font: 'Georgia, serif',
    height: 0.88,
    border: false,
  })
  for (const s of sides) {
    // The plate glass curves into the recessed entrance. Carry the
    // timberwork around the same quarter turn to support the display.
    const step = Math.PI / 8
    const reach = 0.24
    const chord = 2 * reach * Math.tan(step / 2)
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * step
      k.at(s * (0.83 - reach * Math.cos(a)), 0, 0.139 + reach * Math.sin(a), s * (a - Math.PI / 2), () => {
        k.box(0, 0.549, -0.027, chord, 0.875, 0.056, oak)
        k.box(0, 0.992, 0, chord + 0.009, 0.061, 0.044, carving)
        k.box(0, 1.683, 0, chord, 1.336, 0.009, pane)
        k.box(0, 2.562, -0.023, chord, 0.44, 0.051, oak)
      })
    }
    const span = w / 2 - 1.058
    const x = s * (0.83 + span / 2)
    pendant(k, x)
    k.box(x, 0.549, 0.21, span, 0.88, 0.304, oak)
    k.box(x, 0.549, 0.364, span - 0.102, 0.694, 0.026, carving)
    k.box(x, 0.549, 0.376, span - 0.145, 0.645, 0.024, '#49271c')
    spray(k, x, 0.366, 0.402, span - 0.163)
    k.box(x, 0.992, 0.224, span, 0.061, 0.364, carving)
    k.box(x, 1.683, 0.379, span, 1.336, 0.009, pane)
    for (const d of sides) k.box(x + d * (span / 2 - 0.022), 1.175, 0.197, 0.034, 0.305, 0.236, oak)
    for (const y of [1.037, 1.319]) {
      k.box(x, y, 0.217, span, 0.033, 0.284, milk)
      for (let i = -3; i <= 3; i++) {
        if (y > 1.2 && s * i > 0) continue // leave space for the takeaway cartons
        const u = x + (i * span) / 7
        const chocolate = i * s > 0
        const depth = 0.242 + Math.sin(i * 3.6 + y * 7) * 0.042
        k.ball(u, y + 0.084, depth, 0.084, 0.071, 0.044, chocolate ? '#91492e' : '#dc9e52')
        for (let j = 0; j < 3; j++) {
          const a = i * 1.63 + j * 2.09
          k.box(
            u + Math.sin(a) * 0.037,
            y + 0.084 + Math.cos(a) * 0.031,
            depth + 0.039,
            0.022,
            0.017,
            0.012,
            chocolate && j === 0 ? milk : '#44241a',
            0,
            0,
            a
          )
        }
      }
      for (const d of sides) {
        if (y > 1.2 && d === s) continue
        k.box(x + d * 0.381, y + 0.035, 0.352, 0.148, 0.076, 0.012, milk, -0.19)
      }
    }
    for (let i = 0; i < (s < 0 ? 4 : 2); i++) {
      const y = 1.384 + i * 0.097
      k.box(x + s * 0.444, y, 0.192, 0.379, 0.097, 0.209, '#c12629')
      k.box(x + s * 0.444, y + 0.026, 0.296, 0.228, 0.018, 0.013, milk)
    }
    k.box(x, 2.382, 0.34, span, 0.066, 0.119, oak)
    for (const d of sides) spray(k, x + (d * span) / 4, 2.413, 0.37, span / 2)
  }
}

const devices = ['#e6dedb', '#757f9d', '#183a56', '#c18f76', '#8bb6cb', '#303136']
const phoneRoom = 'phoneWindow:#8798aa'
const shelves = [0.41, 0.826, 1.242, 1.658, 2.074]

function handset(k: Kit, x: number, row: number, i: number, tablet: boolean) {
  const y = shelves[row]
  const h = tablet ? 0.245 : 0.189
  const ink = devices[(Math.floor(i * 0.72) + 3 * row + i * row) % devices.length]
  k.box(x, y + h / 2 + 0.02, 0.208, tablet ? 0.175 : 0.098, h, 0.031, ink, -0.17)
  k.box(x, y + 0.044, 0.259, 0.096, 0.047, 0.013, milk, -0.32)
}

function phones(k: Kit, x: number, w: number, columns: number) {
  k.box(x, 0.204, 0.174, w, 0.318, 0.307, iron)
  k.box(x, 2.568, 0.207, w, 0.052, 0.114, '!#defaff')
  k.box(x, 1.454, 0.303, w - 0.041, 2.204, 0.008, pane)
  shelves.forEach((y, row) => {
    const tablet = row === 0 || row === 3
    const count = tablet ? Math.round(columns * 0.68) : columns
    k.box(x, y, 0.208, w, 0.04, 0.202, '#e1e5eb')
    for (let i = 0; i < count; i++) handset(k, x + ((i + 0.5) / count - 0.5) * w, row, i, tablet)
  })
  for (const s of sides) k.box(x + (s * w) / 2, 1.456, 0.276, 0.055, 2.668, 0.113, '#c3c4bf')
}

const logo = { font: 'Arial', weight: 900, height: 0.9, border: false }

// https://www.imobile.co.uk/stores/cambridge
function mobile(k: Kit, w: number) {
  // Frame the wall of handsets in one panorama across the door and shelves.
  // Keep the unrelated shop name elsewhere in the photo out of sight.
  casework(k, w, iron, iron, phoneRoom, 0.095)
  door(k, -0.412, 1.46, iron)
  phones(k, -(w / 2 + 0.966) / 2, w / 2 - 1.422, 9)
  phones(k, (w / 2 + 0.141) / 2, w / 2 - 0.597, 12)
  k.sign(0.624, 3.183, 0.376, 2.873, 0.577, 'iMobile', iron, blue, 0, logo)
  k.sign(-2.317, 3.183, 0.376, 2.451, 0.335, 'REPAIRS  •  PHONES', iron, milk, 0, { ...logo, height: 0.56 })
}

// The two short returns meet at 129.89, -199.23. Round off the corner of
// the shopfront in front of the surveyed, polygonal upper storeys.
function corner(k: Kit, w: number, last: boolean) {
  const cut = 0.65
  const width = w - cut
  k.at(last ? cut / 2 : -cut / 2, 0, 0, 0, () => {
    k.box(0, 1.486, 0.03, width, 2.694, 0.144, phoneRoom)
    phones(k, 0, width, last ? 4 : 8)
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
      k.box(0, 1.558, 0.124, chord, 2.541, 0.058, 'glass:#667582')
      k.box(0, 0.185, 0.2, chord, 0.361, 0.345, iron)
      k.box(0, 3.182, 0.188, chord, 0.678, 0.337, iron)
      for (const y of [2.842, 3.536]) k.box(0, y, 0.189, chord, 0.089, 0.465, iron)
      k.box(0, 2.568, 0.207, chord, 0.052, 0.114, '!#defaff')
      shelves.forEach((y, row) => {
        k.box(0, y, 0.216, chord, 0.04, 0.186, '#e1e5eb')
        handset(k, 0, row, i, false)
      })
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
      k.box(-2.1, 1.492, 0.151, 1.134, 2.75, 0.033, 'glass:#534e4b')
      k.at(0, 0, 0.103, 0, () => door(k, -2.1, 1.134, iron))
    }
    // All shorter rear edges abut Market House.
    return true
  },
} satisfies BuildingDetail
