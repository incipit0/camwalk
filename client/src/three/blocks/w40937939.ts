import { buildingLevel, wallFooting } from '../foundations'
import { terrain, type Kit } from '../kit'
import { streetThreshold } from '../coreFrontage'
import type { BuildingDetail, Elevation } from './types'

// 10 Downing Street. The glass and patinated panels form tall individual bays.
// https://greatercambridgeplanning.org/media/1v1i0wsz/lion-yard-and-the-grand-arcade.pdf#page=2
// https://greatercambridgeplanning.org/media/1546/historic-core-appraisal-2016-st-andrews-street.pdf#page=2
// https://historicengland.org.uk/images-books/photos/item/DP530833
// https://historicengland.org.uk/images-books/photos/item/DP530836
// https://historicengland.org.uk/images-books/photos/item/DP530840
const id = 'w40937939'
const stone = 'plaster:#e0cbaa'
const limestone = 'plaster:#ecd8b7'
const joint = '#aa9678'
const frame = 'metal:#353d3c'
const alloy = 'metal:#b2aea0'
const patina = ['metal:#596664', 'metal:#677472', 'metal:#5f6e6d', 'metal:#576563']
const sides = [-1, 1]

// Draw the older mixed-case inscription directly on the ashlar, including
// the long descender on the J. Coordinates in tenths of a capital height.
const letters = [
  [0, -2, 1, -2, 1.8, -1.3, 2, 0, 2, 10],
  [
    7, 7, 5.5, 6.7, 4.4, 5.6, 4, 4.3, 4, 2.7, 4.5, 1.2, 5.7, 0.2, 7, 0, 8.4, 0.3, 9.5, 1.3, 10, 2.6, 10, 4.4,
    9.5, 5.7, 8.4, 6.7, 7, 7,
  ],
  [12, 10, 12, 0],
  [12, 5, 13.5, 6.6, 15, 7, 16.4, 6.5, 17, 5.2, 17, 0],
  [19.4, 7, 19.4, 0],
  [19.4, 5, 21, 6.6, 22.4, 7, 23.8, 6.5, 24.4, 5.2, 24.4, 0],
  [30.5, 10, 30.5, 0, 36, 0],
  [
    42.8, 1, 41.1, 0.1, 39.7, 0, 38.1, 0.6, 37.1, 2.1, 37, 4.3, 37.5, 5.7, 38.5, 6.7, 40, 7, 41.3, 6.7, 42.3,
    5.7, 42.7, 3.8, 37, 3.8,
  ],
  [44, 7, 46.6, 0, 49.2, 6.7, 51.8, 0, 54.4, 7],
  [56.1, 7, 56.1, 0],
  [56.1, 9.8, 56.1, 8.9],
  [
    62.7, 6.3, 61.1, 7, 59.7, 6.9, 58.7, 6.2, 58.6, 5.1, 59.3, 4.3, 62, 2.8, 62.7, 1.9, 62.5, 0.9, 61.6, 0.2,
    60.2, 0, 58.4, 0.8,
  ],
]

function inscription(k: Kit, x: number, y: number, z: number, width: number, lit = false) {
  const scale = width / 63
  for (const path of letters) {
    for (let i = 2; i < path.length; i += 2) {
      const dx = path[i] - path[i - 2]
      const dy = path[i + 1] - path[i - 1]
      const u = x + (path[i] - dx / 2 - 31.5) * scale
      const v = y + (path[i + 1] - dy / 2 - 5) * scale
      const angle = Math.atan2(dy, dx)
      const length = (Math.hypot(dx, dy) + 0.37) * scale
      if (!lit) k.box(u, v - 0.19 * scale, z, length, 1.27 * scale, 0.019, '#fff0cf', 0, 0, angle)
      k.box(u, v, z + 0.012, length, 1.19 * scale, 0.02, lit ? '!#fff9ea' : '#705b42', 0, 0, angle)
    }
  }
}

function leaves(k: Kit, w: number, h: number) {
  const step = w / 6
  k.box(0, h / 2, 0.127, w, h, 0.065, 'shopWindow:#f2ede3')
  for (let i = -3; i <= 3; i++) {
    const x = i * step
    k.box(x, h / 2, 0.209, 0.075, h, 0.122, alloy)
    if (i === 3) break
    for (const y of [0.92, 1.51]) k.box(x + step / 2, y, 0.182, step, 0.044, 0.016, '#d9e3de')
    k.box(x + step / 2, 0.124, 0.193, step, 0.192, 0.037, alloy)
  }
  for (const x of [-step * 2, 0, step * 2]) {
    for (const s of sides) {
      const u = x + s * 0.148
      k.rod(u, 0.71, 0.353, u, 1.5, 0.353, 0.029, alloy)
      for (const y of [0.78, 1.43]) k.rod(u, y, 0.174, u, y, 0.353, 0.022, alloy)
    }
  }
  const footing = k.scope === 'district' ? 0.12 : 0
  k.box(0, 0.038 - footing / 2, 0.408, w, 0.076 + footing, 0.818, frame)
}

