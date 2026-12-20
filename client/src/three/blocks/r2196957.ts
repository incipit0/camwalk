import { buildingLevel } from '../foundations'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { sash } from './r14376982'
import { marketSide, passageSide, westReturn } from './marketHostel'

// The turret at 30 Market Hill and the St Mary’s Passage range.
// https://www.greatercambridgeplanning.org/media/1550/historic-core-appraisal-2016-st-marys-passage.pdf#page=3
// https://www.geograph.org.uk/photo/4744535
// https://www.geograph.org.uk/photo/7866219
// https://www.geograph.org.uk/photo/5293045
// https://www.geograph.org.uk/photo/7561311
// https://www.visitcambridge.org/place/iris-violet/

// North side of St Edward’s churchyard. The short whitewashed frontages
// turn into 31–33 Market Hill’s 1960s banded hostel towards Peas Hill.
// https://greatercambridgeplanning.org/media/k0jauivd/st-edward-s-passage.pdf#page=3
// https://www.gdavidbookseller.com/contact
// https://ilab.org/assets/images/booksellers/booksellers_583_shop_photo_shop_20site_20photos_20036.jpg
const navy = '#173445',
  milk = '#f8f2dc',
  brass = 'metal:#c9aa67'
const bindings = ['#5b2b24', '#945440', '#c9b67e', '#314d4c', '#dccea9', '#6e3542', '#363b4b', '#ac8152']
function books(k: Kit, x: number) {
  // Keep the first row of books above the paving on either side of
  // the door. Only the timber plinth extends below the pavement.
  const floor = k.scope === 'district' ? k.ground(x, 0.392) - buildingLevel('r2196957') : 0
  const foot = k.scope === 'district' ? 0.08 : 0
  k.box(x, floor + 1.088 - foot / 2, 0.184, 0.613, 2.101 + foot, 0.36, '#4e2a22')
  k.box(x, floor + 1.089, 0.359, 0.558, 2.025, 0.028, '#2f221e')
  for (let j = 0; j < 6; j++) {
    const y = floor + 0.083 + j * 0.333
    k.box(x, y, 0.392, 0.601, 0.033, 0.173, '#83523b')
    for (let i = 0; i < 9; i++) {
      const h = 0.223 + 0.065 * Math.sin(7 * i + 2 * j + x)
      k.box(
        x + (i - 4) * 0.058,
        y + 0.016 + h / 2,
        0.406,
        0.055,
        h,
        0.074,
        bindings[(j * 3 + i * 5) % bindings.length]
      )
    }
  }
}
function david(k: Kit) {
  // Shop window with valance to the left, then two bookcases flanking
  // the deeply coloured joinery and the painted sashes to the right.
  k.box(0, 2.934, 0.132, 6.65, 0.284, 0.262, navy)
  k.box(0, 3.105, 0.149, 6.827, 0.079, 0.313, milk)
  k.sign(-1.985, 2.935, 0.269, 1.354, 0.24, 'G. DAVID', navy, milk, 0, { raised: true })
  k.box(-1.967, 1.384, 0.083, 1.883, 1.889, 0.159, navy)
  k.box(-1.967, 1.395, 0.163, 1.691, 1.734, 0.046, 'shopWindow:#c9bda0')
  k.box(-1.967, 1.392, 0.193, 0.052, 1.782, 0.04, milk)
  k.box(-1.967, 1.581, 0.193, 1.72, 0.056, 0.041, milk)
  k.box(-1.88, 0.362, 0.221, 2.237, 0.048, 0.419, '#453a31')
  // Retain the high fixing below the shop name. The valance and side
  // panels clear the raised passage along the full window width.
  k.box(-1.97, 2.657, 0.584, 1.921, 0.084, 1.04, '#536284', 0.274)
  k.sign(-1.97, 2.515, 1.099, 1.931, 0.259, 'DAVID', '#435076', milk)
  for (const s of [-1, 1]) {
    const x = -1.969 + s * 0.958
    k.tri([x, 2.515, 0.103], [x, 2.792, 0.103], [x, 2.515, 1.09], '#495373')
  }
  k.box(0.211, 1.411, 0.089, 1.355, 2.821, 0.172, navy)
  k.box(0.211, 1.298, 0.179, 1.053, 2.593, 0.039, 'glass:#202124')
  k.box(0.211, 0.34, 0.198, 1.004, 0.667, 0.042, navy)
  books(k, -0.783)
  books(k, 1.185)
  sash(k, 2.253, 1.541, 1.291, navy)
  k.box(0.798, 3.755, 0.624, 0.049, 0.528, 0.96, navy)
  k.box(0.798, 4.072, 0.598, 0.057, 0.059, 1.141, 'metal:#403936')
  for (const s of [-1, 1]) {
    k.sign(0.798 + s * 0.027, 3.865, 0.627, 0.934, 0.244, 'G · DAVID', navy, milk, (s * Math.PI) / 2)
    k.sign(0.798 + s * 0.027, 3.638, 0.627, 0.934, 0.195, 'BOOKSELLER', navy, milk, (s * Math.PI) / 2)
  }
  for (const x of [-3.093, -0.886, 2.503]) {
    k.rod(x, 2.961, 0.192, x, 3.099, 0.615, 0.021, brass)
    k.cyl(x, 3.01, 0.615, 0.043, 0.154, 0.162, brass)
    k.ball(x, 2.936, 0.615, 0.075, 0.058, 0.075, '!#f6ce8c')
  }
}
// Market Hostel's south return, looking east along the north branch of
// St Edward's Passage (April 2019). The floor of the rooms sits well
// above eye level. Only a small air brick breaks the pale ground wall.
function hostelReturn(k: Kit, w: number, h: number, east: boolean) {
  const wash = 'plaster:#fffbee',
    joint = '#c5bfb2',
    depth = 0.185
  k.box(0, 1.7, depth / 2, w + 0.018, 3.4, depth, wash)
  for (let row = 0; row < 44; row++) {
    const y = 0.046 + 0.075 * row
    k.box(0, y, 0.19, w, 0.008, 0.003, joint)
    for (let u = -w / 2 + (row % 2 ? 0.1125 : 0.225); u < w / 2; u += 0.225) {
      k.tri([u, y, 0.19], [u + 0.008, y, 0.19], [u, y + 0.075, 0.19], joint)
      k.tri([u + 0.008, y + 0.075, 0.19], [u, y + 0.075, 0.19], [u + 0.008, y, 0.19], joint)
    }
  }
  k.box(0, 3.315, depth, w, 0.056, 0.067, 'metal:#393736')
  k.box(0, 0.062, depth, w, 0.124, 0.031, 'stone:#aba49a')
  if (east) {
    const u = w / 2 - 0.76
    k.box(u, 0.489, 0.194, 0.421, 0.214, 0.022, '#6e6659')
    for (let i = -2; i < 3; i++) k.box(u, 0.489 + i * 0.036, 0.212, 0.397, 0.014, 0.031, '#a19a8a', 0.4)
  }
  const n = Math.round(w / 3.3),
    pitch = w / n,
    rise = (h - 3.4) / 3
  for (let i = 0; i < 3; i++) {
    const base = 3.4 + rise * i,
      hh = Math.min(1.72, rise - 0.15)
    k.box(0, base + (hh + rise) / 2, depth / 2, w + 0.012, rise - hh, depth, wash)
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * pitch - w / 2,
        y = base + hh / 2
      for (const sign of [-1, 1]) {
        k.box(u + (sign * (pitch + 1.58)) / 4, y, depth / 2, (pitch - 1.58) / 2, hh, depth, wash)
        k.box(u + sign * 0.28, y, 0.049, 0.044, hh, 0.051, '#746b5a')
      }
      k.box(u, y, 0.013, 1.58, hh, 0.026, 'glass:#455054')
      k.box(u, base, 0.109, 1.65, 0.062, 0.246, 'stone:#bbb5a6')
    }
  }
}

