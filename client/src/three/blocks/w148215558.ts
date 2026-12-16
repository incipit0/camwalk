import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// The Fisher Building's Great Court faces the western end of Silver Street.
// The projecting entrance and gate centres are OSM nodes n1613188373
// and n2315743613. The right return is seen behind the Porters' Lodge.
// https://history.queens.cam.ac.uk/college/buildings/fisher-building-history
// https://www.cambridge2000.com/cambridge2000/html/0002/P2260199.html
const brick = 'brick:#f3d9bd',
  header = 'brick:#c2a288',
  clay = 'slate:#a46242'
const iron = 'metal:#31302f',
  wood = '#774038',
  glass = 'leaded:#81796f',
  sill = 'stone:#d6be99'
const sides = [-1, 1] as const

function lights(k: Kit, x: number, y: number, w: number, h: number, n: number) {
  const dx = w / n
  k.box(x, y, 0.041, w + 0.21, h + 0.181, 0.091, '#472d23')
  k.box(x, y, 0.072, w + 0.055, h + 0.056, 0.071, wood)
  for (let i = 0; i < n; i++) {
    const u = x + dx * (i + 0.5 - n / 2)
    k.box(u, y, 0.105, dx - 0.071, h - 0.068, 0.026, glass)
    k.box(u, y + h * 0.17, 0.124, dx, 0.039, 0.041, wood)
    k.box(u, y, 0.124, 0.018, h, 0.028, iron)
  }
  k.box(x, y + h / 2 + 0.191, 0.073, w + 0.268, 0.202, 0.155, header)
  k.box(x, y - h / 2 - 0.099, 0.095, w + 0.297, 0.141, 0.192, sill)
}

