import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../roadPlan'
import { walkHeight } from '../walkHeight'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// The former Pye works. The two long walls are very different. Aukett
// Swanke give a clear span of 19 m and soffits from 2.95 to 4.75 m.
// https://www.aukettswanke.com/projects/radio-house/
// The EA 2022 regional composite peak is attributed to the central plant.
const buff = 'stock:#ecdbb7',
  precast = 'stone:#d1c8b8',
  graphite = 'metal:#363e43',
  flashing = 'metal:#86898b',
  roof = 'metal:#a0a3a3',
  spring = 8.75,
  lobby = 6.6

// Local X follows the street wall, with Z decreasing towards the river.
// Use the same circular section for the roof sheet and both arch heads.
function vault(k: Kit, span: number, depth: number, flat: boolean) {
  const rise = 1.8,
    radius = (span * span) / (8 * rise) + rise / 2,
    segments = flat ? 1 : 12
  const height = (x: number) => spring + (flat ? 0 : Math.sqrt(radius * radius - x * x) - radius + rise)
  const near = 0.22,
    far = -depth - 0.28
  for (let i = 0; i < segments; i++) {
    const x = span * (i / segments - 0.5),
      u = span * ((i + 1) / segments - 0.5),
      y = height(x),
      v = height(u)
    // Unroll the arc in metres. A projected UV collapses near the
    // steepest part of each vault, where the normal turns sideways.
    const left = flat ? x : radius * Math.asin(x / radius),
      right = flat ? u : radius * Math.asin(u / radius)
    k.tri([x, y, near], [u, v, near], [u, v, far], roof, [
      [left, near],
      [right, near],
      [right, far],
    ])
    k.tri([x, y, near], [u, v, far], [x, y, far], roof, [
      [left, near],
      [right, far],
      [left, far],
    ])
    for (const side of [1, -1]) {
      const z = side > 0 ? 0 : -depth,
        a = side * x,
        b = side * u,
        fill = side > 0 ? buff : 'glass:#475765'
      // Start the cheeks just below the spring line to keep even the
      // end panels non-degenerate. The cap stands proud of the masonry.
      k.tri([a, spring - 0.05, z], [b, spring - 0.05, z], [b, v, z], fill)
      k.tri([a, spring - 0.05, z], [b, v, z], [a, y, z], fill)
      k.box(
        (x + u) / 2,
        (y + v) / 2 - 0.085,
        z + side * 0.08,
        Math.hypot(u - x, v - y) + 0.07,
        0.245,
        side > 0 ? 0.32 : 0.43,
        flashing,
        0,
        0,
        Math.atan2(v - y, u - x)
      )
    }
  }
}

// The street has punched, metal-framed openings. On the south-east
// elevation the glass runs between concrete piers, with horizontal fins.
function lights(k: Kit, width: number, y: number, high: number, rear: boolean) {
  k.box(0, y, 0.026, width + 0.14, high + 0.16, 0.11, graphite)
  k.box(0, y, 0.085, width, high, 0.046, rear ? 'glass:#405564' : 'glass:#455463')
  const count = rear ? 5 : 4
  for (let j = 1; j < count; j++) k.box(width * (j / count - 0.5), y, 0.117, 0.067, high, 0.095, graphite)
  k.box(0, y + high * 0.22, 0.122, width, 0.068, 0.075, graphite)
  k.box(0, y - high / 2 - 0.075, 0.081, width + 0.25, 0.1, 0.257, rear ? graphite : precast)
  if (rear) {
    for (const z of [0.27, 0.58]) k.box(0, y + high / 2 - 0.14, z, width + 0.14, 0.056, 0.26, flashing)
    for (const x of [-0.36, 0.36]) k.box(width * x, y + high / 2 - 0.24, 0.35, 0.056, 0.15, 0.73, graphite)
  }
}

