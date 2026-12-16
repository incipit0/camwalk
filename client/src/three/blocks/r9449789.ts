import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { yawOf, length } from '../streetPlan'
import { leaded } from './garretWindows'
import type { Vec2 } from '../../geo'

// Wilkins' New Court. Its Garret Hostel elevation is a plain gault service
// range between the polygonal turrets, unlike the court-facing elevations.
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=1
// https://www.johngellisarchitect.com/architecture/trinity-hall-music-room-cambridge-england
const iron = 'metal:#343731',
  lintel = 'stock:#c9b694'
const cream = '#e2dfcd',
  honey = 'stone:#e6c791'

function turret(k: Kit, x: number, z: number) {
  k.at(x, 0, z, 0, () => {
    k.cyl(0, 7.51, 0, 1.046, 1.046, 15.06, honey, 8)
    for (const h of [0.59, 4.26, 9.46, 13.77, 14.22, 15.02]) {
      k.cyl(0, h, 0, 1.14, 1.093, 0.123, honey, 8)
      k.cyl(0, h + 0.091, 0, 1.131, 1.181, 0.069, 'stone:#cdad76', 8)
    }
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, ((i + 0.5) * Math.PI) / 4, () => {
        k.box(0, 15.46, 0.948, 0.449, 0.687, 0.259, honey)
        k.box(0, 15.82, 0.95, 0.482, 0.063, 0.293, 'stone:#d4b583')
      })
  })
}

function casement(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y, 0.026, w, h, 0.072, '#4d473d')
  k.box(x, y, 0.071, w - 0.093, h - 0.076, 0.023, 'glass:#9a9d97')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.084), y, 0.09, 0.047, h - 0.064, 0.038, cream)
    k.box(x + s * (w / 2 + 0.014), y, 0.063, 0.079, h + 0.044, 0.162, lintel)
  }
  k.box(x, y + 0.122, 0.092, w - 0.133, 0.057, 0.038, cream)
  if (w > 0.65) k.box(x, y, 0.084, 0.032, h - 0.114, 0.031, cream)
  k.box(x, y + h / 2 + 0.122, 0.054, w + 0.246, 0.242, 0.131, lintel)
  k.box(x, y - h / 2 - 0.034, 0.107, w + 0.197, 0.083, 0.266, 'stone:#ada28b')
}

// The stone range facing the Backs has an entirely different treatment
// from the service range. The Avenue and the private passage meet at
// vertex 10. Place the gate tower on that axis. Bay spacing is estimated.
// https://historicengland.org.uk/listing/the-list/list-entry/1106371
// https://www.cambridge2000.com/cambridge2000/html/0002/P2260180.html
function backs(k: Kit, points: Vec2[], h: number) {
  const north = points[14],
    gate = points[10],
    south = points[7]
  function courses(w: number, top: number) {
    for (const y of [0.54, 3.83, 7.55, top - 0.31]) {
      k.box(0, y, 0.095, w, 0.161, 0.237, honey)
      k.box(0, y + 0.104, 0.162, w, 0.074, 0.198, 'stone:#f2d8aa')
    }
    k.box(0, top + 0.162, 0, w, 0.447, 0.368, honey)
    const n = Math.round(w / 1.26)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      k.box(x, top + 0.643, 0, 0.69, 0.548, 0.374, honey)
      k.box(x, top + 0.92, 0, 0.763, 0.097, 0.449, 'stone:#e9d5b3')
    }
  }
  for (let i = 7; i < 14; i++) {
    const a = points[i + 1],
      b = points[i],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, h / 2, -0.041, w + 0.036, h, 0.12, 'stone:#d7bc89')
      courses(w, h)
      if (w < 3.7) return
      const n = Math.round(w / 3.28)
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        if (
          (Math.abs(length(a, gate) - x - w * 0.5) < 3.9 && i >= 10) ||
          (length(a, gate) + w * 0.5 + x < 4.06 && i < 10)
        )
          continue
        for (const y of [2.06, 5.833, 9.443]) {
          leaded(k, x, y, 1.585, 2.118, 2, honey)
          k.box(x, y + 1.164, 0.149, 1.987, 0.127, 0.319, honey)
        }
      }
    })
  }
  k.at(gate[0], 0, gate[1], yawOf(north, south), () => {
    k.box(0, 7.091, 0.156, 7.72, 14.21, 1.056, honey)
    k.at(0, 0, 0.707, 0, () => {
      courses(7.763, 14.15)
      for (const y of [6.477, 10.334]) leaded(k, 0, y, 3.51, 2.463, 4, honey)
      for (const s of [-1, 1]) {
        k.box(s * 3.29, 6.982, 0.015, 0.853, 14.088, 0.887, honey)
        for (const y of [0.47, 4.71, 8.37, 12.595, 14.091])
          k.box(s * 3.29, y, 0.011, 1.027, 0.211, 1.067, 'stone:#efd8a5')
      }
      // Shallow four-centred arch. Gate leaves mark the private threshold.
      k.box(0, 1.358, 0.088, 3.861, 2.749, 0.119, '#30251e')
      for (const s of [-1, 1]) {
        let u = s * 1.93,
          v = 2.73
        k.box(u, 1.36, 0.227, 0.288, 2.737, 0.475, honey)
        for (let j = 1; j <= 12; j++) {
          const t = (j * Math.PI) / 24,
            x = s * (1.272 * Math.cos(t) + 0.658 * (1 - j / 12)),
            y = 2.73 + 1.029 * Math.sin(t) + (0.396 * j) / 12
          k.tri([0, 2.72, 0.15], [u, v, 0.15], [x, y, 0.15], '#332720')
          k.rod(u, v, 0.213, x, y, 0.213, 0.16, honey, 9)
          k.rod(u, v, 0.364, x, y, 0.364, 0.047, 'stone:#efd9ad', 8)
          u = x
          v = y
        }
        for (let j = 1; j <= 9; j++) k.box(s * j * 0.182, 1.327, 0.156, 0.027, 2.685, 0.041, '#4c3927')
        for (const y of [0.397, 2.338]) k.box(s * 0.911, y, 0.192, 1.739, 0.117, 0.056, iron)
      }
    })
  })
}