function gable(k: Kit, w: number, h: number) {
  // The sides of each shoulder turn into the steep central peak.
  const profile = [
    [0, 2.481],
    [0.26, 0.721],
    [0.334, 0.703],
    [0.353, 0.439],
    [0.389, 0.244],
    [0.432, 0.098],
    [0.5, 0],
  ]
  for (const s of sides) {
    for (let j = 1; j < profile.length; j++) {
      const [a, b] = profile[j - 1],
        [c, d] = profile[j],
        left = a * w * s,
        right = c * w * s
      k.tri([0, h - 0.04, 0.057], [left, h + b, 0.057], [right, h + d, 0.057], brick)
      k.rod(left, h + b, 0.087, right, h + d, 0.087, 0.069, j === 1 ? sill : header, 7)
    }
    k.tri([0, h + 2.442, -4.34], [0, h + 2.442, 0.029], [w * 0.41 * s, h - 0.011, 0.029], clay)
    k.tri([0, h + 2.442, -4.34], [w * 0.41 * s, h - 0.011, 0.029], [w * 0.41 * s, h - 0.011, -4.34], clay)
  }
  k.box(0, h + 1.021, 0.089, 0.091, 0.47, 0.041, iron)
  k.cyl(0, h + 1.636, 0.082, 0.112, 0.112, 0.087, '#352f2b', 14, Math.PI / 2)
  k.box(0, h + 2.385, -2.161, 0.134, 0.151, 4.449, header)
  k.box(w * 0.251, h + 1.172, -3.911, 1.057, 3.851, 1.181, brick)
  k.box(w * 0.251, h + 3.055, -3.911, 1.129, 0.148, 1.221, header)
}
function tower(k: Kit) {
  const w = 6.55,
    h = 14.56
  k.box(0, h / 2, -1.164, w, h, 2.442, brick)
  k.box(0, h - 0.114, 0.125, w + 0.125, 0.213, 0.285, header)
  for (const s of sides) {
    k.box(2.009 * s, h / 2, 0.148, 0.326, h - 0.289, 0.301, header)
    for (const y of [2.086, 5.491, 8.943, 12.163]) lights(k, 2.611 * s, y, 0.66, 1.466, 1)
    k.box(s * 1.091, 1.371, 0.119, 0.253, 2.77, 0.342, header)
    k.box(s * 1.08, 2.657, 0.192, 0.422, 0.121, 0.383, sill)
  }
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.093,
      y = 2.686 + Math.sqrt(0.95 * 0.95 - x * x)
    k.box(x, y / 2, 0.089, 0.095, y, 0.073, '#242322')
  }
  for (let i = 0; i < 19; i++) {
    const a = ((i + 0.5) * Math.PI) / 19
    k.box(1.057 * Math.cos(a), 2.681 + 1.057 * Math.sin(a), 0.168, 0.191, 0.184, 0.21, header, 0, 0, a)
  }
  lights(k, 0, 5.467, 2.379, 1.849, 4)
  lights(k, 0, 8.875, 2.379, 1.605, 4)
  lights(k, 0, 12.208, 1.398, 1.435, 2)
}
function gate(k: Kit) {
  for (const s of sides) {
    const u = s * 2.358
    k.box(u, 1.921, 0, 0.794, 3.842, 0.791, brick)
    k.box(u, 3.822, 0, 0.956, 0.136, 0.953, sill)
    k.box(u, 3.985, 0, 0.811, 0.201, 0.811, header)
    k.cyl(u, 4.213, 0, 0.052, 0.117, 0.376, 'metal:#aa9566', 7)
    k.box(u, 2.002, 0.409, 0.436, 0.697, 0.048, '#20452e')
    k.box(u, 2.044, 0.456, 0.318, 0.038, 0.017, '#d8bd72')
  }
  for (let i = -13; i <= 13; i++) {
    k.box(i * 0.142, 1.643, 0.029, 0.032, 3.112, 0.027, iron)
    k.cyl(i * 0.142, 3.271, 0.029, 0.005, 0.038, 0.174, iron, 5)
  }
  for (const y of [0.284, 0.447, 2.898, 3.161]) k.box(0, y, 0.047, 3.929, 0.043, 0.055, iron)
}
export default {
  id: 'w148215558',
  name: 'Fisher Building',
  aliases: ['Queens’ College Fisher Building', 'Fisher Gate'],
  view: [-181, 270, -184, 254, 6.124],
  wall: brick,
  roof: clay,
  facade(k, { x, z, w, h, yaw }) {
    if (z > 280 && x > -223 && x < -214) return true
    const facing = Math.cos(yaw) > 0.337 && Math.sin(yaw) > -0.75
    if (!facing) return false
    k.box(0, 0.299, 0.045, w, 0.593, 0.109, header)
    k.box(0, h - 0.106, 0.033, w, 0.202, 0.172, header)
    if (w < 3.18) {
      if (w > 2.26) for (const y of [1.793, 4.978, 8.341]) lights(k, 0, y, 0.679, 1.53, 1)
      return true
    }
    const front =
      (z > 280.448 && x < -223) ||
      (x > -200 && x < -181 && Math.abs(Math.round(x) + 189) > 1) ||
      (x > -181 && x < -175 && w > 4) ||
      (x > -204 && x < -197 && w > 5) ||
      (x < -247 && z > 272 && Math.round(x) % 2 === 0)
    if (front) gable(k, w, h)
    const n = front ? 1 : Math.max(1, Math.round(w / 3.12))
    for (let j = 0; j < n; j++) {
      const u = w * ((j + 0.5) / n - 0.5)
      for (const y of [1.821, 4.899, 8.012]) lights(k, u, y, front ? 2.291 : 1.286, 1.651, front ? 4 : 2)
      if (front) lights(k, u, 10.761, 1.63, 1.204, 3)
    }
    for (const s of sides) {
      k.box(s * (w / 2 - 0.19), h / 2, 0.053, 0.198, h, 0.128, header)
      if (!front) k.cyl(s * (w / 2 - 0.103), h / 2, 0.197, 0.044, 0.044, h, iron, 8)
    }
    return true
  },
  extra(k) {
    k.at(-218.09, 0, 282.98, 0.219, () => tower(k))
    k.at(-214.83, 0, 295.3, 0.262, () => gate(k))
  },
} satisfies BuildingDetail
