import { buildingLevel } from '../foundations'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// William Wilkins, South Range, First Court. Ketton ashlar, 1824–28.
// https://historicengland.org.uk/listing/the-list/list-entry/1139452
// https://commons.wikimedia.org/wiki/File:Cambridge_-_King's_College,_founded_in_1441_-_Front_Court_-_View_South_on_Wilkins'_Building_1828_&_Gibbs'_Building_1724.jpg
const id = 'w164708968'
const stone = 'portland:#dfc9aa'
const trim = 'portland:#f2dfc0'
const old = 'portland:#ac987d'
const cap = 'portland:#847967'
const lead = 'metal:#484848'
const glass = 'leaded:#647784'
const shadow = '#493e35'
const sides = [-1, 1]
type Point = [number, number, number]

function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  thick: number,
  tint: string,
  fill?: string
) {
  for (const s of sides) {
    let last: Point = [x + s * r, y, z]
    for (let i = 1; i <= 5; i++) {
      const t = i / 5
      const p: Point = [x + s * r * (1 - t * t), y + rise * t * (1.45 - 0.45 * t), z]
      if (fill) k.tri([x, y, z], last, p, fill)
      k.rod(...last, ...p, thick, tint)
      last = p
    }
  }
}

function windowBay(k: Kit, x: number, sill: number, head: number, w: number, n: number, hall = false) {
  const mid = (head + sill) / 2,
    height = head - sill,
    rise = w * 0.326
  k.box(x, mid, 0.057, w + 0.18, height + 0.126, 0.124, shadow)
  k.box(x, mid, 0.125, w, height, 0.048, glass)
  arch(k, x, head, 0.135, w / 2, rise, 0.089, old, glass)
  arch(k, x, head, 0.22, w / 2 + 0.106, rise + 0.11, 0.058, trim)
  for (const s of sides) {
    const jamb = x + s * (w / 2 + 0.107)
    k.box(jamb, mid, 0.127, 0.145, height + 0.08, 0.238, stone)
    k.box(jamb, head, 0.182, 0.267, 0.12, 0.267, trim)
  }
  const light = w / n
  for (let i = 1; i < n; i++) {
    const dh = rise * Math.sqrt(1 - Math.abs(1 - (2 * i) / n))
    k.box(x - w / 2 + i * light, mid + dh / 2, 0.19, 0.085, height + dh, 0.099, old)
  }
  for (let i = 0; i < n; i++) {
    const u = x - w / 2 + (i + 0.5) * light
    arch(k, u, head - 0.049, 0.176, light / 2, light * 0.413, 0.035, old)
    if (hall) {
      k.box(u, mid, 0.161, 0.027, height, 0.021, lead)
      k.box(u, sill + height * 0.74, 0.168, 0.18, 0.215, 0.031, i % 2 ? '#a66d45' : '#733d36')
      k.box(u, sill + height * 0.74, 0.19, 0.032, 0.216, 0.019, '#d4af60')
    }
  }
  for (const f of hall ? [0.34, 0.67] : [0.56]) k.box(x, sill + f * height, 0.189, w, 0.091, 0.102, old)
  k.box(x, sill - 0.04, 0.15, w + 0.398, 0.147, 0.362, trim)
}

function door(k: Kit, x: number, type: 'steps' | 'hall' | 'level' = 'steps') {
  const r = type === 'hall' ? 1.28 : 0.95
  // The path to staircase A was graded for the lift in 2021. Keep the
  // sill low there. The other entrances take three level stone treads.
  // https://webbyates.com/projects/wilkins-building/
  const district = k.scope === 'district'
  const level = district && type === 'level'
  const foot = district ? k.ground(x, level ? 0.642 : 1.269) - buildingLevel(id) : 0
  const lift = level ? foot - 0.38 : foot
  for (let i = level ? 2 : 0; i < 3; i++) {
    const skirt = district && i === 0 ? 0.11 : 0
    k.box(
      x,
      0.068 + i * 0.137 + lift - skirt / 2,
      0.63 - 0.158 * i,
      2 * r + 0.83 - 0.097 * i,
      0.141 + skirt,
      1.278 - 0.311 * i,
      old
    )
  }
  // Keep the arches on the existing spring line and split the change
  // in leaf height equally between the two recessed panels.
  k.box(x, 1.914 + lift / 2, 0.155, 2 * r + 0.26, 3.012 - lift, 0.35, shadow)
  arch(k, x, 3.4, 0.327, r, 0.812, 0.115, old, '#36261d')
  arch(k, x, 3.4, 0.418, r + 0.184, 0.953, 0.082, trim)
  for (const s of sides) {
    k.box(x + s * (r + 0.181), 1.906 + lift / 2, 0.227, 0.255, 3.056 - lift, 0.475, trim)
    k.box(x + (s * r) / 2, 1.915 + lift / 2, 0.34, r - 0.027, 2.984 - lift, 0.047, '#4b3021')
    for (const y of [1.159 + 0.75 * lift, 2.623 + 0.25 * lift]) {
      k.box(x + (s * r) / 2, y, 0.368, r - 0.17, 1.296 - lift / 2, 0.026, '#281f1c')
      k.box(x + (s * r) / 2, y, 0.386, r - 0.267, 1.192 - lift / 2, 0.024, '#60432c')
    }
    k.ball(x + s * 0.143, 1.542 + lift, 0.44, 0.059, 0.065, 0.051, 'metal:#bb954f')
  }
  k.box(x, 4.534, 0.21, 2 * r + 0.764, 0.146, 0.488, trim)
}

