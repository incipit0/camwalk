import type { Kit } from './kit'
import { walks } from './coveredWalks'
import { yusufHamied } from './YusufHamied'

// Front walls in the eastern street survey (tools/streets/east.json).
// Each rule applies to a specific mapped building and wall normal. Bay
// spacing and heights are estimates from the views, not a measured survey.
// Local +Z points towards the street and X increases to the viewer's right.
const bath = 'portland:#e2cea8',
  cut = 'portland:#ebdaba',
  buff = 'stock:#efdeb8'
const trim = '#eadfc7',
  iron = 'metal:#333136',
  bronze = 'metal:#806446'
const pane = 'glass:#475361',
  black = '#222427',
  white = '#f8f2e5'
const brick = 'brick:#cfaca0',
  brass = 'metal:#d5b67c'
const serif = { border: false, height: 0.64, tracking: 0.08 }
const sans = { ...serif, font: 'Arial, sans-serif', tracking: 0.025 }

function cover(k: Kit, w: number, h: number, material: string) {
  k.box(0, h / 2, 0.019, w + 0.015, h, 0.054, material)
  k.box(0, h - 0.1, 0.072, w, 0.17, 0.19, cut)
}
function sash(k: Kit, x: number, y: number, w: number, h: number, frame = trim, n = 2) {
  k.box(x, y, 0.064, w + 0.11, h + 0.14, 0.074, frame)
  k.box(x, y, 0.104, w, h, 0.025, pane)
  k.box(x, y, 0.133, w, 0.045, 0.042, frame)
  for (let i = 1; i < n; i++) k.box(x + w * (i / n - 0.5), y, 0.125, 0.018, h, 0.021, frame)
  for (const s of [-1, 1]) k.box(x, y + s * h * 0.25, 0.124, w, 0.017, 0.024, frame)
  k.box(x, y - h / 2 - 0.073, 0.126, w + 0.34, 0.106, 0.215, cut)
}
function row(k: Kit, w: number, y: number, n: number, h = 1.65, frame = trim, panes = 2) {
  for (let i = 0; i < n; i++)
    sash(k, w * ((i + 0.5) / n - 0.5), y, Math.min(1.23, (w / n) * 0.54), h, frame, panes)
}

// Physical joinery around parallax glazing. One continuous room per shop
// so the view through consecutive panes shifts consistently when walking.
function shop(
  k: Kit,
  x: number,
  w: number,
  paint: string,
  room: string,
  label = '',
  ink = white,
  style = serif
) {
  const bays = Math.max(3, Math.round(w / 1.52)),
    step = w / bays
  k.box(x, 1.49, 0.075, w - 0.08, 2.78, 0.041, room)
  k.box(x, 0.147, 0.117, w - 0.03, 0.26, 0.124, paint)
  k.box(x, 3.13, 0.114, w, 0.61, 0.21, paint)
  k.box(x, 3.462, 0.171, w, 0.065, 0.275, paint)
  k.box(x, 2.774, 0.168, w, 0.115, 0.22, paint)
  k.box(x, 2.167, 0.114, w, 0.071, 0.093, paint)
  if (label) k.sign(x, 3.13, 0.225, Math.min(w - 0.34, 6.9), 0.532, label, paint, ink, 0, style)
  for (let i = 0; i <= bays; i++) {
    const u = x - w / 2 + i * step,
      pier = i === 0 || i === bays
    k.box(u, 1.39, 0.121, pier ? 0.175 : 0.067, 2.735, pier ? 0.211 : 0.131, paint)
    if (pier) k.box(u, 0.26, 0.143, 0.243, 0.49, 0.237, paint)
  }
  const door = x - w / 2 + step * (Math.floor(bays / 2) + 0.5)
  k.box(door, 0.096, 0.199, step - 0.06, 0.161, 0.346, 'stone:#aba094')
  k.rod(door - step * 0.33, 0.77, 0.248, door - step * 0.33, 1.31, 0.248, 0.024, brass)
  for (const y of [0.79, 1.29]) k.rod(door - step * 0.33, y, 0.175, door - step * 0.33, y, 0.25, 0.018, brass)
}

