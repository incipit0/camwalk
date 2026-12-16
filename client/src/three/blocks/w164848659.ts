import type { Kit } from '../kit'
import { nameplate } from '../Wayfinding'
import type { BuildingDetail } from './types'

// Sir Aston Webb, 1908–09. View up Queens' Lane and the college gateway.
// https://historicengland.org.uk/listing/the-list/list-entry/1332163
// https://www.geograph.org.uk/photo/2210841
// https://www.greatercambridgeplanning.org/media/hovnqyd5/queen-s-land-and-king-s-lane.pdf#page=2
const face = 'rubble:#c6b698'
const buff = 'portland:#cfbe9c'
const pale = 'portland:#e5d6b6'
const worn = 'portland:#ad9e83'
const ash = 'stone:#c5b39a'
const iron = 'metal:#353436'
const lead = 'metal:#53504b'
const sides = [-1, 1]

function casement(k: Kit, sill: number, height: number, lights: number, pitch: number) {
  const w = lights * pitch,
    mid = sill + height / 2
  k.box(0, mid, 0.031, w + 0.24, height + 0.29, 0.077, ash)
  k.box(0, mid, 0.081, w, height, 0.043, 'leaded:#606672')
  for (const s of sides) {
    k.box(0, mid + s * (height / 2 + 0.061), 0.121, w + 0.278, 0.138, 0.277, buff)
    k.box(0, mid + s * (height / 2 + 0.12), 0.184, w + 0.372, 0.062, 0.252, pale)
  }
  for (let i = 1; i <= 6; i++) k.box(0, sill + (i * height) / 7, 0.114, w, 0.023, 0.022, lead)
  for (let i = 0; i < lights; i++) k.box((i + 0.5) * pitch - w / 2, mid, 0.122, 0.024, height, 0.037, lead)
  if (height > 1.08) k.box(0, sill + height * 0.61, 0.139, w, 0.092, 0.15, buff)
  for (let i = 0; i <= lights; i++) {
    const x = i * pitch - w / 2
    k.box(x, mid, 0.141, i && i < lights ? 0.099 : 0.152, height + 0.021, 0.176, buff)
    k.box(x, mid, 0.216, 0.072, height + 0.032, 0.083, pale, 0, 0.41)
  }
}

// Seen looking east from the gateway, October 2024. Six glazed
// lights follow the shallow bow before the blank return to Keynes.
function bow(k: Kit) {
  const pitch = 0.488
  const depth = (i: number) => 0.187 - 0.135 * (i / 3) ** 2
  const sill = 1.03,
    head = 9.714,
    mid = (sill + head) / 2
  for (let i = -3; i <= 3; i++) {
    k.box(i * pitch, mid, depth(i) + 0.024, 0.066, head - sill, 0.071, iron)
    if (i === 3) break
    const a = depth(i),
      b = depth(i + 1)
    const w = Math.hypot(pitch, b - a)
    k.at((i + 0.5) * pitch, 0, (a + b) / 2, Math.atan2(a - b, pitch), () => {
      k.box(0, mid, 0, w, head - sill, 0.032, 'leaded:#49505e')
      for (const y of [2.437, 5.497, 8.571]) k.box(0, y, 0.024, w, 0.048, 0.053, lead)
      for (const y of [0.982, 3.985, 7.069, 9.774]) {
        k.box(0, y, -0.084, w + 0.023, 0.232, 0.244, worn)
        k.box(0, y + 0.086, 0.022, w + 0.035, 0.062, 0.093, buff)
      }
    })
  }
  for (const s of sides) k.box(1.539 * s, mid, 0.034, 0.154, head - sill + 0.26, 0.162, buff)
}

