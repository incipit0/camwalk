import type { Kit } from '../kit'
import { spray } from './planting'
import type { BuildingDetail } from './types'

// Great Court porch, window divisions and the crockets on the pinnacles
// https://www.docbrown.info/docspics/eastern/cambridge/P3114672.jpg
// Returning east of the Great Gate range, behind Newton's apple tree
// https://citydays.com/blog-assets/media/images/Newtons_Apple_Tree.max-1920x1080.jpg
// The large east window, low gable and diagonal corner buttresses
// https://study-abroad.uchicago.edu/sites/default/files/styles/max_width_full/public/2024-05/IMG_0525_cropped.jpg?itok=LMPCTJ9X
const wall = 'portland:#dbc9a7'
const stone = 'portland:#e4d3b4'
const moulding = '#d3be99'
const coping = '#ac9d88'
const lead = 'metal:#555350'
const sides = [-1, 1]
type Point = [number, number, number]

// Keith Edkins, 2017. The lower ashlar has dark run-off below the
// string course, pale repair stones and a much greyer splash band.
// https://theedkins.co.uk/postboxes/images/CB2_10a.jpg
const warmStone = ['#e0d3bd', '#d7cbb5', '#e4d8c2', '#dfd1b9', '#d4c6ab']
const stainedStone = ['#bdb29d', '#c4b8a0', '#d0c2ab', '#cbbda4', '#c5b8a0']
function ashlar(k: Kit, w: number, h: number, bay: number, phase = 0) {
  const step = 0.35
  for (let j = 0; j < 40; j++) {
    const y = 0.875 + step * (j + 0.5)
    if (y > h - 0.25) break
    const start = -w / 2 - (j % 2) * 0.334
    for (let a = start; a < w / 2; a += 0.669) {
      const left = Math.max(-w / 2, a),
        right = Math.min(w / 2, a + 0.669),
        x = (left + right) / 2
      if (right - left < 0.015 || (y > 4.78 && y < 12 && Math.abs(x) < bay / 2 - 0.36)) continue
      const grain = Math.sin(105 * x + j * 74.63 + phase) * 739.41
      const tone = Math.floor(5 * (grain - Math.floor(grain)))
      const wet = Math.sin(x * 6 + y * 0.47 + phase) + Math.sin(x * 2 - y * 0.38) + tone * 0.19
      const dark = y < 4.78 ? wet < 1.86 : wet < (y > h - 1.16 ? 0.98 : -0.74)
      const tint = 'portland:' + (dark ? stainedStone : warmStone)[tone]
      // Pick one worn block per face from the five-course survey texture.
      const u = [0.58, 1.06, 1.31, 0.14, 1.47][tone]
      const v = 0.6 * tone
      const p: Point = [left, y - step / 2, 0.028],
        q: Point = [right, y - step / 2, 0.028],
        r: Point = [right, y + step / 2, 0.028],
        s: Point = [left, y + step / 2, 0.028]
      k.tri(p, q, r, tint, [
        [u, v],
        [u + 0.88, v],
        [u + 0.88, v + 0.6],
      ])
      k.tri(p, r, s, tint, [
        [u, v],
        [u + 0.88, v + 0.6],
        [u, v + 0.6],
      ])
    }
  }
}

// A flattened arch with vertical tangents at the jambs and a point at the key.
function arch(k: Kit, x: number, y: number, r: number, rise: number, band: number, fill?: string) {
  const n = fill ? 8 : 3
  for (const s of sides) {
    const point = (i: number, offset: number, z: number): Point => {
      const a = (i * Math.PI) / (3 * n)
      return [
        x + s * (r + offset) * (2 * Math.cos(a) - 1),
        y + ((rise + offset) * Math.sin(a)) / Math.sin(Math.PI / 3),
        z,
      ]
    }
    let a = point(0, 0, 0.048)
    let b = point(0, band, 0.19)
    for (let i = 1; i <= n; i++) {
      const c = point(i, 0, 0.048)
      const d = point(i, band, 0.19)
      if (fill) {
        k.tri([x, y, 0.048], a, c, fill)
        k.tri(a, b, c, moulding)
        k.tri(b, c, d, moulding)
      }
      const dx = d[0] - b[0],
        dy = d[1] - b[1]
      if (fill && r > 1.7) {
        k.rod(...b, ...d, 0.083, 'portland:#978e7e', 8)
        k.rod(b[0], b[1], 0.254, d[0], d[1], 0.254, 0.049, 'portland:#b5a991', 8)
      }
      k.box(
        (b[0] + d[0]) / 2,
        (b[1] + d[1]) / 2,
        fill ? 0.133 : 0.121,
        Math.hypot(dx, dy) + 0.019,
        fill ? 0.111 : 0.056,
        fill ? 0.269 : 0.146,
        stone,
        0,
        0,
        Math.atan2(dy, dx)
      )
      a = c
      b = d
    }
  }
}

