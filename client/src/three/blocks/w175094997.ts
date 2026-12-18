import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { chestertonApron } from '../regional/chestertonRoad'
import { bevel, courses, panel, quad, round, type Point } from '../regional/chestertonCastleJoinery'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// No. 22 is the east half of the pair on the river side of Chesterton Road.
// Cambridge Foodies (16 April 2026) resolves the floral lead, lanterns,
// double-arched panels, stopped rails and menu case. The two April 2026
// Street View bearings show the gable parapet, exposed flank and dormer.
// The report for No. 18 (17/0974/FUL, section 1.2) identifies the paired
// two-storey houses at Nos. 20 and 22 and the neighbouring Riverside Court.
// https://cambridgefoodies.me.uk/2026/04/19/restaurant-22/
// https://onetwoculinarystew.com/2018/06/08/restaurant-twenty-two-cambridge-uk/
// https://above.guide/cambridge/food-and-drink/restaurants/restaurant-twenty-two
// https://www.restaurant22.co.uk/about-us/
// https://www.restaurant22.co.uk/contact/
// https://democracy.cambridge.gov.uk/documents/g3268/Public%20reports%20pack%2006th-Dec-2017%2010.00%20Planning.pdf?T=10#page=36
// https://www.google.com/maps/@?api=1&map_action=pano&pano=i3rGI-G3f7___5BK2r7hng&heading=160&pitch=8&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=orZ9QhPUo_rOe8dPAzNn1g&heading=218&pitch=7&fov=56
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CwneaaUd0QTp3MaAfZhOww&heading=19&pitch=2&fov=34
const ink = '#333942',
  shade = '#171c24',
  iron = 'metal:#33383b',
  gold = 'metal:#e4b76e',
  ivory = 'portland:#fffdf7',
  stone = 'portland:#d2c2aa',
  slate = 'slate:#867565',
  gault = 'stock:#e1cfa7'

// Echo the vertical floral trails and the border of the original 1892
// glass. Keep a clear centre through to a darker dining room and the small
// bottles that sit on the inside sill.
function lead(k: Kit, x: number, y: number) {
  k.box(x, y, 0.045, 1.08, 1.688, 0.048, 'restaurantWindow:#403431')
  for (const s of [-1, 1]) {
    for (const r of [0.356, 0.469]) panel(k, x + s * r, y, 0.113, 0.012, 1.692, '#383b3d')
    panel(k, x, y + s * 0.745, 0.11, 1.086, 0.012, '#383b3d')
    for (let i = 0; i < 8; i++) {
      const v = y - 0.662 + 0.188 * i,
        u = x + s * (0.421 + 0.038 * (i % 2 ? 1 : -1))
      panel(k, x + 0.421 * s, v, 0.115, 0.014, 0.219, '#454036', s * (i % 2 ? -0.459 : 0.459))
      panel(k, u - 0.066 * s, v - 0.023, 0.119, 0.097, 0.026, i % 2 ? '#456056' : '#697364', s * 0.674)
      panel(k, u, v, 0.122, 0.078, 0.078, '#44484a', Math.PI / 4)
      for (const t of [-1, 1]) {
        panel(k, u + t * 0.024, v, 0.126, 0.036, 0.022, '#f5efe4', t * 0.62)
        panel(k, u, v + 0.024 * t, 0.128, 0.022, 0.034, '#dae1de', t * 0.42)
      }
    }
    for (let j = -3; j < 4; j++)
      panel(
        k,
        x + 0.132 * j,
        y + s * 0.786,
        0.119,
        0.119,
        0.049,
        s < 0 ? '#486b95' : j % 2 ? '#6b8f8f' : '#4a514e'
      )
  }
  for (const [i, u] of [-0.145, 0, 0.129].entries()) {
    const v = y - 0.746 + (i % 2) * 0.04
    panel(k, x + u, v, 0.091, 0.093, 0.178, '#302923')
    panel(k, x + u, v + 0.117, 0.091, 0.044, 0.085, '#302923')
    panel(k, x + u, v, 0.099, 0.088, 0.081, '#e6dabc')
  }
  k.box(x, y, 0.131, 1.073, 1.706, 0.005, 'plateGlass:#95a9b5')
}