function oriel(k: Kit, x: number, w: number, n: number) {
  k.box(x, 5.9, 0.361, w, 3.56, 0.741, bath)
  k.box(x, 5.89, 0.742, w - 0.21, 3.276, 0.048, 'glass:#647677')
  for (let i = 1; i < n; i++) k.box(x + w * (i / n - 0.5), 5.9, 0.746, 0.158, 3.32, 0.193, bronze)
  k.box(x, 4.303, 0.803, w - 0.16, 0.093, 0.158, bronze)
  k.box(x, 7.574, 0.796, w - 0.16, 0.065, 0.178, bronze)
}
function christsLane(k: Kit, w: number, h: number) {
  // Pale returns, bronze oriels and circular piers at St Andrew's.
  cover(k, w, h, 'portland:#f9e6cd')
  const main = w > 16
  if (main) {
    const joint = w * 0.045
    shop(
      k,
      -w / 2 + joint / 2 + w * 0.25,
      joint + w / 2,
      '#315686',
      'glass:#465565',
      'TESCO express',
      white,
      sans
    )
    // Low grocery displays behind the blue mullions. The two middle
    // panes are kept clear for the sliding doors.
    const step = (joint + w / 2) / Math.round((joint + w / 2) / 1.52)
    const tones = ['#698854', '#c4b552', '#b65c40', '#c4c17a', '#95732a']
    for (const i of [0, 1, 2, 5, 6, 7]) {
      const u = -w / 2 + step * (i + 0.5)
      k.box(u, 0.824, 0.102, step - 0.11, 1.172, 0.011, '#252628')
      for (let j = 0; j < 4; j++) {
        const y = 0.316 + j * 0.284
        k.box(u, y, 0.116, step - 0.107, 0.048, 0.027, '#a39b86')
        for (let n = -4; n <= 4; n++) {
          const x = u + (step * n) / 10,
            tone = tones[(i + 2 * j + (n > 0 ? 1 : 0)) % tones.length]
          k.box(x, y + 0.124, 0.114, step * 0.088, n % 2 ? 0.181 : 0.167, 0.014, tone)
          k.box(x, y + 0.149, 0.127, 0.094, 0.043, 0.013, '#e4daca')
        }
      }
    }
    shop(k, (w / 2 + joint) / 2, w / 2 - joint, '#253934', 'cafeWindow:#ccbea4', 'STARBUCKS', white, sans)
    for (let i = 1; i <= 4; i++) k.box(w * (i / 5 - 0.5), 5.95, 0.052, 0.36, 3.22, 0.023, 'glass:#70685c')
    for (const x of [-w / 2 + 0.36, joint, w / 2 - 0.45]) k.box(x, 1.972, 0.187, 0.531, 3.93, 0.38, cut)
    oriel(k, w / 2 - 2.25, 4.26, 2)
  } else {
    shop(k, 0, w - 0.12, '#233554', 'glass:#536372', 'METRO BANK', '#f7f4df', sans)
    for (const y of [0.946, 1.047]) k.box(0, y, 0.104, w - 0.324, 0.055, 0.013, '#c9d1db')
    oriel(k, -0.83, w * 0.791, 4)
  }
  k.box(0, 3.83, 0.155, w, 0.665, 0.36, bath)
  for (const x of main ? [-w * 0.406, w * 0.397] : [-w * 0.421, w * 0.44])
    k.cyl(x, 2.086, 0.713, 0.279, 0.279, 4.151, bath, 20)
}
function bank(k: Kit, w: number, h: number) {
  const passage = walks.w274090660
  // The two upper storeys span the carriage opening. At street level
  // the bank's display and entrance stop at the left reveal.
  k.at(0, passage.clearance, 0, 0, () => cover(k, w, h - passage.clearance, 'stock:#dfdccb'))
  // The two shops divide the available frontage approximately equally.
  // Exclude the carriage opening from the division so the bank occupies
  // its full width, with the signs kept either side of its display.
  const split = -passage.width / 2
  const span = w / 2 - passage.width - split - 0.04
  k.box(w / 2 - passage.width / 2, passage.clearance + 0.14, 0.101, passage.width, 0.29, 0.17, white)
  k.box(w / 2 - 0.048, passage.clearance / 2, 0.087, 0.225, passage.clearance, 0.241, 'portland:#e1dccb')
  k.box(w / 2 - 0.048, 0.245, 0.11, 0.275, 0.491, 0.282, 'stone:#968d82')
  row(k, w * 0.97, 5.126, 6, 1.86, white, 3)
  row(k, w * 0.97, 8.173, 6, 1.43, trim, 3)
  for (const y of [6.334, 9.42]) k.box(0, y, 0.112, w, 0.133, 0.17, white)
  for (let i = 0; i < 3; i++) {
    const u = (w * (i + 0.5)) / 6
    k.box(u, 6.17, 0.128, 2.065, 0.157, 0.179, trim)
    for (const s of [-1, 1]) k.box(u + s * 0.937, 5.123, 0.121, 0.191, 2.26, 0.17, white)
  }
  shop(k, split - span / 2 - 0.04, span, '#25252a', 'restaurantWindow:#b49b8d', 'KFC', white, {
    ...sans,
    height: 0.86,
  })
  const door = -w / 2 + 0.764
  k.box(door, 1.387, 0.176, 1.214, 2.747, 0.149, '#5a2a29')
  k.box(door, 1.308, 0.257, 1.012, 2.569, 0.023, '#9c2b2c')
  k.box(door, 2.118, 0.275, 0.839, 0.817, 0.035, '#852121')
  k.box(door + 0.372, 1.037, 0.293, 0.034, 0.215, 0.041, brass)
  // Red window poster at the first pane beside the end column, visible
  // from the crossing in Geograph 7662590 and 7481457.
  const paneWidth = span / Math.round(span / 1.52)
  const poster = -w / 2 + 1.5 * paneWidth
  k.box(poster, 1.397, 0.11, 0.79, 1.088, 0.012, '#b6292d')
  for (const s of [-1, 0, 1]) k.box(poster + 0.101 * s, 1.817, 0.12, 0.053, 0.208, 0.009, white)
  for (const [i, word] of ['WE’RE', 'HIRING'].entries())
    k.sign(poster, 1.517 - 0.217 * i, 0.125, 0.683, 0.227, word, 'transparent', white, 0, {
      ...sans,
      weight: 900,
      height: 0.893,
    })
  for (const y of [1.027, 1.071]) k.box(poster, y, 0.12, 0.539, 0.017, 0.009, '#ecd8cd')
  k.at(split, 0, 0, 0, () => bankDisplay(k, span))
}

function bankDisplay(k: Kit, span: number) {
  shop(k, span / 2, span, '#ede9dc', 'glass:#52626c')
  k.sign(1.787, 3.134, 0.253, 2.624, 0.382, 'THE CAMBRIDGE', '#ede9dc', '#222432', 0, sans)
  for (const s of [0.165, span - 0.432]) {
    k.box(s, 3.13, 0.244, 0.356, 0.389, 0.058, white)
    for (const [i, c] of ['#c59232', '#ae4274', '#314373'].entries())
      k.box(s - 0.102 + 0.093 * i, 3.154, 0.278, 0.094, 0.177 + i * 0.039, 0.018, c)
  }
  // Etched strips and two framed notices on the bank’s display glass.
  for (const y of [0.982, 1.106]) k.box(span / 2, y, 0.104, span - 0.241, 0.051, 0.011, '#d6d9d7')
  for (const s of [-1, 1]) {
    const x = span * (0.5 + 0.262 * s)
    k.box(x, 1.597, 0.108, 0.527, 0.684, 0.014, '#d7d8d2')
    k.box(x, 1.695, 0.118, 0.462, 0.421, 0.011, s < 0 ? '#687f9e' : '#bb9552')
    for (let j = 0; j < 3; j++) k.box(x, 1.312 + 0.053 * j, 0.119, 0.379, 0.018, 0.014, '#304760')
  }
  for (const s of [-1, 1])
    k.box(1.405 + 0.239 * s, 2.982, 0.245, 0.472, 0.034, 0.035, s < 0 ? '#c78328' : '#365287')
}

