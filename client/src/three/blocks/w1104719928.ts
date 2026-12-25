import type { Kit } from '../kit'
import { panel, sheet, type Point } from '../regional/westCambridgeLabs'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Gates cycle park. April 2002, June 2006, the 2018 stand survey and the
// two April 2026 views along J J Thomson Avenue. The current fence divides
// the northern compound from the open racks under the same fabric roof.
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/1757-133m.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/bikepark0302.jpg
// https://www.cl.cam.ac.uk/newlabphotos/WGBJune.2006/index.html
// https://www.cl.cam.ac.uk/local/committees/buildings-environment/papers/2018-04-30-agenda.pdf#page=6
// https://www.cl.cam.ac.uk/local/committees/buildings-environment/papers/2023-01-18-agenda.pdf#page=6
// https://www.cl.cam.ac.uk/facilities/cycling/
// https://www.google.com/maps/@?api=1&map_action=pano&pano=E-mBxe6PG92N7PY_KttLfQ&heading=91.97&pitch=6
// https://www.google.com/maps/@?api=1&map_action=pano&pano=N_B1FgJ8aCziPaD3AL0XWA&heading=26.26&pitch=6
const steel = 'metal:#97a2a6',
  grey = 'metal:#727b7e',
  cable = 'metal:#545b5f',
  canvas = '#f7f7f3',
  base = 0.054,
  // The survey rises by 0.2 m under the western bays. Keep the paving above it.
  lift = 0.2,
  neck = 5.08,
  depth = 5.015,
  rim = 0.38

// Concentrate facets at the sharp change in pitch near the collar.
const folds = [0, 0.25, 0.5, 0.75, 1].map((t) => {
  const r = t ** 1.37
  return { r, rise: (1 - r) ** 2.24 }
})

// The twelve funnels share eight profiles. Each side either meets another
// panel along a valley or pulls back into a scallop at the free edge.
function profiles(step: number) {
  const corners = [
    [-step / 2, -depth / 2],
    [step / 2, -depth / 2],
    [step / 2, depth / 2],
    [-step / 2, depth / 2],
  ]
  return corners.map(([a, b], side) => {
    const [u, v] = corners[(side + 1) % 4]
    function profile(free: boolean) {
      const spans = free ? 6 : 4,
        rays: Point[][] = [],
        bolts: [number, number][] = []
      for (let i = 0; i <= spans; i++) {
        const t = i / spans,
          dx = a + (u - a) * t,
          dz = b + (v - b) * t,
          radius = Math.hypot(dx, dz)
        const arch = 4 * t * (1 - t)
        const length = radius - rim - (free ? 0.31 * arch : 0)
        const y = 2.32 + arch * (free ? 0.385 : 0.7)
        rays.push(
          folds.map(({ r, rise }): Point => {
            const f = (rim + length * r) / radius
            return [dx * f, y + (neck - y) * rise, dz * f]
          })
        )
        if (i % 2 === 0 && i < spans) {
          const mid = (i + 0.5) / spans,
            x = a + (u - a) * mid,
            z = b + (v - b) * mid,
            f = rim / Math.hypot(x, z)
          bolts.push([x * f, z * f])
        }
      }
      return { rays, bolts }
    }
    return { edge: profile(true), valley: profile(false) }
  })
}