function sash(k: Kit, x: number, y: number, leaded = false, rear = false) {
  const frame = rear ? '#eee4d1' : ink
  panel(k, x, y, 0.018, 1.241, 1.854, shade)
  bevel(k, x, y, 0.018, 1.283, 1.918, 0.053, 0.114, ivory)
  bevel(k, x, y, 0.134, 1.177, 1.812, 0.064, 0.017, frame)
  if (leaded) lead(k, x, y)
  else {
    panel(k, x, y, 0.093, 1.088, 1.723, 'glass:#66747b')
    if (!rear) panel(k, x, y, 0.114, 0.028, 1.729, ink)
  }
  k.box(x, y - 0.006, 0.121, 1.094, 0.063, 0.098, frame)
  k.box(x, y - 0.947, 0.089, 1.368, 0.096, 0.261, frame)
  panel(k, x, y - 0.927, 0.224, 1.362, 0.014, rear ? '#faf1db' : '#646771')
  panel(k, x, y + 0.879, 0.157, 1.164, 0.026, rear ? '#e9dfd2' : shade)
}

// A shallow iron lantern with a four-sided tapered glass body.
function lantern(k: Kit, x: number) {
  const z = 0.247
  k.box(x, 2.403, 0.107, 0.097, 0.223, 0.229, iron)
  const corner = (i: number, y: number, r: number): Point => [
    x + (i === 0 || i === 3 ? -r : r),
    y,
    z + (i < 2 ? r : -r),
  ]
  const levels = [
    [2.155, 0.01],
    [2.234, 0.057],
    [2.265, 0.062],
    [2.476, 0.102],
    [2.506, 0.123],
    [2.612, 0.032],
    [2.677, 0.006],
  ]
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4
    for (let j = 1; j < levels.length; j++) {
      const [y, r] = levels[j - 1],
        [Y, R] = levels[j],
        a = corner(i, y, r),
        b = corner(next, y, r),
        c = corner(next, Y, R),
        d = corner(i, Y, R)
      quad(k, a, b, c, d, j === 3 ? '#e9d1a8' : iron)
      if (j === 3) {
        const width = (p: Point, t: number): Point => [p[0] + t * 0.009, p[1], p[2] + (i < 2 ? 0.006 : -0.006)]
        quad(k, width(a, -1), width(a, 1), width(d, 1), width(d, -1), iron)
      }
    }
  }
  round(k, x, 2.427, z + 0.102, 0.029, 0.034, '#d6a866', 0, 2 * Math.PI, 8)
  panel(k, x, 2.45, z + 0.103, 0.07, 0.012, iron)
}

