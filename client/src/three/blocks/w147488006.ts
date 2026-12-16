import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Essex's court front and the separate clock stage above the octagonal stair.
// https://www.christs.cam.ac.uk/grounds/first-court
// https://www.christs.cam.ac.uk/sites/default/files/inline-images/First%20Court%2022.jpg
// https://www.christs.cam.ac.uk/sites/default/files/inline-images/Christ%27s%20First%20Court%2018.jpg
// https://historicengland.org.uk/listing/the-list/list-entry/1332166
// North lights and the blocked south wall adjoining the Lodge, pp. 132–133.
// https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-1132-1/dissemination/pdf/109/109_132_142.pdf
const bath = 'portland:#dac39f'
const edge = 'portland:#efdebe'
const shade = 'portland:#a08d72'
const base = 'portland:#b29d7f'
const white = 'plaster:#f3ead6'
const iron = 'metal:#433e39'
const lead = 'metal:#75797a'
const inset = '#44372c'
const gold = 'metal:#d8b36e'
const sides = [-1, 1]
const pi = Math.PI

function cornice(k: Kit, w: number, h: number) {
  for (const [offset, dy, depth, tint] of [
    [-0.89, 0.14, 0.21, shade],
    [-0.79, 0.09, 0.29, bath],
    [-0.675, 0.15, 0.46, edge],
    [-0.558, 0.087, 0.385, base],
    [-0.25, 0.56, 0.19, bath],
    [0.05, 0.14, 0.29, edge],
    [0.15, 0.074, 0.31, lead],
  ] as const)
    k.box(0, h + offset, 0, w + 0.05, dy, depth * 2, tint)
}

function sash(k: Kit, x: number, low: number, height: number) {
  const y = low + height / 2
  k.box(x, y, 0.067, 1.91, height + 0.42, 0.164, base)
  k.box(x, y, 0.156, 1.69, height + 0.2, 0.046, inset)
  k.box(x, y, 0.184, 1.48, height, 0.018, 'glass:#59636a')
  for (const s of sides) {
    k.box(x + s * 0.923, y, 0.157, 0.09, height + 0.444, 0.126, bath)
    k.box(x + s * 0.749, y, 0.2, 0.077, height + 0.063, 0.07, white)
    k.box(x + s * 0.246, y, 0.209, 0.036, height, 0.037, white)
  }
  for (let i = 0; i <= 6; i++) k.box(x, low + (height * i) / 6, 0.214, 1.5, i % 3 ? 0.032 : 0.079, 0.049, white)
  k.box(x, low + height + 0.176, 0.163, 1.94, 0.134, 0.151, bath)
  k.box(x, low - 0.119, 0.169, 2.026, 0.168, 0.36, edge)
}

function portal(k: Kit) {
  k.box(0, 0.087, 0.444, 3.08, 0.187, 1.022, base)
  k.box(0, 0.231, 0.269, 2.69, 0.125, 0.693, edge)
  k.box(0, 1.631, 0.082, 2.21, 2.812, 0.178, inset)
  for (const s of sides) {
    const x = 1.461 * s
    k.box(s * 0.492, 1.64, 0.19, 0.963, 2.704, 0.089, '#282522')
    for (const [y, ht] of [
      [0.809, 0.787],
      [1.876, 1.076],
      [2.688, 0.372],
    ]) {
      k.box(s * 0.492, y, 0.241, 0.799, ht, 0.025, '#9a7950')
      k.box(s * 0.492, y, 0.255, 0.747, ht - 0.055, 0.02, '#181717')
      k.box(s * 0.492, y, 0.266, 0.652, ht - 0.125, 0.03, '#312a24')
    }
    k.ball(s * 0.12, 1.333, 0.301, 0.062, 0.062, 0.074, gold)
    k.box(s * 1.128, 1.57, 0.192, 0.221, 2.976, 0.145, bath)
    k.box(x, 0.389, 0.308, 0.666, 0.795, 0.728, base)
    k.cyl(x, 2.532, 0.383, 0.225, 0.27, 3.31, bath, 16)
    for (const [y, r, ht] of [
      [0.82, 0.353, 0.128],
      [0.926, 0.311, 0.08],
      [4.069, 0.264, 0.091],
      [4.169, 0.346, 0.132],
    ])
      k.cyl(x, y, 0.383, r, r, ht, edge, 16)
    for (const d of sides) {
      k.cyl(x + d * 0.216, 4.196, 0.621, 0.111, 0.111, 0.134, base, 12, pi / 2)
      k.cyl(x + d * 0.216, 4.196, 0.703, 0.057, 0.057, 0.049, edge, 12, pi / 2)
    }
  }
  // A radial stone archivolt surrounds the white fanlight.
  const y = 3.026
  k.cyl(0, y, 0.087, 1.015, 1.015, 0.088, 'glass:#4c5356', 32, pi / 2)
  k.box(0, y, 0.245, 2.11, 0.125, 0.178, white)
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.5) * pi) / 18
    for (const [r, dy, z, tint] of [
      [1, 0.07, 0.201, white],
      [1.112, 0.148, 0.161, bath],
      [1.228, 0.08, 0.191, edge],
    ] as const)
      k.box(Math.cos(a) * r, y + Math.sin(a) * r, z, 0.18 * r, dy, 0.147, tint, 0, 0, a - pi / 2)
  }
  for (const u of [-0.51, 0, 0.51]) {
    const rise = Math.sqrt(1 - u * u)
    k.box(u, y + rise / 2, 0.205, 0.064, rise, 0.079, white)
  }
  k.box(0, y + 0.529, 0.211, 1.699, 0.062, 0.071, white)
  k.box(0, 4.55, 0.257, 3.55, 0.511, 0.618, bath)
  for (const [v, w, ht, d] of [
    [4.324, 3.598, 0.131, 0.788],
    [4.723, 3.672, 0.114, 0.793],
    [4.938, 3.933, 0.144, 0.993],
  ])
    k.box(0, v, d / 2 - 0.03, w, ht, d, edge)
  k.box(0, 4.819, 0.32, 3.611, 0.121, 0.714, shade)
  for (let i = -11; i <= 11; i++) k.box(0.157 * i, 4.819, 0.735, 0.09, 0.12, 0.157, base)
}

