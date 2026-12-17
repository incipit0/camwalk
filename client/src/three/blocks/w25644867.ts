import type { Kit } from '../kit'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// BDP's Physics of Medicine building. The dark, almost blind south end
// contrasts with the full-height screened corridor facing J J Thomson Avenue.
// https://www.bdp.com/uk/projects/university-of-cambridge-physics-of-medicine
// https://www.cambridge2000.com/cambridge2000/html/2008/P92017995.html
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-physics-centre-for-physics-of-medicine
const zinc = 'metal:#45464b',
  dark = 'metal:#2e333a',
  frame = 'metal:#b4b6b7',
  glazing = 'glass:#688797'

// The zinc roof is a shallow barrel running across the narrow dimension.
// Close both long elevations above the flat shell with a curved head.
function roof(k: Kit, w: number, h: number) {
  const y = (x: number) => h + 2.96 * (1 - ((2 * x) / w) ** 2)
  for (let i = 0; i < 24; i++) {
    const x = w * (i / 24 - 0.5),
      u = x + w / 24,
      slope = Math.atan2(y(u) - y(x), u - x)
    const d = Math.hypot(y(u) - y(x), u - x)
    k.box((x + u) / 2, (y(x) + y(u)) / 2 + 0.14, -9.437, d + 0.018, 0.35, 21.15, zinc, 0, 0, slope)
    for (const z of [0, -19.63]) {
      const colour = z === 0 && x > -23 ? glazing : zinc
      if (i > 0) k.tri([x, h, z], [x, y(x), z], [u, y(u), z], colour)
      if (i < 23) k.tri([x, h, z], [u, y(u), z], [u, h, z], colour)
    }
    if (x > -23) k.box(x, (y(x) + h) / 2, 0.056, 0.083, y(x) - h, 0.112, dark)
  }
  // Perforated cowl and exhausts, visible above the centre of the curve.
  k.cyl(0, h + 4.39, -9.44, 1.828, 2.16, 3.083, frame, 24)
  for (let i = 0; i < 6; i++)
    k.cyl(0, h + 3.087 + 0.494 * i, -9.44, 2.19 - i * 0.053, 2.19 - i * 0.053, 0.069, 'metal:#85878b', 24)
  for (const x of [-0.59, 0, 0.59]) k.cyl(x, h + 6.453, -9.44, 0.216, 0.216, 1.174, dark, 9)
}

function entrance(k: Kit, x: number) {
  // A rounded zinc-clad lounge bridges the entrance on two pale piers.
  for (const s of [-1, 1]) {
    k.cyl(x + s * 3.37, 1.583, 0.206, 0.261, 0.261, 3.288, frame, 12)
    k.cyl(x + s * 3.881, 7.128, 0.456, 1.453, 1.453, 7.993, dark, 24)
    k.box(x + s * 0.64, 1.278, 0.197, 1.254, 2.548, 0.149, 'glass:#395265')
    k.box(x + s * 1.309, 1.316, 0.294, 0.087, 2.648, 0.152, frame)
    k.cyl(x + s * 0.145, 1.123, 0.341, 0.02, 0.02, 0.744, frame, 8)
    k.box(x + s * 0.645, 1.067, 0.301, 1.251, 0.063, 0.04, frame)
  }
  k.box(x, 7.128, 0.732, 7.8, 7.993, 2.368, dark)
  for (let j = 0; j < 23; j++) k.box(x, 3.339 + j * 0.339, 1.928, 7.745, 0.018, 0.035, zinc)
  k.box(x, 6.281, 1.962, 5.556, 1.625, 0.166, frame)
  k.box(x, 6.281, 2.068, 5.309, 1.384, 0.073, 'glass:#435a69')
  k.box(x + 1.694, 6.281, 2.123, 0.104, 1.396, 0.092, frame)
  k.box(x, 2.746, 0.237, 4.48, 0.529, 0.166, dark)
  k.sign(x, 2.744, 0.333, 4.335, 0.491, 'Physics of Medicine', '#2e333a', '#f6f6f1', 0, {
    font: 'Arial',
    weight: 500,
  })
  k.box(x, -0.071, 5.39, 7.89, 0.079, 10.81, 'flags:#ccc9bf')
}

function screens(k: Kit, x: number, top: number) {
  const h = top - 1.25
  for (const s of [-1, 1]) k.box(x + s * 0.83, 1.25 + h / 2, 0.619, 0.053, h, 0.117, frame)
  const blades = Math.round(h / 0.216)
  for (let j = 0; j < blades; j++)
    k.box(x, 1.25 + (h * (j + 0.5)) / blades, 0.656, 1.731, 0.11, 0.159, 'metal:#a6a7a2', -0.301)
  for (const y of [1.46, 5.49, top - 0.38]) k.box(x, y, 0.357, 0.092, 0.089, 0.627, dark)
}

const model: BuildingDetail = {
  id: 'w25644867',
  name: 'Physics of Medicine',
  aliases: ['Centre for Physics of Medicine'],
  view: [-1839.4, -644.2, -1825.2, -640.9, 5],
  eaves: 12.72,
  roofRise: 0,
  roof: zinc,
  wall: zinc,
  facade(k, { a, w, h }) {
    if (near(a, -1812.1, -690)) {
      roof(k, w, h)
      k.box(4.519, h / 2, 0.026, w - 9.038, h, 0.067, glazing)
      for (let j = 0; j <= 32; j++)
        k.box(4.519 + (w - 9.038) * (j / 32 - 0.5), h / 2, 0.104, 0.069, h, 0.119, dark)
      for (const y of [3.11, 4.18, 7.69, 8.61, 11.84]) k.box(4.519, y, 0.12, w - 9.038, 0.107, 0.154, dark)
      for (let i = 0; i < 14; i++) {
        const x = i < 12 ? -20.82 + i * 3.08 : 27.46 + (i - 12) * 2.723
        screens(k, x, 12.635 - 1.74 * ((2 * x) / w) ** 2)
      }
      entrance(k, 20.841)
    } else if (near(a, -1828.4, -629)) {
      for (let j = 0; j < 32; j++) k.box(w * ((j + 0.5) / 32 - 0.5), h / 2, 0.029, 0.038, h, 0.084, dark)
      for (const [x, d] of [
        [-2.95, 1.07],
        [1.38, 2.521],
      ]) {
        k.box(x, 6.402, 0.084, d, 2.67, 0.111, dark)
        k.box(x, 6.402, 0.167, d - 0.177, 2.496, 0.064, glazing)
      }
    } else if (near(a, -1809.4, -623.9)) {
      // The lab side has sparse vertical openings and no west sun screens.
      for (let j = 0; j < 16; j++) {
        const x = w * ((j + 0.5) / 16 - 0.5)
        if (j % 6 < 3) {
          k.box(x, 4.827, 0.03, 2.176, 9.598, 0.108, glazing)
          for (const y of [3.15, 6.424]) k.box(x, y, 0.093, 2.198, 0.107, 0.127, dark)
        } else {
          k.box(x, 10.697, 0.042, 2.504, 2.227, 0.093, dark)
          for (let i = -2; i <= 2; i++) k.box(x + i * 0.445, 10.692, 0.16, 0.076, 2.231, 0.236, zinc)
        }
      }
    }
    return true
  },
}

export default model