function entrance(k: Kit, x: number) {
  const spring = 2.953
  k.box(x, 1.825, 0.046, 1.115, 2.284, 0.124, ink)
  round(k, x, spring, 0.053, 0.557, 0.508, 'glass:#4a535a', 0, Math.PI, 18)
  round(k, x, spring, 0.124, 0.574, 0.571, shade, 0, Math.PI, 18, 0.91, -0.071)
  round(k, x, spring, 0.022, 0.645, 0.646, ivory, 0, Math.PI, 18, 0.895, 0.102)
  for (let i = 0; i < 24; i++) {
    const angle = ((i + 0.5) * Math.PI) / 24
    panel(
      k,
      x + 0.746 * Math.cos(angle),
      spring + 0.746 * Math.sin(angle),
      0.014,
      0.183,
      0.007,
      '#dccfbf',
      angle
    )
  }
  k.box(x, spring - 0.041, 0.104, 1.148, 0.081, 0.102, shade)
  panel(k, x, spring + 0.223, 0.063, 0.065, 0.504, ink)
  for (const s of [-1, 1]) {
    const u = x + s * 0.235
    panel(k, u, 1.743, 0.119, 0.382, 1.632, shade)
    round(k, u, 2.559, 0.119, 0.191, 0.157, shade, 0, Math.PI, 10)
    panel(k, u, 1.749, 0.128, 0.339, 1.596, '#404652')
    round(k, u, 2.547, 0.128, 0.1695, 0.146, '#404652', 0, Math.PI, 10)
    panel(k, u, 0.948, 0.133, 0.372, 0.019, '#575960')
    k.box(x + s * 0.578, 1.826, 0.084, 0.041, 2.251, 0.126, shade)
    k.box(x + s * 0.702, spring, 0.034, 0.272, 0.097, 0.091, ivory)
    lantern(k, x + s * 0.753)
  }
  k.sign(x, 2.771, 0.158, 0.321, 0.192, '22', 'transparent', '#eac282', 0, {
    font: 'Georgia,serif',
    height: 1.29,
    weight: 500,
  })
  round(k, x, 2.392, 0.183, 0.073, 0.069, gold, 0, Math.PI * 2, 14, 0.705, -0.01)
  k.box(x, 2.454, 0.143, 0.024, 0.049, 0.097, gold)
  round(k, x, 2.209, 0.146, 0.017, 0.017, gold, 0, 2 * Math.PI, 8)
  k.box(x, 1.965, 0.137, 0.105, 0.321, 0.071, gold)
  panel(k, x, 1.965, 0.176, 0.072, 0.284, '#976c37')
  k.box(x - 0.481, 1.684, 0.132, 0.062, 0.197, 0.065, gold)
  k.box(x - 0.419, 1.722, 0.18, 0.146, 0.029, 0.089, gold)
  k.box(x - 0.933, 1.903, 0.083, 0.513, 0.46, 0.111, ink)
  k.sign(x - 0.933, 1.785, 0.146, 0.481, 0.092, 'TWENTY-TWO', 'transparent', '#f6c578', 0, { height: 0.89 })
  bevel(k, x - 0.933, 1.971, 0.146, 0.14, 0.161, 0.012, 0, gold)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) panel(k, x - 0.933 + 0.031 * s, 1.971 + 0.038 * t, 0.146, 0.029, 0.046, gold)
  k.box(x + 0.737, 1.903, 0.061, 0.248, 0.357, 0.093, shade)
  panel(k, x + 0.737, 1.903, 0.113, 0.218, 0.312, '#ebdbb5')
  for (let i = 0; i < 5; i++)
    panel(k, x + 0.737, 1.973 - i * 0.036, 0.119, i % 2 ? 0.117 : 0.144, i === 0 ? 0.023 : 0.012, '#807159')
}
function ironwork(k: Kit, x: number) {
  for (let i = 0; i < 4; i++) {
    const y = (4 - i) * 0.179
    k.box(x, y / 2 - 0.035, 0.168 + i * 0.318, 1.48, y + 0.07, 0.322, stone)
    k.box(x, y - 0.027, 0.322 + i * 0.318, 1.52, 0.069, 0.094, stone)
  }
  // Sloping wrought handrails and alternating hoop and spear heads.
  for (const s of [-1, 1]) {
    const u = x + 0.727 * s
    for (let i = 0; i < 8; i++) {
      const z = 0.108 + i * 0.163,
        top = 1.588 - i * 0.084,
        base = Math.max(0.038, (4 - Math.floor(z / 0.318)) * 0.179)
      k.box(u, (base + top) / 2, z, i % 7 ? 0.021 : 0.046, top - base, i % 7 ? 0.021 : 0.046, iron)
    }
    k.box(u, 1.298, 0.676, 0.043, 0.049, 1.431, iron, 0.474)
  }
  k.box(0, 0.017, 0.678, 5.54, 0.102, 1.36, 'stone:#888074')
  for (const y of [0.229, 0.899]) k.box(-0.841, y, 1.291, 3.884, 0.044, 0.044, iron)
  for (let i = 0; i < 23; i++) {
    const u = -2.733 + i * 0.172
    k.box(u, 0.491, 1.291, 0.026, 0.868, 0.026, iron)
    if (i % 2) {
      round(k, u, 0.901, 1.293, 0.18, 0.212, iron, 0, Math.PI, 8, 0.856)
      panel(k, u, 0.954, 1.289, 0.021, 0.093, iron)
      quad(k, [u, 0.947, 1.288], [u + 0.032, 0.985, 1.288], [u, 1.057, 1.288], [u - 0.032, 0.985, 1.288], iron)
    }
  }
  for (const i of [-2.733, 1.051]) {
    k.box(i, 0.556, 1.291, 0.067, 0.965, 0.067, iron)
    quad(k, [i, 1.007, 1.291], [i + 0.061, 1.087, 1.291], [i, 1.223, 1.291], [i - 0.061, 1.087, 1.291], iron)
  }
  for (const u of [-2.213, -0.423]) {
    k.cyl(u, 0.376, 0.619, 0.221, 0.162, 0.563, ink, 8)
    k.cyl(u, 0.881, 0.619, 0.028, 0.028, 0.669, '#5c4838', 6)
    k.ball(u, 1.338, 0.619, 0.272, 0.291, 0.27, '#425c3a')
  }
}

