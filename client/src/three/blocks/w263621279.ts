import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Old Divinity School, Basil Champneys. Control points on the five bays
// are the returns of OSM w263621279. Recess and ornament estimated from
// https://www.geograph.org.uk/photo/7790614
// https://victorianweb.org/art/architecture/champneys/4.html
// https://capturingcambridge.org/centre/trinity-street/old-divinity-school/
// https://historicengland.org.uk/listing/the-list/list-entry/1126274
const fired = 'brick:#f4d3b9',
  freestone = 'portland:#fff1d4',
  warm = 'portland:#e9d5b1',
  worn = 'stone:#c6b39c',
  sill = 'stone:#f0e4ce',
  lead = 'metal:#5c574d',
  iron = 'metal:#29262a',
  glass = 'leaded:#514b4a',
  tiles = 'slate:#9e8e85'
const sides = [-1, 1] as const
const hall = 17.21,
  bay = hall / 5,
  recess = 3.18

// The two curved sides spring from an offset centre to form a pointed
// crown. A second radius makes the reveal visible from along the street.
function arch(
  k: Kit,
  x: number,
  spring: number,
  z: number,
  r: number,
  rise: number,
  band: number,
  material: string,
  fill?: string,
  segments = 8
) {
  const offset = 0.39,
    limit = Math.acos(offset / (1 + offset))
  for (const s of sides) {
    const point = (i: number, b: number): [number, number, number] => {
      const a = (limit * i) / segments
      return [
        x + s * (r + b) * ((1 + offset) * Math.cos(a) - offset),
        spring + ((rise + b) * Math.sin(a)) / Math.sin(limit),
        z,
      ]
    }
    for (let i = 0; i < segments; i++) {
      const a = point(i, 0),
        b = point(i + 1, 0),
        c = point(i + 1, band),
        d = point(i, band)
      if (fill) k.tri([x, spring, z - 0.01], a, b, fill)
      k.tri(a, b, c, material)
      k.tri(a, c, d, material)
      const u: [number, number, number] = [a[0], a[1], z - 0.088],
        v: [number, number, number] = [b[0], b[1], z - 0.088]
      k.tri(a, b, v, worn)
      k.tri(a, v, u, worn)
    }
  }
}

function foil(k: Kit, x: number, y: number, z: number, r: number) {
  k.cyl(x, y, z, r, r, 0.036, freestone, 12, Math.PI / 2)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    k.cyl(
      x + Math.sin(a) * r * 0.361,
      y + Math.cos(a) * r * 0.361,
      z + 0.024,
      r * 0.365,
      r * 0.365,
      0.014,
      glass,
      7,
      Math.PI / 2
    )
  }
}

// Window datum is at the sill, with the local wall surface at Z=0.
function tracery(k: Kit, w: number, h: number, n: number) {
  const r = w / 2,
    pitch = w / n,
    rise = Math.min(w * 0.458, h * 0.546),
    spring = h - rise
  k.box(0, spring / 2, 0.058, w, spring, 0.074, glass)
  arch(k, 0, spring, 0.109, r, rise, 0.167, freestone, glass)
  arch(k, 0, spring, 0.137, r + 0.131, rise + 0.131, 0.068, sill)
  k.box(0, -0.086, 0.081, w + 0.513, 0.171, 0.307, freestone)
  k.box(0, -0.207, 0.126, w + 0.582, 0.086, 0.331, sill)
  for (const s of sides) {
    k.box(s * (r + 0.095), spring / 2, 0.102, 0.201, spring, 0.171, freestone)
    k.box(s * (r + 0.208), spring / 2, 0.127, 0.046, spring, 0.211, sill)
    k.box(s * (r + 0.142), spring, 0.167, 0.254, 0.09, 0.169, warm)
  }
  for (let i = 1; i < n; i++) {
    const u = (i - n / 2) * pitch,
      top = h - Math.abs(u) * 0.55
    k.box(u, top / 2, 0.134, 0.081, top, 0.099, freestone)
  }
  if (h > 2.33) k.box(0, spring * 0.526, 0.114, w, 0.127, 0.171, freestone)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 - n / 2) * pitch
    arch(k, u, spring - 0.192, 0.174, pitch * 0.436, 0.22, 0.056, freestone, undefined, 4)
    const radius = Math.min(pitch * 0.385, rise * 0.236)
    if (n === 1) continue
    foil(k, u, h - 0.338 - Math.abs(u) * 0.529, 0.142, radius)
    for (const s of sides)
      k.rod(
        u + s * pitch * 0.264,
        spring - 0.077,
        0.162,
        u + s * pitch * 0.186,
        spring + 0.038,
        0.185,
        0.028,
        warm,
        5
      )
  }
}
function setWindow(k: Kit, x: number, y: number, z: number, w: number, h: number, n = 3) {
  k.at(x, y, z, 0, () => tracery(k, w, h, n))
}

