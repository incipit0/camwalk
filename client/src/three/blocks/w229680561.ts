import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// E. S. Prior, 1887. Market Street and the narrow passage beside Holy Trinity.
// https://historicengland.org.uk/listing/the-list/list-entry/1126136
// https://www.htcambridge.org.uk/hmh-booking
// https://www.cambridge2000.com/cambridge2000/html/0008/P8152124.html
// https://stores.size.co.uk/united-kingdom/cambridge/24-market-street
const pale = '#d9cbb3'
const stone = '#bdae97'
const flint = 'flint:#ece1cf'
const lead = '#39373a'
const glass = 'leaded:#4e5661'
const iron = '#1c1b1e'
const orange = '#ff561b'
const logo = { font: 'Arial', weight: 900, tracking: -0.055, height: 1.12, border: false }
const sides = [-1, 1]

// Each side of the pointed opening rises from a vertical tangent at the jamb.
function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  t: number,
  trim: string,
  fill?: string
) {
  for (const s of sides) {
    let a = x + s * r,
      b = y
    for (let i = 1; i <= 9; i++) {
      const u = i / 9
      const c = x + s * r * (1 - u * u),
        d = y + h * u * (1.56 - 0.56 * u)
      if (fill) k.tri([x, y, z - 0.038], [a, b, z - 0.038], [c, d, z - 0.038], fill)
      k.box(
        (a + c) / 2,
        (b + d) / 2,
        z,
        Math.hypot(c - a, d - b) + t * 0.16,
        t,
        t * 1.25,
        trim,
        0,
        0,
        Math.atan2(d - b, c - a)
      )
      a = c
      b = d
    }
  }
}

function lights(k: Kit, low: number, oriel = false) {
  const r = oriel ? 0.574 : 0.765
  const top = 10.06
  k.box(0, (low + top) / 2, 0.055, 2 * r, top - low, 0.066, glass)
  arch(k, 0, top, 0.127, r, 0.93, 0.117, pale, glass)
  for (const s of sides) {
    k.box(s * r, (low + top) / 2, 0.116, 0.123, top - low, 0.168, pale)
    arch(k, (s * r) / 2, top, 0.16, r / 2, 0.214, 0.048, pale)
    k.rod(0, top, 0.154, s * r * 0.57, top + 0.64, 0.154, 0.032, pale)
  }
  k.box(0, (low + top) / 2, 0.149, 0.082, top - low, 0.108, pale)
  for (let y = low + 0.42; y < top; y += 0.457) k.box(0, y, 0.102, r * 2, 0.023, 0.02, lead)
  for (const y of [low, 8.09, ...(oriel ? [6.85] : [])]) k.box(0, y, 0.149, 2 * r + 0.129, 0.108, 0.14, pale)
}

function corner(k: Kit) {
  // The oriel turns through three glazed faces over the recessed hall entry.
  const octagon = (base: number, top: number, r: number, tint: string) => {
    const radius = r / Math.cos(Math.PI / 8)
    k.cyl(0, (base + top) / 2, 0, radius, radius, top - base, tint, 8, 0, Math.PI / 8)
  }
  octagon(0, 2.01, 1.18, stone)
  octagon(2, 2.16, 1.29, pale)
  octagon(2.16, 2.25, 1.38, stone)
  octagon(2.25, 2.36, 1.49, pale)
  octagon(2.36, 5.07, 1.475, flint)
  octagon(5.07, 5.24, 1.68, pale)
  octagon(5.24, 11.1, 1.54, stone)
  octagon(11.1, 11.2, 1.72, pale)
  octagon(11.2, 11.54, 1.695, lead)
  for (let i = 0; i < 3; i++)
    k.at(0, 0, 0, (-i * Math.PI) / 4, () => {
      k.at(0, 0, 1.54, 0, () => lights(k, 5.27, true))
      for (const s of sides) {
        k.box(s * 0.567, 3.71, 1.475, 0.121, 2.7, 0.09, pale)
        for (let j = 0; j < 5; j++) k.box(s * 0.477, 2.59 + j * 0.54, 1.476, 0.25, 0.203, 0.072, stone)
      }
    })
  k.at(0, 0, 0, -Math.PI / 2, () => {
    k.box(0, 1, 1.181, 1.018, 2, 0.072, '#4c3323')
    for (let i = -4; i <= 4; i++) k.box(i * 0.11, 0.855, 1.222, 0.098, 1.67, 0.023, '#694a32')
    k.sign(0, 1.864, 1.238, 1.048, 0.223, 'HENRY MARTYN HALL', iron, pale, 0, { border: false })
  })
  k.rod(0.67, 4.64, 1.46, 0.67, 4.64, 2.21, 0.024, lead)
  k.box(0.67, 4.407, 1.903, 0.03, 0.47, 0.563, lead)
  for (const s of sides)
    k.sign(0.67 + s * 0.019, 4.37, 1.903, 0.555, 0.335, 'HENRY MARTYN HALL', lead, pale, (s * Math.PI) / 2)
}