function doors(k: Kit, w: number, step: number) {
  k.at(0, step, 0, 0, () => leaves(k, w, 2.76 - step))
  k.box(0, 3.438, 0.238, w, 1.38, 0.358, frame)
  inscription(k, 0, 3.41, 0.43, 4.09, true)
  k.box(0, 4.123, 0.827, w + 0.29, 0.122, 1.66, 'metal:#8a9a92')
  k.box(0, 4.143, 1.674, w + 0.32, 0.183, 0.094, frame)
  for (let i = -2; i <= 2; i++) {
    const x = i * w * 0.231
    k.rod(x, 4.103, 1.543, x, 5.45, 0.19, 0.026, alloy)
    k.box(x, 4.032, 0.875, 0.064, 0.123, 1.62, frame)
    k.cyl(x, 3.963, 1.214, 0.063, 0.063, 0.023, '!#fff4d0')
  }
}

function display(k: Kit, w: number, index: number, step = 0) {
  k.box(0, 2.119 + step / 2, 0.091, w, 3.862 - step, 0.079, 'shopWindow:#fff5ec')
  const footing = k.scope === 'district' ? 0.16 : 0
  k.box(0, step + 0.147 - footing / 2, 0.152, w, 0.294 + footing, 0.321, 'metal:#565858')
  k.box(0, step + 0.32, 0.173, w, 0.062, 0.273, alloy)
  for (const s of sides) {
    k.box((s * w) / 6, 2.19 + step / 2, 0.146, 0.032, 3.73 - step, 0.037, frame)
    k.box(s * (w / 2 - 0.045), 2.09 + step / 2, 0.154, 0.095, 4.172 - step, 0.31, frame)
  }
  k.box(0, 3.958, 0.169, w, 0.074, 0.121, '!#ffe7ba')
  k.box(0, 4.041, 0.171, w, 0.127, 0.259, frame)
  if (index % 3 === 0) {
    const x = w / 3
    k.box(x, 2.154, 0.171, 1.27, 2.155, 0.041, '#b63732')
    k.sign(x, 2.285, 0.199, 1.203, 0.544, 'Clearance', '#b63732', '#fff8eb')
    for (const s of sides) k.rod(x + s * 0.507, 3.23, 0.17, x + s * 0.507, 3.98, 0.17, 0.009, alloy)
  }
}

function bay(k: Kit, pitch: number, i: number, entrance: boolean, high: boolean, floor: number) {
  const w = pitch - 0.87
  const top = high ? 17.85 : 14.34
  k.box(0, top / 2, 0.053, w + 0.208, top, 0.103, frame)
  for (const s of sides) {
    k.box(s * (w / 2 + 0.069), top / 2, 0.169, 0.138, top, 0.364, limestone)
    k.box(s * (w / 2 - 0.036), top / 2, 0.145, 0.075, top, 0.203, frame)
  }
  // The street rises over a metre above the service-side datum. Bring
  // both shopfronts up to the next transom, below the unaltered upper bays.
  const lift = k.scope === 'district' ? 5.54 - 4.18 : 0
  k.at(0, lift, 0, 0, () => {
    if (entrance) doors(k, w, floor - lift)
    else display(k, w, i, floor - lift)
  })
  const bottom = 4.1 + lift
  const height = top - bottom
  const panes = 4
  const spacing = (w - 0.16) / panes
  for (let n = 0; n < panes; n++) {
    const x = (n - 1.5) * spacing
    const glazed = entrance || n === (i % 2 ? 0 : 3)
    if (glazed) {
      k.box(x, bottom + height / 2, 0.12, spacing - 0.039, height - 0.085, 0.051, 'glass:#667880')
    } else {
      for (let row = 0; row < 5; row++) {
        k.box(
          x,
          bottom + ((row + 0.5) * height) / 5,
          0.137,
          spacing - 0.023,
          height / 5 - 0.032,
          0.073,
          patina[(row + i + 2 * n) % 4]
        )
      }
    }
    if (n) k.box(x - spacing / 2, bottom + height / 2, 0.161, 0.056, height, 0.161, frame)
  }
  for (const y of [4.18, 5.54, 9.95, 14.27, top]) {
    if (y < bottom || (y >= top - 0.2 && y !== top)) continue
    k.box(0, y, 0.168, w, 0.149, 0.202, frame)
    k.box(0, y + 0.074, 0.207, w, 0.031, 0.158, 'metal:#919188')
  }
  k.box(0, top + 0.103, 0.164, w + 0.334, 0.148, 0.388, limestone)
}