function windowBay(k: Kit, width: number, sill: number, spring: number, lights = 4) {
  const east = lights === 9
  const r = width / 2,
    pitch = width / lights,
    rise = width * 0.354
  const glass = east ? 'leaded:#667284' : 'leaded:#525966'
  const middle = (sill + spring) / 2
  k.box(0, middle, 0.024, width, spring - sill, 0.048, glass)
  arch(k, 0, spring, r, rise, 0.153, glass)
  for (const s of sides) {
    k.box(s * (r + 0.079), middle, 0.092, 0.172, spring - sill, 0.213, stone)
    k.box(s * (r + 0.023), middle, 0.153, 0.056, spring - sill, 0.127, 'portland:#bfae8e')
    k.box(s * (r + 0.204), spring, 0.153, 0.252, 0.137, 0.274, coping)
    k.box(s * (r + 0.204), spring - 0.082, 0.175, 0.159, 0.093, 0.182, lead)
  }
  k.box(0, sill - 0.029, 0.091, width + 0.37, 0.177, 0.391, stone, 0.22)
  k.box(0, middle, 0.116, width, 0.108, 0.205, stone)
  k.box(0, middle - 0.064, 0.128, width, 0.039, 0.183, coping)
  if (east) k.box(0, spring + 0.325, 0.116, width, 0.071, 0.155, moulding)
  for (let i = 1; i < 14; i++) {
    if (i !== 7) k.box(0, sill + ((spring - sill) * i) / 14, 0.061, width, 0.025, 0.028, lead)
  }
  const crown = (u: number) => spring + rise * Math.sqrt(Math.max(0, (4 - (1 + Math.abs(u) / r) ** 2) / 3))
  for (let i = 0; i < lights; i++) {
    const u = i * pitch - r,
      x = u + pitch / 2
    if (i) {
      const peak = crown(u)
      k.box(u, (sill + peak) / 2, 0.117, 0.12, peak - sill, 0.151, 'portland:#b5a480')
      k.box(u, (sill + peak) / 2, 0.192, 0.076, peak - sill, 0.055, stone)
    }
    for (const h of [middle, spring + 0.32]) {
      arch(k, x, h - pitch * 0.395, pitch * 0.42, pitch * 0.385, 0.027)
      for (const s of sides)
        k.box(
          x + s * pitch * 0.309,
          h - pitch * 0.245,
          0.131,
          0.06,
          pitch * 0.19,
          0.104,
          moulding,
          0,
          0,
          s * 0.74
        )
    }
    const top = crown(x)
    k.box(x, (spring + top + 0.31) / 2, 0.109, 0.049, top - spring - 0.31, 0.115, moulding)
    if (top > spring + 0.77) {
      for (const s of sides) arch(k, x + s * pitch * 0.25, spring + 0.54, pitch * 0.19, 0.205, 0.022)
    }
    if (east && top > spring + 1.2) {
      k.box(x, spring + 0.923, 0.146, pitch, 0.058, 0.109, moulding)
      for (const s of sides) arch(k, x + s * pitch * 0.25, top - 0.32, pitch * 0.184, 0.181, 0.022)
    }
  }
}

function buttress(k: Kit, h: number) {
  const stages = [0, 0.87, 4.84, 8.79, 12.54, h + 0.35]
  for (let i = 1; i < stages.length; i++) {
    const a = stages[i - 1],
      b = stages[i],
      d = 1.45 - i * 0.177,
      w = 0.97 - i * 0.051
    k.box(0, (a + b) / 2, d / 2 - 0.07, w, b - a, d + 0.14, i < 3 ? 'portland:#c7b79d' : wall)
    k.box(0, b + 0.094, d - 0.143, w + 0.044, 0.204, 0.454, 'portland:#9f988a', 0.59)
    for (const y of [-0.161, -0.077, 0])
      k.box(0, b + y, d - 0.112, w + 0.072 + y * 0.29, 0.068, 0.396 + y * 0.81, 'portland:#afa38e')
  }
  const y = h + 0.46
  k.box(0, y, 0.256, 0.864, 0.21, 0.813, stone)
  k.cyl(0, y + 0.718, 0.256, 0.336, 0.336, 1.42, stone, 8)
  for (const s of sides) k.box(s * 0.18, y + 0.707, 0.524, 0.086, 1.357, 0.118, moulding)
  k.cyl(0, y + 1.423, 0.256, 0.37, 0.37, 0.176, coping, 8)
  k.cyl(0, y + 2.562, 0.256, 0.046, 0.365, 2.218, stone, 8)
  for (let row = 0; row < 6; row++) {
    const r = 0.356 - row * 0.049
    for (const s of sides) {
      k.box(s * r, y + 1.67 + row * 0.366, 0.256, 0.244, 0.135, 0.17, coping, 0, 0, s * 0.64)
      k.box(0, y + 1.67 + row * 0.366, 0.256 + s * r, 0.17, 0.135, 0.244, coping, -s * 0.64)
    }
  }
  k.ball(0, y + 3.759, 0.256, 0.113, 0.18, 0.113, stone)
}