function lancet(k: Kit, x: number, y: number, w: number, h: number, n = 3) {
  k.box(x, y, 0.105, w + 0.205, h + 0.22, 0.154, cut)
  k.box(x, y, 0.181, w, h, 0.035, pane)
  for (let i = 1; i < n; i++) k.box(x + w * (i / n - 0.5), y, 0.191, 0.101, h, 0.097, bath)
  k.box(x, y + h * 0.132, 0.222, w, 0.098, 0.071, bath)
  for (const side of [-1, 1]) k.box(x, y + side * (h / 2 + 0.101), 0.163, w + 0.39, 0.127, 0.284, cut)
}
// Main gate and the long Tudor range of Christ's on St Andrew's Street.
function range(k: Kit, w: number, h: number) {
  cover(k, w, h, bath)
  k.box(0, 0.395, 0.097, w, 0.79, 0.14, 'stone:#a5967e')
  for (const y of [0.86, 3.946, h - 0.2]) k.box(0, y, 0.157, w, 0.143, 0.213, cut)
  for (let i = 0, n = Math.round(w / 3.31); i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    lancet(k, x, 2.17, 1.28, 1.77, 2)
    lancet(k, x, 5.73, 1.655, 1.91)
    if (i % 3 === 1) k.cyl(x - (w / n) * 0.5, h / 2, 0.219, 0.052, 0.052, h, 'metal:#584f42', 8)
  }
  for (let i = 0, n = Math.round(w / 1.309); i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    k.box(x, h + 0.167, 0.02, 0.815, 0.503, 0.41, bath)
    k.box(x, h + 0.432, 0.025, 0.844, 0.082, 0.477, cut)
  }
}

function greatGate(k: Kit, w: number) {
  // Centre between the two octagonal stair turrets in the mapped outline.
  const width = w + 0.496
  k.box(0, 6.71, 0.18, width, 13.42, 0.512, bath)
  for (const y of [8.39, 12.34, 13.36]) k.box(0, y, 0.451, width, 0.172, 0.255, cut)
  for (const s of [-1, 1]) {
    const x = s * 2.521
    k.cyl(x, 7.206, 0.288, 0.793, 0.831, 14.412, bath, 8)
    for (const y of [0.49, 4.183, 8.39, 12.26, 14.289]) k.cyl(x, y, 0.291, 0.86, 0.901, 0.158, cut, 8)
    for (let i = 0; i < 8; i += 2) {
      const a = (i * Math.PI) / 4 + Math.PI / 8
      k.box(x + 0.602 * Math.cos(a), 14.535, 0.288 + 0.602 * Math.sin(a), 0.382, 0.429, 0.347, cut, 0, -a)
    }
    for (const y of [6.87, 10.01]) k.at(s * 0.965, y, 0.411, 0, () => lancet(k, 0, 0, 1.028, 1.845, 2))
  }
  for (let i = -2; i <= 2; i++) k.box(i * 0.899, 13.562, 0.192, 0.526, 0.401, 0.517, bath)
  // St Andrew’s Street Historic Core Appraisal, Entrance Court photograph.
  // The timber doors sit behind the mouldings, between the two plinths.
  const oak = '#40332a',
    rail = '#55463a',
    reveal = 'stone:#9a886f'
  const crown = (u: number) => 3.787 - 0.318 * u - 0.31 * u * u
  k.box(0, 1.313, 0.452, 3.16, 2.626, 0.038, '#261f1b')
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.137,
      h = crown(Math.abs(x))
    k.box(x, h / 2, 0.491, 0.134, h, 0.036, i % 3 ? oak : '#453a34')
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.369
    k.box(x, crown(Math.abs(x)) / 2, 0.534, 0.061, crown(Math.abs(x)), 0.071, rail)
  }
  for (const y of [0.186, 1.303, 2.328]) k.box(0, y, 0.539, 3.061, 0.109, 0.064, rail)
  k.box(0, 1.047, 0.574, 0.993, 2.094, 0.031, '#211f1d')
  k.box(0, 1.039, 0.594, 0.891, 2.014, 0.021, oak)
  for (let i = -3; i <= 3; i++) k.box(i * 0.119, 1.032, 0.612, 0.014, 2.014, 0.019, rail)
  k.ball(0.309, 1.011, 0.644, 0.055, 0.055, 0.046, brass)
  for (const s of [-1, 1]) {
    k.box(s * 1.646, 1.324, 0.592, 0.259, 2.648, 0.324, reveal)
    k.box(s * 1.688, 0.413, 0.649, 0.321, 0.826, 0.417, cut)
    for (const y of [0.313, 1.293, 2.307]) {
      k.box(s * 1.047, y, 0.581, 1.027, 0.074, 0.034, iron)
      for (let j = 0; j < 4; j++) k.ball(s * (0.672 + 0.219 * j), y, 0.604, 0.021, 0.021, 0.014, brass)
    }
    for (let i = 0; i < 12; i++) {
      const x = i * 0.127,
        u = x + 0.127
      const tilt = s * Math.atan2(crown(u) - crown(x), 0.127)
      k.box(
        s * (x + 0.0635),
        (crown(x) + crown(u)) * 0.5 + 0.103,
        0.585,
        0.131 / Math.cos(tilt),
        0.304,
        0.292,
        i % 4 ? bath : cut,
        0,
        0,
        tilt
      )
      for (const [lift, depth, colour] of [
        [-0.067, 0.667, reveal],
        [0.03, 0.731, cut],
        [0.198, 0.716, reveal],
      ] as const)
        k.rod(s * x, crown(x) + lift, depth, s * u, crown(u) + lift, depth, 0.039, colour, 8)
    }
    for (const [v, z, colour] of [
      [1.52, 0.667, reveal],
      [1.578, 0.731, cut],
      [1.721, 0.716, reveal],
    ] as const)
      k.cyl(s * v, 1.707, z, 0.041, 0.041, 1.786, colour, 8)
  }
  // Relief above the arch. Approximate the carved quarters and tracery
  // without drawing an unrelated crest on the front of the gate.
  k.box(0, 4.427, 0.54, 3.209, 0.796, 0.228, reveal)
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.205,
      y = crown(Math.abs(x)) + 0.26
    k.box(x, (4.215 + y) / 2, 0.534, 0.209, 4.215 - y, 0.207, bath)
    k.box(x, (4.237 + y) / 2, 0.681, 0.032, 4.248 - y, 0.068, cut)
    k.ball(x, 4.76, 0.685, 0.069, 0.068, 0.062, cut)
  }
  for (const s of [-1, 1]) {
    k.box(s * 0.224, 4.486, 0.727, 0.453, 0.548, 0.104, s > 0 ? '#53433c' : '#3e454f')
    k.tri([s * 0.452, 4.219, 0.779], [0, 4.219, 0.779], [0, 3.92, 0.779], '#52423b')
    k.rod(s * 0.448, 4.213, 0.801, 0, 3.917, 0.801, 0.045, brass)
    k.box(s * 0.449, 4.496, 0.801, 0.06, 0.596, 0.074, brass)
    for (const y of [4.365, 4.629])
      for (const j of [1, 2, 3]) k.ball(0.107 * s * j, y, 0.813, 0.028, 0.054, 0.024, brass)
  }
  k.box(0, 4.362, 0.795, 0.041, 0.885, 0.053, brass)
  k.box(0, 4.786, 0.795, 0.957, 0.056, 0.053, brass)
  k.box(0, 4.5, 0.795, 0.895, 0.043, 0.053, brass)
  k.box(0, 7.346, 0.574, 0.527, 3.668, 0.22, cut)
}