function sail(k: Kit, bay: number, row: number, sides: ReturnType<typeof profiles>) {
  const free = [row === 1, bay === 5, row === 0, bay === 0]
  const lip = (x: number, z: number): Point => [x * 1.08, neck + 0.074, z * 1.08]
  for (let side = 0; side < 4; side++) {
    const { rays, bolts } = free[side] ? sides[side].edge : sides[side].valley
    for (let i = 0; i < rays.length - 1; i++) {
      const a = rays[i],
        b = rays[i + 1]
      // Fold a steel band and a narrow bolted lip around the clear opening.
      const [l, , f] = a[0],
        [r, , g] = b[0]
      sheet(k, [l, neck - 0.039, f], [r, neck - 0.039, g], [r, neck + 0.068, g], [l, neck + 0.068, f], steel)
      sheet(k, [l, neck + 0.068, f], [r, neck + 0.068, g], lip(r, g), lip(l, f), grey)
      if (i % 2 === 0) {
        const [X, Z] = bolts[i / 2]
        const dx = (r - l) * 0.132,
          dz = (g - f) * 0.132
        sheet(
          k,
          [X - dx, neck - 0.004, Z - dz],
          [X + dx, neck - 0.004, Z + dz],
          [X + dx, neck + 0.032, Z + dz],
          [X - dx, neck + 0.032, Z - dz],
          cable
        )
      }
      if (free[side]) {
        const [p, y, q] = a[4],
          [U, Y, V] = b[4]
        sheet(k, a[4], b[4], [U, Y - 0.043, V], [p, y - 0.043, q], '#e1dfd0')
      }
      for (let j = 0; j < 4; j++) {
        sheet(k, a[j], b[j], b[j + 1], a[j + 1], i % 3 ? canvas : '#f3f4f3')
        if (i !== 0) continue
        const [X, H, Z] = a[j],
          [P, T, Q] = a[j + 1]
        sheet(
          k,
          [X - 0.017, H + 0.009, Z],
          [X + 0.017, H + 0.009, Z],
          [P + 0.017, T + 0.009, Q],
          [P - 0.017, T + 0.009, Q],
          '#dbdcd8'
        )
      }
    }
  }

  // A single mast rakes towards the throat. The short crosshead meets
  // the ring from the inside and supports a light below the membrane.
  const foot = row ? 0.91 : -0.91
  k.rod(0, base, foot, 0, neck + 0.009, 0, 0.066, steel)
  k.cyl(0, base + 0.044, foot, 0.107, 0.107, 0.088, grey, 8)
  k.rod(0, neck + 0.012, -rim, 0, neck + 0.012, rim, 0.028, grey)
  k.box(0, 2.566, foot / 2, 0.219, 0.128, 0.247, grey)
  k.box(0, 2.551, foot / 2 + 0.198, 0.211, 0.056, 0.176, '#ebe7d6')
}

const tyre = '#282a2c'
// Lay the narrower tread through the sidewall. Every second point is
// enough for the edge seen between adjacent wheels. Share the two profiles
// across the ranks, including the spokes running right across the hub.
function tyreProfile(count: number, spokes: number) {
  const faces: [Point, Point, Point, Point][] = [],
    wires: [Point, Point, Point, Point][] = []
  const p = (i: number, r: number, z = 0): Point => [
    Math.sin((2 * Math.PI * i) / count) * r,
    0.352 - Math.cos((2 * Math.PI * i) / count) * r,
    z,
  ]
  for (let i = 0; i < count; i++) {
    faces.push([p(i, 0.352), p(i + 1, 0.352), p(i + 1, 0.305), p(i, 0.305)])
    if (i % 2 === 0)
      faces.push([p(i, 0.352, -0.017), p(i, 0.352, 0.017), p(i + 2, 0.352, 0.017), p(i + 2, 0.352, -0.017)])
  }
  for (let i = 0; i < spokes; i++) {
    const a = (count * i) / (2 * spokes),
      b = a + count / 2
    // Tilt each wire across its width so both tips meet the sidewall
    // without laying the metal and rubber surfaces on the same plane.
    wires.push([p(a, 0.311, -0.002), p(a + 0.05, 0.311, 0.002), p(b, 0.311, 0.002), p(b + 0.05, 0.311, -0.002)])
  }
  return { faces, wires }
}
const outerWheel = tyreProfile(16, 5),
  innerWheel = tyreProfile(12, 4)
function wheel(k: Kit, x: number, inside: boolean) {
  const { faces, wires } = inside ? innerWheel : outerWheel
  k.at(x, 0, 0, 0, () => {
    for (const [a, b, c, d] of faces) sheet(k, a, b, c, d, tyre)
    for (const [a, b, c, d] of wires) sheet(k, a, b, c, d, steel)
    k.box(0, 0.352, 0, 0.033, 0.033, 0.092, grey)
  })
}