function parapet(k: Kit, w: number, h: number, count: number) {
  k.box(0, h - 0.301, 0.092, w, 0.08, 0.297, '#766b57')
  k.box(0, h - 0.21, 0.067, w, 0.123, 0.312, coping)
  k.box(0, h - 0.097, 0.087, w, 0.143, 0.368, stone)
  k.box(0, h + 0.308, -0.111, w, 0.699, 0.488, wall)
  k.box(0, h + 0.654, -0.111, w, 0.111, 0.571, coping)
  k.box(0, h + 0.708, -0.111, w, 0.045, 0.583, '#665f56')
  const pitch = w / count
  for (let i = 0; i < count; i++) {
    const x = pitch * (i + 0.5) - w / 2
    k.box(x, h + 0.969, -0.111, pitch * 0.49, 0.656, 0.502, wall)
    k.box(x, h + 1.315, -0.111, pitch * 0.49 + 0.077, 0.119, 0.579, coping)
    k.box(x, h + 1.38, -0.111, pitch * 0.49 + 0.092, 0.034, 0.596, '#665f56')
  }
}

function porch(k: Kit, w: number) {
  // The mapped entrance projects by 1.55 m. Continue the chapel above it.
  windowBay(k, 3.63, 4.96, 12.18)
  k.box(0, 2.152, 0.31, w + 0.12, 4.304, 0.66, wall)
  k.at(0, 0, 0.651, 0, () => {
    const dark = '#241c18'
    k.box(0, 1.195, 0.025, 2.145, 2.39, 0.052, dark)
    arch(k, 0, 2.39, 1.073, 0.86, 0.192, dark)
    k.at(0, 0, -0.023, 0, () => arch(k, 0, 2.39, 1.271, 1.073, 0.08, moulding))
    for (const s of sides) {
      for (let j = 0; j < 3; j++)
        k.cyl(s * (1.135 + j * 0.112), 1.236, 0.144 + j * 0.049, 0.084, 0.084, 2.493, stone, 8)
      k.box(s * 1.926, 2.047, 0.043, 0.686, 1.538, 0.083, 'leaded:#454145')
      arch(k, s * 1.926, 2.816, 0.343, 0.35, 0.075, 'leaded:#454145')
      k.box(s * 1.926, 1.238, 0.11, 0.957, 0.159, 0.34, stone)
      k.box(s * 2.541, 1.817, 0.131, 0.471, 3.634, 0.624, stone)
      for (const y of [0.737, 1.311, 3.562]) k.box(s * 2.541, y, 0.16, 0.558, 0.161, 0.718, coping)
    }
    for (let j = 0; j < 3; j++)
      k.box(0, 0.069 + j * 0.132, 0.39 - j * 0.128, 2.875 - j * 0.183, 0.134, 0.813 - j * 0.257, stone)
    k.box(0, 3.866, 0.041, w + 0.218, 0.251, 0.474, stone)
    k.box(0, 4.294, -0.728, w + 0.223, 0.139, 1.914, coping)
    for (let i = -3; i <= 3; i++) {
      k.box(i * 0.852, 4.472, 0.013, 0.432, 0.391, 0.351, stone)
      k.box(i * 0.852, 4.673, 0.013, 0.478, 0.064, 0.387, coping)
    }
  })
}

