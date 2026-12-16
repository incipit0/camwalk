import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// James Cubitt and Partners, 1965–68. The ground-floor bay projects
// into Webb's Court below three uninterrupted bands of glazing.
// https://www.cambridge2000.com/cambridge2000/html/0009/P9112485.html
// https://www.esc.cam.ac.uk/files/woodcock2023buildingstones.pdf p.7
// The return on King's Lane is visible from 52.2034779,0.1165124 facing east.
const stone = 'portland:#d6d4cd'
const facing = 'plaster:#cac9c1'
const concrete = 'plaster:#aaa79d'
const zinc = 'metal:#999d9d'
const frame = 'metal:#333533'
const glass = ['#4d5862', '#6b7479', '#5d6a7a', '#464746', '#797978']

function glazing(k: Kit, w: number, y: number, h: number, count: number) {
  const pitch = w / count
  k.box(0, y, 0.029, w, h + 0.095, 0.063, frame)
  for (let i = 0; i < count; i++) {
    const x = pitch * (i + 0.5) - w / 2
    k.box(x, y, 0.074, pitch - 0.024, h, 0.041, 'glass:' + glass[(i + Math.round(y * 3)) % glass.length])
    if (i % 4 === 1) k.box(x + 0.16 * pitch, y, 0.101, 0.021, h, 0.034, frame)
    if (i) k.box(x - pitch / 2, y, 0.091, 0.033, h, 0.082, frame)
  }
  for (const s of [-1, 1]) k.box(0, y + s * (h / 2 + 0.014), 0.107, w, 0.057, 0.128, frame)
}

function panels(k: Kit, w: number, base: number, h: number, n: number) {
  k.box(0, base + h / 2, 0.019, w, h, 0.047, '#777572')
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n - w / 2
    k.box(x, base + h / 2, 0.052, w / n - 0.014, h - 0.014, 0.046, i % 3 === 1 ? 'plaster:#c5c4bc' : facing)
  }
}

function college(k: Kit, w: number, h: number, west: boolean) {
  const n = 6,
    pitch = w / n
  const ys = west ? [3.834, 6.319, 8.804] : [4.545, 7.602]
  let base = 2.835
  for (const y of ys) {
    panels(k, w, base, y - base - 0.591, n)
    glazing(k, w, y, 1.108, n * 4)
    base = y + 0.591
  }
  panels(k, w, base, h - base, n * 2)
  // Vertical recessed windows between the stone blades, dark runoff
  // at the base of each opening and flashing along the parapet.
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * pitch - w / 2
    k.at(x, 0, 0.061, 0, () => {
      k.box(0, h - 2.5, 0.023, 1.178, 0.336, 0.042, 'plaster:#9a998e')
      glazing(k, 1.132, h - 1.537, 1.377, 1)
      k.box(0, h - 1.338, 0.162, 1.143, 0.053, 0.058, frame)
      k.box(0, h - 2.247, 0.106, 1.166, 0.076, 0.222, frame)
      k.box(0, h - 2.629, 0.012, pitch, 0.027, 0.058, '#99988f')
    })
    for (const s of [-1, 1]) {
      const d = (pitch - 1.148) / 2
      k.box(x + s * (0.574 + d / 2), h - 1.25, 0.118, d - 0.009, 2.678, 0.132, stone)
      k.box(x + s * (0.574 + d / 2), h + 0.098, 0.083, d, 0.037, 0.258, zinc)
    }
  }
  k.box(0, h - 0.025, 0.036, w, 0.066, 0.135, frame)
}

export default {
  id: 'w164848641',
  name: 'Keynes Building, King’s College',
  view: [-74.7, 59.908, -67.784, 57.114, 4.16],
  wall: stone,
  roof: 'metal:#959997',
  // Upper wall above the clipped bay. Retain the original outline
  // for the ground glass and the existing collision mesh.
  shell(b) {
    return { ...b, points: b.points.filter(([x, z]) => x > -72.5 || z <= 28.44 || z >= 48.59) }
  },
  facade() {
    return true
  },
  extra(k, b, h) {
    const p = b.points
    const span = (i: number, j: number, draw: (w: number) => void) => {
      const a = p[i],
        v = p[j]
      k.at((a[0] + v[0]) / 2, 0, (a[1] + v[1]) / 2, yawOf(a, v), () => draw(length(a, v)))
    }
    span(16, 8, (w) => college(k, w, h, true))
    const cap = (i: number): [number, number, number] => [p[i][0], 2.833, p[i][1]]
    k.tri(cap(14), cap(13), cap(12), zinc)
    k.tri(cap(14), cap(12), cap(11), zinc)
    for (let i = 16; i > 8; i--)
      span(i, i - 1, (w) => {
        k.box(0, 1.402, -0.027, w, 2.838, 0.117, concrete)
        if (i === 14 || i === 9) return
        const door = i === 10
        glazing(k, w - 0.101, door ? 1.208 : 1.41, door ? 2.31 : 1.99, Math.max(2, Math.round(w / 0.837)))
        k.box(0, 2.601, 0, w, 0.447, 0.311, facing)
        if (door) k.box(0, 1.144, 0.207, 0.048, 0.586, 0.064, zinc)
      })
    span(4, 0, (w) => {
      college(k, w, h, false)
      glazing(k, w - 0.21, 1.378, 2.492, 21)
    })
    // King's Lane bends beneath the neighbouring building here.
    // Keep all details shallow and clear of the footway.
    span(7, 6, (length) => {
      const w = length - 2.052
      k.at(-1.026, 0, 0, 0, () => {
        panels(k, w, 0, 2.872, 3)
        k.box(0, 0.166, 0.073, w, 0.343, 0.066, concrete)
        let base = 2.872
        for (const y of [3.99, 6.542, 9.094, 11.646]) {
          panels(k, w, base, y - base - 0.59, 3)
          glazing(k, w - 0.048, y, 1.124, 6)
          base = y + 0.59
        }
        panels(k, w, base, h - base, 3)
        k.box(0, h + 0.018, 0, w, 0.091, 0.272, zinc)
      })
      k.at(w / 2, 0, 0.041, 0, () => {
        panels(k, 2.052, 0, h + 0.029, 2)
        for (const y of [3.019, 6.37, 9.723, h]) k.box(0, y, 0.08, 2.044, 0.023, 0.028, '#8b8982')
        for (const u of [-0.966, 0, 0.966]) k.box(u, h + 0.495, 0.012, 0.039, 1.011, 0.043, frame)
        for (const y of [0.54, 0.989]) k.box(0, h + y, 0.012, 1.974, 0.039, 0.044, frame)
      })
    })
  },
} satisfies BuildingDetail