function menu(k: Kit, x: number) {
  k.box(x, 1.031, 1.136, 0.072, 1.942, 0.079, iron)
  k.box(x, 1.468, 1.201, 0.897, 0.887, 0.127, ink)
  k.box(x, 1.999, 1.198, 0.102, 0.172, 0.134, iron)
  k.box(x, 1.964, 1.285, 0.109, 0.082, 0.113, iron)
  for (const [i, title] of ['RESTAURANT', 'TWENTY-TWO', 'CAMBRIDGE'].entries())
    k.sign(
      x,
      1.841 - i * 0.081,
      1.274,
      i === 1 ? 0.879 : 0.514,
      i === 1 ? 0.099 : 0.059,
      title,
      'transparent',
      '#f3c680',
      0,
      { font: 'Georgia,serif', weight: 500, tracking: 0.105, height: 1.079, pixelsPerMetre: 550 }
    )
  bevel(k, x, 1.346, 1.267, 0.872, 0.606, 0.047, 0.029, shade)
  round(k, x, 1.614, 1.299, 0.016, 0.016, '#bfbdb9', 0, Math.PI * 2, 8)
  for (const s of [-1, 1]) {
    const u = x + 0.195 * s
    panel(k, u, 1.346, 1.273, 0.387, 0.516, '#ffefd7')
    bevel(k, u, 1.557, 1.278, 0.036, 0.042, 0.005, 0, '#a18a61')
    for (let i = 0; i < 14; i++)
      panel(
        k,
        u,
        1.506 - i * 0.028,
        1.281,
        0.139 + 0.024 * ((i * 3) % 7),
        i % 5 === 0 ? 0.009 : 0.005,
        '#a08f7c'
      )
  }
  k.box(x, 1.345, 1.289, 0.776, 0.504, 0.003, 'plateGlass:#bbc9c8')
}