function panel(k: Kit, x: number, left: boolean) {
  arch(k, x, 2.45, 0.117, 0.602, 0.91, 0.123, pale)
  // Flushwork above each little rectangular shop window.
  for (let row = 0; row < 6; row++)
    for (let i = -2; i <= 2; i++) {
      if ((row + i) % 2 || Math.abs(i) > [2, 2, 2, 1, 1, 0][row]) continue
      k.box(x + i * 0.211, 2.474 + row * 0.149, 0.047, 0.21, 0.146, 0.087, pale)
    }
  for (const s of sides) k.box(x + s * 0.602, 1.56, 0.107, 0.151, 1.802, 0.203, pale)
  k.box(x, 0.705, 0.125, 1.381, 0.148, 0.285, stone)
  k.box(x, 2.3, 0.107, 1.156, 0.136, 0.182, pale)
  k.box(x, 1.486, 0.063, 1.056, 1.491, 0.114, iron)
  if (left) {
    k.sign(x, 2.005, 0.129, 0.588, 0.211, 'size?', iron, orange, 0, logo)
    for (const [i, label] of ['adidas    CONVERSE', 'NIKE       NB', 'carhartt    THE NORTH FACE'].entries())
      k.sign(x, 1.657 - 0.278 * i, 0.132, 0.875, 0.212, label, iron, '#f4f4ef', 0, {
        font: 'Arial',
        border: false,
        height: 0.56,
      })
  } else {
    k.box(x, 1.49, 0.132, 0.91, 1.314, 0.018, 'glass:#605649')
    k.box(x, 2.104, 0.158, 0.724, 0.029, 0.052, '!#ffefc4')
    mannequin(k, x, 0.876, '#263032', true)
  }
}

function mannequin(k: Kit, x: number, y: number, tint: string, jacket = false) {
  if (!jacket) {
    for (const s of sides) k.box(x + s * 0.108, y + 0.439, 0.148, 0.154, 0.869, 0.157, iron, 0, 0, s * 0.049)
    y += 0.854
    k.ball(x, y + 0.817, 0.145, 0.101, 0.146, 0.105, '#28252b')
    k.cyl(x, y + 0.672, 0.144, 0.066, 0.071, 0.162, iron)
  }
  k.cyl(x, y + 0.333, 0.16, 0.228, 0.192, 0.649, tint, 8)
  k.box(x, y + 0.335, 0.377, 0.022, 0.611, 0.019, iron)
  for (const s of sides) {
    k.rod(x + s * 0.206, y + 0.568, 0.182, x + s * 0.291, y + 0.044, 0.201, 0.089, tint)
    k.rod(x + s * 0.1, y + 0.676, 0.242, x, y + 0.408, 0.379, 0.026, iron)
    k.box(x + s * 0.141, y + 0.208, 0.341, 0.096, 0.024, 0.029, lead, 0, 0, s * 0.382)
  }
}

function trainers(k: Kit) {
  const colours = ['#efe8d5', '#8baabc', '#393630', '#b3875a', '#a95232', '#c4bdaf']
  for (const s of sides) k.box(-0.973 + s * 0.367, 1.165, 0.244, 0.028, 1.606, 0.042, lead)
  for (let j = 0; j < 5; j++) {
    const y = 0.68 + 0.314 * j
    k.box(-0.973, y, 0.193, 0.761, 0.026, 0.253, '#a2998b')
    for (const s of sides) {
      const x = -0.973 + s * 0.177
      const tint = colours[j + (s + 1) / 2]
      k.box(x, y + 0.039, 0.227, 0.292, 0.046, 0.138, pale)
      k.ball(x, y + 0.093, 0.229, 0.154, 0.063, 0.073, tint)
      k.box(x + 0.074, y + 0.133, 0.229, 0.128, 0.096, 0.126, tint)
      k.box(x + 0.02, y + 0.115, 0.305, 0.115, 0.021, 0.011, '#e7dbcd', 0, 0, 0.441)
    }
  }
}

