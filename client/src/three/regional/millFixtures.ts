import { rng } from '../../art/pixel'
import { bicycle } from '../furniture'
import type { Kit } from '../kit'
import { spray } from '../XuGarden'
import { bin, lamp, planter } from './millStreet'

const steel = 'metal:#888d87',
  iron = 'metal:#343b3a',
  glass = 'plateGlass:#c3dad6'
const pi = Math.PI

// The shelter is three panes long with an open kerb side, narrow red
// seat, green fascia and cantilevered roof. Listing dates are not dates
// of photography. Estimate the depth, post spacings and timetable graphics.
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
// https://www.zoopla.co.uk/to-rent/details/66706404/
// Both platforms are mapped as sheltered. Only n533791373 has a bench
// and bin. The narrower shelter on n533791299 is an estimate.
function shelter(k: Kit, seated: boolean) {
  const n = seated ? 3 : 2,
    width = n * 1.377
  for (let i = 0; i <= n; i++) {
    const x = (i * width) / n - width / 2
    k.box(x, 1.194, 0, 0.068, 2.395, 0.084, steel)
    k.box(x, 0.128, 0, 0.101, 0.26, 0.12, iron)
    k.rod(x, 2.034, 0, x, 2.34, 0.782, 0.027, steel)
    if (!i) continue
    k.box(x - 0.689, 1.214, 0, 1.312, 1.93, 0.013, glass)
    k.box(x - 0.689, 1.082, 0, 1.314, 0.055, 0.028, '#cfcec0')
  }
  for (const y of [0.232, 2.199]) k.box(0, y, 0, width, 0.053, 0.066, steel)
  k.box(0, 2.339, 0.524, width + 0.13, 0.062, 1.43, 'metal:#7f8c87')
  k.box(0, 2.366, 1.242, width + 0.19, 0.148, 0.074, 'metal:#204d42')
  k.box(0, 2.366, -0.189, width + 0.19, 0.148, 0.074, 'metal:#204d42')
  k.box(0, 2.298, 0.38, width * 0.58, 0.028, 0.087, '!#f4f1de')
  k.sign(0, 2.367, 1.286, 1.576, 0.136, 'Covent Garden', '#204d42', '#f6f5e9', 0, {
    font: 'Arial',
    weight: 550,
  })
  const panel = width / 2 - 0.448
  k.box(panel, 1.502, 0.053, 0.48, 0.672, 0.041, steel)
  k.box(panel, 1.502, 0.078, 0.423, 0.618, 0.018, '#f5eedc')
  for (let i = 0; i < 9; i++)
    k.box(panel, 1.757 - i * 0.061, 0.091, 0.367, i % 3 ? 0.009 : 0.025, 0.007, i % 3 ? '#898781' : '#437873')
  if (!seated) return
  k.box(0, 0.54, 0.24, 1.88, 0.077, 0.299, 'metal:#ab4734')
  for (const s of [-1, 1]) {
    k.box(s * 0.73, 0.246, 0.225, 0.075, 0.529, 0.134, steel)
    k.box(s * 0.73, 0.06, 0.225, 0.129, 0.109, 0.187, iron)
  }
}

function stopFlag(k: Kit) {
  k.cyl(0, 1.424, 0, 0.039, 0.046, 2.85, steel, 8)
  k.box(0, 2.653, 0.279, 0.055, 0.444, 0.622, '#eee8d5')
  for (const s of [-1, 1]) {
    k.sign(s * 0.033, 2.726, 0.279, 0.561, 0.23, 'BUS STOP', '#244536', '#fdf5d7', (s * pi) / 2, {
      font: 'Arial',
    })
    k.sign(s * 0.033, 2.527, 0.279, 0.561, 0.136, 'Covent Garden', '#eee8d5', '#313b32', (s * pi) / 2, {
      font: 'Arial',
    })
  }
  k.box(0, 1.42, 0.068, 0.219, 0.64, 0.07, '#ebead3')
  k.box(0, 1.669, 0.108, 0.201, 0.077, 0.014, '#3e7869')
}

// EIIR pillar n449846724, outside No. 34. The collection notice is
// represented by its frame, without inventing service times.
// https://www.zoopla.co.uk/to-rent/details/65290219/
export function letterBox(k: Kit, cipher = true) {
  const red = 'metal:#ae3026'
  k.cyl(0, 0.177, 0, 0.242, 0.257, 0.359, iron, 18)
  k.cyl(0, 0.811, 0, 0.233, 0.233, 0.982, red, 18)
  for (const y of [0.367, 1.193, 1.277]) k.cyl(0, y, 0, 0.248, 0.248, 0.034, red, 18)
  k.cyl(0, 1.322, 0, 0.251, 0.286, 0.082, red, 18)
  k.cyl(0, 1.385, 0, 0.049, 0.25, 0.06, red, 18)
  k.box(0, 1.073, 0.226, 0.26, 0.071, 0.043, '#241d1a')
  k.box(0, 1.132, 0.227, 0.29, 0.037, 0.096, red)
  k.box(0, 0.863, 0.231, 0.151, 0.201, 0.021, '#eadbba')
  for (let i = 0; i < 5; i++) k.box(0, 0.918 - i * 0.028, 0.243, 0.115, 0.007, 0.003, '#685b53')
  if (cipher) k.sign(0, 0.608, 0.237, 0.141, 0.086, 'E Ⅱ R', '#ad3026', '#df9175', 0, { height: 0.811 })
}