function checkers(k: Kit, w: number, y: number, z: number, depth = 0.488) {
  k.box(0, y, z, w, depth, 0.124, freestone)
  for (const s of sides)
    k.box(0, y + s * depth * 0.515, z + 0.046, w + 0.043, 0.064, 0.211, s < 0 ? sill : warm)
  const count = Math.floor(w / 0.636)
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    for (const s of sides)
      k.box(x + s * 0.153, y + s * depth * 0.243, z + 0.058, 0.279, depth * 0.395, 0.035, fired)
  }
}

function plinth(k: Kit, w: number, z: number) {
  for (const [y, height, depth] of [
    [0.157, 0.107, 0.143],
    [0.784, 0.135, 0.197],
    [0.975, 0.191, 0.277],
    [1.122, 0.099, 0.198],
  ])
    k.box(0, y, z + 0.048, w, height, depth, y < 1 ? sill : freestone)
}
function entrance(k: Kit) {
  const oak = '#412f28'
  k.box(0, 1.336, 0.052, 1.947, 2.161, 0.076, oak)
  for (let i = -6; i <= 6; i++) k.box(i * 0.146, 1.364, 0.099, 0.141, 2.093, 0.064, i % 2 ? '#382924' : oak)
  for (const s of sides) {
    k.box(s * 0.998, 1.336, 0.101, 0.229, 2.171, 0.19, freestone)
    k.box(s * 1.139, 1.339, 0.117, 0.075, 2.161, 0.214, sill)
    for (const y of [0.565, 1.321, 2.079]) {
      k.box(s * 0.555, y, 0.154, 0.766, 0.079, 0.065, iron)
      for (let j = 1; j < 5; j++) k.ball(s * (0.164 + 0.154 * j), y, 0.201, 0.042, 0.042, 0.034, lead)
    }
    k.cyl(s * 0.152, 1.32, 0.214, 0.074, 0.074, 0.049, lead, 10, Math.PI / 2)
  }
  arch(k, 0, 2.408, 0.128, 0.89, 0.671, 0.159, freestone, oak, 11)
  arch(k, 0, 2.408, 0.159, 1.044, 0.816, 0.079, worn, undefined, 11)
  arch(k, 0, 2.408, 0.215, 1.116, 0.893, 0.088, warm, undefined, 11)
  k.box(0, 1.716, 0.149, 0.056, 2.728, 0.082, iron)
  for (let i = 0; i < 3; i++) k.box(0, 0.052 + i * 0.093, 0.487 - i * 0.195, 2.389, 0.117, 0.433, worn)
  for (const s of sides) {
    k.tri([s * 1.327, 2.601, 0.152], [s * 1.327, 3.982, 0.152], [0, 3.982, 0.152], freestone)
    for (const dx of [0, 1, 2, 3]) {
      const cx = s * (0.289 + dx * 0.266)
      for (let j = 0; j <= dx; j++) {
        const cy = 3.811 - j * 0.196
        k.cyl(cx, cy, 0.195, 0.064, 0.064, 0.071, worn, 7, Math.PI / 2)
        k.rod(cx, cy - 0.067, 0.224, cx + s * 0.075, cy + 0.024, 0.244, 0.021, warm, 5)
      }
    }
    k.box(0.839 * s, 3.473, 0.172, 0.686, 0.429, 0.179, sill)
    foil(k, 0.795 * s, 3.51, 0.279, 0.165)
    for (let j = 0; j < 6; j++)
      k.ball(s * (0.31 + 0.15 * j), 3.412 - j * 0.064, 0.236, 0.08, 0.088, 0.079, warm)
    k.rod(0, 3.682, 0.252, s * 1.073, 2.848, 0.252, 0.041, freestone)
  }
  k.box(0, 3.845, 0.336, 0.093, 0.18, 0.461, iron)
  k.cyl(0, 4.119, 0.545, 0.164, 0.112, 0.329, 'glass:#bcb8a2', 6)
  k.cyl(0, 4.329, 0.545, 0.036, 0.207, 0.131, lead, 6)
  k.ball(0, 4.451, 0.545, 0.044, 0.07, 0.044, lead)
}