function oakGate(k: Kit) {
  // Planks and frame follow the elliptical head of the actual double gate.
  const radius = 1.345,
    spring = 2.127,
    rise = 1.072
  k.box(0, spring / 2, 0.041, radius * 2, spring, 0.08, '#241911')
  for (let i = -10; i < 10; i++) {
    const x = ((i + 0.5) * radius) / 10
    const y = spring + rise * Math.sqrt(1 - (x / radius) ** 2)
    // Long grain follows each board and continues into the curved head.
    const material = 'plaster:' + ['#704630', '#794f32', '#7b4b2d', '#69442d', '#794d32'][(i + 10) % 5]
    const a = x - radius / 20 + 0.002,
      b = x + radius / 20 - 0.002
    const u = (i + 10) * 0.39,
      v = y * 0.173
    k.tri([a, 0, 0.116], [b, 0, 0.116], [b, y, 0.116], material, [
      [u, 0],
      [u + 0.369, 0],
      [u + 0.377, v],
    ])
    k.tri([a, 0, 0.116], [b, y, 0.116], [a, y, 0.116], material, [
      [u, 0],
      [u + 0.377, v],
      [u + 0.008, v],
    ])
    for (const h of [0.265, 1.896]) k.ball(x, h, 0.174, 0.017, 0.018, 0.016, iron)
  }
  k.box(0, 1.554, 0.125, 0.088, 3.109, 0.058, '#493024')
  for (const y of [0.265, 1.896]) k.box(0, y, 0.132, 2.69, 0.146, 0.064, '#4d3426')
  for (const s of sides) {
    k.box(s * 1.26, 1.088, 0.133, 0.112, 2.166, 0.066, '#462e22')
    for (let j = 0; j < 6; j++)
      k.box(s * 1.614, (spring * (j + 0.5)) / 6, 0.194, 0.562, spring / 6 - 0.006, 0.414, j % 2 ? pale : buff)
    k.box(s * 1.596, 0.126, 0.232, 0.653, 0.273, 0.464, worn)
    k.box(s * 1.616, spring, 0.232, 0.62, 0.121, 0.511, buff)
    for (const u of [1.368, 1.446, 1.842]) k.cyl(s * u, spring / 2, 0.388, 0.042, 0.042, spring, pale, 8)
    k.box(s * 0.128, 1.024, 0.163, 0.092, 0.26, 0.032, iron)
    k.ball(s * 0.128, 1.064, 0.204, 0.045, 0.051, 0.058, 'metal:#ae8645')
  }
  for (let i = 0; i < 21; i++) {
    const a = (Math.PI * i) / 21,
      b = (Math.PI * (i + 1)) / 21
    const x = (u: number, r: number) => (radius + r) * Math.cos(u)
    const y = (u: number, r: number) => spring + (rise + r) * Math.sin(u)
    k.tri([0, spring, 0.066], [x(a, 0), y(a, 0), 0.066], [x(b, 0), y(b, 0), 0.066], '#281a15')
    const dx = x(b, 0.27) - x(a, 0.27),
      dy = y(b, 0.27) - y(a, 0.27)
    k.box(
      x((a + b) / 2, 0.27),
      y((a + b) / 2, 0.27),
      0.197,
      Math.hypot(dx, dy) + 0.043,
      0.554,
      0.385,
      i % 3 ? buff : pale,
      0,
      0,
      Math.atan2(dy, dx)
    )
    for (const r of [0.023, 0.101, 0.497]) k.rod(x(a, r), y(a, r), 0.389, x(b, r), y(b, r), 0.389, 0.044, pale)
    k.rod(x(a, -0.049), y(a, -0.049), 0.148, x(b, -0.049), y(b, -0.049), 0.149, 0.068, '#382418')
  }
  k.box(0, 3.704, 0.387, 0.322, 0.561, 0.214, pale)
  k.box(0.772, 1.436, 0.137, 0.568, 0.298, 0.031, '#1d2427')
  k.sign(0.772, 1.436, 0.156, 0.543, 0.272, 'NO PUBLIC ENTRY', '#23262a', '#f1edda', 0, { height: 0.277 })
  nameplate(k, [0, 0], [1, 0], 2.274, 1.718, 0.279, 0.738, 0.164, 'KING’S LANE')
}

// The oriel above the gate has three main lights, two angled returns
// and a pierced parapet flanking the carved shield.
function tower(k: Kit) {
  k.box(0, 8.472, -0.456, 3.474, 9.172, 1.322, pale)
  k.box(0, 3.936, 0.313, 4.13, 0.172, 0.717, worn)
  k.box(0, 4.044, 0.334, 4.267, 0.096, 0.778, pale)
  for (const s of sides) {
    k.box(s * 1.726, 3.034, 0.124, 0.418, 1.623, 0.391, buff)
    for (let i = 0; i < 5; i++)
      k.box(
        s * 1.704,
        3.28 + i * 0.131,
        0.372 + i * 0.024,
        0.327 + 0.042 * i,
        0.126,
        0.189 + 0.05 * i,
        i % 2 ? buff : worn
      )
    for (const x of [1.923, 2.584]) k.box(x * s, 1.606, 0.112, 0.13, 3.202, 0.213, ash)
    k.box(s * 2.254, 1.645, 0.093, 0.734, 3.243, 0.184, worn)
    k.box(s * 2.254, 3.28, 0.148, 0.806, 0.112, 0.338, pale)
    k.box(s * 1.444, 8.503, 0.124, 0.756, 8.896, 0.276, buff)
    k.box(s * 1.723, 8.53, 0.181, 0.189, 8.963, 0.241, pale)
    k.at(s * 1.381, 0, 0.372, s * 0.516, () => {
      casement(k, 4.394, 1.595, 1, 0.46)
      casement(k, 7.298, 2.491, 1, 0.46)
    })
  }
  k.box(0, 8.415, 0.337, 2.217, 8.737, 0.464, buff)
  k.at(0, 0, 0.562, 0, () => {
    casement(k, 4.394, 1.595, 3, 0.658)
    casement(k, 7.298, 2.491, 3, 0.658)
  })
  for (const y of [6.138, 7.074, 10.026, 12.639]) {
    k.box(0, y, 0.326, 3.586, 0.122, 0.69, worn)
    k.box(0, y + 0.059, 0.388, 3.61, 0.064, 0.711, pale)
  }
  for (let i = -2; i <= 2; i++) {
    k.box(i * 0.613, 6.651, 0.577, 0.569, 0.766, 0.123, ash)
    k.box(i * 0.613, 6.651, 0.639, 0.456, 0.646, 0.047, buff)
  }
  k.box(0, 11.301, 0.59, 1.975, 2.185, 0.196, ash)
  k.box(0, 11.189, 0.728, 0.747, 0.666, 0.213, pale)
  k.tri([-0.374, 10.86, 0.835], [0.374, 10.86, 0.835], [0, 10.601, 0.835], pale)
  for (const s of sides) {
    k.rod(0, 10.587, 0.88, s * 0.383, 10.858, 0.882, 0.046, buff)
    k.rod(s * 0.383, 10.858, 0.882, s * 0.383, 11.574, 0.882, 0.046, buff)
    k.rod(s * 0.639, 10.704, 0.81, s * 0.763, 11.424, 0.795, 0.139, worn)
    k.ball(s * 0.7, 11.694, 0.804, 0.188, 0.23, 0.176, buff)
    k.rod(s * 0.721, 11.373, 0.838, s * 0.399, 11.104, 0.849, 0.067, pale)
    k.rod(s * 0.659, 10.921, 0.817, s * 0.841, 10.496, 0.845, 0.085, buff)
    for (let i = 0; i < 4; i++)
      k.ball(s * (0.426 + i * 0.116), 11.948 - i * 0.12, 0.861, 0.088, 0.111, 0.072, pale)
  }
  k.box(0, 11.788, 0.816, 0.761, 0.174, 0.186, pale)
  for (let i = -2; i <= 2; i++) k.ball(i * 0.153, 11.999, 0.822, 0.094, 0.172, 0.13, buff)
  for (let i = -2; i <= 2; i++) k.box(i * 0.691, 12.994, 0.106, 0.389, 0.454, 0.483, pale)
}

