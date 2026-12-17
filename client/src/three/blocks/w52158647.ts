import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// North side of Station Road. The original courtyard block has two
// dark glazed slots and an off-centre opening light in each bedroom bay.
// https://www.johnpaul.ie/case-studies/the-tamburlaine-hotel/
// https://www.johnpaul.ie/wp-content/uploads/2022/01/The-Tamburlaine-Hotel-01.jpg
// https://www.geograph.org.uk/photo/7836240
// https://democracy.cambridge.gov.uk/documents/s66032/24-00943-FUL%20Clayton%20Hotel.pdf#page=3
// https://gcadesign.co.uk/portfolio/clayton-hotel-cambridge/
const stone = 'portland:#e5dcca',
  panel = 'plaster:#f6f1e9',
  bronze = 'metal:#796452',
  frame = 'metal:#51443a',
  glass = 'glass:#8099a2'
const base = 4.53,
  pitch = 3.16,
  top = base + 5 * pitch + 0.21

function bedroom(k: Kit, x: number, row: number, side: number, shutter = false) {
  const y = base + (row + 0.5) * pitch
  if (shutter) k.box(x + side * 1.7, y, 0.032, 1.66, 2.71, 0.073, panel)
  k.box(x, y, 0.044, 1.76, 2.73, 0.103, frame)
  k.box(x, y, 0.096, 1.619, 2.59, 0.024, row % 3 ? glass : 'glass:#718d94')
  k.box(x + side * 0.24, y, 0.125, 0.067, 2.61, 0.064, bronze)
  k.box(x + side * 0.534, y + 0.133, 0.125, 0.564, 0.074, 0.064, bronze)
  k.box(x, y - 1.39, 0.078, 1.8, 0.056, 0.192, stone)
}

function awning(k: Kit, x: number, w: number, patterned: boolean) {
  k.box(x, 2.1, 0.06, w, 4.25, 0.143, 'glass:#415752')
  const bays = Math.ceil(w / 1.56)
  for (let i = 0; i <= bays; i++) k.box(x + w * (i / bays - 0.5), 2.1, 0.16, 0.07, 4.28, 0.077, bronze)
  k.box(x, 2.61, 0.159, w, 0.107, 0.074, bronze)
  k.box(x, 3.61, 0.907, w, 0.066, 1.68, '#5ea8a0', 0.611)
  if (patterned) {
    for (let i = 0; i < 9; i++)
      k.box(x + (w / 9) * (i - 4), 3.646, 0.936, 0.148, 0.018, 1.68, i % 2 ? '#a8c6c1' : '#c7b299', 0.611)
  }
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.078)
    k.rod(u, 3.07, 0.18, u, 3.095, 1.585, 0.022, bronze)
  }
}

function entrance(k: Kit) {
  k.box(0, 2.1, 0.062, 7.1, 4.31, 0.155, 'glass:#353f3e')
  for (const x of [-3.44, -1.54, 0, 1.54, 3.44]) k.box(x, 2.006, 0.184, 0.091, 4.08, 0.096, frame)
  k.box(0, 2.77, 0.181, 7.05, 0.102, 0.1, bronze)
  for (const s of [-1, 1]) k.cyl(s * 0.168, 1.28, 0.274, 0.027, 0.027, 1.22, bronze, 8)
  // The bronze fins stop on a projecting, glazed canopy. Side lettering
  // faces the station and the approach from Tenison Road.
  k.box(0, 6.04, 0.075, 7.08, 2.93, 0.164, 'glass:#555b53')
  for (let i = -3; i <= 3; i++) {
    k.box(i * 1.15, 6.024, 0.372, 0.102, 2.976, 0.76, bronze)
    k.box(i * 1.15, 4.09, 2.08, 0.057, 0.079, 4.08, frame)
  }
  k.box(0, 4.202, 2.086, 7.03, 0.099, 4.08, 'glass:#c2ccc7')
  function fascia(w: number) {
    k.box(0, 4.274, 0, w, 0.531, 0.164, frame)
    k.sign(0, 4.274, 0.089, w - 0.36, 0.481, 'CLAYTON HOTEL', '#382e29', '#fff6df', 0, {
      font: 'Arial',
      weight: 650,
      tracking: 0.12,
      height: 0.79,
    })
  }
  k.at(0, 0, 4.085, 0, () => fascia(7.17))
  for (const s of [-1, 1]) k.at(s * 3.504, 0, 2.069, (s * Math.PI) / 2, () => fascia(4.04))
}