function frontage(k: Kit, face: Elevation, count: number, entry: number) {
  const pitch = (face.w - 0.42) / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 - count / 2) * pitch
    const floor = streetThreshold(k, id, face, x, 0.408)
    k.at(x, 0, 0, 0, () => bay(k, pitch, i, i === entry, i === entry || (i > 0 && i < count - 1), floor))
  }
}

// At the bend the stair descends towards Downing Street behind a full
// curtain wall. All the interior silhouettes share the reflective finish,
// so the reflected street continues across the flight under the mullions.
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=52.2033523%2C0.1223337&heading=330.24&pitch=-10&fov=84
function curtain(k: Kit, w: number, top: number, stair = false, foot = 0) {
  const base = 0.45
  const height = top - base
  const panes = Math.round(w / 1.246)
  const lift = height / (stair ? 3 : 4)
  k.box(0, (base + foot) / 2, 0.087, w, base - foot, 0.211, 'plaster:#bdbcb5')
  k.box(0, base + height / 2, 0.067, w, height, 0.073, 'glass:#47736b')
  if (stair) {
    const run = w - 2.64
    const count = 22
    const slope = -Math.atan2(lift, run)
    for (let j = 0; j < 3; j++) {
      const mid = base + (j + 0.5) * lift
      const span = Math.hypot(run, lift)
      k.box(0, mid - 0.079, 0.12, span, 0.284, 0.026, 'glass:#253f39', 0, 0, slope)
      for (let n = 0; n < count; n++) {
        const t = (n + 0.5) / count - 0.5
        k.box(run * t, mid - lift * t + 0.054, 0.132, run / count, 0.103, 0.024, 'glass:#96afa1')
      }
      if (j === 2) continue
      k.box(0, mid + 0.998, 0.131, span, 0.049, 0.026, 'glass:#bec7b8', 0, 0, slope)
      for (let i = -3; i <= 3; i++)
        k.box((run * i) / 6, mid - (lift * i) / 6 + 0.525, 0.119, 0.046, 0.977, 0.021, 'glass:#405451')
      for (const s of sides)
        k.box(s * (w / 2 - 0.66), mid + lift / 2, 0.13, 1.32, 0.204, 0.038, 'glass:#687d73')
    }
  }
  for (let i = 0; i <= panes; i++)
    k.box((i / panes - 0.5) * w, base + height / 2, 0.165, 0.067, height, 0.149, frame)
  for (let i = 0; i <= Math.round((2 * height) / lift); i++)
    k.box(0, base + (i * lift) / 2, 0.166, w + 0.061, i % 2 ? 0.049 : 0.081, 0.108, frame)
}

function west(k: Kit, w: number) {
  // Keep the carved name, the Downing Street corner pane and the short
  // service return clear of the stair. Local +x runs towards Downing.
  inscription(k, 0, 12.93, 0.05, 11.74)
  const start = -w / 2 + 0.513
  const stair = 10.084
  k.at(start + stair / 2, 0, 0, 0, () => curtain(k, stair, 11.571, true))
  const x = w / 2 - 1.96
  const left = start + stair + 0.046
  const right = x - 1.41
  k.box((left + w / 2 - 0.493) / 2, 2.626, 0.071, w / 2 - left - 0.493, 5.252, 0.145, frame)
  k.box(x, 2.537, 0.147, 2.819, 5.074, 0.084, 'glass:#4c626a')
  k.box(x, 2.539, 0.202, 0.089, 5.078, 0.108, alloy)
  for (const y of [1.68, 3.37]) k.box(x, y, 0.211, 2.819, 0.076, 0.074, frame)
  for (let y = 0.148; y < 5.17; y += 0.182)
    k.box((left + right) / 2, y, 0.147, right - left, 0.163, 0.087, 'metal:#596367', -0.19)
  k.box((left + w / 2 - 0.372) / 2, 5.34, 0.166, w / 2 - left - 0.372, 0.21, 0.413, limestone)
}