// The 2026 view shows a full pitched roof to the east gable and one pale
// attic window. A smaller white rear light is visible across the Cam in 2015.
function attic(k: Kit, h: number, front: boolean) {
  const rise = 2.171,
    run = 3.813
  k.box(0, h + rise / 2, -run / 2, 5.627, 0.104, Math.hypot(run, rise) + 0.169, slate, Math.atan2(rise, run))
  k.box(0, h - 0.069, 0.056, 5.593, 0.094, 0.185, iron)
  k.at(front ? 0.88 : -0.832, h + 0.444, -0.77, 0, () => {
    const w = front ? 1.164 : 1.055,
      top = front ? 1.111 : 0.966
    k.box(0, top / 2, -0.998, w, top, 2.017, '#c3bdb2')
    k.tri([-w / 2, top, 0.011], [w / 2, top, 0.011], [0, top + 0.466, 0.011], ivory)
    for (const s of [-1, 1])
      k.box(
        (s * w) / 4,
        top + 0.233,
        -1.198,
        Math.hypot(w / 2, 0.466) + 0.112,
        0.071,
        2.565,
        slate,
        0,
        0,
        -s * Math.atan2(0.466, w / 2)
      )
    bevel(k, 0, top / 2, 0.015, w - 0.027, top, 0.096, 0.086, ivory)
    panel(k, 0, top / 2, 0.064, w - 0.189, top - 0.161, 'glass:#657381')
    k.box(0, 0.013, 0.061, w + 0.072, 0.075, 0.166, ivory)
    panel(k, 0, top / 2, 0.082, w - 0.186, 0.033, '#ddd5c9')
  })
  if (!front) return
  k.box(0, h + rise, -run, 5.641, 0.139, 0.181, slate)
  k.box(-2.463, h + 1.828, -run, 0.554, 2.779, 1.65, gault)
  k.box(-2.463, h + 3.184, -run, 0.621, 0.136, 1.735, 'stock:#b7a586')
  for (let i = -2; i <= 2; i++) k.box(-2.463, h + 3.332, -run + i * 0.321, 0.187, 0.163, 0.205, '#8b6b54')
  k.box(1.779, h + 0.592, -0.936, 0.087, 0.699, 0.083, '#a6a6a2')
}

const model: BuildingDetail = {
  extra: chestertonApron,
  id: 'w175094997',
  name: 'Restaurant 22',
  aliases: ['Restaurant Twenty-Two', '22 Chesterton Road'],
  view: [462.3, -1115.9, 466.9, -1103.15, 3.35],
  wall: ivory,
  roof: slate,
  roofRise: 0,
  eaves: 6.956,
  // Place the stone steps and railings inside the collision footprint,
  // leaving the full width of the Chesterton Road pavement available.
  shell(f) {
    const points = f.points.map(([x, z]): Vec2 => (z < -1100 ? [x + 0.463, z + 1.267] : [x, z]))
    return { ...f, points }
  },
  facade(k, { a, w, h, z }) {
    if (z < -1101) {
      courses(k, -w / 2, w / 2, 0, h, 0.009, ivory)
      k.box(-2.581, 3.389, 0.089, 0.064, 6.894, 0.071, iron)
      for (const y of [0.68, 3.732, 6.386]) k.box(-2.581, y, 0.097, 0.121, 0.084, 0.11, iron)
      sash(k, -1.315, 2.242, true)
      sash(k, -1.315, 5.624)
      sash(k, 1.927, 5.624)
      entrance(k, 1.868)
      ironwork(k, 1.868)
      menu(k, 0.568)
      attic(k, h, true)
    } else if (near(a, 467.2, -1093.8)) {
      for (const x of [-1.24, 1.24]) for (const y of [2.107, 5.212]) sash(k, x, y, false, true)
      attic(k, h, false)
    } else {
      const side = near(a, 472.5, -1095.6)
      k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + 2.171, 0], gault)
      if (side) {
        panel(k, 0, h / 2, 0.011, w, h + 0.041, gault)
        for (const s of [-1, 1])
          k.box(
            (s * w) / 4,
            h + 1.0855,
            0.033,
            Math.hypot(w / 2, 2.171) + 0.115,
            0.135,
            0.167,
            gault,
            0,
            0,
            -s * Math.atan2(2.171, w / 2)
          )
        k.box(0, 0.216, 0.029, w, 0.456, 0.124, 'stock:#967f61')
        k.box(w / 2 - 0.505, h / 2, 0.088, 0.063, h, 0.086, '#736658')
        k.box(w / 2 - 0.246, 6.319, 0.096, 0.574, 0.079, 0.109, '#a19687', 0, 0, 0.251)
      }
    }
    return true
  },
}
export default model