// The published reception photographs show a stair and metal-clad lift
// behind the glazing. The two flights and their landings fit within one
// structural bay. The recess and internal dimensions are estimates.
function lobbyStair(k: Kit, w: number, step: number) {
  const high = 4.38,
    half = (high - step) / 2,
    steel = 'metal:#61696a'
  k.box(0, step - 0.12, -lobby / 2 + 0.07, w, 0.24, lobby + 0.14, precast)
  k.box(0, 8.61, -lobby / 2, w, 0.18, lobby, precast)
  for (const side of [-1, 1])
    k.box(side * (w / 2 - 0.03), 4.25, -lobby / 2, 0.06, 8.66, lobby, 'plaster:#eadfc7')
  k.box(0, 4.24, -6.52, w, 8.72, 0.18, 'plaster:#e0d6c0')
  k.box(1.43, 4.23, -6.16, 2.99, 8.7, 0.57, steel)
  for (const y of [step, high]) {
    k.box(1.43, y + 1.16, -5.854, 1.64, 2.32, 0.056, graphite)
    for (const x of [1.08, 1.78]) k.box(x, y + 1.101, -5.82, 0.686, 2.2, 0.034, flashing)
  }
  k.box(2.28, step + half - 0.096, -3.2, 1.53, 0.192, 2.62, precast)
  k.box(-2.34, high - 0.096, -3.165, 1.65, 0.192, 2.63, precast)
  k.box(0, high - 0.096, -5.54, w, 0.192, 2.12, precast)
  for (const dir of [1, -1]) {
    const z = dir > 0 ? -2.56 : -3.85,
      y = step + (dir > 0 ? 0 : half)
    for (let i = 1; i <= 13; i++)
      k.box(
        dir * (((i - 0.5) * 3.04) / 13 - 1.52),
        y + (half * i) / 13 - 0.05,
        z,
        3.04 / 13,
        0.1,
        1.27,
        precast
      )
    for (const side of [-1, 1]) {
      const rail = z + 0.57 * side
      k.box(
        0,
        y + half / 2 - 0.08,
        rail,
        Math.hypot(half, 3.04),
        0.18,
        0.08,
        steel,
        0,
        0,
        dir * Math.atan2(half, 3.04)
      )
      k.rod(-dir * 1.52, y + 1, rail, dir * 1.52, y + half + 1, rail, 0.035, graphite, 6)
      for (let i = 0; i <= 4; i++) {
        const x = dir * (i - 2) * 0.76,
          base = y + (half * i) / 4
        k.box(x, base + 0.46, rail, 0.044, 1.09, 0.044, graphite)
      }
    }
  }
  // Low counter set to one side of the entrance.
  k.box(-2.13, step + 0.5, -1.13, 1.69, 1, 0.65, steel)
  k.box(-2.13, step + 1.04, -1.13, 1.82, 0.08, 0.74, precast)
}

function reception(k: Kit, w: number, step: number) {
  lobbyStair(k, w, step)
  const leaf = w / 6,
    top = 8.61
  k.box(0, (top + step) / 2, 0.076, w, top - step, 0.024, 'plateGlass:#a8c1cc')
  for (let i = -3; i <= 3; i++) k.box(leaf * i, (top + step) / 2, 0.16, 0.087, top - step, 0.173, graphite)
  for (const y of [step + 0.08, 2.85, 4.43, 6.76, 8.52]) k.box(0, y, 0.162, w, 0.088, 0.177, graphite)
  k.at(0, step, 0, 0, () => {
    k.box(0, 0.03, 0.19, 2 * leaf, 0.07, 0.42, precast)
    k.box(0, 2.41, 0.21, 2 * leaf, 0.132, 0.14, graphite)
    for (const side of [-1, 1]) {
      k.box((side * leaf) / 2, 0.153, 0.213, leaf, 0.159, 0.087, flashing)
      k.box(side * 0.19, 1.145, 0.353, 0.041, 0.824, 0.048, flashing)
      for (const y of [0.78, 1.51]) k.box(side * 0.19, y, 0.22, 0.041, 0.047, 0.237, flashing)
      for (let i = 0; i < 3; i++)
        for (const y of [0.92, 1.47])
          k.box(side * (i + 0.5) * leaf, y, 0.095, leaf - 0.146, 0.04, 0.011, '#c8d2ce')
    }
  })
  k.box(0, 3.13, 0.95, w + 0.32, 0.392, 2.03, graphite)
  k.box(0, 2.9, 1.06, w, 0.07, 1.73, precast)
  k.sign(0, 3.13, 1.98, 3.52, 0.351, 'RADIO HOUSE', '#293136', '#f3f2e9', 0, {
    font: 'Arial, sans-serif',
    weight: 500,
    tracking: 0.22,
    height: 0.67,
    border: false,
  })
  for (const side of [-1, 1]) k.rod(side * 2.76, 3.31, 1.75, side * 2.76, 4.38, 0.23, 0.037, flashing, 6)
}

