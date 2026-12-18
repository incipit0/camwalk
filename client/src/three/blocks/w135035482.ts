import type { Kit } from '../kit'
import { ivory, sans } from '../regional/millCoopShops'
import { vinyl } from '../regional/millLettering'
import { ellipse, panel, quad } from '../regional/millPanels'
import { black, glazedDoor, pendant, room, surround, windmillShop } from '../regional/millWindmillRow'
import type { BuildingDetail } from './types'

// The 15 May 2026 front-on and interior views show the sawtooth header
// course, chipped blue-grey lintels, two menu cases and paired doors.
// https://cambridgefoodies.me.uk/2026/05/15/big-grill-mediterranean-opens-on-mill-road/
// https://www.rightmove.co.uk/properties/773401063556017
// https://capturingcambridge.org/mill-road-area/mill-road/50-mill-road/
const navy = '#626b76',
  rim = '#79818e',
  red = 'brick:#ffd3b6'

function parapet(k: Kit, w: number) {
  const run = w - 0.38
  k.box(w / 2 - 0.192, 5.369, 0.011, 0.381, 3.626, 0.034, 'stock:#f4e5be')
  k.box(-0.19, 6.792, 0.018, run, 0.085, 0.102, red)
  // Sawtooth brick faces between two oversailing courses.
  const base = 6.8345,
    top = 6.9605
  for (let i = 0; i < 39; i++) {
    const a = (i * run) / 39 - w / 2,
      b = a + run / 39
    quad(k, [a, base, 0.016], [b, base, 0.084], [b, top, 0.084], [a, top, 0.016], 'brick:#ffceb1')
    quad(k, [b, base, 0.084], [b, base, 0.013], [b, top, 0.013], [b, top, 0.084], '#89503b')
  }
  k.box(-0.19, 7.012, 0.032, run, 0.103, 0.168, red)
  k.box(0, 7.154, 0.029, w, 0.092, 0.278, 'portland:#d0cbc1')
  for (let i = 1; i < 7; i++) panel(k, (i / 7 - 0.5) * w, 7.154, 0.172, 0.012, 0.091, '#746d61')
  // The letting photograph shows the white alarm below the two sashes.
  k.box(-0.146, 3.982, 0.048, 0.193, 0.287, 0.121, '#d7d6cb')
  panel(k, -0.146, 3.876, 0.115, 0.182, 0.057, '#81796d')
  panel(k, -0.146, 4.044, 0.115, 0.138, 0.034, '#aaa59a')
  // The rain pipe is just inside the passage on the eastern return.
  k.box(0.045 - w / 2, 3.091, -0.134, 0.152, 6.202, 0.095, '#514c47')
}

function sash(k: Kit, x: number) {
  panel(k, x, 4.562, 0.013, 1.294, 1.941, '#4a3933')
  panel(k, x, 4.553, 0.067, 1.166, 1.774, x < 0 ? 'glass:#b9c8d2' : 'glass:#9cb4bc')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.569, 4.555, 0.084, 0.063, 1.833, 0.092, '#e1e3de')
    panel(k, x + s * 0.52, 4.55, 0.084, 0.019, 1.72, '#758089')
  }
  for (const y of [3.689, 5.425]) panel(k, x, y, 0.086, 1.075, 0.063, '#dfded5')
  k.box(x, 4.568, 0.098, 1.087, 0.086, 0.076, ivory)
  panel(k, x, 4.498, 0.093, 1.08, 0.029, '#656162')
  k.box(x, 3.619, 0.076, 1.288, 0.077, 0.201, 'portland:#fff7e5')
  k.box(x, 5.649, 0.042, 1.596, 0.266, 0.136, 'portland:#f2f5f4')
  panel(k, x, 5.65, 0.117, 1.431, 0.159, '#b7d4e7')
  const motif = '#91adbe'
  k.tri([x - 0.026, 5.665, 0.125], [x, 5.715, 0.125], [x + 0.026, 5.665, 0.125], motif)
  panel(k, x, 5.623, 0.125, 0.029, 0.098, motif)
  for (const s of [-1, 1]) {
    k.tri([x, 5.591, 0.126], [x + s * 0.039, 5.667, 0.126], [x + s * 0.098, 5.667, 0.126], motif)
    k.tri([x + s * 0.049, 5.64, 0.127], [x + s * 0.098, 5.667, 0.127], [x + s * 0.112, 5.638, 0.127], motif)
    k.tri(
      [x + s * 0.076, 5.573, 0.124],
      [x + s * 0.228, 5.569, 0.124],
      [x + s * 0.163, 5.605, 0.124],
      '#cacac4'
    )
  }
}

function board(k: Kit, x: number) {
  k.box(x, 1.436, 0.251, 0.541, 0.761, 0.047, '#b7b8b9')
  panel(k, x, 1.436, 0.281, 0.498, 0.708, '#323239')
  for (let i = 0; i < 10; i++) {
    const y = 1.699 - i * 0.061
    panel(k, x - 0.088, y, 0.291, i % 3 === 0 ? 0.267 : 0.204, 0.015, i % 3 === 0 ? '#ffce8b' : '#b4b2a5')
    if (i % 2 === 0) {
      panel(k, x + 0.136, y - 0.011, 0.292, 0.173, 0.1, i % 4 === 0 ? '#ad633f' : '#c5985f')
      panel(k, x + 0.155, y - 0.033, 0.298, 0.123, 0.022, '#e7c6a5')
    }
  }
}