function cycle(k: Kit, index: number, inside: boolean) {
  const paint = ['#314b5c', '#5b645a', '#8a4431', '#414849', '#3b5564', '#bebdb2', '#32616e', '#2c3037'][
    index % 8
  ]
  for (const x of [-0.519, 0.519]) wheel(k, x, inside)
  function tube(x: number, y: number, a: number, b: number, r: number, tint: string) {
    // Instanced square sections stay legible from both sides of the rack.
    const z = tint === paint ? 0.042 : tint === grey ? 0.036 : 0.012
    k.box(
      (x + a) / 2,
      (y + b) / 2,
      z,
      Math.hypot(a - x, b - y),
      2 * r,
      2 * r,
      tint,
      0,
      0,
      Math.atan2(b - y, a - x)
    )
  }
  const bar = index % 3 ? 0.74 : 0.46,
    height = 0.98 + (index % 4) * 0.037
  tube(-0.519, 0.352, -0.154, 0.74, 0.014, paint)
  tube(-0.519, 0.352, -0.02, 0.306, 0.016, grey)
  tube(-0.02, 0.306, -0.224, 0.968, 0.023, paint)
  tube(-0.02, 0.306, 0.362, 0.746, 0.025, paint)
  tube(-0.02 - 0.31 * (bar - 0.306), bar, 0.338, 0.804, 0.019, paint)
  tube(0.519, 0.352, 0.338, 0.809, 0.022, paint)
  tube(0.338, 0.809, 0.381, height, 0.017, steel)
  k.box(-0.02, 0.302, 0, 0.051, 0.285, 0.053, grey, 0, 0, index * 0.71)
  for (const side of [-1, 1]) {
    const a = -0.02 + Math.sin(index * 0.71) * side * 0.127,
      b = 0.302 - Math.cos(index * 0.71) * side * 0.127
    sheet(
      k,
      [a - 0.041, b, 0],
      [a + 0.041, b, 0],
      [a + 0.041, b, 0.156 * side],
      [a - 0.041, b, 0.156 * side],
      tyre
    )
  }
  k.box(-0.227, 0.973, 0, 0.248, 0.057, 0.148, tyre)
  k.box(0.381, height, 0, 0.039, 0.034, 0.531, grey)
  for (const s of [-1, 1])
    sheet(
      k,
      [0.4, height, s * 0.256],
      [0.38, height + 0.029, s * 0.256],
      [0.223, height + 0.026, s * 0.271],
      [0.229, height - 0.024, s * 0.271],
      tyre
    )
  if (index % 5 === 2) {
    k.box(-0.491, 0.75, 0, 0.422, 0.026, 0.156, grey)
    k.box(-0.49, 0.614, 0.114, 0.35, 0.311, 0.142, index % 2 ? '#743829' : '#393937')
    tube(-0.519, 0.352, -0.573, 0.748, 0.011, grey)
    tube(-0.29, 0.749, -0.158, 0.736, 0.011, grey)
  }
}

function stand(k: Kit) {
  // Galvanised Sheffield hoop, with a small bevel at the two shoulders.
  for (const side of [-1, 1]) {
    k.box(side * 0.376, 0.38, 0, 0.044, 0.76, 0.042, steel)
    k.box(side * 0.3355, 0.7885, 0, 0.139, 0.039, 0.041, steel, 0, 0, (-side * Math.PI) / 4)
  }
  k.box(0, 0.829, 0, 0.614, 0.044, 0.042, steel)
}

