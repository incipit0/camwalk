import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { near } from './regionalDetails'

// The spectrum is on the short west face, with the violet end turning
// onto The Green. The lower part of the lab sits below avenue level.
// https://www.cambridge2000.com/cambridge2000/html/2016/P33019241.html
// https://www.maxwell.cam.ac.uk/contact
// https://www.vmzinc.com/en-gb/universite-de-cambridge%2C-maxwell-centre%2C-cambridge-%28uk%29
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-physics-maxwell-centre
const zinc = 'metal:#7b7878',
  charcoal = 'metal:#49454a',
  mullion = 'metal:#32353a',
  light = 'metal:#d3d8d7',
  glass = 'glass:#7796aa',
  floor = 4.26,
  sill = 1.79
const fins: [number, string][] = [
  [0.75, '#682985'],
  [2.04, '#1d408b'],
  [2.62, '#094fbd'],
  [4.39, '#006ac9'],
  [6.19, '#009fc4'],
  [7.28, '#00775b'],
  [9.24, '#008b48'],
  [10.44, '#efd10b'],
  [11.57, '#e9720b'],
  [12.75, '#c8211d'],
]

// Span all the labs, including the offset rear wing. The curved metal
// edge is thin enough for the timber soffit to show under the overhang.
function crown(x: number) {
  return 0.28 + 2.28 * (1 - (x / 20) ** 2)
}
function canopy(k: Kit, h: number) {
  const height = (x: number) => h + crown(x)
  for (let i = 0; i < 20; i++) {
    const x = i * 2 - 20,
      y = height(x),
      top = height(x + 2)
    const mid = (y + top) / 2,
      angle = Math.atan2(top - y, 2)
    k.box(x + 1, mid, -24.84, Math.hypot(2, top - y) + 0.012, 0.23, 55.36, '#ac7846', 0, 0, angle)
    k.box(x + 1, mid + 0.159, -24.84, Math.hypot(2, top - y) + 0.021, 0.141, 55.39, zinc, 0, 0, angle)
    k.box(x + 1, mid + 0.047, 2.865, Math.hypot(2, top - y) + 0.021, 0.396, 0.082, light, 0, 0, angle)
    // The clerestory terminates under the arched soffit.
    const l = Math.max(x, -16.864),
      r = Math.min(x + 2, 16.864)
    if (l >= r) continue
    for (const z of [0, -48.56]) {
      k.tri([l, h, z], [r, h, z], [r, height(r), z], glass)
      k.tri([l, h, z], [r, height(r), z], [l, height(l), z], glass)
    }
    k.box(l, (h + height(l)) / 2, 0.024, 0.073, height(l) - h, 0.081, mullion)
  }
  for (const s of [-1, 1]) k.box(s * 16.826, h + 0.437, -24.28, 0.096, 0.947, 48.56, charcoal)
}

// Staggered paired glass fins on steel brackets. Each floor also has
// a continuous projecting zinc sill which wraps round the north corner.
function windows(k: Kit, left: number, w: number, west: boolean) {
  const mid = left + w / 2,
    n = Math.max(1, Math.round(w / 1.64))
  k.box(mid, 0.762, 0.058, w, 1.543, 0.127, 'stone:#978f84')
  for (let i = 0; i < 3; i++) {
    const y = sill + floor * i
    k.box(mid, y + floor / 2, 0.06, w, floor, 0.102, glass)
    k.box(mid, y, 0.253, w, 0.791, 0.61, zinc)
    k.box(mid, y - 0.256, 0.522, w, 0.404, 0.201, 'metal:#938e8b', -0.19)
    k.box(mid, y + floor - 0.828, 0.137, w, 0.507, 0.108, charcoal)
    k.box(mid, y + 1.269, 0.161, w, 0.073, 0.12, mullion)
    for (let j = 0; j <= n; j++) k.box(left + (j * w) / n, y + 2.176, 0.148, 0.077, 3.574, 0.162, mullion)
    if (!west) continue
    for (const [u, colour] of fins) {
      const x = left + u
      const top = i === 2 ? 4.77 + 0.081 * u : 3.73
      for (const a of [0.527, top - 0.135]) k.box(x, y + a, 0.591, 0.069, 0.065, 0.956, mullion)
      k.box(x, y + (top + 0.42) / 2, 0.652, 0.075, top - 0.42, 0.89, colour, 0, 0.86)
    }
  }
}