// Carry the octagons and the wall plinth into the approach slope.
function footing(k: Kit, x: number, z: number) {
  return k.scope === 'district' ? Math.min(0, k.ground(x, z) - buildingLevel(id) - 0.16) : 0
}

function parapet(k: Kit, w: number, h: number, face: 'straight' | 'canted' | 'eastReturn' = 'straight') {
  const foot = Math.min(footing(k, -w / 2, 0.182), footing(k, 0, 0.182), footing(k, w / 2, 0.182))
  // The short return turns 13.6 degrees at staircase A. End the plinth
  // and its projecting courses at the outer jamb, before the timber leaf.
  const cut = face === 'eastReturn' ? 1.34 : 0
  k.box(-cut / 2, 0.461 + foot / 2, 0.055, w - cut, 0.937 - foot, 0.254, old)
  for (const y of [0.29, 1.008, 5.239, h - 0.636, h - 0.44]) {
    if (face === 'canted' && y === 5.239) continue
    const stop = face === 'eastReturn' && y < 2 ? 1.394 : 0
    k.box(-stop / 2, y, 0.091, w + 0.045 - stop, 0.14, 0.29, stone)
    k.box(-stop / 2, y + 0.1, 0.12, w + 0.053 - stop, 0.074, 0.339, y < 2 ? old : cap)
  }
  k.box(0, h - 0.103, -0.077, w, 0.736, 0.372, stone)
  k.box(0, h + 0.271, -0.066, w, 0.123, 0.448, old)
  const count = Math.round(w / 1.532),
    step = w / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 - count / 2) * step
    k.box(x, h + 0.605, -0.069, step * 0.54, 0.618, 0.38, stone)
    k.box(x, h + 0.954, -0.069, step * 0.54 + 0.082, 0.125, 0.463, cap)
    for (const s of sides) k.box(x + s * step * 0.25, h - 0.785, 0.09, 0.19, 0.31, 0.343, old)
  }
}

function turret(k: Kit, x: number, z: number) {
  const base = footing(k, x, z)
  k.cyl(x, 8.81 + base / 2, z, 0.779, 0.779, 17.62 - base, stone, 8, 0, Math.PI / 8)
  for (const y of [0.42, 1, 5.22, 9.61, 13.67, 17.433, 18.136])
    k.cyl(x, y, z, 0.926, 0.926, 0.194, y > 16 ? old : trim, 8, 0, Math.PI / 8)
  for (let j = 0; j < 8; j++) {
    k.at(x, 0, z, (j * Math.PI) / 4, () => {
      k.box(0, 11.602, 0.722, 0.358, 3.693, 0.051, shadow)
      k.box(0, 11.63, 0.752, 0.238, 3.486, 0.028, glass)
      k.cyl(0.301, 11.388, 0.72, 0.078, 0.078, 12.185, trim, 8)
      k.box(0, 17.811, 0.714, 0.449, 0.648, 0.24, stone)
      k.box(0, 18.463, 0.716, 0.29, 0.65, 0.24, old)
      k.box(0, 18.825, 0.716, 0.369, 0.107, 0.295, cap)
    })
  }
}