// Pale curved backs, oxblood seats and dark pedestal tables. The short
// depth of the window display leaves the existing pavement clear.
function seating(k: Kit, x: number) {
  for (const s of [-1, 1]) {
    const u = x + s * 0.424
    for (const d of [-1, 1]) {
      const a = u + d * 0.202,
        b = u + d * 0.163
      quad(
        k,
        [a - 0.016, 0.151, 0.156],
        [a + 0.016, 0.151, 0.156],
        [b + 0.023, 0.91, 0.174],
        [b - 0.023, 0.91, 0.174],
        '#cfb596'
      )
    }
    quad(
      k,
      [u - 0.193, 0.766, 0.167],
      [u + 0.191, 0.766, 0.167],
      [u + 0.223, 0.932, 0.16],
      [u - 0.224, 0.932, 0.16],
      '#d3bc9c'
    )
    panel(k, u, 0.514, 0.148, 0.394, 0.063, '#843838')
    panel(k, u, 0.461, 0.151, 0.387, 0.033, '#b69572')
  }
  k.box(x, 0.785, 0.118, 0.666, 0.043, 0.156, '#342c27')
  panel(k, x, 0.46, 0.15, 0.089, 0.619, black)
  panel(k, x, 0.172, 0.174, 0.38, 0.038, black)
  panel(k, x + 0.037, 0.869, 0.134, 0.075, 0.133, '#dac5a1')
  for (const dx of [-0.015, 0.012, 0.033]) panel(k, x + 0.037 + dx, 0.956, 0.138, 0.011, 0.069, '#d6d6c9')
  for (const p of [-0.355, 0, 0.355]) pendant(k, x + p, 2.112 + Math.abs(p) * 0.179)
}

const model: BuildingDetail = {
  id: 'w135035482',
  name: 'Rotana Big Grill',
  aliases: ['50 Mill Road', 'Big Grill'],
  view: [1222.05, 353.01, 1216.8, 360.65, 3.41],
  ...windmillShop([1219.6, 362.5], red, 7.193, (k, w) => {
    parapet(k, w)
    const pier = 0.665,
      width = w / 2 - pier - 1.035
    room(k, 0, w - 2 * pier + 0.02, 2.743, 'restaurantWindow:#745746')
    surround(k, w, pier, 3.563, navy, rim)
    const face = w - pier * 2
    k.box(0, 3.143, 0.238, face, 0.663, 0.067, '#474b55')
    k.sign(0.114, 3.151, 0.284, 2.197, 0.518, 'Big Grill', 'transparent', ivory, 0, {
      height: 1.039,
      raised: true,
    })
    k.sign(-2.214, 3.327, 0.285, 0.752, 0.164, 'ROTANA', 'transparent', '#e4e9e7', 0, {
      ...sans,
      height: 0.962,
      weight: 500,
    })
    vinyl(k, -2.307, 2.943, 0.284, 0.519, 0.069, '50 Mill Road', ivory)
    k.sign(1.912, 2.977, 0.284, 1.301, 0.181, 'Mediterranean', 'transparent', ivory, 0, {
      ...sans,
      height: 1.019,
      weight: 500,
    })
    for (const s of [-1, 1]) {
      sash(k, s * 1.27 - 0.169)
      board(k, (s * (w - pier)) / 2)
      glazedDoor(k, s * 0.519, 1.032, navy, -s, 0.815, true)
      panel(k, s * 0.553, 2.278, 0.181, 0.197, 0.029, '#98968e')
      panel(k, s * 0.519, 0.456, 0.163, 0.851, 0.649, s < 0 ? '#afb4b7' : '#daeced')
      const x = s * (width / 2 + 1.035)
      k.box(x, 0.081, 0.131, width, 0.206, 0.227, navy)
      k.box(x, 1.45, 0.224, width - 0.008, 2.559, 0.012, 'plateGlass:#bfced5')
      k.box(s * 1.041, 1.415, 0.161, 0.065, 2.661, 0.173, navy)
      k.box(s * (1.035 + width - 0.023), 1.441, 0.168, 0.063, 2.635, 0.153, navy)
      seating(k, x)
      if (s < 0) {
        const u = x - 0.545
        panel(k, u, 0.332, 0.101, 0.18, 0.307, '#6e5751')
        for (let j = -4; j < 5; j++) {
          const a = u + j * 0.047
          k.tri(
            [u - 0.024, 0.443, 0.11 + j * 0.003],
            [a, 0.96 - Math.abs(j) * 0.061, 0.126 + j * 0.003],
            [u + 0.024, 0.443, 0.11 + j * 0.003],
            j % 2 ? '#3c503b' : '#636648'
          )
        }
      }
    }
    k.box(0, 2.528, 0.109, 2.046, 0.394, 0.011, 'plateGlass:#b8c5c9')
    ellipse(k, -0.061, 2.582, 0.132, 0.162, 0.083, '#cdd7cf', 16)
    vinyl(k, -0.061, 2.581, 0.138, 0.225, 0.052, 'HALAL', '#495660')
  }),
}
export default model