export default {
  id: 'r9449789',
  name: 'Trinity College · New Court, Garret Hostel Lane',
  view: [-180.21, -242.66, -170.11, -243.77, 3.87],
  extra(k, b, h) {
    backs(k, b.points, h)
    turret(k, -190.36, -247.3)
    turret(k, -124.43, -238.84)
  },
  facade(k, { w, h, z, x }) {
    if (x < -182.49 && z < -246.6 && z > -304.88) return true
    if (z < -245 || z > -239 || w < 64 || x > -140) return false
    k.box(0, h / 2, 0.018, w, h, 0.047, 'stock:#e1d6bc')
    k.box(0, 0.537, 0.047, w, 1.106, 0.034, 'stock:#b3b199')
    k.box(0, h - 0.08, 0.124, w, 0.153, 0.296, 'stone:#c4b795')
    k.box(0, h - 0.331, 0.193, w, 0.166, 0.16, iron)
    const spacing = w / 22
    for (let i = 0; i < 22; i++) {
      const u = (i - 10.5) * spacing
      const stair = i % 5 === 2
      if (!stair) casement(k, u, 2.34, 0.852, 1.476)
      else k.box(u, 0.424, 0.082, 0.327, 0.254, 0.121, 'grate:#423a30')
      casement(k, u, stair ? 4.43 : 6.16, stair ? 0.63 : 0.881, stair ? 2.053 : 1.573)
      casement(k, u, stair ? 8.25 : 9.943, 0.923, 1.738)
      if (i % 6 !== 0) continue
      const xp = u + 1.477
      k.rod(xp, 0, 0.209, xp, h - 0.233, 0.209, 0.071, iron)
      for (let y = 0.511; y < h - 0.4; y += 2.455) k.cyl(xp, y, 0.209, 0.091, 0.096, 0.111, iron)
    }
    for (const x of [-15.05, 18.45]) {
      k.rod(x, 3.916, 0.067, x, 3.916, 0.86, 0.036, iron)
      k.rod(x, 3.564, 0.059, x, 3.916, 0.627, 0.027, iron)
      k.box(x, 3.95, 0.891, 0.48, 0.107, 0.414, iron)
      k.box(x, 3.883, 0.891, 0.421, 0.068, 0.392, '#dad5ba')
    }
    return true
  },
} satisfies BuildingDetail