// The rear of Lloyds has stone string courses, high windows with dressed
// jambs and a red service door. The much plainer warehouse adjoins it.
function rear(k: Kit, w: number, h: number, door: boolean) {
  cover(k, w, h, brick)
  k.box(0, 0.716, 0.061, w, 0.205, 0.154, cut)
  if (!door) {
    for (const f of [0.28, 0.55, 0.82]) row(k, w, h * f, Math.round(w / 3.55), 1.55, '#7f786f', 3)
    return
  }
  for (const y of [1.213, 5.681, 6.536, 10.641]) k.box(0, y, 0.116, w, 0.178, 0.22, cut)
  const n = Math.round(w / 4.1)
  for (let i = 0; i < n; i++) {
    const u = w * ((i + 0.5) / n - 0.5)
    const entrance = i === 1
    if (entrance) {
      k.box(u, 1.262, 0.119, 2.34, 2.524, 0.167, bath)
      k.box(u, 1.243, 0.208, 1.826, 2.441, 0.055, '#572c25')
      k.box(u, 1.224, 0.252, 0.068, 2.351, 0.046, '#42221f')
      for (const j of [-1, 1])
        for (const y of [0.654, 1.718]) k.box(u + 0.449 * j, y, 0.248, 0.611, 0.809, 0.045, '#44211d')
      k.box(u, 2.887, 0.164, 2.329, 0.883, 0.272, cut)
      k.sign(u, 2.856, 0.307, 1.988, 0.331, 'LLOYDS BANK', '#cfc0a7', '#443837', 0, serif)
      lancet(k, u, 4.387, 1.706, 1.637, 2)
    } else {
      lancet(k, u, 3.403, 1.757, 3.09, 2)
      k.box(u, 0.524, 0.141, 0.607, 0.61, 0.071, black)
      for (let j = -2; j <= 2; j++) k.box(u + 0.117 * j, 0.52, 0.181, 0.021, 0.614, 0.012, iron)
    }
    lancet(k, u, 8.485, 1.787, 2.751, 2)
    const v = u - w / (2 * n)
    k.box(v, 5.491, 0.115, 0.361, 10.942, 0.232, cut)
    k.cyl(v + 0.298, 5.519, 0.227, 0.055, 0.055, 11.04, iron, 8)
  }
}
function plainWall(k: Kit, w: number, h: number, library: boolean) {
  cover(k, w, h, 'stock:#c6b8a0')
  k.box(0, 0.338, 0.079, w, 0.582, 0.117, 'stone:#756d63')
  k.box(0, h - 0.35, 0.137, w, 0.142, 0.103, '#a08a77')
  for (let i = 0, n = Math.floor(w / 3.3); i < n; i++) {
    const u = w * ((i + 0.5) / n - 0.5)
    if (library) {
      k.box(u, 2.862, 0.089, 0.864, 1.72, 0.078, pane)
      for (let j = -2; j <= 2; j++) k.box(u + j * 0.148, 2.862, 0.136, 0.027, 1.73, 0.028, iron)
      k.box(u, 1.963, 0.161, 1.071, 0.076, 0.13, bath)
      for (let j = -4; j <= 4; j++)
        k.box(
          u + 0.13 * j,
          3.915 - 0.009 * j * j,
          0.071,
          0.126,
          0.301,
          0.135,
          'stock:#d6c6a7',
          0,
          0,
          -0.101 * j
        )
      if (h > 6.2) {
        sash(k, u, 5.462, 0.918, 1.515, '#e5ddd2', 3)
        k.box(u, 6.465, 0.106, 1.263, 0.277, 0.11, 'stock:#e0d0b6')
      }
    } else k.box(u, h * 0.5, 0.103, 0.396, h, 0.185, 'stock:#bfb29d')
  }
}
function brewHouse(k: Kit, w: number, h: number, front: boolean) {
  cover(k, w, h, buff)
  const green = '#1b3932'
  for (const y of [5.12, 7.031]) {
    for (let i = 0, n = Math.floor(w / 4.08); i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      k.box(x, y, 0.077, 2.738, 0.846, 0.079, trim)
      k.box(x, y, 0.132, 2.567, 0.716, 0.064, pane)
      for (let j = -1; j <= 1; j++) k.box(x + j * 0.635, y, 0.155, 0.058, 0.726, 0.047, white)
    }
  }
  if (front) {
    shop(k, 0, w - 0.19, green, 'restaurantWindow:#83796b', 'THE CAMBRIDGE BREW HOUSE', trim)
    for (let i = 0; i < 7; i++) {
      const u = w * ((i + 0.5) / 7 - 0.5)
      k.box(u, 0.557, 0.137, w / 7 - 0.057, 0.679, 0.114, green)
      k.box(u, 0.536, 0.205, w / 7 - 0.292, 0.453, 0.035, '#263f34')
      k.box(u, 0.924, 0.197, w / 7, 0.063, 0.193, '#4e5540')
      for (const s of [-1, 1]) k.box(u + (s * w) / 14, 1.651, 0.168, 0.081, 2.336, 0.163, green)
      for (let j = -2; j <= 2; j++) k.box(u + (j * w) / 35, 2.462, 0.142, 0.039, 0.587, 0.068, green)
    }
    for (let i = -3; i <= 3; i++) {
      const u = (w * i) / 7
      k.box(u, 3.574, 0.243, 2.731, 0.283, 0.382, '#414c26')
      for (let j = -2; j <= 2; j++)
        k.ball(
          u + j * 0.493,
          3.751 + 0.105 * Math.sin(i + j),
          0.361,
          0.343,
          0.254,
          0.291,
          j % 2 ? '#465334' : '#586631'
        )
    }
    for (const x of [-w * 0.409, w * 0.403]) k.box(x, 0.408, 0.487, 1.131, 0.761, 0.621, '#715845')
  } else {
    k.box(w * 0.268, 1.778, 0.127, w * 0.449, 3.548, 0.163, 'stock:#b09b79')
    k.sign(w * 0.249, 4.626, 0.193, 3.606, 0.775, 'BREW HOUSE', green, trim, 0, serif)
  }
}
function terrace(k: Kit, w: number, h: number) {
  cover(k, w, h, 'stock:#cfc4ac')
  const n = w > 7 ? 3 : 2,
    bay = w / n
  row(k, w, h * 0.556, n, 1.795, white, 3)
  row(k, w, h * 0.864, n, 1.327, white, 3)
  for (let i = 1; i < n; i++) sash(k, w * ((i + 0.5) / n - 0.5), 2.156, 1.284, 1.93, trim, 3)
  k.box(0, 0.372, 0.113, w, 0.754, 0.178, 'stone:#968671')
  const door = -(w - bay) / 2
  k.box(door, 1.65, 0.099, 1.466, 2.774, 0.113, trim)
  k.box(door, 1.507, 0.173, 1.151, 2.311, 0.079, '#353b3b')
  k.box(door, 2.795, 0.155, 1.151, 0.29, 0.116, pane)
  for (const x of [-0.276, 0.276])
    for (const y of [0.963, 1.917]) k.box(door + x, y, 0.229, 0.401, 0.763, 0.045, '#252b2b')
  for (let i = 0; i < 3; i++) k.box(door, 0.087 + 0.126 * i, 0.541 - 0.149 * i, 1.397, 0.147, 0.393, bath)
  const rail = w - bay + 0.35
  k.box(bay / 2 - 0.175, 0.1, 0.698, rail, 0.17, 0.156, cut)
  for (const y of [0.347, 0.992]) k.box(bay / 2 - 0.175, y, 0.717, rail, 0.032, 0.046, iron)
  for (let i = 0, n = Math.floor(rail / 0.145); i <= n; i++) {
    const u = w / 2 - (rail * i) / n
    k.box(u, 0.64, 0.717, 0.024, 0.953, 0.024, iron)
  }
  k.cyl(w / 2 - 0.101, h / 2, 0.252, 0.049, 0.049, h, iron, 8)
}
function theatre(k: Kit, w: number, h: number) {
  const navy = '#293139'
  cover(k, w, h, 'brick:#605c64')
  k.box(0, 2.952, 0.038, w, 5.91, 0.054, navy)
  shop(k, 0, w * 0.482, navy, 'restaurantWindow:#706051', 'TOWN AND GOWN', '#ebcf83')
  for (const x of [-4.815, -2.426, 2.426, 4.815]) {
    for (const s of [-1, 1]) k.box(x + 0.429 * s, 1.522, 0.179, 0.061, 2.283, 0.047, brass)
    k.box(x, 0.732, 0.184, 0.945, 0.047, 0.062, brass)
    k.box(x, 1.877, 0.184, 0.945, 0.034, 0.062, brass)
  }
  for (const side of [-1, 1]) {
    shop(k, w * 0.373 * side, w * 0.233, navy, 'glass:#53473b')
    for (const f of [0.32, 0.424]) {
      const x = w * f * side
      k.box(x, 1.414, 0.21, 1.699, 2.451, 0.184, navy)
      k.box(x, 1.443, 0.329, 1.279, 1.551, 0.071, 'glass:#a18764')
      k.cyl(x, 2.206, 0.331, 0.643, 0.643, 0.072, 'glass:#a18764', 22, Math.PI / 2)
      k.box(x, 0.675, 0.405, 1.537, 0.114, 0.227, brass)
      for (const s of [-1, 1]) k.box(x + s * 0.653, 1.446, 0.397, 0.042, 1.549, 0.044, brass)
      for (let j = -6; j <= 6; j++) {
        const angle = (Math.PI * j) / 13
        k.box(
          x + 0.653 * Math.sin(angle),
          2.206 + 0.653 * Math.cos(angle),
          0.397,
          0.166,
          0.043,
          0.044,
          brass,
          0,
          0,
          -angle
        )
      }
      k.box(x, 0.812, 0.492, 1.327, 0.188, 0.265, navy)
      for (let j = -4; j <= 4; j++) {
        const y = 0.947 + 0.049 * Math.sin(j * 4.73 + x)
        k.ball(x + 0.132 * j, y, 0.54, 0.128, 0.142, 0.107, j % 2 ? '#4b6334' : '#354329')
        k.ball(x + 0.132 * j, y + 0.076, 0.61, 0.062, 0.059, 0.047, j % 3 ? '#a23e57' : '#f1bb91')
      }
    }
    const u = w * 0.238 * side
    k.cyl(u, 1.716, 0.374, 0.131, 0.171, 3.353, navy)
    k.cyl(u, 3.35, 0.374, 0.203, 0.154, 0.116, brass)
    k.cyl(u, 0.214, 0.374, 0.168, 0.21, 0.353, brass)
  }
  k.box(0, 2.78, 0.527, w * 0.468, 0.124, 0.777, navy)
  k.box(0, 2.842, 0.885, w * 0.476, 0.032, 0.087, brass)
  k.rod(3.122, 4.125, 0.064, 3.122, 4.125, 1.398, 0.041, iron)
  k.box(3.122, 3.694, 1.033, 0.109, 0.854, 0.821, navy)
  for (const s of [-1, 1])
    k.sign(3.122 + 0.057 * s, 3.704, 1.033, 0.786, 0.633, 'T&G', navy, '#e0bf72', (s * Math.PI) / 2, serif)
}
// Bronze shopfronts and projecting signs on the north side of Sussex Street.
// The shops are ordered by projecting the entrance survey onto South Court.
function hanging(k: Kit, x: number, text: string, paint: string, round = false) {
  k.at(x, 2.606, 0.892, Math.PI / 2, () => {
    k.rod(-0.318, 0.527, 0, 0.898, 0.527, 0, 0.021, iron)
    k.rod(0.21, 0.521, 0, 0.821, 0.78, 0, 0.018, iron)
    for (const u of [-0.221, 0.221]) k.rod(u, 0.29, 0, u, 0.53, 0, 0.018, iron)
    if (round) k.cyl(0, 0, 0, 0.412, 0.412, 0.069, paint, 32, Math.PI / 2)
    else {
      k.box(0, 0, 0, 0.919, 0.608, 0.081, paint)
      for (const v of [-1, 1]) k.box(0, v * 0.274, 0, 0.872, 0.009, 0.094, brass)
    }
    for (const s of [-1, 1])
      k.sign(0, 0, 0.049 * s, round ? 0.76 : 0.855, 0.171, text, paint, white, s === 1 ? 0 : Math.PI, {
        ...serif,
        height: 0.831,
        pixelsPerMetre: 600,
      })
  })
}

