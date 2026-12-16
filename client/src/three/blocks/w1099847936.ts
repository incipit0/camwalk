import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
// Separate premises in the 4–6 Trinity Street footprint. Facing these
// from Tree Court, no.6 is on the left, no.4 on the right.
// https://jacksontrinity.co.uk/
// https://www.cambridgegallery.co.uk/contact-us/
// https://www.cai.cam.ac.uk/sites/default/files/College%20Properties.pdf
const sides = [-1, 1]
const iron = 'metal:#393739',
  cream = '#efe5d3',
  sage = '#94ae98',
  blue = '#13294a'
const paint = ['#283345', '#964633', '#9c9c78', '#406e70', '#e3c38c', '#bca791']
function frame(k: Kit, x: number, y: number, w: number, h: number, tone: string) {
  for (const s of sides) {
    k.box(x + (s * w) / 2, y, 0.263, 0.092, h + 0.095, 0.087, tone)
    k.box(x, y + (s * h) / 2, 0.263, w + 0.042, 0.093, 0.096, tone)
  }
}
// The split panes return towards a recessed entrance, beside the
// smaller third window. Visit Cambridge front-on gallery photograph.
// https://www.visitcambridge.org/app/uploads/2022/02/Cambridge-Contemporary-Art-640x0-c-default.jpg
function gallery(k: Kit, w: number) {
  const grey = '#a6a9a3',
    frame = '#dcded4',
    stone = 'portland:#cdbfa6'
  k.box(0, 1.774, 0.023, w, 3.55, 0.046, '#cac4b6')
  const door = -w * 0.077
  k.box(door, 1.423, 0.074, 1.372, 2.772, 0.066, 'shopWindow:#d5ccbe')
  k.box(door, 0.069, 0.244, 1.74, 0.124, 0.482, 'stone:#b9b5a5')
  for (const s of sides) {
    k.box(door + s * 0.59, 1.436, 0.128, 0.094, 2.69, 0.126, grey)
    k.box(door + s * 0.768, 1.505, 0.277, 0.036, 2.63, 0.511, 'glass:#9e988b', 0, s * 0.616)
    k.box(door + s * 0.768, 0.336, 0.277, 0.091, 0.635, 0.511, stone, 0, s * 0.616)
  }
  for (const y of [0.222, 2.284, 2.72]) k.box(door, y, 0.143, 1.184, 0.099, 0.081, grey)
  k.rod(door + 0.419, 0.945, 0.221, door + 0.419, 1.391, 0.221, 0.019, iron)
  for (const x of [-0.474, 0.312, 0.479]) {
    k.box(w * x, 1.432, 0.237, 0.393, 2.886, 0.473, stone)
    for (let i = 0; i < 4; i++) {
      k.box(w * x, 0.697 + i * 0.569, 0.482, 0.136, 0.322, 0.016, 'brick:#b9815b')
      k.box(w * x, 0.697 + i * 0.569, 0.491, 0.316, 0.118, 0.014, 'brick:#c08b58')
    }
    for (let i = 0; i < 3; i++)
      k.box(w * x, 2.631 + i * 0.141, 0.583 + i * 0.047, 0.137 + i * 0.038, 0.151, 0.231, 'stone:#afb1a9')
  }
  for (const [l, r] of [
    [-0.45 * w, door - 0.907],
    [door + 0.907, 0.286 * w],
    [0.337 * w, 0.456 * w],
  ]) {
    const c = (l + r) / 2,
      span = r - l
    k.box(c, 1.688, 0.104, span, 2.208, 0.114, 'shopWindow:#eff0dd')
    k.box(c, 0.314, 0.266, span, 0.613, 0.511, stone)
    k.box(c, 0.601, 0.32, span + 0.044, 0.082, 0.479, frame)
    for (const s of sides) k.box(c + (s * span) / 2, 1.69, 0.48, 0.035, 2.151, 0.053, frame)
    if (span > 1.5) {
      k.box(c, 0.331, 0.527, 0.258, 0.129, 0.019, 'grate:#493c32')
      k.box(c, 1.973, 0.201, 0.711, 0.866, 0.044, cream)
      k.box(c, 1.973, 0.232, 0.621, 0.738, 0.021, paint[c < 0 ? 1 : 3])
      for (let i = 0; i < 5; i++)
        k.ball(c + 0.161 * Math.sin(i * 3), 1.856 + i * 0.046, 0.246, 0.114, 0.086, 0.012, paint[i])
    }
    for (let i = 0; i < Math.floor(span / 0.39); i++) {
      const x = l + 0.24 + i * 0.394
      const h = 0.18 + 0.068 * Math.sin(i * 3.74)
      k.box(x, 0.748, 0.356, 0.302, 0.234, 0.223, cream)
      k.cyl(x, 0.865 + h / 2, 0.374, 0.065, 0.104, h, paint[(i + 2) % 6], 12)
      k.cyl(x, 0.877 + h, 0.374, 0.048, 0.071, 0.032, paint[(i + 2) % 6], 12)
      k.cyl(x, 2.686, 0.401, 0.041, 0.046, 0.114, '!#f5dfb7')
    }
  }
  k.box(0, 3.022, 0.257, w, 0.45, 0.559, grey)
  for (const y of [2.828, 3.187, 3.264]) k.box(0, y, 0.386, w, 0.047, 0.409, frame)
  k.sign(door, 3.015, 0.552, w * 0.391, 0.217, 'cambridge contemporary art', 'transparent', '#282b25', 0, {
    font: 'Arial',
    border: false,
    weight: 400,
  })
  k.box(0, 3.461, 0.25, w + 0.045, 0.084, 0.687, 'metal:#777984', 0.47)
  for (let j = 0; j <= 20; j++)
    k.box((j / 20 - 0.5) * w, 3.483, 0.264, 0.024, 0.043, 0.69, 'metal:#8c8c8d', 0.47)
}
function giles(k: Kit, w: number) {
  k.box(0, 1.485, 0.031, w, 2.964, 0.046, 'retailWindow:#e1cbab')
  k.box(0, 0.061, 0.235, 1.43, 0.106, 0.443, 'stone:#aaa089')
  k.box(0, 1.438, 0.069, 1.16, 2.65, 0.029, 'shopWindow:#caaf91')
  for (const y of [0.264, 2.279, 2.738]) k.box(0, y, 0.103, 1.138, y < 1 ? 0.284 : 0.092, 0.061, 'wood:#98582d')
  for (const s of sides) {
    k.box(s * 0.527, 1.437, 0.104, 0.094, 2.625, 0.086, 'wood:#7e492c')
    k.box(s * 0.628, 1.427, 0.235, 0.053, 2.716, 0.339, 'glass:#a8a393', 0, 0.414 * s)
    k.box(s * 0.719, 1.44, 0.366, 0.071, 2.745, 0.067, sage)
  }
  k.rod(0.406, 1.02, 0.193, 0.406, 1.387, 0.193, 0.016, 'metal:#a4783d')
  for (const y of [1.03, 1.377]) k.rod(0.406, y, 0.123, 0.406, y, 0.193, 0.013, 'metal:#b39756')
  for (const s of sides) {
    const span = w / 2 - 0.759,
      centre = s * (0.708 + span / 2)
    k.box(centre, 0.205, 0.21, span, 0.425, 0.371, sage)
    frame(k, centre, 1.568, span, 2.372, sage)
    for (let j = 0; j <= 2; j++) {
      const y = 0.491 + j * 0.714
      k.box(centre, y, 0.177, span, 0.04, 0.22, '#b39266')
      for (let i = 0; i < 6; i++) {
        const u = centre + span * ((i + 0.5) / 6 - 0.5)
        const c = paint[(i + j + (s === 1 ? 3 : 1)) % 6]
        if ((i + j) % 3 === 1) {
          k.box(u, y + 0.244, 0.182, 0.277, 0.427, 0.045, c)
          for (const t of sides) k.box(u + t * 0.173, y + 0.381, 0.182, 0.122, 0.174, 0.046, c, 0, 0, t * 0.31)
          k.sign(u, y + 0.33, 0.211, 0.223, 0.046, 'CAMBRIDGE', 'transparent', cream, 0, {
            border: false,
            weight: 700,
          })
          k.box(u, y + 0.246, 0.215, 0.061, 0.072, 0.014, '#ac3437')
          k.box(u, y + 0.246, 0.226, 0.049, 0.012, 0.01, cream)
          k.box(u, y + 0.246, 0.226, 0.011, 0.064, 0.009, cream)
          k.cyl(u, y + 0.455, 0.186, 0.076, 0.066, 0.029, '#393334')
        } else if (j === 0) {
          k.cyl(u, y + 0.125, 0.184, 0.089, 0.082, 0.198, c, 12)
          k.cyl(u, y + 0.193, 0.184, 0.09, 0.09, 0.024, cream)
        } else
          for (let r = 0; r < 4; r++)
            k.box(u, y + 0.066 + r * 0.091, 0.17, 0.265, 0.079, 0.145, paint[(i + r + j) % 6])
      }
    }
    k.box(centre, 2.674, 0.155, span, 0.209, 0.186, 'glass:#afb9bc')
    for (const y of [0.402, 0.462, 2.561]) k.box(centre, y, 0.334, span + 0.082, 0.044, 0.085, '#819c89')
    for (const r of [-1, 1]) {
      const p = centre + r * span * 0.244
      k.box(p, 0.231, 0.403, span * 0.438, 0.253, 0.026, '#839d8c')
      k.box(p, 0.231, 0.421, span * 0.401, 0.199, 0.022, sage)
      k.box(p, 2.507, 0.189, 0.538, 0.039, 0.104, '!#efcb90')
    }
    for (const dx of [-1, 0, 1])
      k.box(centre + (dx * span) / 2, 1.586, 0.312, dx === 0 ? 0.038 : 0.118, 2.361, 0.074, sage)
    k.box(s * (w / 2 - 0.094), 1.394, 0.211, 0.183, 2.78, 0.4, sage)
    for (const y of [0.069, 0.19, 2.673, 2.746])
      k.box(s * (w / 2 - 0.094), y, 0.224, 0.202, 0.078, 0.426, '#859f88')
  }
  k.box(0, 3.1, 0.199, w, 0.664, 0.365, sage)
  k.sign(0, 3.061, 0.394, 3.21, 0.328, 'GILES & Cº', 'transparent', '#f7f2df', 0, {
    border: false,
    tracking: 0.08,
    weight: 500,
  })
  for (const s of sides) k.sign(s * (w / 2 - 0.398), 3.084, 0.393, 0.194, 0.161, '4', sage, cream)
  for (const y of [2.787, 3.398, 3.469]) k.box(0, y, 0.233, w + 0.026, 0.067, 0.485, sage)
  k.box(w / 2 - 0.242, 4.529, 0.597, 0.075, 0.08, 1.228, iron)
  k.box(w / 2 - 0.242, 4.023, 0.953, 0.069, 0.782, 0.609, sage)
  for (const s of sides)
    k.sign(w / 2 - 0.242 + s * 0.041, 4.01, 0.953, 0.53, 0.139, 'GILES', sage, cream, (s * Math.PI) / 2)
}
export default {
  id: 'w1099847936',
  name: 'Giles & Co · 4 Trinity Street',
  aliases: ['Cambridge Contemporary Art', '6 Trinity Street', 'Giles and Co'],
  wall: 'brick:#ad8a71',
  eaves: 10.76,
  view: [32.24, -199.12, 36.16, -196.83, 2.223],
  facade(k, { w, yaw }) {
    if (Math.sin(yaw) > -0.85) return false
    const end = w / 2,
      book = end - 5.847
    k.at((book - 1.59 - end) / 2, 0, 0, 0, () => gallery(k, book - 1.59 + end))
    k.at(end - 2.922, 0, 0, 0, () => giles(k, 5.844))
    const door = book - 0.742
    k.box(door, 1.337, 0.056, 1.146, 2.687, 0.115, blue)
    for (const s of sides)
      for (const y of [0.513, 1.638])
        k.box(door + s * 0.235, y, 0.126, 0.394, y < 1 ? 0.71 : 1.317, 0.049, '#162e57')
    k.box(door, 2.676, 0.109, 1.07, 0.406, 0.081, 'glass:#253248')
    for (const s of sides) k.box(door + s * 0.613, 1.465, 0.14, 0.113, 2.927, 0.219, 'stone:#cebeac')
    k.box(door, 1.028, 0.164, 0.274, 0.081, 0.036, 'metal:#a98643')
    k.ball(door + 0.381, 1.142, 0.187, 0.047, 0.047, 0.055, 'metal:#ba9654')
    k.cyl(door + 0.655, 5.42, 0.115, 0.053, 0.072, 10.875, iron, 8)
    for (let i = 0; i < 8; i++) {
      const x = w * ((i + 0.5) / 8 - 0.5)
      for (const y of [5.186, 8.462]) {
        k.box(x, y, 0.046, 1.264, 2.268, 0.151, 'portland:#ad9c87')
        k.box(x, y, 0.125, 1.133, 2.059, 0.073, 'glass:#59575a')
        frame(k, x, y, 1.124, 2.027, cream)
        k.box(x, y, 0.256, 0.065, 2.057, 0.089, cream)
        k.box(x, y + 0.075, 0.256, 1.122, 0.053, 0.09, cream)
        if (y > 6 || i < 5) continue
        for (const z of [y - 0.963, y - 0.416]) k.box(x, z, 0.387, 1.169, 0.032, 0.043, iron)
        for (let t = -5; t <= 5; t++) k.box(x + t * 0.109, y - 0.694, 0.387, 0.017, 0.636, 0.026, iron)
      }
    }
    return true
  },
} satisfies BuildingDetail