export default {
  id: 'w164848659',
  name: 'Webb’s Building, King’s College',
  view: [-86.3, 62.5, -87.36, 59.81, 2.063],
  wall: face,
  roof: 'slate:#a09a8d',
  facade(k, { w, h, yaw, a, b }) {
    const south = Math.cos(yaw) > 0.9
    const gate = south && a[0] < -87.94 && b[0] > -87.94
    const mid = gate ? (-87.94 - a[0]) / Math.cos(yaw) - w / 2 : 0
    if (gate) {
      const left = mid - 1.62 + w / 2,
        right = w / 2 - mid - 1.62
      k.box((left - w) / 2, 0.238, 0.051, left, 0.507, 0.154, worn)
      k.box((w - right) / 2, 0.238, 0.051, right, 0.507, 0.154, worn)
    } else k.box(0, 0.238, 0.051, w, 0.507, 0.154, worn)
    for (const y of [3.936, 7.018, h - 0.093]) {
      k.box(0, y, 0.051, w, 0.126, 0.154, buff)
      k.box(0, y + 0.092, 0.074, w, 0.073, 0.213, pale)
    }
    if (w < 2.45) return true
    const count = Math.max(1, Math.floor(w / 3.51))
    const windows = gate
      ? [-4.11, 4.11, 7.887].map((x) => x + mid)
      : Array.from({ length: count }, (_, i) => ((i + 0.5) / count - 0.5) * w)
    for (const x of windows) {
      if (Math.abs(x) > w / 2 - 0.68) continue
      const multi = gate && x > mid
      k.at(x, 0, multi && x - mid > 6 ? -0.041 : 0, 0, () => {
        const n = multi ? 3 : south ? 1 : 2
        const pitch = multi ? 0.513 : 0.611
        casement(k, 1.264, 1.92, n, pitch)
        casement(k, 4.713, 1.644, n, pitch)
        casement(k, 7.798, 1.72, n, pitch)
        if (south) k.box(0, 11.093, 0.051, 0.312, 0.629, 0.095, 'leaded:#625951')
      })
    }
    if (gate) {
      k.at(mid + 11.72, 0, 0, 0, () => bow(k))
      const left = mid + 13.339,
        width = w / 2 - left
      k.box(left + width / 2, h / 2, 0.01, width, h - 0.308, 0.035, 'rubble:#d0bf9e')
    }
    for (const x of gate ? [mid - 2.851, mid + 9.763] : [-w / 2 + 0.339]) {
      k.cyl(x, h / 2, 0.178, 0.067, 0.067, h, iron, 10)
      for (let y = 0.372; y < h; y += 1.837) k.cyl(x, y, 0.178, 0.083, 0.083, 0.123, lead, 10)
      k.cyl(x, h - 0.274, 0.171, 0.136, 0.058, 0.337, iron, 8)
    }
    return true
  },
  extra(k) {
    k.at(-87.94, 0, 59.89, 0.142, () => {
      oakGate(k)
      tower(k)
    })
  },
} satisfies BuildingDetail