function georgian(k: Kit, w: number, h: number, material: string, n: number) {
  cover(k, w, h, material)
  const top = h > 11.5 ? 3 : 2
  for (let l = 0; l < top; l++)
    row(k, w, 3.54 + ((h - 3.54) * (l + 0.51)) / top, n, l === top - 1 ? 1.366 : 1.775, trim, 3)
  k.box(0, 3.599, 0.193, w, 0.19, 0.314, cut)
}

// The south crescent of Sussex Street has an external deck, with private
// doors under segmental hoods at deck level, not an extra row of sashes.
// https://greatercambridgeplanning.org/media/3fqhk3q4/sussex-street.pdf p.1
function galleryDoor(k: Kit, x: number) {
  k.at(x, 3.45, 0, 0, () => {
    const oak = '#514438',
      stone = 'portland:#ebdfc7'
    k.box(0, 1.122, 0.128, 1.221, 2.253, 0.16, stone)
    k.box(0, 1.084, 0.217, 0.934, 2.154, 0.038, oak)
    for (const s of [-1, 1]) {
      for (const y of [0.611, 1.507]) {
        k.box(0.214 * s, y, 0.239, 0.378, 0.783, 0.015, '#362b23')
        k.box(0.214 * s, y, 0.247, 0.294, 0.69, 0.018, oak)
      }
      k.box(0.542 * s, 1.084, 0.207, 0.084, 2.153, 0.116, cut)
      k.box(0.55 * s, 2.109, 0.293, 0.158, 0.237, 0.339, stone)
      k.box(0.55 * s, 2.199, 0.342, 0.211, 0.105, 0.423, cut)
    }
    k.ball(0.354, 1.053, 0.279, 0.043, 0.045, 0.042, brass)
    for (let i = -6; i <= 6; i++) {
      const u = i * 0.124,
        v = 2.53 - 0.45 * u ** 2,
        angle = Math.atan(-0.9 * u)
      k.box(u, v, 0.337, 0.159, 0.125, 0.598, stone, 0, 0, angle)
      k.box(u, v + 0.069, 0.365, 0.159, 0.033, 0.677, 'metal:#746f68', 0, 0, angle)
    }
  })
}