function entrance(k: Kit, h: number) {
  // Dark service riser separates the coloured screens and glazed lobby.
  k.box(-0.742, h / 2 + 0.616, 0.271, 5.026, h + 1.232, 0.577, charcoal)
  for (let i = 0; i < 29; i++) k.box(-0.742, 0.31 + i * 0.553, 0.576, 5.026, 0.029, 0.046, mullion)
  for (const y of [3.8, 8.02, 12.31]) {
    k.box(-0.65, y, 0.597, 2.172, 1.239, 0.093, mullion)
    k.box(-0.65, y, 0.661, 1.963, 1.067, 0.058, glass)
  }
  k.box(-0.75, 15.002, 0.595, 4.425, 0.56, 0.061, mullion)
  k.box(9.23, h / 2, 0.041, 15.13, h, 0.087, glass)
  for (let i = 0; i < 9; i++) k.box(1.862 + i * 1.841, h / 2, 0.124, 0.088, h, 0.101, mullion)
  for (const y of [3.92, 5.61, 9.86, 11.22, 13.59]) k.box(9.22, y, 0.137, 15.204, 0.076, 0.14, mullion)
  for (const x of [2.46, 14.72]) {
    const height = h + crown(x)
    k.cyl(x, height / 2, 0.232, 0.15, 0.158, height, light, 10)
  }
  // The ramp and steps already meet at x=11.9. Keep the jambs tight to
  // the wall so neither crosses the railing of the mapped approach.
  const x = 11.9
  for (const s of [-1, 1]) {
    k.box(x + s * 2.62, 2.047, 0.163, 0.246, 4.15, 0.412, charcoal)
    k.box(x + s * 0.603, 1.369, 0.253, 1.171, 2.706, 0.141, 'glass:#364956')
    k.box(x + s * 1.211, 1.372, 0.377, 0.087, 2.734, 0.133, light)
    k.cyl(x + s * 0.149, 1.213, 0.447, 0.021, 0.021, 0.93, light, 8)
  }
  k.box(x, 4.067, 0.868, 5.507, 0.26, 1.861, charcoal)
  k.box(x, 2.978, 0.279, 5.402, 0.547, 0.249, mullion)
  k.sign(x, 2.974, 0.41, 3.824, 0.481, 'Maxwell Centre', '#32353a', '#eceff0', 0, {
    font: 'Arial',
    weight: 500,
  })
  k.box(x, -0.071, 3.26, 6.93, 0.078, 6.57, 'flags:#cac5bf')
}

const model: BuildingDetail = {
  id: 'w390253291',
  name: 'Maxwell Centre',
  view: [-1822, -714.8, -1808.6, -707.6, 5.7],
  eaves: 14.78,
  roofRise: 0,
  wall: charcoal,
  roof: zinc,
  facade(k, { a, w, h }) {
    if (near(a, -1804.7, -723)) {
      canopy(k, h)
      windows(k, -w / 2, w / 2 - 3.24, true)
      entrance(k, h)
    } else if (near(a, -1757.6, -710.7)) {
      windows(k, -w / 2, w, false)
      for (let i = 0; i < 7; i++)
        k.cyl(w / 2 - 1.17 - i * 7.53, (h + 0.8) / 2, 0.478, 0.121, 0.121, h + 0.8, light, 9)
    } else if (near(a, -1813, -690.3)) {
      // The west end of this wall meets the Physics of Medicine laboratory.
      windows(k, 19.16 - w / 2, w - 19.16, false)
    } else if (w > 6) {
      const n = Math.round(w / 3.22)
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        for (let i = 0; i < 3; i++) {
          k.box(x, 3.97 + floor * i, 0.045, 2.02, 1.64, 0.153, mullion)
          k.box(x, 3.97 + floor * i, 0.124, 1.888, 1.496, 0.06, glass)
        }
      }
      if (near(a, -1760.3, -689.3)) {
        k.box(0, 1.349, 0.163, 2.77, 2.703, 0.136, glass)
        k.box(0, 2.767, 0.574, 3.31, 0.172, 1.32, zinc)
        k.box(0, 1.364, 0.287, 0.093, 2.728, 0.117, mullion)
      }
    }
    return true
  },
}

export default model