function fence(k: Kit, length: number, returns = false) {
  const spans = Math.ceil(length / 2.52)
  // The straight runs already supply the corner posts.
  for (let i = returns ? 1 : 0; i <= spans - (returns ? 1 : 0); i++)
    k.box((length * i) / spans, 1.139, 0, 0.057, 2.17, 0.057, grey)
  for (const y of [0.15, 1.004, 2.144]) k.box(length / 2, y, 0, length, 0.047, 0.052, steel)
  for (let i = 1; i < spans * 10; i++)
    if (i % 10) panel(k, (i * length) / (spans * 10), 1.149, 0.016, 0.013, 1.988, grey)
  for (let i = 1; i < 19; i++) panel(k, length / 2, 0.15 + (1.994 * i) / 19, 0.021, length, 0.011, steel)
}

function racks(k: Kit, step: number) {
  // The eastern gate faces the gallery. The paved outer edge and all
  // openings stay inside the pre-existing, non-traversable compound.
  const length = 3 * step - 0.11
  k.at(-length, 0, -0.26, 0, () => fence(k, length))
  for (const x of [-length, 0]) k.at(x, 0, -0.26, Math.PI / 2, () => fence(k, 9.8, true))
  k.at(-length, 0, -10.06, 0, () => fence(k, 2.16))
  k.at(4 - length, 0, -10.06, 0, () => fence(k, length - 4))
  k.box(3.08 - length, 2.136, -10.06, 1.87, 0.122, 0.132, grey)
  // The current stand count is unmeasured. Leave cross aisles between
  // racks and vary both occupancy and direction along each row.
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 5; j++) {
      const x = (i - 2.5) * step + (j - 2) * 1.107
      for (let row = 0; row < 4; row++) {
        const z = [-1.433, -3.503, -6.78, -8.909][row]
        const index = 43 * i + 7 * j + row * 13
        if (j === 2) continue // inclined roof masts
        k.at(x, base, z, Math.PI / 2, () => stand(k))
        if (index % 9 === 0 || (i === 5 && row === 1 && j === 4)) continue
        const inside = row === 1 || row === 2
        // Racks beside both entrances are busier than the middle aisle.
        const end = i === 0 || i === 5
        if (!end && (inside ? index % 11 > 1 : index % 4 === 3)) continue
        const sign = index % 2 ? -1 : 1
        k.at(
          x + sign * 0.204,
          base,
          z + ((index % 5) - 2) * 0.037,
          (sign * Math.PI) / 2 + ((index % 7) - 3) * 0.045,
          () => cycle(k, index, !end && inside)
        )
      }
    }
  }
}

function canopies(k: Kit, w: number) {
  const step = (w - 0.418) / 6,
    sides = profiles(step)
  for (let i = 0; i < 6; i++)
    for (let row = 0; row < 2; row++)
      k.at((i - 2.5) * step, 0, -0.15 - (row + 0.5) * depth, 0, () => sail(k, i, row, sides))
  for (let i = 0; i <= 6; i++) {
    const x = (i - 3) * step
    for (const s of [-1, 1]) {
      const z = -0.15 - depth + s * depth
      const foot = x * (i === 0 || i === 6 ? 0.962 : 1)
      k.rod(foot, base, z - s * 0.684, x, 2.414, z, 0.058, steel)
      k.rod(x, 2.307, z, foot, base, z, 0.012, cable)
      k.box(x, 2.312, z, 0.197, 0.096, 0.112, grey)
    }
    const z = -0.15 - depth
    if (i === 0 || i === 6) k.rod(x * 0.959, base, z, x, 2.404, z, 0.058, steel)
  }
  racks(k, step)
}

const model: BuildingDetail = {
  id: 'w1104719928',
  name: 'William Gates Building cycle park',
  view: [-1804, -743, -1796.6, -758, 2.85],
  eaves: base + lift,
  roofRise: 0,
  wall: 'stone:#766e68',
  roof: 'pavers:#c4bdb3',
  facade(k, { a, w }) {
    k.box(0, 0.075 + lift, -0.093, w, 0.08, 0.183, 'stone:#938f86')
    if (!near(a, -1787.5, -790.8)) return true
    k.at(0, lift, 0, 0, () => canopies(k, w))
    return true
  },
}
export default model