function firstCourt(k: Kit, w: number, h: number) {
  // Centre the door and the sash above on entrance node 1607012300.
  const entrance = 5.92 - w / 2
  cornice(k, w, h)
  for (const s of sides) {
    k.box(3.93 * s, 0.425, 0.032, 4.303, 0.85, 0.222, base)
    k.box(3.93 * s, 0.889, 0.06, 4.331, 0.103, 0.274, bath)
    sash(k, s * 3.815, 1.169, 2.491)
    k.box(s * 5.807, 4.333, 0.04, 0.525, 8.725, 0.17, bath)
  }
  for (const x of [-3.815, entrance, 3.815]) {
    sash(k, x, 5.31, 2.813)
    k.box(x, h - 0.26, 0.192, 1.359, 0.386, 0.027, inset)
    for (let j = -5; j <= 5; j++) k.box(x + 0.113 * j, h - 0.26, 0.221, 0.026, 0.357, 0.054, iron)
  }
  k.at(entrance, 0, 0, 0, () => portal(k))
}

function tracery(k: Kit, x: number, n: number, width: number, low: number, spring: number) {
  const pitch = width / n
  const y = (spring + low) / 2
  const r = width / 2
  const rise = 0.69 * r
  k.box(x, y, 0.046, width, spring - low, 0.106, 'leaded:#687776')
  k.box(x, low - 0.116, 0.085, width + 0.491, 0.217, 0.406, edge)
  for (let row = 1; row < 5; row++) k.box(x, low + ((spring - low) * row) / 5, 0.122, width, 0.035, 0.043, iron)
  for (const s of sides) {
    k.box(x + s * (r + 0.076), y, 0.094, 0.219, spring - low, 0.268, bath)
    for (let i = 0; i < 8; i++) {
      const a = i / 8,
        b = (i + 1) / 8
      const X = x + s * r * (1 - a * a),
        Y = spring + rise * a
      const U = x + s * r * (1 - b * b),
        V = spring + rise * b
      k.tri([x, spring, 0.099], [X, Y, 0.099], [U, V, 0.099], 'leaded:#566364')
      k.rod(X, Y, 0.139, U, V, 0.139, 0.115, edge)
    }
  }
  for (let j = 0; j < n; j++) {
    const u = x + (j - (n - 1) / 2) * pitch
    if (j) {
      const ht = spring - low + rise * Math.sqrt(1 - Math.abs((j * 2) / n - 1))
      k.box(u - pitch / 2, low + ht / 2, 0.15, 0.105, ht, 0.171, bath)
    }
    for (const s of sides) {
      k.rod(u + (s * pitch) / 2, spring, 0.153, u + s * 0.33 * pitch, spring + 0.232, 0.153, 0.045, edge)
      k.rod(u + s * 0.33 * pitch, spring + 0.232, 0.153, u, spring + 0.374, 0.153, 0.045, edge)
    }
  }
}