// Four projecting niches on the entrance screen. Distinct canopies,
// draped figures, consoles and finials cast shadows into the recesses.
function niche(k: Kit, i: number) {
  k.box(0, 1.979, -0.236, 0.593, 3.927, 1.182, fired)
  k.box(0, 1.973, 0.257, 0.243, 1.854, 0.301, freestone)
  for (const s of sides) {
    for (const y of [1.434, 1.904, 2.383]) k.box(0.168 * s, y, 0.33, 0.147, 0.188, 0.155, warm)
    k.box(s * 0.234, 2.902, 0.321, 0.107, 0.951, 0.237, freestone)
  }
  for (const [y, h, w] of [
    [0.114, 0.17, 0.736],
    [0.723, 0.174, 0.677],
    [0.99, 0.201, 0.741],
    [1.135, 0.093, 0.705],
    [2.672, 0.158, 0.61],
  ])
    k.box(0, y, -0.186, w, h, 1.224, y === 0.723 ? worn : freestone)
  k.box(0, 4.002, 0.261, 0.669, 2.956, 0.343, freestone)
  k.box(0, 4.104, 0.452, 0.469, 2.39, 0.063, 'stone:#9c866f')
  for (const s of sides) k.box(s * 0.274, 4.072, 0.491, 0.105, 2.589, 0.179, warm)
  k.cyl(0, 3.173, 0.541, 0.202, 0.102, 0.391, sill, 8)
  k.cyl(0, 3.427, 0.544, 0.244, 0.222, 0.116, freestone, 8)
  k.cyl(0, 3.879, 0.535, 0.115, 0.212, 0.851, freestone, 9)
  k.ball(0, 4.312, 0.537, 0.189, 0.27, 0.148, warm)
  const sign = i % 2 === 0 ? 1 : -1
  k.ball(0.014 * sign, 4.642, 0.552, 0.12, 0.171, 0.116, warm)
  k.ball(0.014 * sign, 4.705, 0.531, 0.139, 0.121, 0.119, sill)
  k.box(0.035 * sign, 4.251, 0.721, 0.143, 0.213, 0.042, sill, 0.213, 0, sign * 0.18)
  for (const s of sides) {
    k.rod(s * 0.142, 4.463, 0.54, s * 0.174, 4.173, 0.654, 0.068, freestone)
    k.rod(s * 0.174, 4.173, 0.654, s * 0.039, 4.229, 0.703, 0.06, warm)
    k.rod(s * 0.041, 4.108, 0.643, s * 0.115, 3.507, 0.713, 0.026, freestone)
  }
  for (const y of [5.13, 5.248]) k.cyl(0, y, 0.454, 0.404, 0.372, 0.091, worn, 8)
  for (let j = -2; j < 3; j++) {
    const a = (j * Math.PI) / 5
    k.cyl(Math.sin(a) * 0.313, 5.015, 0.436 + Math.cos(a) * 0.313, 0.049, 0.019, 0.186, freestone, 5)
  }
  k.cyl(0, 5.463, 0.451, 0.065, 0.389, 0.441, worn, 8)
  for (let j = 0; j < 4; j++) {
    const y = 5.287 + j * 0.101,
      r = 0.371 - j * 0.066
    k.cyl(0, y, 0.451, r, r + 0.023, 0.046, sill, 8)
  }
  k.ball(0, 5.738, 0.451, 0.079, 0.133, 0.079, lead)
}