const model: BuildingDetail = {
  id: 'w114406353',
  name: 'Radio House',
  aliases: ['Pye Radio Works'],
  // Look along the vaults to the head of w1014904014 from the far footway.
  view: [1525.31, -1161.3, 1523.84, -1137.02, 4.51],
  eaves: 9,
  roofRise: 2.6,
  wall: buff,
  roof,
  mass(k, site) {
    const [a, b, c, d] = site.points,
      long = length(c, d),
      deep = (length(b, c) + length(d, a)) / 2,
      pitch = long / 16,
      level = foundationLevel(site)
    const low =
      k.scope === 'building'
        ? -0.14
        : Math.min(wallFooting(a, b, level, -0.14), wallFooting(c, d, level, -0.14))
    const step = k.scope === 'building' ? 0 : walkHeight(1523.7, -1136.9) - level
    const back = k.scope === 'building' ? 0 : walkHeight(1539, -1126) - level
    k.at(c[0], 0, c[1], yawOf(c, d), () => {
      // Leave a real recess behind the curtain wall of the reception.
      const clear = pitch - 0.85,
        centre = 10.5 * pitch
      const shell = (left: number, right: number, setback: number) =>
        k.box(
          (left + right) / 2,
          (spring + low - 0.05) / 2,
          -(deep + setback) / 2,
          right - left,
          spring - low - 0.05,
          deep - setback,
          buff
        )
      shell(0, centre - clear / 2, 0)
      shell(centre - clear / 2, centre + clear / 2, lobby)
      shell(centre + clear / 2, long, 0)
      for (let i = 0; i < 16; i++) {
        const u = (i + 0.5) * pitch
        k.at(u, 0, 0, 0, () => {
          vault(k, pitch, deep, i === 7 || i === 8)
          if (i === 10) {
            // Offset entrance in the bay on the axis of the mapped path.
            reception(k, clear, step)
          } else {
            lights(k, pitch - 1.64, 2.25, 2.65, false)
            lights(k, pitch - 1.64, 6.58, 3.17, false)
          }
        })
        k.at(u, 0, -deep, Math.PI, () => {
          if (i === 10) k.at(2.02, back, 0.03, 0, () => glazedEntrance(k, 2.36, 3.31 - back, graphite, true))
          else lights(k, pitch - 0.69, 2.18, 3.46, true)
          lights(k, pitch - 0.69, 6.73, 3.66, true)
          for (let j = 0; j < 5; j++)
            k.box(0, 4.07 + j * 0.15, 0.14, pitch - 0.46, 0.11, 0.205, 'brick:#bc7450')
          k.box(-pitch / 2 + 0.205, 4.35, 0.088, 0.43, 8.79, 0.305, precast)
        })
      }
      // The two short walls do not carry the scalloped silhouette.
      for (const side of [-1, 1])
        k.at(side < 0 ? 0 : long, 0, -deep / 2, (side * Math.PI) / 2, () => {
          k.box(0, spring - 0.08, 0, deep + 0.36, 0.26, 0.27, flashing)
          for (const x of [-5.9, 0, 5.9])
            k.at(x, 0, 0, 0, () => {
              if (x === 0) {
                const [p, q] = side < 0 ? [b, c] : [d, a]
                const ground =
                  k.scope === 'building' ? 0 : walkHeight((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) - level
                k.at(0, ground, 0, 0, () => glazedEntrance(k, 2.24, 2.69 - ground, graphite, true))
              } else lights(k, 3.67, 2.25, 2.54, false)
              lights(k, 3.67, 6.58, 3.02, false)
            })
        })
      // The screened machinery is above a flat stretch of roof.
      k.box(pitch * 8, 10.135, -deep / 2, pitch * 1.7, 2.77, 10.7, 'metal:#727b7d')
      for (const side of [-1, 1])
        for (let i = 0; i < 9; i++)
          k.box(
            pitch * 8,
            9.11 + i * 0.277,
            -deep / 2 + side * 5.37,
            pitch * 1.69,
            0.127,
            0.15,
            flashing,
            0.29 * side
          )
    })
    return true
  },
}
export default model