function galleryFront(k: Kit, w: number, h: number, end: boolean) {
  cover(k, w, h, brick)
  const n = end ? 3 : 8
  for (let i = 0; i < n; i++) {
    const u = w * ((i + 0.5) / n - 0.5)
    if (end ? i === 1 : i % 3 === 0) galleryDoor(k, u)
    else sash(k, u, 4.96, 1.184, 1.646, white, 3)
    sash(k, u, 7.899, 1.202, 1.699, white, 3)
    sash(k, u, 10.641, 1.176, 1.357, white, 3)
  }
  k.box(0, h - 0.185, 0.123, w, 0.179, 0.274, iron)
}

// The council's view south along Hobson Street shows the brick Sussex
// House range, with recessed shops below long rows of white casements.
function sussexHouse(k: Kit, w: number, h: number) {
  cover(k, w, h, 'brick:#d2a291')
  const n = Math.max(3, Math.round(w / 3.336))
  const step = (w - 0.67) / n
  for (const y of [3.51, h - 0.34]) {
    k.box(0, y, 0.178, w, 0.179, 0.321, cut)
    k.box(0, y + 0.102, 0.217, w, 0.054, 0.418, trim)
  }
  for (let j = 0; j < 3; j++) {
    const storey = (h - 3.93) / 3,
      mid = 3.56 + (j + 0.505) * storey
    for (let i = 0; i < n; i++) {
      const u = step * (i - (n - 1) / 2)
      sash(k, u, mid, step * 0.594, storey * 0.582, white, 3)
      k.box(u, mid + storey * 0.35, 0.084, step * 0.72, 0.181, 0.127, 'brick:#ae7765')
      for (const s of [-1, 1]) k.box(u + step * 0.309 * s, mid, 0.118, 0.081, storey * 0.627, 0.148, trim)
    }
  }
  for (let i = 0, n = Math.ceil(w / 8.76); i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    shop(k, x, w / n - 0.119, i % 2 ? '#282e2d' : '#53362e', i ? 'retailWindow:#bcb6a8' : 'cafeWindow:#b2afa0')
    k.box(x, 3.012, 0.483, w / n - 0.146, 0.105, 0.741, '#51433b')
    for (const s of [-1, 1]) k.box(x + (s * (w / n - 0.172)) / 2, 1.747, 0.211, 0.157, 3.431, 0.291, cut)
  }
  for (const u of [-w / 2 + 0.23, w / 2 - 0.23]) k.cyl(u, h / 2, 0.282, 0.053, 0.055, h, iron, 8)
}

// Boarded former Central Cinema. The stepped white parapet, deep piers
// and glazing strips are visible beyond Sussex House (Geograph 7481419).
function centralCinema(k: Kit, w: number, h: number) {
  const pale = 'plaster:#e7e4d9',
    shadow = '#afa99c',
    closed = '#555250'
  cover(k, w, h, pale)
  k.box(0, h + 0.39, 0, w * 0.665, 0.817, 0.564, pale)
  k.box(0, h + 0.863, 0, w * 0.367, 0.458, 0.572, pale)
  for (const j of [-2, -1, 0, 1, 2]) {
    const u = w * 0.191 * j
    k.box(u, 1.453, 0.09, w * 0.174, 2.891, 0.069, closed)
    for (let i = -1; i <= 1; i++) {
      const x = u + 0.042 * w * i
      k.box(x, h * 0.5 + 1.551, 0.099, w * 0.031, h - 4.946, 0.161, j % 2 ? shadow : 'glass:#595e5d')
      for (const s of [-1, 1]) k.box(x + 0.016 * w * s, h / 2 + 1.51, 0.232, 0.055, h - 4.68, 0.097, pale)
    }
    const x = u - w * 0.093
    k.box(x, h * 0.5, 0.223, 0.491, h, 0.347, pale)
    k.box(x, h - 0.21, 0.249, 0.704, 0.4, 0.511, trim)
  }
  k.box(0, 3.083, 0.54, w * 0.642, 0.328, 1.083, shadow)
  k.box(0, 3.21, 0.967, w * 0.648, 0.166, 0.316, pale)
}