function shop(k: Kit) {
  panel(k, -2.916, true)
  panel(k, 2.916, false)
  const spring = 1.643
  k.box(0, spring / 2, 0.04, 3.632, spring, 0.064, 'glass:#292627')
  arch(k, 0, spring, 0.117, 1.813, 1.694, 0.089, iron, 'glass:#292627')
  for (const [radius, rise, z, t, tint] of [
    [1.902, 1.78, 0.165, 0.124, stone],
    [2.008, 1.892, 0.224, 0.096, '#9a866d'],
    [2.122, 2.001, 0.267, 0.146, pale],
  ] as const) {
    arch(k, 0, spring, z, radius, rise, t, tint)
    for (const s of sides) k.box(s * radius, spring / 2, z, t, spring, t * 1.25, tint)
  }
  k.sign(0, 2.654, 0.135, 1.265, 0.486, 'size?', '#352f2c', orange, 0, logo)
  k.box(0, 0.101, 0.182, 1.13, 0.202, 0.37, lead)
  k.box(0, 1.29, 0.087, 1.029, 2.182, 0.018, 'glass:#544538')
  for (const s of sides) {
    k.box(1.18 * s, 0.203, 0.176, 1.296, 0.406, 0.353, stone)
    k.box(1.18 * s, 0.413, 0.218, 1.296, 0.047, 0.374, iron)
    k.box(0.528 * s, 1.326, 0.115, 0.035, 2.309, 0.059, iron)
    k.box(s * 0.84, 2.341, 0.129, 0.853, 0.033, 0.076, '!#ffe0a3')
  }
  trainers(k)
  mannequin(k, 0.898, 0.439, '#563742')
  mannequin(k, 1.497, 0.439, '#272932')
}

function elevation(k: Kit, w: number, h: number, front: boolean) {
  for (const y of [5.06, 6.542, 7.351, 9.49, 10.57]) k.box(0, y, 0.024, w, 0.138, 0.074, pale)
  k.box(0, h, 0.014, w, 0.176, front ? 0.098 : 0.283, stone)
  if (!front) return
  const rise = 2.93
  k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + rise, 0], flint)
  for (const s of sides) {
    // Close the high gable back into the surveyed roof where its edge falls to eaves level.
    const eave = (s * w) / 2
    k.tri([eave, h, 0], [0, h + rise, 0], [0, h + rise, -2.58], 'slate:#948e88')
    k.tri([eave, h, 0], [0, h + rise, -2.58], [eave * 0.91, h, -2.58], 'slate:#948e88')
    k.tri([eave * 0.91, h, -2.58], [0, h + rise, -2.58], [0, h, -2.58], 'slate:#948e88')
    k.box(
      (s * w) / 4,
      h + rise / 2,
      0.016,
      Math.hypot(w / 2, rise) + 0.092,
      0.159,
      0.394,
      pale,
      0,
      0,
      -s * Math.atan2(rise, w / 2)
    )
  }
  k.box(0, h + 0.66, 0.034, w * 0.78, 0.134, 0.078, pale)
  k.at(0.934, 0, 0, 0, () => {
    for (const s of sides) k.box(s * 0.765, 6.16, 0.086, 0.121, 2.21, 0.138, pale)
    lights(k, 7.326)
    shop(k)
    // Sloping weathering from the oriel down to the oxidised copper hopper.
    k.box(-0.114, 4.118, 0.124, 7.46, 0.116, 0.366, '#918d7b')
    k.tri([-3.82, 4.17, 0.282], [-3.82, 4.911, 0.068], [3.58, 4.17, 0.282], '#8c897c')
    k.cyl(2.963, 6.013, 0.243, 0.066, 0.066, 4.441, 'metal:#5d8982')
    k.cyl(2.963, 8.343, 0.238, 0.233, 0.103, 0.352, 'metal:#668c87', 6)
    k.box(2.956, 4.081, 0.636, 0.076, 0.411, 0.743, iron)
    for (const s of sides)
      k.sign(2.956 + s * 0.045, 4.081, 0.636, 0.676, 0.312, 'size?', iron, orange, (s * Math.PI) / 2, logo)
  })
  k.at(-3.721, 0, -1.114, 0, () => corner(k))
}

export default {
  id: 'w229680561',
  name: 'Henry Martyn Hall & size?',
  aliases: ['Henry Martyn Hall', 'size?', '24 Market Street'],
  view: [171.32, -230.52, 170.15, -218.85, 5.14],
  wall: flint,
  roof: 'slate:#948e88',
  facade(k, { w, h, z, x }) {
    if (z < -216) elevation(k, w, h, true)
    else if (x > 175 && w > 19) {
      elevation(k, w, h, false)
      for (let i = 0; i < 5; i++) {
        const u = w / 2 - 4.148 - i * 3.644
        k.at(u, 0, 0, 0, () => lights(k, 7.35))
        k.cyl(u - 1.799, h / 2, 0.165, 0.056, 0.056, h, lead)
      }
      const door = w / 2 - 4.148
      arch(k, door, 4.863, 0.144, 0.893, 1.143, 0.147, pale, stone)
      k.box(door, 2.457, 0.063, 1.796, 4.883, 0.118, stone)
      k.box(door, 1.274, 0.149, 1.465, 2.537, 0.081, '#432f24')
    } else if (z > -199) {
      elevation(k, w, h, false)
      k.at(0, 0, 0, 0, () => lights(k, 6.54))
    }
    return true
  },
} satisfies BuildingDetail