// The two timber lanterns step back twice. The vertical bars line up
// with the corners of each octagonal drum.
function lantern(k: Kit, x: number, z: number) {
  const gold = 'metal:#c59c45'
  k.cyl(x, 16.65, z, 1.39, 1.39, 1.64, 'metal:#679487', 8)
  let y = 17.43
  for (const [r, height] of [
    [1.39, 1.64],
    [0.909, 1.278],
    [0.576, 1.019],
  ]) {
    k.cyl(x, y + height / 2, z, r, r, height, 'leaded:#849aa7', 8)
    for (let j = 0; j < 8; j++) {
      k.at(x, 0, z, (j * Math.PI) / 4, () => {
        k.box(0, y + height / 2, r, 0.084, height, 0.095, lead)
        k.box(0.354 * r, y + height / 2, 0.86 * r, 0.045, height, 0.068, lead)
        if (r < 1) k.cyl(0, y + 0.245, r + 0.221, 0.035, 0.116, 0.538, gold, 6)
      })
    }
    for (const f of [0, 0.818, 1]) k.cyl(x, y + f * height, z, r + 0.058, r + 0.058, 0.084, lead, 8)
    y += height
    k.cyl(x, y + 0.135, z, r * 0.57, r + 0.152, 0.298, lead, 8)
    y += 0.255
  }
  k.cyl(x, y + 0.199, z, 0.036, 0.385, 0.49, lead, 8)
  k.cyl(x, y + 0.939, z, 0.026, 0.044, 1.406, gold, 6)
  k.box(x, y + 1.156, z, 0.91, 0.084, 0.068, gold)
  k.tri([x - 0.536, y + 1.156, z], [x - 0.242, y + 1.366, z], [x - 0.242, y + 0.946, z], gold)
}

function hall(k: Kit, w: number, west: boolean) {
  const step = w / 4
  k.box(0, 5.781, 0.063, w, 0.79, 0.256, old)
  for (const y of [5.453, 6.103]) k.box(0, y, 0.116, w, 0.126, 0.316, trim)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * step
    windowBay(k, x, 6.394, 10.428, 2.37, 3, true)
    k.box(x, 12.211, 0.041, 0.598, 0.774, 0.109, shadow)
    for (const s of [-1, 0, 1]) k.box(x + s * 0.143, 12.211, 0.119, 0.041, 0.774, 0.081, old)
    for (const y of [11.982, 12.211, 12.44]) k.box(x, y, 0.117, 0.61, 0.041, 0.08, old)
    k.box(x, 12.677, 0.116, 0.828, 0.122, 0.272, trim)
    if (i % 2 === 0) {
      const u = x + step / 2
      k.cyl(u, 12.511, 0.169, 0.221, 0.313, 0.559, old, 8)
      k.box(u, 12.921, 0.157, 0.659, 0.238, 0.426, cap)
    }
  }
  // Court entrances B and C are set in from the end turrets.
  door(k, west ? w / 2 - 3.729 : 3.657 - w / 2, 'hall')
}

function oriel(k: Kit, x: number, h: number, west: boolean) {
  door(k, x, west ? 'steps' : 'level')
  for (const s of sides) {
    k.box(x + s * 0.716, h + 0.713, -0.078, 1.957, 0.143, 0.438, cap, 0, 0, -s * 0.732)
    k.cyl(x + s * 1.445, h + 0.77, -0.011, 0.187, 0.24, 2.127, old, 8)
    k.cyl(x + s * 1.445, h + 1.84, -0.011, 0.255, 0.255, 0.117, cap, 8)
  }
  k.tri([x - 1.52, h, 0.067], [x, h + 1.411, 0.067], [x + 1.52, h, 0.067], stone)
  k.cyl(x, 4.974, -0.165, 1.638, 0.895, 0.837, old, 8)
  for (const s of [-1, 0, 1]) {
    const angle = (s * Math.PI) / 4
    k.at(x + Math.sin(angle) * 1.452, 0, -0.165 + Math.cos(angle) * 1.452, angle, () => {
      k.box(0, 7.34, -0.729, 1.247, 3.981, 1.471, stone)
      windowBay(k, 0, 5.721, 8.377, 0.964, 2)
      for (const y of [5.369, 8.932, 9.564]) k.box(0, y, 0.014, 1.416, 0.123, 0.325, trim)
      for (const u of [-0.418, 0, 0.418]) k.box(u, 9.235, 0.065, 0.166, 0.561, 0.181, old)
    })
  }
  windowBay(k, x, 10.112, 12.394, 1.627, 3)
}