export default {
  id: 'w13858373',
  name: 'Trinity College Chapel',
  view: [-10.6, -344.8, -22.8, -377.64, 8.83],
  wall,
  roof: 'slate:#9c9c98',
  facade(k, { x, z, w, h, yaw }) {
    if (Math.abs(Math.sin(yaw)) > 0.9) {
      const rise = 1.37
      k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + rise, 0], wall)
      for (const s of sides) {
        k.at((s * w) / 4, rise / 2, 0, 0, () => {
          const slope = -s * Math.atan2(2 * rise, w)
          k.box(0, h + 0.096, -0.113, Math.hypot(w / 2, rise), 1.652, 0.401, wall, 0, 0, slope)
          k.box(0, h + 0.94, -0.113, Math.hypot(w / 2, rise), 0.126, 0.531, coping, 0, 0, slope)
          for (let i = -1; i <= 1; i++) {
            const u = (w * i) / 6,
              y = h + 1.264 + u * Math.tan(slope)
            k.box(u, y, -0.113, 0.97, 0.824, 0.423, wall)
            k.box(u, y + 0.421, -0.113, 1.031, 0.117, 0.558, coping)
          }
        })
        k.at(s * (w / 2 - 0.12), 0, -0.08, (s * Math.PI) / 4, () => buttress(k, h))
      }
      k.box(0, h + 2.735, 0, 0.111, 1.464, 0.149, stone)
      k.box(0, h + 3.046, 0, 0.816, 0.126, 0.149, stone)
      if (x > 0) {
        ashlar(k, w, h, 6.72)
        windowBay(k, 6.72, 4.91, 12.87, 9)
        k.box(0, 4.668, 0.082, w, 0.075, 0.269, '#8c826e')
        k.box(0, 4.773, 0.061, w, 0.147, 0.262, stone)
        k.box(0, 0.38, 0.077, w, 0.76, 0.197, 'portland:#afa995')
        k.box(0, 0.779, 0.096, w, 0.178, 0.297, 'portland:#bfb59e', 0.178)
        k.box(0, 0.169, 0.092, w, 0.333, 0.267, 'portland:#837c70')
      }
      return true
    }
    const north = z < -385
    const entrance = !north && x < -29 && x > -35
    const count = north ? 11 : w > 45 ? 9 : 1
    const pitch = w / count
    parapet(k, w, h, count * 3)
    if (entrance) porch(k, w)
    else {
      k.box(0, 0.37, 0.08, w, 0.74, 0.219, stone)
      k.box(0, 0.78, 0.098, w, 0.142, 0.302, coping)
      k.box(0, 4.773, 0.063, w, 0.147, 0.264, stone)
      if (!north) {
        k.box(0, 4.665, 0.089, w, 0.082, 0.258, '#96896f')
        k.box(0, 0.169, 0.092, w, 0.333, 0.269, 'portland:#837c70')
      }
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * pitch - w / 2
        const worldX = x + u * Math.cos(yaw)
        // The Great Gate range abuts the south side, blocking one bay.
        if (north || worldX < 0 || worldX > 7.45) {
          k.at(u, 0, 0, 0, () => {
            // The three north bays visible from St John's Great Gate.
            // Frank G's June 2018 panorama shows clipped ivy up to the
            // lower string course between the projecting buttresses.
            if (north && worldX > 7) {
              ashlar(k, pitch, h, 3.63, worldX)
              const width = pitch - 0.82
              k.box(0, 2.062, 0.174, width, 4.102, 0.27, 'grass:#4d5f33')
              for (let j = 0; j < 9; j++) {
                const t = (j / 8 - 0.5) * (width - 0.19)
                const rise = 4.092 + 0.115 * Math.cos(3.7 * t + worldX)
                spray(k, t, rise, 0.293, 0.342)
                for (let v = 0; v < 3; v++)
                  spray(k, t, 0.45 + 1.18 * v + 0.31 * Math.sin(j * 11.2 + v), 0.272, 0.37)
              }
            }
            if (!north && worldX > 7.45) ashlar(k, pitch, h, 3.63, worldX)
            windowBay(k, 3.63, 4.91, 12.18)
          })
        }
        if (i || (!north && w > 45)) {
          k.at(u - pitch / 2, 0, 0, 0, () => buttress(k, h))
          if (i % 2 === 0) {
            const pipe = u - pitch / 2 + 0.571
            k.cyl(pipe, h / 2, 0.184, 0.087, 0.087, h, lead, 8)
            for (let y = 1.13; y < h; y += 1.71) {
              k.box(pipe, y, 0.156, 0.227, 0.089, 0.263, lead)
              k.cyl(pipe, y, 0.184, 0.115, 0.101, 0.218, 'metal:#6b6456', 8)
            }
            k.cyl(pipe, h - 0.432, 0.177, 0.184, 0.091, 0.372, lead, 8)
          }
        }
      }
    }
    if (!north && x < -35) k.at(w / 2, 0, 0, 0, () => buttress(k, h))
    return true
  },
} satisfies BuildingDetail