function court(k: Kit) {
  // Entrance screen and the recessed range of the hall above.
  k.at(hall / 2, 0, -0.783, 0, () => {
    k.box(0, 2.025, -1.216, hall, 4.116, 2.475, fired)
    for (const s of sides) {
      k.cyl(s * (hall / 2 - 0.063), 2.211, 0.189, 0.079, 0.086, 4.38, lead, 8)
      k.box(s * (hall / 2 - 0.063), 3.795, 0.162, 0.328, 0.383, 0.336, lead)
    }
    checkers(k, hall, 4.016, 0.079)
    for (let i = -2; i <= 2; i++)
      k.at(i * bay, 0, 0.036, 0, () => {
        if (!i) entrance(k)
        else {
          plinth(k, bay, 0)
          for (const s of sides) {
            k.box(s * 0.489, 0.431, 0.052, 0.706, 0.463, 0.071, freestone)
            k.box(s * 0.489, 0.438, 0.107, 0.613, 0.371, 0.047, iron)
            for (let j = -3; j <= 3; j++) k.box(s * 0.489 + j * 0.077, 0.438, 0.138, 0.019, 0.357, 0.026, lead)
          }
          k.box(0, 1.372, 0.035, 2.484, 0.334, 0.215, freestone)
          k.box(0, 1.565, 0.147, 2.573, 0.151, 0.267, warm)
          setWindow(k, 0, 1.782, 0, 1.891, 1.719)
          arch(k, 0, 2.645, 0.169, 1.103, 0.996, 0.063, sill)
        }
        k.box(0, 4.857, -2.328, 2.024, 0.956, 0.174, warm)
        for (const u of [-0.611, 0, 0.611]) k.box(u, 4.876, -2.224, 0.517, 0.715, 0.066, glass)
        k.box(0, 5.34, -2.266, 2.276, 0.13, 0.283, sill)
      })
    for (let j = 1; j < 5; j++) {
      const u = (j - 2.5) * bay
      k.at(u, 0, 0.434, 0, () => niche(k, j))
      k.box(u, 4.478, -1.131, 0.378, 0.383, 2.37, sill, 0.297)
    }
  })
  k.at(hall / 2, 0, -recess, 0, () => {
    checkers(k, hall, 9.449, 0.072)
    k.box(0, 6.051, 0.092, hall, 0.124, 0.246, sill)
    for (let i = -2; i <= 2; i++) {
      setWindow(k, i * bay, 6.353, 0, 1.966, 2.479)
      for (let j = -3; j <= 3; j++) {
        const t = j * 0.285
        k.box(
          i * bay + 0.385 * j,
          5.252 + 0.563 * Math.cos(t * 1.438),
          0.044,
          0.21,
          0.282,
          0.138,
          j % 2 ? warm : fired,
          0,
          0,
          -t * 0.657
        )
      }
    }
    for (let i = 0; i <= 5; i++) {
      const u = (i - 2.5) * bay
      k.box(u, 6.907, 0.146, 0.492, 4.346, 0.292, fired)
      for (const y of [6.304, 8.381]) {
        k.box(u, y, 0.153, 0.591, 0.104, 0.376, worn)
        k.box(u, y + 0.131, 0.127, 0.53, 0.178, 0.381, warm)
      }
    }
    for (const s of sides) {
      k.at(s * (hall / 2 - 0.85), 0, -0.924, 0, () => {
        k.box(0, 10.841, 0, 0.988, 4.376, 1.351, freestone)
        for (let j = 0; j < 6; j++)
          for (const x of [-0.183, 0.183]) k.box(x, 9.762 + j * 0.477, 0.687, 0.216, 0.249, 0.052, fired)
        k.box(0, 13.047, 0, 1.122, 0.158, 1.49, sill)
      })
    }
  })
}

function gable(k: Kit) {
  k.tri([-3.541, 9.65, 0.045], [3.541, 9.65, 0.045], [0, 13.058, 0.045], fired)
  for (const s of sides) {
    k.rod(s * 3.535, 9.643, 0.11, 0, 13.076, 0.11, 0.156, warm)
    for (let i = 0; i < 3; i++) {
      const x = s * (1.428 + 0.709 * i),
        top = 12.928 - Math.abs(x) * 0.964
      k.box(x, 9.251 + (top - 9.251) * 0.5, 0.077, 0.177, top - 9.251, 0.171, freestone)
    }
  }
  k.box(0, 5.032, 0.134, 3.435, 1.334, 0.257, freestone)
  for (let j = -2; j <= 2; j++) foil(k, j * 0.612, 4.972, 0.27, 0.194)
  setWindow(k, 0, 6.051, 0.071, 2.792, 4.411, 4)
  for (const s of sides) k.box(s * 1.671, 8.168, 0.097, 0.159, 5.056, 0.202, warm)
  foil(k, 0, 11.32, 0.196, 0.389)
  for (const s of sides) foil(k, s * 0.794, 10.843, 0.143, 0.246)
  k.rod(0, 13.083, 0.122, 0, 13.424, 0.122, 0.042, lead)
}

function crossWing(k: Kit, w: number, south: boolean) {
  plinth(k, w, 0)
  k.box(0, 4.108, 0.086, w, 0.111, 0.18, sill)
  checkers(k, w, 9.465, 0.079)
  if (south) gable(k)
  else {
    for (let i = -1; i <= 1; i++) setWindow(k, i * 3.161, 5.336, 0, 1.941, 3.213)
    for (const x of [-1.65, 1.65]) k.box(x, 6.436, 0.082, 0.301, 5.177, 0.322, fired)
  }
  for (const x of south ? [-2.161, 0.829] : [-3.11, 0, 3.11]) setWindow(k, x, 2.193, 0, 1.051, 1.571, 2)
}