function services(k: Kit, face: Elevation) {
  const { a, b, w } = face
  // The loading end falls 3.5 m below the shop datum. Extend the precast
  // panels to the wall footing. Only the skirting and louvre follow the kerb.
  const foot = k.scope === 'district' ? wallFooting(a, b, buildingLevel(id), 0) : 0
  // The single narrow curtain divides the plain lower wall. The large
  // upper windows are towards the loading bay, visible in reverse at m19.
  const pitch = (w - 0.924) / 5
  const centre = 1.5 * pitch
  const width = 2.496
  k.at(centre, 0, 0, 0, () => curtain(k, width, 16.689, false, foot))
  for (const s of sides) {
    const edge = centre + (s * width) / 2
    const m = (edge + (s * w) / 2) / 2
    const length = w / 2 - edge * s
    const mid = 1.414 + foot / 2
    k.box(m, mid, 0.037, length, 2.828 - foot, 0.094, 'plaster:#cdcfc9')
    const n = Math.ceil(length / 3.662)
    if (foot) {
      // One piece per panel, set 206 mm above the 69 mm strip of flags.
      terrain(k, () => {
        for (let i = 0; i < n; i++)
          k.box(edge + (s * length * (i + 0.5)) / n, 0.115, 0.081, length / n, 0.32, 0.069, 'plaster:#92928c')
      })
    } else k.box(m, 0.103, 0.081, length, 0.206, 0.069, 'plaster:#92928c')
    k.box(m, 2.828, 0.073, length, 0.082, 0.131, 'metal:#c1c0b2')
    for (let y = 1.414; y > foot; y -= 1.414) k.box(m, y, 0.084, length, 0.014, 0.009, 'metal:#938d86')
    for (let i = 1; i < n; i++)
      k.box(edge + (s * length * i) / n, mid, 0.085, 0.011, 2.827 - foot, 0.008, 'metal:#938d86')
  }
  k.at(-pitch, streetThreshold(k, id, face, -pitch, 0.146), 0, 0, () => {
    k.box(0, 1.521, 0.106, 2.436, 1.821, 0.033, frame)
    for (let i = 0; i < 34; i++) k.box(0, 0.693 + i * 0.05, 0.139, 2.326, 0.033, 0.067, 'metal:#646967', -0.233)
    k.box(0, 1.521, 0.146, 0.054, 1.821, 0.112, frame)
  })
  for (const x of [-2 * pitch, -pitch]) {
    k.box(x, 10.41, 0.044, 4.145, 12.658, 0.083, 'glass:#65847d')
    for (const y of [4.16, 8.31, 12.54, 16.68]) k.box(x, y, 0.111, 4.228, 0.125, 0.161, frame)
    for (const s of [-2, -1, 0, 1, 2]) k.box(x + s * 1.036, 10.41, 0.106, 0.071, 12.658, 0.133, frame)
  }
}

export default {
  id,
  name: 'John Lewis & Partners',
  view: [338, 91, 352, 68, 8.3],
  wall: stone,
  roof: 'metal:#918e84',
  facade(k, face) {
    const { w, h, x, z } = face
    const downing = w > 48
    const east = x > 387 && w > 27
    const corner = x > 380 && z > 46
    const service = x < 333 && z > 40
    if (!downing && !east && !corner && !service) return true
    if (!service || w < 20) k.box(0, 0.188, 0.032, w, 0.376, 0.106, 'plaster:#8a8176')
    for (let y = 0.808; y < h - 0.1; y += 0.808) k.box(0, y, 0.012, w, 0.017, 0.021, joint)
    const blocks = Math.round(w / 2.286)
    for (let i = 1; i < blocks; i++) k.box((i / blocks - 0.5) * w, h / 2, 0.011, 0.016, h, 0.018, joint)
    k.box(0, h - 0.314, 0.037, w, 0.091, 0.157, frame)
    k.box(0, h - 0.132, 0.073, w + 0.165, 0.247, 0.246, limestone)
    k.box(0, h + 0.034, 0.013, w + 0.222, 0.081, 0.429, 'metal:#777670')
    if (downing) frontage(k, face, 7, 2)
    else if (east) frontage(k, face, 4, 2)
    else if (corner) {
      k.at(0, streetThreshold(k, id, face, 0, 0.408), 0, 0, () => display(k, w - 0.24, 0))
      if (w > 10) inscription(k, 0, 10.59, 0.05, 8.83)
    } else if (w < 20) west(k, w)
    else services(k, face)
    return true
  },
} satisfies BuildingDetail
