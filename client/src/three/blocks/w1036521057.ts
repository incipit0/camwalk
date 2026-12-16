import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// 13 King's Parade. The ticket office and shop share a single stepped entrance.
// https://www.kings.cam.ac.uk/accessibility-guide
// https://www.alumni.cam.ac.uk/benefits/camcard/kings-college-shop
// https://historicengland.org.uk/listing/the-list/list-entry/1099908
const red = 'brick:#cc8664'
const pale = '#e1cdb2'
const ivory = '#fff6df'
const oak = '#70422d'
const dark = '#382720'
const ink = '#222f40'
const gilt = '#f3d493'
const sides = [-1, 1]

function upper(k: Kit, w: number, h: number) {
  for (const s of sides) {
    for (let i = 0; i < 26; i++) {
      const width = i % 2 ? 0.208 : 0.337
      k.box((s * (w - width)) / 2, h - (i + 0.5) * 0.326, 0.041, width, 0.308, 0.115, pale)
    }
  }
  for (const [y, height] of [
    [5.26, 2.06],
    [8.18, 1.91],
    [11.03, 1.66],
  ]) {
    for (const x of [-1.54, 0, 1.54]) {
      k.box(x, y, 0.035, 1.261, height + 0.261, 0.1, pale)
      k.box(x, y, 0.094, 1.055, height, 0.052, 'glass:#576069')
      for (const s of sides) {
        k.box(x + s * 0.522, y, 0.139, 0.069, height, 0.073, ivory)
        k.box(x, y + (s * height) / 2, 0.142, 1.102, 0.071, 0.074, ivory)
      }
      k.box(x, y, 0.136, 0.029, height, 0.045, ivory)
      k.box(x, y, 0.151, 1.097, 0.081, 0.076, ivory)
      k.box(x, y - height / 2 - 0.1, 0.117, 1.38, 0.145, 0.227, pale)
    }
  }
  // Carved bargeboards follow the steep west gable.
  const rise = 2.93
  const half = w / 2
  k.tri([-half, h, 0.01], [half, h, 0.01], [0, h + rise, 0.01], red)
  for (const s of sides) {
    const angle = s * Math.atan(half / rise)
    k.box((s * half) / 2, h + rise / 2, 0.072, 0.227, Math.hypot(half, rise) + 0.33, 0.313, dark, 0, 0, angle)
    for (let i = 1; i < 12; i++) {
      k.ball(s * ((half * i) / 12 - 0.08), h + rise * (1 - i / 12) - 0.08, 0.176, 0.128, 0.128, 0.065, oak)
    }
  }
  k.cyl(0, h + rise, 0.208, 0.051, 0.069, 1.194, dark)
  k.ball(0, h + rise + 0.59, 0.208, 0.079, 0.131, 0.079, dark)
}

function gifts(k: Kit, x: number, span: number) {
  const covers = ['#885267', '#99bace', '#37456f', '#c79856', '#eae1bf']
  k.box(x, 0.303, 0.179, span, 0.605, 0.362, oak)
  k.box(x, 0.305, 0.366, span - 0.158, 0.419, 0.042, dark)
  k.box(x, 0.305, 0.392, span - 0.222, 0.355, 0.032, oak)
  for (const y of [0.643, 1.042]) {
    k.box(x, y, 0.201, span, 0.048, 0.376, pale)
    for (let i = -3; i <= 3; i++) {
      const u = x + 0.213 * i
      const colour = covers[(3 + i + (x < 0 ? 0 : 2)) % 5]
      if (y > 1 && x > 0) {
        k.cyl(u, y + 0.11, 0.208, 0.092, 0.07, 0.172, colour)
        k.cyl(u, y + 0.191, 0.208, 0.093, 0.093, 0.021, gilt)
      } else {
        k.box(u, y + 0.177, 0.24, 0.195, 0.301, 0.073, colour, -0.13)
        k.box(u, y + 0.257, 0.275, 0.133, 0.031, 0.015, ivory, -0.13)
      }
    }
  }
  for (let i = -3; i <= 3; i++) {
    const u = x + 0.239 * i
    const y = 2.006 + 0.019 * i * i
    k.tri(
      [u - 0.111, y - (0.019 * (2 * i - 1)) / 2, 0.281],
      [u, y - 0.209, 0.281],
      [u + 0.111, y + (0.019 * (2 * i + 1)) / 2, 0.281],
      i % 2 ? '#c08da8' : ink
    )
  }
  k.box(x, 2.588, 0.224, span, 0.484, 0.262, ink)
  for (const [i, label] of ['BOX OFFICE', 'TICKETS & GIFTS'].entries()) {
    k.sign(x, 2.706 - i * 0.228, 0.365, span - 0.105, 0.207, label, ink, ivory, 0, {
      height: 0.85,
      weight: 400,
      tracking: 0.052,
      border: false,
    })
  }
}

export default {
  id: 'w1036521057',
  name: 'King’s College Visitor Centre',
  view: [13.68, -67.08, 19.07, -66.665, 3.18],
  wall: red,
  facade(k, { x, w, h }) {
    if (x > 20) return false
    upper(k, w, h)
    k.box(0, 1.449, 0.015, w, 2.898, 0.092, 'shopWindow:#ad916e')
    k.box(0, 3.26, 0.177, w, 0.86, 0.369, ink)
    for (const y of [2.863, 3.692]) k.box(0, y, 0.199, w, 0.099, 0.43, dark)
    k.sign(0, 3.411, 0.378, w - 0.446, 0.338, 'KING’S COLLEGE', ink, ivory, 0, {
      height: 0.96,
      weight: 400,
      tracking: 0.088,
      border: false,
    })
    k.sign(0, 3.073, 0.378, w - 0.446, 0.247, 'VISITOR CENTRE', ink, gilt, 0, {
      height: 0.94,
      weight: 400,
      tracking: 0.154,
      border: false,
    })
    k.box(0, 0.081, 0.208, 1.334, 0.162, 0.501, pale)
    k.box(0, 1.32, 0.103, 1.104, 2.334, 0.067, 'glass:#4c4540')
    k.box(0, 0.358, 0.147, 1.119, 0.408, 0.152, oak)
    k.box(0, 2.583, 0.172, 1.084, 0.477, 0.145, oak)
    k.sign(0, 2.588, 0.259, 0.624, 0.289, 'Nº 13', dark, gilt)
    k.rod(0.382, 0.955, 0.262, 0.382, 1.368, 0.262, 0.026, 'metal:#e7c683')
    for (const y of [0.993, 1.33]) k.box(0.382, y, 0.195, 0.047, 0.047, 0.145, 'metal:#e7c683')
    for (const s of sides) {
      const span = w / 2 - 0.854
      gifts(k, s * (0.641 + span / 2), span)
      for (const u of [0.549, w / 2 - 0.106]) {
        k.box(s * u, 1.416, 0.183, 0.212, 2.832, 0.381, oak)
        k.box(s * u, 1.421, 0.384, 0.124, 2.838, 0.058, dark)
      }
    }
    return true
  },
} satisfies BuildingDetail