function cupola(k: Kit, h: number) {
  // Circumradii of the successive octagons. Face the clock into First Court.
  function drum(y: number, ht: number, r: number, mat: string, top = r) {
    k.cyl(0, y, 0, top, r, ht, mat, 8, 0, pi / 8)
  }
  drum(h + 1.455, 3.081, 1.578, base)
  for (const y of [h + 0.088, h + 1.339, h + 2.937]) drum(y, 0.155, 1.685, shade)
  drum(h + 3.096, 0.22, 1.684, lead, 1.363)
  drum(h + 4.055, 1.801, 1.325, bath)
  drum(h + 4.001, 0.105, 1.389, shade)
  drum(h + 4.963, 0.146, 1.378, lead)
  drum(h + 5.643, 1.343, 1.155, white)
  for (let i = 0; i < 8; i++)
    k.at(0, h + 5.617, 0, (i * pi) / 4, () => {
      k.box(0, 0, 1.072, 0.656, 1.03, 0.067, 'glass:#363c41')
      k.box(0, 0, 1.119, 0.042, 1.04, 0.046, white)
      k.box(0, 0, 1.117, 0.671, 0.043, 0.052, white)
      for (const s of sides) k.box(0.391 * s, 0, 1.081, 0.091, 1.249, 0.11, edge)
    })
  drum(h + 6.324, 0.245, 1.232, edge)
  drum(h + 6.495, 0.136, 1.395, white)
  drum(h + 6.594, 0.069, 1.395, lead)
  for (let i = 0; i < 5; i++) {
    const a = (i * pi) / 10,
      b = ((i + 1) * pi) / 10
    drum(
      h + 6.628 + 0.467 * (Math.sin(a) + Math.sin(b)),
      0.934 * (Math.sin(b) - Math.sin(a)),
      1.133 * Math.cos(a),
      lead,
      1.133 * Math.cos(b)
    )
  }
  drum(h + 7.806, 0.669, 0.214, iron, 0.049)
  k.cyl(0, h + 8.635, 0, 0.025, 0.025, 1.247, iron, 8)
  k.ball(0, h + 8.283, 0, 0.091, 0.091, 0.091, gold)
  k.box(0, h + 8.509, 0, 1.104, 0.046, 0.046, iron)
  k.tri([0.599, h + 8.509, 0], [0.314, h + 8.648, 0], [0.314, h + 8.372, 0], gold)
  k.at(0, h + 4.063, 1.338, 0, () => {
    k.box(0, 0, -0.13, 1.302, 1.312, 0.523, bath)
    k.box(0, 0, 0.143, 1.178, 1.178, 0.053, '#262e38')
    k.cyl(0, 0, 0.188, 0.553, 0.553, 0.045, '#3a4e58', 32, pi / 2)
    k.cyl(0, 0, 0.215, 0.387, 0.387, 0.037, white, 32, pi / 2)
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6
      k.box(0.464 * Math.sin(a), 0.464 * Math.cos(a), 0.232, 0.035, 0.114, 0.033, gold, 0, 0, -a)
    }
    k.rod(0, 0, 0.258, -0.164, 0.294, 0.258, 0.029, iron)
    k.rod(0, 0, 0.262, 0.37, 0.102, 0.262, 0.022, iron)
    k.ball(0, 0, 0.292, 0.054, 0.054, 0.045, gold)
    k.tri([-0.721, 0.642, 0.146], [0, 0.907, 0.146], [0.721, 0.642, 0.146], shade)
    for (const s of sides) k.box(s * 0.356, 0.782, 0.104, 0.807, 0.085, 0.35, bath, 0, 0, -s * 0.354)
    for (const s of sides) k.box(0, s * 0.654, 0.059, 1.451, 0.087, 0.406, edge)
  })
}

export default {
  id: 'w147488006',
  name: "Christ's College Chapel",
  view: [333.18, -163.84, 318.77, -178.33, 7.67],
  wall: bath,
  roof: 'slate:#959695',
  facade(k, { w, h, x, yaw }) {
    if (yaw > 0.6 && yaw < 1) {
      // The remainder of the south wall is hidden behind the Master's Lodge.
      if (x < 320) firstCourt(k, w, h)
    } else if (yaw < -2 && w > 12) {
      k.box(0, h / 2, 0.017, w, h, 0.075, 'stock:#ccac8b')
      for (let i = 0; i < 4; i++) tracery(k, ((i - 1.5) * w) / 4, 3, 2.338, 3.41, 7.491)
      for (let i = -2; i <= 2; i++) {
        const u = (i * (w - 0.542)) / 4
        for (const [a, b, d] of [
          [0, 2.98, 0.808],
          [2.98, 6.4, 0.576],
          [6.4, 8.563, 0.371],
        ]) {
          k.box(u, (a + b) / 2, d / 2, 0.524, b - a, d, bath)
          k.box(u, b, d / 2, 0.598, 0.163, d + 0.098, shade, 0.198)
        }
      }
      cornice(k, w, h)
    } else if (yaw > 2 && w > 8) {
      tracery(k, 0, 5, 4.33, 3.26, 7.62)
      k.tri([-w / 2, h - 0.024, 0.043], [0, h + 1.516, 0.043], [w / 2, h - 0.024, 0.043], bath)
      for (const s of sides)
        k.box(
          (s * w) / 4,
          h + 0.746,
          0,
          Math.hypot(w / 2, 1.51),
          0.175,
          0.37,
          edge,
          0,
          0,
          -s * Math.atan2(1.51, w / 2)
        )
    } else if (yaw < -2) {
      tracery(k, 0, 3, 2.117, 3.41, 7.49)
      cornice(k, w, h)
    }
    return true
  },
  extra(k, _b, h) {
    k.at(307.11, 0, -181.075, 0.811, () => cupola(k, h))
  },
} satisfies BuildingDetail
