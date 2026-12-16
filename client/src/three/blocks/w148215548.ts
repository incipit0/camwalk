import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { leaded, drain, iron } from './garretWindows'
import { bicycle } from '../furniture'
import { serviceGate, serviceYaw, gateSpan } from './dokettGate'

// Queens’ College Archive, architect's account. October 2024 from
// Queen's Lane shows the north oriel, mullions and the gated lane end.
// https://history.queens.cam.ac.uk/college/buildings/dokett-building-history
const brick = 'brick:#cb9582',
  stone = 'portland:#e6cea8'
const levels = [1.94, 5.29, 8.61]
function oriel(k: Kit) {
  k.box(0, 6.946, 0.336, 2.97, 6.532, 0.722, brick)
  for (const y of levels.slice(1)) {
    k.at(0, y, 0.681, 0, () => leaded(k, 0, 0, 2.547, 1.923, 4, stone))
    for (const s of [-1, 1]) {
      k.at(s * 1.473, y, 0.359, (s * Math.PI) / 2, () => leaded(k, 0, 0, 0.402, 1.922, 1, stone))
      k.box(s * 1.405, y, 0.693, 0.175, 2.439, 0.22, stone)
    }
  }
  for (const y of [3.639, 3.83, 6.626, 7.212, 9.864, 10.024]) {
    k.box(0, y, 0.397, 3.215, 0.162, 0.958, stone)
    k.box(0, y + 0.084, 0.414, 3.297, 0.061, 1.027, stone)
  }
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 1.14
    for (let i = 0; i < 5; i++)
      k.box(x, 3.101 + 0.11 * i, 0.102 + 0.055 * i, 0.251 + 0.053 * i, 0.113, 0.27 + 0.143 * i, stone)
  }
}
function gable(k: Kit, w: number, h: number) {
  const d = w * 0.493
  k.tri([-w / 2, h, 0.012], [w / 2, h, 0.012], [0, h + d, 0.012], brick)
  k.at(0, h, 0, 0, () => leaded(k, 0, 0.97, 1.163, 1.281, 2, stone))
  for (const s of [-1, 1]) {
    k.box(s * w * 0.25, h + d / 2, 0.004, Math.hypot(w / 2, d) + 0.23, 0.167, 0.369, stone, 0, 0, -s * 0.779)
    k.box(s * w * 0.492, h + 0.111, 0.053, 0.339, 0.94, 0.379, stone)
  }
}
function laneEnd(k: Kit) {
  const w = gateSpan
  // Local x increases across the projecting end on the left of
  // the view and towards King's College on the right.
  k.at(serviceGate[0], 0, serviceGate[1], serviceYaw, () => {
    const a = w - 3.62
    k.box(a / 2, 1.294, 0, a, 2.602, 0.238, brick)
    k.box(a / 2, 2.589, 0, a, 0.14, 0.351, 'stone:#796958')
    k.box(a / 2, 1.09, 0.137, 1.264, 2.18, 0.066, 'wood:#533c33')
    for (let i = -4; i <= 4; i++) k.box(a / 2 + i * 0.132, 1.095, 0.179, 0.12, 2.14, 0.021, 'wood:#764b3c')
    for (const x of [0.192, a, w - 0.194]) {
      k.box(x, 1.714, 0, 0.374, 3.434, 0.467, brick)
      k.box(x, 3.441, 0, 0.511, 0.143, 0.593, 'stone:#8e7765')
      k.box(x, 3.556, 0, 0.416, 0.113, 0.536, brick)
      k.box(x, 0.32, 0.07, 0.437, 0.676, 0.481, 'stone:#887d6d')
    }
    const gap = w - a - 0.381
    k.box(a + 0.184 + gap / 2, 0.018, 0.17, gap, 0.062, 1.17, 'flags:#a59c8d')
    for (let j = 0; j <= 28; j++) {
      const x = a + 0.187 + (j * gap) / 28,
        y = 2.56 + 0.273 * Math.cos((j * Math.PI) / 14)
      k.box(x, y / 2 + 0.041, 0.046, j % 14 ? 0.024 : 0.062, y, 0.053, iron)
      k.cyl(x, y + 0.117, 0.046, 0, 0.052, 0.147, iron, 6)
    }
    for (const y of [0.152, 0.923, 2.166]) k.box(a + 0.187 + gap / 2, y, 0.05, gap, 0.049, 0.065, iron)
    for (const x of [a + 0.337, w - 0.534]) {
      k.cyl(x, 0.433, 0.465, 0.065, 0.082, 0.861, iron)
      k.cyl(x, 0.86, 0.465, 0.079, 0.079, 0.045, '#bcb2a2')
    }
  })
}

export default {
  id: 'w148215548',
  name: 'Queens’ College · Dokett Building',
  view: [-89.38, 75, -93.74, 73.36, 4.49],
  wall: brick,
  roof: 'slate:#c47b5e',
  eaves: 10.68,
  facade(k, { h, w, x, z, yaw }) {
    if (w < 2) return true
    const east = Math.sin(yaw) > 0.94
    const end = east && (z < 76.6 || z > 102)
    for (const y of [0.659, 3.159, 4.113, 6.53, 7.475, 9.83, h - 0.168]) {
      k.box(0, y, 0.06, w, 0.119, 0.203, stone)
      k.box(0, y + 0.071, 0.104, w, 0.033, 0.196, 'stone:#af967d')
    }
    if (end) {
      leaded(k, 0, 1.764, 2.203, 1.583, 3, stone)
      oriel(k)
      gable(k, w, h)
    } else {
      const n = Math.max(1, Math.round(w / 3.357))
      for (let i = 0; i < n; i++) {
        const u = w * ((i + 0.5) / n - 0.5)
        for (const y of levels) leaded(k, u, y, Math.min((w / n) * 0.55, 1.736), 1.741, 3, stone)
        if (east && i % 2 === 1) k.at(u, 0, 0, 0, () => gable(k, 3.1, h))
      }
      if (east) drain(k, w / 2 - 0.143, h)
    }
    if (x < -99 && w > 10) {
      for (const j of [-1, 1]) {
        k.box(w * 0.284 * j, h + 1.156, -1.206, 1.901, 3.545, 1.129, brick)
        for (const u of [2.692, 2.934]) k.box(w * 0.284 * j, h + u, -1.206, 2.12, 0.149, 1.27, stone)
      }
    }
    return true
  },
  extra(k) {
    laneEnd(k)
    k.at(-93.26, 0.048, 73.436, 0.072, () => bicycle(k, '#535460', false))
  },
} satisfies BuildingDetail
