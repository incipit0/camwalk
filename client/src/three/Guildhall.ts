import type { Elevation } from './blocks/types'
import { streetThreshold } from './coreFrontage'
import { buildingLevel, wallFooting } from './foundations'
import type { Kit } from './kit'

// The Market Square elevation has a dedicated reconstruction. On the side
// streets, use the unoccluded right bay of Hogweard's Guildhall photograph.
// The local X axis always runs along the surveyed wall. Keep lintels, stone
// joints, windows, pipes and balcony railings at different depths.
type Quad = [number, number, number, number, number, number, number, number]
function panel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  q: Quad,
  tint = '#ffffff'
) {
  const u = x - width / 2,
    v = x + width / 2
  const uv = (i: number): [number, number] => [q[2 * i] / 1769, 1 - q[2 * i + 1] / 1224]
  k.tri([u, y, z], [v, y, z], [v, y + height, z], 'guild:' + tint, [uv(3), uv(2), uv(1)])
  k.tri([u, y, z], [v, y + height, z], [u, y + height, z], 'guild:' + tint, [uv(3), uv(1), uv(0)])
}

const limestone = 'stone:#c2b5a1',
  cap = 'stone:#e0d6bd',
  metal = 'metal:#3b413d'
export function guildReturn(k: Kit, face: Elevation) {
  const { w: width, h: height } = face
  const district = k.scope === 'district'
  const base = district ? wallFooting(face.a, face.b, buildingLevel('w5094872'), 0) : 0
  const n = Math.max(1, Math.round(width / 3.25))
  const pitch = width / n
  const ledge = 3.8
  // Continuous courses at the plinth, first floor and parapet.
  for (const [y, h, depth, paint] of [
    [0.18 + base / 2, 0.36 - base, district ? 0.22 : 0.25, 'stone:#928679'],
    [ledge - 0.24, 0.18, 0.27, limestone],
    [ledge - 0.09, 0.12, 0.39, cap],
    [ledge + 0.03, 0.11, 0.46, cap],
    [height - 1.55, 0.12, 0.39, limestone],
    [height - 1.41, 0.14, 0.54, cap],
    [height, 0.14, 0.39, cap],
  ] as const)
    k.box(0, y, depth / 2 - 0.045, width + 0.065, h, depth, paint)
  for (let j = 0; j < n; j++) {
    const x = pitch * (j + 0.5) - width / 2
    // Exclude the sign, people and bicycles from the ground floor sample.
    for (const side of [-1, 1]) {
      panel(
        k,
        x + side * pitch * 0.25,
        0.31,
        0.047,
        pitch * 0.501,
        1.76,
        [1212, 916, 1274, 914, 1274, 984, 1212, 986]
      )
      panel(
        k,
        x + side * pitch * 0.25,
        2.07,
        0.047,
        pitch * 0.501,
        1.51,
        [1212, 916, 1274, 914, 1274, 984, 1212, 986]
      )
    }
    // Slightly proud joints in the stone plinth and a recessed service entrance.
    for (let row = 1; row < 7; row++) {
      const y = row * 0.468 + 0.31
      k.box(x, y, 0.053, pitch, 0.019, 0.017, '#574e43')
      for (const side of [-1, 1])
        k.box(x + pitch * side * (row % 2 ? 0.36 : 0.46), y - 0.229, 0.054, 0.014, 0.45, 0.019, '#574e43')
    }
    const w = Math.min(1.52, pitch * 0.55)
    k.box(x, 1.9, 0.065, w + 0.14, 2.19, 0.11, '#453e35')
    const door = j % 7 === 2
    const step = door ? streetThreshold(k, 'w5094872', face, x) : 0
    if (door) {
      // Wheeler Street falls below Market Square. Keep the lintels level
      // and fit each pair of doors to its own stone sill.
      if (district) k.box(x, step - 0.016, 0.111, w + 0.18, 0.204, 0.22, limestone)
      k.box(x, 1.5 + step / 2, 0.15, w + 0.09, 2.94 - step, 0.07, '#211e1a')
      for (const side of [-1, 1]) {
        const u = x + side * w * 0.25
        k.box(u, 1.5 + step / 2, 0.2, w * 0.473, 2.83 - step, 0.05, '#554135')
        k.box(u, 0.79 + step, 0.246, w * 0.38, 1.19, 0.057, '#33251f')
        k.box(u, 2.14 + step / 2, 0.246, w * 0.38, 1.19 - step, 0.057, 'glass:#53493a')
        k.box(x + side * 0.11, 1.32 + step, 0.294, 0.025, 0.62, 0.058, 'metal:#c4a46f')
      }
    } else panel(k, x, 0.89, 0.128, w, 2.05, [1098, 536, 1147, 525, 1150, 623, 1099, 632], '#dcd7cc')
    if (!door) k.box(x, 0.825, 0.149, w + 0.27, 0.17, 0.29, limestone)
    k.box(x, 3.03, 0.126, w + 0.33, 0.17, 0.19, cap)
    const jamb = door && district ? step - 0.865 : 0
    for (const side of [-1, 1])
      k.box(x + side * (w + 0.12) * 0.5, 1.925 + jamb / 2, 0.14, 0.105, 2.12 - jamb, 0.113, limestone)
    // First-floor French windows, two storeys of smaller casements and
    // the parapet use separate views so straight courses stay level.
    const shade = ['#fffdfa', '#f9f8f3', '#fffcf3', '#f8f9f8'][j % 4]
    panel(k, x, 3.88, 0.051, pitch + 0.009, 3.92, [1041, 674, 1204, 651, 1206, 839, 1041, 850], shade)
    panel(k, x, 7.8, 0.051, pitch + 0.009, 4.12, [1041, 501, 1204, 461, 1204, 651, 1041, 674], shade)
    panel(k, x, 11.92, 0.051, pitch + 0.009, 4.13, [1041, 368, 1204, 318, 1204, 461, 1041, 501], shade)
    panel(
      k,
      x,
      16.05,
      0.051,
      pitch + 0.009,
      height - 16.05,
      [1041, 205, 1204, 127, 1204, 252, 1041, 311],
      shade
    )
    for (const y of [8.61, 12.62]) k.box(x, y, 0.092, pitch * 0.45, 0.084, 0.166, limestone)
    if (j % 4 === 0) {
      const pipe = x - pitch * 0.449
      k.cyl(pipe, (height + base) / 2 - 0.73, 0.173, 0.059, 0.072, height - 1.46 - base, metal, 10)
      for (let y = 1; y < height - 1.5; y += 2.78) k.cyl(pipe, y, 0.173, 0.087, 0.087, 0.118, metal, 10)
    }
    if (j % 6 === 3) {
      k.box(x, 3.88, 0.395, pitch, 0.184, 0.867, limestone)
      for (const y of [4.04, 4.82]) k.box(x, y, 0.797, pitch, 0.061, 0.063, metal)
      for (let i = 0; i < 19; i++) k.box(x + pitch * (i / 18 - 0.5), 4.4, 0.797, 0.023, 0.84, 0.023, metal)
      for (const side of [-1, 1]) k.box(x + (side * pitch) / 2, 4.82, 0.412, 0.061, 0.061, 0.834, metal)
    }
  }
}