function street(k: Kit, w: number) {
  for (const s of [-1, 1]) {
    const slot = s * 10.17
    k.box(slot, top / 2, 0.041, 2.87, top, 0.09, 'metal:#414b4d')
    for (let row = 0; row < 5; row++) {
      const y = base + (row + 0.5) * pitch
      k.box(slot, y, 0.101, 2.66, 2.754, 0.038, glass)
      k.box(slot + s * 0.48, y, 0.138, 0.073, 2.78, 0.084, frame)
      bedroom(k, s * (row ? 6.42 : 6.18), row, -s, true)
      if (row) bedroom(k, s * 2.09, row, -s)
      bedroom(k, s * (row === 4 || row === 0 ? 13.3 : 14.69), row, s, true)
      bedroom(k, s * (row === 0 ? 18.7 : 18.4), row, -s)
    }
    for (const u of [8.58, 11.76]) k.box(s * u, top / 2, 0.138, 0.36, top, 0.31, stone)
    for (const u of [3.72, 8.38, 11.96, 16.11, w / 2 - 0.37]) {
      k.box(u * s, 2.231, 0.14, 0.748, 4.606, 0.354, 'portland:#d8c3a9')
      k.box(u * s, 4.758, 0.114, 0.192, 0.276, 0.258, 'metal:#a4a6a1')
    }
    awning(k, s * 6.05, 3.86, true)
    awning(k, s * 14.035, 3.36, false)
  }
  awning(k, 19.7, 6.35, false)
  // Decorative screen in the broad western bay nearest Microsoft.
  k.box(-19.7, 2.24, 0.023, 6.34, 4.57, 0.06, panel)
  for (let i = -2; i <= 2; i++) {
    for (const s of [-1, 1]) {
      const x = -19.7 + i * 0.857 + s * 0.3
      k.box(x, 2.813, 0.095, 0.048, 3.226, 0.078, '#94974a')
      k.box(x - s * 0.114, 2.905, 0.095, 0.047, 3.042, 0.078, '#abad64')
    }
    k.box(-19.7 + i * 0.857, 1.172, 0.093, 0.65, 0.059, 0.073, bronze)
  }
  entrance(k)
  // The glass-railed terrace wraps a set-back seventh storey.
  k.box(0, top + 1.49, -9.92, w - 6.36, 3.036, 12.73, 'glass:#647882')
  k.box(13.51, top + 1.49, -25.22, 13.51, 3.036, 17.91, 'metal:#818786')
  for (let i = -10; i <= 10; i++) k.box(i * 2.012, top + 1.495, -3.411, 0.11, 3.094, 0.47, bronze)
  k.box(0, top + 3.021, -9.92, w - 6.19, 0.164, 13.15, frame)
}

// Leave the stepped service yard at the mapped ground-floor extent. Only
// the bedroom wings rise around the open roof over the back of the foyer.
// Estimate the inner corners from the aerial view in the 2024 meeting directions.
// https://www.railfuture.org.uk/east/meetings/Railfuture-East-Anglian-Branch-Meeting-07-Dec-2024-Cambridge.pdf#page=2
const inner: Vec2 = [1238.4, 1026.85],
  west: Vec2 = [1211.95, 1021.25]

const model: BuildingDetail = {
  id: 'w52158647',
  name: 'Clayton Hotel Cambridge',
  aliases: ['Tamburlaine Hotel', '27–29 Station Road'],
  view: [1235.54, 1063.12, 1231, 1042.35, 8.4],
  wall: stone,
  eaves: top,
  roofRise: 0,
  roof: 'slate:#a8a7a2',
  shell(f) {
    const [a, b, c, , , front] = f.points
    return { ...f, points: [a, b, c, inner, west, front] }
  },
  extra(k, { points }) {
    const [, , , d, e] = points
    const slab = ([x, z]: Vec2): [number, number, number] => [x, base, z]
    k.tri(slab(inner), slab(d), slab(e), 'slate:#979693')
    k.tri(slab(inner), slab(e), slab(west), 'slate:#979693')
    for (const [a, b] of [
      [d, e],
      [e, west],
    ]) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1]
      k.at(a[0] + dx / 2, 0, a[1] + dz / 2, Math.atan2(-dz, dx), () => {
        const w = Math.hypot(dx, dz)
        k.box(0, base / 2 - 0.075, -0.1, w + 0.07, base + 0.15, 0.2, stone)
        k.box(0, base, 0, w + 0.054, 0.119, 0.321, bronze)
      })
    }
  },
  facade(k, { a, w }) {
    const front = near(a, 1207.9, 1037.1)
    const east = near(a, 1254.1, 1047.6)
    k.box(0, top, 0, w + 0.07, 0.118, 0.346, stone)
    k.box(0, top + 0.921, -0.087, w, 0.041, 0.043, 'metal:#808887')
    const posts = Math.ceil(w / 2.36)
    for (let i = 0; i < posts; i++)
      k.box(w * (i / posts - 0.5), top + 0.46, -0.087, 0.028, 0.928, 0.028, 'metal:#808887')
    if (front) street(k, w)
    else {
      const n = Math.floor(w / 3.64)
      const westEnd = near(a, ...west)
      for (let i = 0; i < n; i++) {
        const x = w * ((i + 0.5) / n - 0.5)
        if (!westEnd || i === n - 1)
          for (let row = 0; row < 5; row++) bedroom(k, x, row, i % 2 ? -1 : 1, east && i % 2 === 0)
        if (east && i < 3) awning(k, x, w / n - 0.64, true)
        else if (east) {
          k.box(x, 2.22, 0.042, 1.61, 3.22, 0.099, frame)
          k.box(x, 2.22, 0.098, 1.47, 3.09, 0.026, 'glass:#526563')
          k.box(x, 2.22, 0.128, 0.058, 3.11, 0.062, bronze)
          k.box(x, 3.03, 0.128, 1.48, 0.072, 0.062, bronze)
          k.box(x, 0.612, 0.078, 1.67, 0.095, 0.21, stone)
        }
      }
    }
    return true
  },
}
export default model