// King Street looking east, opposite the Brew House (Geograph 7695699).
// The new accommodation has pale projecting reveals over dark glazing.
function kingShops(k: Kit, w: number, h: number) {
  const plaster = 'portland:#eee5cf'
  cover(k, w, h, plaster)
  const n = Math.round(w / 3.118),
    span = (w - 0.427) / n
  const levels = h > 9.05 ? 2 : 1,
    storey = (h - 3.594) / levels
  for (let i = 0; i < n; i++) {
    const u = span * (i - (n - 1) / 2)
    const depth = 0.48
    k.box(u, (h + 3.58) / 2, depth * 0.5, span - 0.042, h - 3.43, depth, plaster)
    for (let j = 0; j < levels; j++) {
      const y = 3.572 + (j + 0.517) * storey
      k.at(u, y, depth, 0, () => {
        sash(k, 0, 0, span * 0.631, 0.58 * storey, '#665f50', 2)
        for (const s of [-1, 1]) k.box(span * 0.385 * s, 0, 0.104, span * 0.109, storey * 0.802, 0.296, plaster)
        k.box(0, -0.357 * storey, 0.105, span * 0.873, 0.172, 0.338, plaster)
      })
    }
  }
  shop(k, 0, w - 0.15, '#303436', 'shopWindow:#aaa99f', '', trim, sans)
  k.box(0, 3.48, 0.211, w, 0.125, 0.668, plaster)
  for (let i = 0, n = Math.round(w / 4); i <= n; i++)
    k.box(w * (i / n - 0.5), 1.761, 0.161, 0.246, 3.488, 0.337, plaster)
}

// The Lion Yard extension at Post Office Terrace. This one-storey shop
// stands in front of a shorter two-storey range. Its roof and returns
// follow the outline in blocks/w40937938.ts.
// https://time2vape.co.uk/pages/vape-shop-cambridge
export function terraceShop(k: Kit, w: number) {
  const colour = '#293033'
  shop(k, 0, w - 0.064, colour, 'retailWindow:#c8c3bb', 'TIME2VAPE', white, { ...sans, height: 0.816 })
  k.box(0, 3.487, 0.214, w + 0.083, 0.089, 0.206, iron)
  for (const s of [-1, 1]) k.box((w / 2 - 0.063) * s, 1.739, 0.221, 0.123, 3.415, 0.359, 'stock:#d1c4ac')
}

export function terraceUpper(k: Kit, w: number) {
  row(k, w - 0.58, 5.727, 3, 1.281, trim, 3)
  k.box(0, 6.534, 0.112, w, 0.127, 0.176, cut)
  k.box(0, 6.641, 0.188, w + 0.126, 0.109, 0.204, iron)
}