function hoop(k: Kit) {
  for (const s of [-1, 1]) {
    k.cyl(s * 0.414, 0.316, 0, 0.025, 0.025, 0.671, iron, 8)
    k.rod(s * 0.414, 0.648, 0, s * 0.328, 0.746, 0, 0.025, iron)
  }
  k.rod(-0.339, 0.746, 0, 0.339, 0.746, 0, 0.025, iron)
}

// Local +X follows the street from Guest to Mackenzie. The narrow platform
// is set close to the kerb. Leave the building side open on both pavements.
export function busStops(k: Kit) {
  k.at(29.16, 0.014, 4.984, pi, () => shelter(k, true))
  k.at(31.65, 0.014, 4.901, pi, () => stopFlag(k))
  k.at(26.382, 0.014, 4.48, 0, () => bin(k))
  k.at(25.811, 0.014, 4.049, 0, () => lamp(k))
  k.at(26.13, 0.014, 7.55, pi, () => letterBox(k))
  k.at(30.83, 0.014, -3.251, 0, () => shelter(k, false))
  k.at(29.211, 0.014, -3.245, 0, () => stopFlag(k))
  // The single bicycle outside Nip In and the mapped pair of hoops
  // (n9856902391) are parallel and perpendicular to the kerb respectively.
  // https://www.onthemarket.com/details/16528440/
  k.at(14.13, 0.014, 7.68, 0, () => hoop(k))
  k.at(14.18, 0.014, 7.526, pi / 2, () => bicycle(k, '#546e7f', false))
  for (const x of [36.85, 38.16]) k.at(x, 0.014, 8.625, pi / 2, () => hoop(k))
  k.at(37.01, 0.014, 8.614, 0, () => bicycle(k, '#923e31', true))
  k.at(44.55, 0.014, 5.082, 0, () => lamp(k))
}

// Paired heads visible in the 2019 Co-op site photograph. Static heads,
// push-button units and tactile approaches represent the mapped crossing.
// https://capturingcambridge.org/mill-road-area/mill-road/44amillroad/
function signal(k: Kit) {
  k.cyl(0, 1.763, 0, 0.045, 0.063, 3.556, iron)
  k.box(0, 2.867, 0.057, 0.42, 1.126, 0.119, '#c2c4b6')
  k.box(0, 2.867, 0.148, 0.373, 1.087, 0.171, '#1f2828')
  for (let i = 0; i < 3; i++) {
    const y = 3.218 - i * 0.35
    k.cyl(0, y, 0.236, 0.129, 0.129, 0.034, i === 2 ? '!#60d497' : i ? '#664b25' : '#622b26', 16, pi / 2)
    k.box(0, y + 0.139, 0.297, 0.295, 0.023, 0.199, iron, 0.116)
    for (const s of [-1, 1]) k.box(s * 0.145, y + 0.052, 0.296, 0.016, 0.178, 0.19, iron)
  }
}
export function signals(k: Kit, x: number) {
  for (const side of [-1, 1]) {
    for (const s of [-1, 1]) {
      k.at(x + s * 1.654, 0.014, side * 3.327, (s * pi) / 2, () => signal(k))
      if (s === side) {
        k.at(x + s * 1.654, 0.014, side * 3.327, side < 0 ? 0 : pi, () => {
          k.box(0, 1.131, 0.092, 0.179, 0.349, 0.143, '#dbac35')
          k.box(0, 1.136, 0.167, 0.138, 0.294, 0.031, iron)
          k.cyl(0, 1.067, 0.19, 0.045, 0.045, 0.024, steel, 12, pi / 2)
          k.box(0, 1.219, 0.188, 0.083, 0.036, 0.014, '#a43e32')
        })
      }
    }
  }
}

// Branch cards use the existing garden texture. The clipped head of each
// lime has a few stout, sawn-back limbs with upright shoots.
export function lime(k: Kit, x: number, z: number, seed: number) {
  const r = rng(seed)
  const leaves = ['#b8c688', '#92ab79', '#aaba7f', '#cee092', '#a7b38e']
  const h = 2.92 + r(0.74)
  k.cyl(x, h / 2, z, 0.116, 0.185, h, '#685949', 9)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + seed,
      u = x + Math.cos(a) * (0.51 + r(0.61)),
      v = z + Math.sin(a) * (0.51 + r(0.61)),
      y = h + 0.4 + r(1.26)
    k.rod(x, h - 0.598, z, u, y, v, 0.081, '#594b3e', 7)
    k.ball(u, y, v, 0.152, 0.19, 0.148, '#685749')
    for (const side of [-1, 1]) {
      const top = y + 0.53 + r(0.695)
      k.rod(u, y, v, u + 0.289 * side, top, v - 0.084, 0.03, '#634f3e', 6)
      spray(k, r, [u + 0.289 * side, top - 0.68, v], 1.67, leaves, 13)
    }
  }
}