export default {
  id,
  name: 'Wilkins Building',
  view: [-44, -25, -57, 7.14, 9.42],
  wall: stone,
  roof: 'slate:#999a9e',
  facade(k, { w, h, x, z, yaw }) {
    const north = Math.cos(yaw) < -0.65
    if (north && x < -39.9 && x > -73) {
      k.box(0, h + 0.264, -0.134, w + 0.074, 0.665, 0.328, stone)
      parapet(k, w, h + 0.72, w < 10 ? 'canted' : 'straight')
      if (w > 10) hall(k, w, x < -57)
      else {
        windowBay(k, 0, 4.837, 10.434, 1.938, 3, true)
        for (const y of [3.89, 4.596]) k.box(0, y, 0.143, w, 0.156, 0.353, trim)
        for (const u of [-0.669, 0, 0.669]) k.box(u, 4.235, 0.111, 0.515, 0.482, 0.125, old)
        if (Math.abs(x + 56.905) < 0.2) {
          k.tri([-w / 2, h + 0.935, 0.124], [0, h + 1.827, 0.124], [w / 2, h + 0.935, 0.124], stone)
          for (const s of sides)
            k.box((s * w) / 4, h + 1.362, 0.078, 1.541, 0.173, 0.362, cap, 0, 0, -s * 0.662)
        }
      }
      return true
    }
    if (north && w > 12) {
      const west = x < -70
      const centre = west ? -0.13 : -w / 2
      parapet(k, w, h)
      k.box(0, 9.723, 0.097, w, 0.148, 0.291, trim)
      oriel(k, centre, h, west)
      // The east wing continues beyond the parcel boundary at staircase A.
      for (const s of west ? sides : [1]) {
        for (let i = 1; i <= 3; i++) {
          const u = centre + s * i * (west ? 4.104 : 4.34)
          windowBay(k, u, 1.289, 3.687, 1.691, 2)
          windowBay(k, u, 5.688, 8.071, 1.691, 2)
          windowBay(k, u, 10.11, 11.951, 1.691, 2)
        }
        k.cyl(centre + s * 6.254, 6.757, 0.237, 0.075, 0.075, 13.514, lead, 8)
        k.cyl(centre + s * 6.254, 13.155, 0.235, 0.27, 0.142, 0.482, lead, 8)
        for (const offset of [2.41, 10.436]) {
          const stack = centre + s * offset
          k.box(stack, h + 0.712, -5.11, 1.234, 1.638, 0.826, stone)
          for (const flank of sides) {
            const u = stack + flank * 0.299
            k.cyl(u, h + 2.242, -5.11, 0.246, 0.246, 1.671, old, 8)
            k.cyl(u, h + 3.117, -5.11, 0.312, 0.312, 0.152, cap, 8)
          }
        }
      }
      return true
    }
    // Keynes' and Scott's share the rear and eastern party walls.
    if ((z > 9 && x > -74.7 && x < -40.98) || (Math.sin(yaw) > 0.94 && x > -23)) return true
    parapet(k, w, h, north && x > -24 ? 'eastReturn' : 'straight')
    if (w > 3.2) {
      const n = w > 16 ? 6 : Math.max(1, Math.floor(w / 3.19))
      for (let i = 0; i < n; i++) {
        // Rear doorways J and I, then H and G on the east return.
        const u =
          w > 16
            ? -6.048 + i * 2.656
            : z > 32
              ? i
                ? 1.703
                : -2.172
              : x > -34 && w > 10
                ? -4.639 + i * 3.233
                : w * ((i + 0.5) / n - 0.5)
        if (
          (w > 16 && (i === 0 || i === n - 1)) ||
          (z > 32 && i === n - 1) ||
          (x > -34 && w > 10 && i % 2 === 1)
        )
          door(k, u)
        else windowBay(k, u, 1.291, 3.45, 1.542, 2)
        windowBay(k, u, 5.651, 8.106, 1.657, 2)
        windowBay(k, u, 9.972, 12.028, 1.657, 2)
      }
    }
    return true
  },
  extra(k) {
    for (const [x, z] of [
      [-102.744, 15.602],
      [-73.591, 8.947],
      [-39.882, 5.473],
    ])
      turret(k, x, z)
    for (const [x, z] of [
      [-59.6, 7.42],
      [-58.03, 5.81],
      [-55.78, 5.52],
      [-53.96, 6.83],
    ]) {
      const base = footing(k, x, z)
      k.cyl(x, 7.481 + base / 2, z, 0.164, 0.268, 14.962 - base, trim, 8)
      k.cyl(x, 15.845, z, 0.036, 0.201, 1.972, old, 8)
      for (let i = 0; i < 5; i++)
        k.cyl(x, 15.012 + i * 0.358, z, 0.293 - i * 0.036, 0.293 - i * 0.036, 0.101, cap, 8)
    }
    lantern(k, -63.04, 14.172)
    lantern(k, -49.125, 12.744)
  },
} satisfies BuildingDetail
