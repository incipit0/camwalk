import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { dressForm } from './displayForms'

// Trinity College's Angel Court, at the turn into Trinity Lane. A three-light
// oriel sits on the corner column. The other arches have raised shop sills.
// Paired photographs in public/trinity, credits for reiss.jpg and angel.jpg.
const stone = 'portland:#c8b08c',
  lit = 'portland:#ddc59f',
  shade = 'stone:#af9978',
  iron = 'metal:#2d2926'
// Slate dormers above the arcade, between two projecting stone bays.
function upper(k: Kit, w: number) {
  const roof = 'slate:#bbaea8'
  const mid = -0.025 * w
  k.box(mid, 8.631, 0.066, w * 0.607, 3.754, 0.157, roof)
  k.box(mid, 6.802, 0.084, w * 0.62, 0.141, 0.393, stone)
  for (const t of [-0.207, -0.052, 0.184]) {
    const u = t * w
    for (const y of [5.319, 8.214]) {
      const depth = y > 7 ? 0.228 : 0.116
      const casing = y > 7 ? roof : lit
      for (const s of [-1, 1]) k.box(u + s * 0.278, y, depth, 0.493, 1.505, 0.16, 'leaded:#464849')
      for (const s of [-1, 0, 1]) k.box(u + s * 0.562, y, depth + 0.053, 0.093, 1.642, 0.195, casing)
      for (const s of [-1, 1]) k.box(u, y + s * 0.828, depth + 0.058, 1.332, 0.121, 0.267, casing)
      if (y > 7)
        for (const side of [-1, 1])
          k.box(u + side * 0.335, 9.22, 0.223, 0.856, 0.085, 0.545, roof, 0, 0, -side * 0.46)
    }
  }
  for (const [t, width] of [
    [-0.418, 0.162],
    [0.39, 0.217],
  ]) {
    const u = t * w
    for (const y of [3.956, 4.483, 6.681, 7.598, 9.611, 10.457])
      k.box(u, y, 0.151, w * width, 0.116, 0.451, y === 3.956 ? shade : lit)
    for (const side of [-1, 1]) {
      const dx = u + side * (width * w * 0.5 - 0.137)
      k.box(dx, 7.222, 0.197, 0.164, 6.53, 0.209, stone)
      for (const y of [4.466, 6.652, 9.575]) k.box(dx, y, 0.235, 0.306, 0.177, 0.239, lit)
    }
  }
  for (const y of [5.573, 8.639]) {
    for (const s of [-1, 0, 1]) k.box(-0.418 * w + s * 0.516, y, 0.112, 0.465, 1.87, 0.212, 'leaded:#383e44')
    for (const i of [-1.5, -0.5, 0.5, 1.5]) k.box(-0.418 * w + i * 0.516, y, 0.213, 0.089, 2.062, 0.152, lit)
  }
  k.box(0.061 * w, 8.644, 0.202, 1.287, 4.028, 0.319, stone)
  k.box(0.061 * w, 10.629, 0.199, 1.458, 0.266, 0.408, lit)
  for (const s of [-1, 1]) {
    k.rod(0.061 * w + s * 0.905, 4.114, 0.166, 0.061 * w + s * 0.353, 6.444, 0.182, 0.073, lit, 9)
    k.cyl(0.061 * w + s * 0.325, 11.33, -0.14, 0.303, 0.336, 1.386, 'brick:#a65034', 12)
    k.cyl(0.061 * w + s * 0.325, 12.024, -0.14, 0.342, 0.352, 0.165, 'brick:#b67551', 12)
  }
}
function arcade(k: Kit, marks: number[]) {
  for (const [index, x] of marks.entries()) {
    const radius = index === 0 || index === marks.length - 1 ? 0.214 : 0.157
    k.cyl(x, 1.308, 0.147, radius, radius + 0.028, 2.616, stone, 12)
    for (const [y, m, g] of [
      [0.109, 1.36, 0.206],
      [0.272, 1.16, 0.106],
      [2.354, 1.13, 0.051],
      [2.443, 1.29, 0.124],
      [2.56, 1.49, 0.118],
    ])
      k.cyl(x, y, 0.146, radius * m, radius * m, g, y > 2.3 ? lit : shade, 12)
    if (index === 0) continue
    const start = marks[index - 1],
      origin = (start + x) / 2,
      span = x - start
    for (const [d, z, thick, tone] of [
      [0.072, 0.242, 0.098, stone],
      [0.025, 0.296, 0.033, lit],
      [0.198, 0.183, 0.025, shade],
    ] as const) {
      const r = span / 2 - d,
        ry = 1.033 - d * 0.74
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * i) / 16,
          b = a + Math.PI / 16
        k.rod(
          origin + r * Math.cos(a),
          2.537 + ry * Math.sin(a),
          z,
          origin + r * Math.cos(b),
          2.537 + ry * Math.sin(b),
          z,
          thick,
          tone,
          7
        )
      }
    }
    k.box(origin, 3.582, 0.239, 0.207, 0.295, 0.234, lit)
    for (const dx of [-0.061, 0, 0.061]) k.box(origin + dx, 3.578, 0.368, 0.026, 0.211, 0.034, stone)
    k.box(origin, 2.489, 0.154, span - 0.341, 0.055, 0.102, 'metal:#afa692')
  }
}
export default {
  id: 'w166155959',
  name: 'Reiss · 26 Trinity Street',
  aliases: ['Reiss Cambridge', 'Angel Court'],
  view: [48.21, -334.62, 41.16, -330.34, 3.51],
  wall: 'portland:#d6c7ab',
  facade(k, { x, z, w, yaw }) {
    if (Math.sin(yaw) > 0.76 && x > 39) {
      if (z > -323) {
        // The short return continues the next shop's white multi-pane glazing.
        k.box(0, 1.994, 0.051, w, 3.974, 0.171, '#e8e3d7')
        for (const s of [-1, 1]) {
          const u = s * w * 0.244
          k.box(u, 1.913, 0.153, w * 0.441, 2.858, 0.098, 'sash:#e0ded9')
          for (const y of [0.412, 3.376, 3.814]) k.box(u, y, 0.192, w * 0.49, 0.109, 0.186, lit)
          for (const y of [5.579, 8.594]) {
            k.box(u, y, 0.074, 1.151, 1.884, 0.167, 'sash:#e0ded9')
            k.box(u, y - 0.992, 0.116, 1.281, 0.092, 0.218, shade)
          }
        }
        return true
      }
      const marks = [0.015, 0.175, 0.392, 0.609, 0.826, 0.983].map((t) => (t - 0.5) * w)
      arcade(k, marks)
      upper(k, w)
      const mx = (marks[1] + marks[4]) * 0.5,
        width = marks[4] - marks[1]
      k.box(mx, 0.328, 0.084, width, 0.656, 0.245, stone)
      for (const y of [0.077, 0.56, 0.656]) k.box(mx, y, 0.176, width, 0.067, 0.258, lit)
      for (let i = 1; i < 4; i++) {
        const centre = (marks[i] + marks[i + 1]) * 0.5
        // Set the displays back from the arcade. Keep a dark reveal between
        // the shop floor and stone, with the name on the glazing line.
        const size = marks[i + 1] - marks[i] - 0.257
        k.box(centre, 1.566, 0.383, size, 1.802, 0.011, 'plateGlass:#93abbb')
        k.box(centre, 2.479, 0.282, size, 0.029, 0.238, 'metal:#bab6ab')
        k.box(centre, 0.671, 0.224, size, 0.039, 0.304, '#b8a992')
        for (const s of [-1, 1])
          k.box(centre + s * (size / 2 - 0.012), 1.564, 0.144, 0.046, 1.819, 0.143, shade)
        if (i !== 2)
          k.sign(centre, 2.343, 0.392, 1.019, 0.166, 'REISS', 'transparent', '#fffdf2', 0, {
            font: 'Arial',
            weight: 500,
            height: 0.839,
            tracking: 0.159,
          })
        const tone = ['', '#2f3032', '#dcc196', '#d4c5a7'][i]
        dressForm(k, centre + (i === 1 ? 0.61 : -0.51), 0.691, tone, i === 2 ? 'skirt' : 'jacket')
        if (i === 1) dressForm(k, centre - 0.487, 0.69, '#af957a', 'skirt')
        k.box(centre, 0.298, 0.212, 0.44, 0.148, 0.028, shade)
        for (let j = -2; j < 3; j++) k.box(centre + j * 0.072, 0.299, 0.23, 0.052, 0.077, 0.012, iron)
      }
      k.box(0, 3.812, 0.073, w, 0.118, 0.504, stone)
      k.box(0, 3.916, 0.083, w, 0.078, 0.539, 'slate:#574b40')
      // Hanging sign reads in both directions under the projecting corner.
      const u = 0.298 * w
      k.box(u, 4.932, 0.812, 0.054, 0.063, 1.381, iron)
      k.box(u, 4.274, 1.024, 0.077, 1.191, 0.871, iron)
      for (const s of [-1, 1])
        k.sign(u + s * 0.041, 4.044, 1.024, 0.78, 0.202, 'REISS', 'transparent', '#f1eee8', (s * Math.PI) / 2, {
          font: 'Arial',
          weight: 500,
          tracking: 0.079,
        })
      return true
    }
    if (Math.cos(yaw) < -0.76 && z < -334) {
      if (x > 35.47) {
        arcade(k, [-1.481, 1.136])
        for (const y of [3.808, 3.905, 4.513, 6.683, 7.602, 9.614, 10.416])
          k.box(-0.061, y, 0.199, w - 0.054, 0.11, 0.38, y === 3.905 ? 'slate:#564935' : stone)
        for (const side of [-1, 1])
          for (const y of [5.557, 8.589]) k.box(side * 1.351, y, 0.196, 0.152, 2.068, 0.217, lit)
      } else {
        const n = Math.max(1, Math.round(w / 2.38))
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) * w) / n - w / 2
          k.box(u, 1.942, 0.121, w / n - 0.352, 2.392, 0.163, 'leaded:#483e34')
          for (let j = -2; j <= 2; j++)
            k.box(u + (j * (w / n - 0.384)) / 6, 1.94, 0.211, 0.036, 2.391, 0.062, stone)
          for (let j = -4; j <= 4; j++)
            k.box(u, 1.942 + j * 0.24, 0.212, w / n - 0.334, j === 0 ? 0.086 : 0.034, 0.067, stone)
          k.box(u, 6.712, 0.081, 1.67, 1.971, 0.198, 'leaded:#45443e')
          for (const s of [-1, 0, 1]) k.box(u + s * 0.832, 6.711, 0.192, 0.107, 2.114, 0.19, stone)
          for (const y of [5.688, 7.752]) k.box(u, y, 0.155, 1.927, 0.149, 0.319, lit)
        }
        for (const y of [0.559, 0.72, 3.271, 3.71, 3.887, 8.33]) k.box(0, y, 0.081, w, 0.164, 0.426, stone)
      }
      return true
    }
    return false
  },
} satisfies BuildingDetail