// The divided mouth of Mackenzie Road and the contraflow plate on Covent
// Garden. The position of the splitter, planting and post heights are
// estimated from the illustrated survey and the photograph of No. 44A.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=11
export function junctionFurniture(k: Kit) {
  const blue = '#255388',
    white = '#f5f3e6'
  k.at(2.683, 0, -6.943, -0.193, () => {
    k.box(0, 0.021, 0, 1.001, 0.085, 3.913, 'flags:#b3aea3')
    for (const s of [-1, 1]) k.cyl(0, 0.021, s * 1.955, 0.5, 0.5, 0.085, 'flags:#b3aea3', 12)
    k.at(0, 0.06, -0.12, 0, () => planter(k, 0.435))
    k.cyl(0, 1.44, 1.492, 0.042, 0.051, 2.908, steel)
    k.cyl(0, 2.714, 1.555, 0.339, 0.339, 0.056, white, 24, pi / 2)
    k.cyl(0, 2.714, 1.585, 0.315, 0.315, 0.014, '#bd3127', 24, pi / 2)
    k.box(0, 2.714, 1.599, 0.493, 0.111, 0.025, white)
    k.cyl(0, 1.456, 1.535, 0.213, 0.213, 0.048, blue, 16, pi / 2)
    k.sign(0, 1.456, 1.565, 0.287, 0.289, '↙', blue, white, 0, { height: 1 })
  })
  k.at(6.599, 0, 9.947, pi - 0.125, () => {
    k.cyl(0, 1.535, 0, 0.036, 0.043, 3.091, steel)
    k.box(0, 2.69, 0.059, 0.792, 0.567, 0.043, white)
    k.box(0, 2.69, 0.085, 0.761, 0.535, 0.016, blue)
    k.sign(-0.18, 2.69, 0.1, 0.282, 0.45, '↑', blue, white, 0, { height: 1 })
    k.sign(0.18, 2.578, 0.1, 0.206, 0.22, '↓', blue, white, 0, { height: 1 })
    k.box(0, 2.69, 0.097, 0.016, 0.53, 0.01, white)
    for (const s of [-1, 1]) {
      k.cyl(0.18 + s * 0.069, 2.814, 0.103, 0.053, 0.053, 0.012, white, 10, pi / 2)
      k.cyl(0.18 + s * 0.069, 2.814, 0.115, 0.038, 0.038, 0.016, blue, 10, pi / 2)
      k.rod(0.18 + s * 0.069, 2.814, 0.128, 0.18 + s * 0.029, 2.89, 0.128, 0.009, white)
    }
  })
  // Wall loops at the former pawnbroker's (n9856902389).
  for (const x of [37.12, 37.7, 38.28]) {
    for (const y of [0.439, 0.768]) k.rod(x, y, 7.679, x, y, 7.171, 0.021, steel)
    k.rod(x, 0.42, 7.171, x, 0.787, 7.171, 0.021, steel)
  }
}

// n6330816852 has capacity for four cycles. Keep the full service drive
// between the two iron fences. The gate lodge is further up the drive.
// https://millroadcemetery.org.uk/how-to-get-here/
export function cemeteryEntrance(k: Kit) {
  k.at(18.991, 0.014, -3.424, pi, () => lamp(k))
  for (const x of [20.92, 21.7]) k.at(x, 0.014, -5.795, pi, () => bin(k))
  lime(k, 21.335, -8.626, 144)
  lime(k, 27.472, -8.455, 239)
  k.at(27.515, 0.014, -5.12, pi, () => bin(k))
  for (const x of [27.34, 28.094]) k.at(x, 0.014, -6.332, pi / 2, () => hoop(k))
  k.at(27.468, 0.014, -6.317, 0, () => bicycle(k, '#366358', false))
  k.at(24.726, 0, -7.616, 0.169, () => {
    for (const side of [-1, 1]) {
      const x = side * 2.095
      k.box(x, 0.083, -0.143, 0.168, 0.23, 4.719, 'stock:#a89875')
      for (let i = 0; i <= 24; i++) {
        const z = 2.178 - i * 0.194,
          post = i % 8 === 0
        const r = post ? 0.039 : 0.013
        k.cyl(x, 0.742, z, r, r, 1.166, iron, 6)
        k.cyl(x, 1.354, z, 0.002, r + 0.016, 0.122, iron, 6)
      }
      for (const y of [0.37, 1.166]) k.box(x, y, -0.147, 0.045, 0.034, 4.728, iron)
    }
  })
}