// Continue shopfronts through the returns at the junctions, while leaving
// shared party walls, service yards and existing photo-mapped walls alone.
export function eastFacade(
  k: Kit,
  id: string,
  w: number,
  h: number,
  x: number,
  z: number,
  yaw: number
): boolean {
  const nx = Math.sin(yaw),
    nz = Math.cos(yaw)
  if (id === 'w4273290' && ((x < 351 && nz < -0.71 && w > 15) || (x < 342 && nx < -0.82 && w > 8)))
    christsLane(k, w, h)
  else if (id === 'w147488007' && nx > 0.58 && nz > 0.5) plainWall(k, w, h, true)
  else if (id === 'w274090660' && nx > 0.82 && w > 13) bank(k, w, h)
  else if (id === 'w147487949' && nx < -0.68 && nz > 0.5 && z < -110 && z > -151) {
    if (w < 5 && x > 303 && x < 306) greatGate(k, w)
    else if (w > 8) range(k, w, h)
    else return false
  } else if (id === 'w147487949' && nx > 0.55 && nz > 0.65 && w > 7) {
    // Gable and bay window above the corner of Christ's Lane.
    cover(k, w, h, bath)
    k.tri([-w / 2, h, 0.067], [w / 2, h, 0.067], [0, h + 2.529, 0.067], bath)
    for (const s of [-1, 1]) k.rod(0, h + 2.529, 0.118, (s * w) / 2, h, 0.118, 0.134, cut)
    k.box(0, 5.462, 0.335, 3.901, 3.229, 0.637, cut)
    k.at(0, 5.562, 0.548, 0, () => lancet(k, 0, 0, 3.06, 2.041, 4))
    lancet(k, 0, 1.969, 1.699, 1.482)
  } else if ((id === 'w229676053' || id === 'w229676052') && nx > 0.96 && x > 274 && w > 14)
    rear(k, w, h, id === 'w229676053')
  else if (id === 'w147456536' && nx > 0.95 && w > 15) sussexHouse(k, w, h)
  else if (id === 'w1047150810' && nx > 0.96 && w > 15) centralCinema(k, w, Math.max(7.6, h))
  else if (id === 'w147487996' && nx < -0.94 && w > 23) plainWall(k, w, h, false)
  else if (id === 'w1047162156' && nx < -0.93 && w > 8) {
    cover(k, w, h, 'stock:#d1bfa1')
    for (const y of [2.75, 5.97]) row(k, w, y, 3, 1.91, '#443c35')
    k.box(0, 0.55, 0.089, w, 1.1, 0.164, 'brick:#b89183')
  } else if (id === 'w147456496' && nz > 0.74 && z > -395 && w > 2.24) {
    // Vertical piers and folded metal parapet of Blundell Court.
    cover(k, w, h, 'brick:#a67a67')
    k.box(0, h - 0.845, 0.113, w, 1.69, 0.136, 'metal:#807e79')
    for (const s of [-1, 1]) k.box(w * 0.413 * s, h * 0.493, 0.163, 0.178, h * 0.977, 0.291, cut)
    for (const y of [4.865, 7.697, 10.54, 13.379]) sash(k, 0, y, w * 0.438, 1.691, trim)
  } else if (id === 'w93900090' && (nz > 0.94 || nx < -0.94)) brewHouse(k, w, h, nz > 0.94)
  else if (id === 'w1476229095' && nz < -0.96 && z < -365 && w > 14) yusufHamied(k, w, x < 316)
  else if (id === 'w13219655' && nz < -0.96 && z < -365 && w > 6) kingShops(k, w, h)
  else if ((id === 'w1038002874' || id === 'w1037990957') && nz < -0.81 && w > 5) {
    cover(k, w, h, buff)
    row(k, w, 4.654, 2, 1.415)
    shop(k, 0, w - 0.08, id === 'w1038002874' ? '#282829' : '#495355', 'restaurantWindow:#ccbfad')
  } else if (
    id.startsWith('w100322') &&
    Math.abs(nx) > 0.95 &&
    w > 5 &&
    x > 306 &&
    x < 320 &&
    z < -390 &&
    z > -447
  )
    terrace(k, w, h)
  else if (id === 'w1099846444' && nz > 0.81 && w > 20) theatre(k, w, h)
  else if (id === 'w1288730359' && nz < -0.8 && w > 18) {
    georgian(k, w, h, 'stock:#f4e3c8', 7)
    shop(k, 0, w - 0.11, '#222123', 'glass:#514845', 'MASH', white, sans)
  } else if (id === 'w1288648569' && nz < -0.81 && w > 10) {
    cover(k, w, h, buff)
    row(k, w, 5.017, 4)
    shop(k, 0, w - 0.11, '#384141', 'restaurantWindow:#c2b496', 'YORI', trim, sans)
  } else if (id === 'w1288648575' && nz < -0.8 && w > 6) {
    georgian(k, w, h, buff, 3)
    shop(k, 0, w - 0.08, '#505457', 'shopWindow:#b4ad9c')
  } else if (id === 'w1288644219' && nz > 0.8 && w > 10) {
    georgian(k, w, h, brick, 5)
    shop(k, w / 4, w / 2 - 0.1, '#3a3734', 'retailWindow:#e4d6b9', 'MODISH', trim)
    shop(k, -w / 4, w / 2 - 0.1, '#233132', 'retailWindow:#d2c9b8', 'LAIRD HATTERS', trim)
  } else if (id === 'w1038002873' && nx < -0.91 && w > 18) {
    georgian(k, w, h, 'plaster:#f4ede3', 7)
    shop(k, w * 0.245, w * 0.49, '#373231', 'restaurantWindow:#cfc1b4', 'Lei Yue Mun', trim)
    shop(k, -w * 0.244, w * 0.481, '#434144', 'shopWindow:#d1bda2', 'REEDS')
  } else if (id === 'w147456534' && nx > 0.68 && nz > 0.47 && w > 11) {
    georgian(k, w, h, brick, Math.round(w / 3))
    if (x > 245) shop(k, 0, w - 0.24, '#323131', 'shopWindow:#c1aa91', 'Millers Music')
    else {
      for (let i = 0; i < 4; i++) {
        const label = ['CAMBRIDGE FRAMING CENTRE', 'Bravissimo', 'Trotter & Deane', ''][i]
        // South Court faces the curving gallery. Its north end continues
        // past the bridge as the music shop's street window.
        const u = w * ((i + 0.5) / 4 - 0.5)
        const paint = ['#374441', '#4c3345', '#353537', '#393b3b'][i]
        shop(k, u, w / 4 - 0.19, paint, 'retailWindow:#d9cbb5', label, trim)
        if (i < 3) hanging(k, u + 1.877, ['FRAMING', 'Bravissimo', 'T & D'][i], paint, i === 1)
        if (!i)
          for (const [x, y, a, b] of [
            [-0.72, 1.14, 0.544, 0.738],
            [-1.457, 1.368, 0.64, 0.759],
            [-2.389, 0.947, 0.869, 0.581],
          ]) {
            k.box(u + x, y, 0.136, a, b, 0.023, bronze)
            k.box(u + x, y, 0.152, a - 0.063, b - 0.064, 0.017, trim)
            k.box(u + x, y, 0.164, a - 0.212, b - 0.224, 0.015, '#677977')
          }
      }
    }
    for (let i = 0, n = Math.round(w / 4); i <= n; i++) {
      k.box(w * (i / n - 0.5), 1.777, 0.232, 0.26, 3.539, 0.354, cut)
      if (x < 245) {
        const u = w * (i / n - 0.5)
        k.cyl(u, 1.717, 0.414, 0.161, 0.183, 2.963, cut, 18)
        for (const [y, h, r] of [
          [0.143, 0.227, 0.24],
          [0.289, 0.077, 0.201],
          [3.186, 0.096, 0.216],
          [3.266, 0.115, 0.225],
        ])
          k.cyl(u, y, 0.414, r, r, h, bath, 18)
      }
    }
    if (x < 245) k.box(0, 3.472, 0.374, w, 0.183, 0.724, bath)
  } else if (id === 'w135595261' && nx > 0.59 && nz < -0.78 && z < -287 && w > 5) {
    // Stair return on Sussex Street. The half landing is backed by red
    // brick and a small dark plaque, not a ground-floor shop window.
    // https://theedkins.co.uk/jo/walks/lasussex2b.jpg
    cover(k, w, h, 'brick:#b48d80')
    for (const y of [5.698, 8.578, 11.468, 14.286]) row(k, w, y, 2, 1.827, white, 3)
    k.box(0, 3.903, 0.134, w, 0.139, 0.262, cut)
    k.box(0.382, 2.925, 0.081, 0.862, 0.491, 0.06, iron)
    for (let i = 0; i < 4; i++)
      k.box(0.382, 2.791 + i * 0.092, 0.114, 0.681 - 0.12 * (i % 3), 0.02, 0.008, '#c9bca8')
    for (let i = 0; i < 21; i++)
      k.box(w / 2 - 0.212, 0.346 + i * 0.713, 0.067, 0.465, 0.291, 0.122, 'brick:#b89784')
  } else if (id === 'w135595261' && nx < -0.72 && nz < -0.59 && x > 219 && w > 7) {
    georgian(k, w, h, brick, 3)
    shop(k, 0, w - 0.124, '#322c29', 'retailWindow:#b69871', 'CAMBRIDGE LEATHER BAGS', trim)
    hanging(k, 1.99, 'LEATHER', '#483129')
  } else if (id === 'w147456510' && nx < -0.92 && w > 4) {
    cover(k, w, h, brick)
    k.box(0, 1.719, 0.096, w, 3.491, 0.173, bath)
    galleryDoor(k, -1.097)
    sash(k, 1.137, 4.96, 1.142, 1.646, white, 3)
    for (const y of [7.899, 10.641]) row(k, w, y, 2, 1.546, white, 3)
  } else if ((id === 'w13863738' || id === 'w147456536') && nx < -0.71 && nz < -0.48 && w > 6) {
    if (id === 'w13863738') galleryFront(k, w, h, false)
    else georgian(k, w, h, brick, Math.round(w / 2.772))
    const cafe = z < -320
    shop(
      k,
      0,
      w - 0.14,
      cafe ? '#6e352e' : '#333537',
      cafe ? 'cafeWindow:#cab6a9' : 'retailWindow:#cdb89f',
      cafe ? 'Tatties' : x > 244 ? 'DOGFISH' : '',
      trim
    )
  } else if (id === 'w147456510' && nz < -0.89 && w > 3.5) {
    galleryFront(k, w, h, true)
    shop(k, 0, w - 0.12, '#303939', 'shopWindow:#cec7b8')
  } else return false
  return true
}