export default {
  id: 'r2196957',
  name: 'G. David Bookseller · 16 St Edward’s Passage',
  view: [61.23, -86.551, 60.71, -90.239, 2.285],
  facade(k, face) {
    const { a, b, x, z, w, yaw, h } = face
    // The two long walls share this footprint’s northernmost vertex.
    if (a[1] < -124 || b[1] < -124) {
      if (a[1] < -124) passageSide(k, face)
      else marketSide(k, face)
      return true
    }
    if (x < 54 && z < -113 && Math.sin(yaw) < -0.96) {
      westReturn(k, w)
      return true
    }
    const peas = x > 80 && z < -93.79 && z > -124 && Math.sin(yaw) > 0.92
    if (!peas && (z < -94 || Math.cos(yaw) < 0.92)) return false
    if (x < 64.61) {
      k.box(0, 2.825, 0.011, w + 0.041, 5.65, 0.062, 'plaster:#eee8cd')
      k.box(0, 5.65, 0.114, w + 0.056, 0.143, 0.276, 'metal:#47443d')
      k.box(0, 7.112, 0.041, w + 0.048, 2.775, 0.073, 'slate:#b59a88')
      if (w > 6) {
        for (const s of [-1, 1]) sash(k, 2.118 * s, 4.205, 1.193, navy)
        david(k)
      } else {
        sash(k, 0, 1.56, 1.014, '#949ba2')
        sash(k, 0, 4.241, 1.014, '#949ba2')
      }
    } else if (!peas) {
      // Collinear outline segments are merged before facade dispatch.
      hostelReturn(k, w, h, x + 0.5 * w * Math.cos(yaw) > 81)
    } else {
      k.box(0, h / 2, 0.021, w + 0.033, h, 0.041, 'stock:#efd3aa')
      k.box(0, 0.202, 0.053, w, 0.404, 0.106, 'slate:#898988')
      const n = Math.round(w / 3.15)
      k.box(0, 1.556, 0.111, w, 3.109, 0.217, '#413a35')
      for (let i = 0; i < n; i++)
        k.box(((i + 0.5) / n - 0.5) * w, 1.483, 0.212, w / n - 0.101, 2.534, 0.055, 'shopWindow:#c4af93')
      k.box(0, 3.089, 0.127, w, 0.627, 0.266, 'plaster:#e7dac2')
      for (let i = 1; i < 4; i++) {
        const y = ((i + 0.517) * h) / 4
        k.box(0, y - 0.975, 0.096, w + 0.039, 0.169, 0.157, 'slate:#928b81')
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) / n - 0.5) * w
          k.box(u, y, 0.105, 1.673, 1.801, 0.136, '#635342')
          k.box(u, y, 0.175, 1.522, 1.647, 0.051, 'glass:#596471')
          for (const s of [-1, 1]) k.box(u + s * 0.269, y, 0.212, 0.056, 1.682, 0.066, '#a28661')
          k.box(u, y + 0.356, 0.231, 1.636, 0.059, 0.065, '#967955')
          k.box(u, y - 0.88, 0.176, 1.778, 0.082, 0.228, 'stone:#d1b897')
        }
      }
    }
    return true
  },
} satisfies BuildingDetail