function corner(k: Kit) {
  const count = 8
  k.cyl(0, 6.814, 0, 1.543, 1.543, 13.628, fired, count, 0, Math.PI / 8)
  for (const [y, h, r] of [
    [0.227, 0.113, 1.616],
    [0.935, 0.217, 1.683],
    [4.009, 0.111, 1.626],
    [4.422, 0.263, 1.65],
    [8.143, 0.158, 1.645],
    [11.443, 0.209, 1.627],
    [12.798, 0.126, 1.601],
    [13.762, 0.187, 1.58],
  ])
    k.cyl(0, y, 0, r, r, h, freestone, count, 0, Math.PI / 8)
  for (let i = -2; i <= 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      for (const s of sides) k.box(s * 0.53, 7.088, 1.404, 0.172, 12.842, 0.264, freestone)
      for (const y of [1.472, 2.236, 3.093])
        for (const s of sides) k.box(s * 0.419, y, 1.456, 0.186, 0.211, 0.115, warm)
      for (const y of [5.129, 8.68]) setWindow(k, 0, y, 1.422, 0.664, 2.392, 1)
      for (const x of [-0.193, 0.193]) k.box(x, 12.141, 1.442, 0.166, 0.455, 0.093, warm)
      foil(k, 0, 13.255, 1.465, 0.358)
    })
  k.cyl(0, 14.07, 0, 0.497, 1.529, 0.573, sill, count, 0, Math.PI / 8)
  k.cyl(0, 14.493, 0, 0.091, 0.542, 0.381, lead, count)
  k.ball(0, 14.769, 0, 0.117, 0.13, 0.117, worn)
  k.rod(0, 14.837, 0, 0, 15.324, 0, 0.042, lead)
  k.rod(-0.166, 15.173, 0, 0.166, 15.173, 0, 0.036, lead)
}

function allSaints(k: Kit) {
  const w = 16.05
  plinth(k, w, 0)
  checkers(k, w, 9.446, 0.072)
  k.box(0, 5.163, 0.095, w, 0.096, 0.206, sill)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 3.16
    setWindow(k, x, 5.659, 0, 1.89, 2.964)
    if (i === 2) k.at(x, 0, 0, 0, () => entrance(k))
    else setWindow(k, x, 2.22, 0, 1.244, 1.421, 2)
    if (i < 3) k.box(x, 3.937, 0.145, 2.614, 0.264, 0.503, sill, 0.211)
    else for (let j = -1; j <= 1; j++) foil(k, x + j * 0.416, 4.633, 0.111, 0.167)
  }
  for (let i = 1; i < 5; i++) {
    const x = (i - 2.5) * 3.16
    k.box(x, 6.467, 0.122, 0.373, 4.097, 0.347, fired)
    for (const y of [5.267, 8.345]) k.box(x, y, 0.156, 0.477, 0.207, 0.38, freestone)
  }
}

export default {
  id: 'w263621279',
  name: 'Old Divinity School',
  view: [34.61, -421.86, 42.81, -427.35, 4.064],
  wall: fired,
  roof: tiles,
  // Move just the upper hall back behind the street screen. The entrance
  // returns in the mapped ground plan remain intact for physics and routing.
  shell(b) {
    const a = b.points[1],
      c = b.points[20],
      yaw = yawOf(a, c)
    const back = ([x, z]: Vec2): Vec2 => [x - Math.sin(yaw) * recess, z - Math.cos(yaw) * recess]
    return { ...b, points: [...b.points.slice(0, 2), back(a), back(c), ...b.points.slice(20)] }
  },
  facade(k, { a, b, x, z, w }) {
    if (w > 3 && w < 3.4 && x > 39 && x < 48 && z > -437 && z < -416) {
      checkers(k, w, 9.466, 0.073)
      k.box(0, 6.658, 0.054, 0.492, 3.141, 0.119, freestone)
      k.box(0, 6.766, 0.126, 0.377, 2.576, 0.058, worn)
      k.cyl(0, 6.849, 0.197, 0.102, 0.165, 1.398, warm, 8)
      k.ball(0, 7.687, 0.211, 0.117, 0.169, 0.121, freestone)
      return true
    }
    if (x < 53 && z < -433 && a[0] < 50 && b[0] < 50 && w > 11) {
      crossWing(k, w, false)
      return true
    }
    if (x < 46.8 && z > -437 && z < -408) return true
    if (z > -411 && w > 9) return true
    return false
  },
  extra(k, b) {
    const a = b.points[1],
      c = b.points[20]
    k.at(a[0], 0, a[1], yawOf(a, c), () => {
      court(k)
      k.at(21.219, 0, 0, 0, () => crossWing(k, 8.009, true))
      k.at(24.672, 0, -1.472, 0, () => corner(k))
      k.at(25.24, 0, -10.952, Math.PI / 2, () => allSaints(k))
    })
  },
} satisfies BuildingDetail
