import type { Kit } from './kit'

// Ground-floor survey e01/e02. Retain the July 2024 tenants in the survey.
// Columns, glazing and returns follow the building photos. Display contents,
// joinery dimensions and the interiors are illustrative.
// https://panterhudspith.com/project/christs-lane/
// https://www.geograph.org.uk/photo/7481429
// https://www.geograph.org.uk/photo/7662590
const pale = 'portland:#e9d9c3'
const bronze = 'metal:#806446'
const aluminium = 'metal:#b9b9b5'
const gasket = '#24292c'
const chalk = '#f4f2eb'
const blue = '#144886'
const green = '#213a33'
const sans = { border: false, font: 'Arial, sans-serif', tracking: 0.027, height: 0.74 }

// A single pane of parallax glazing runs behind each set of frames. The two
// centre leaves sit back from the show windows, with a flush metal threshold.
function glazing(k: Kit, w: number, bays: number, room: string, frame: string, automatic = false, floor = 0) {
  const step = w / bays
  // Keep the heads of the shopfronts under the common beam. Carry the
  // plinths another 20 cm down at the two long downhill display bays.
  const bury = floor === 0 ? 0 : 0.2
  const foot = floor - bury
  k.box(0, 1.4 + floor / 2, 0.072, w - 0.074, 2.716 - floor, 0.04, room)
  k.box(0, 2.754, 0.185, w, 0.138, 0.266, frame)
  k.box(0, 2.656, 0.198, w, 0.054, 0.202, gasket)
  k.box(0, 2.237 + floor, 0.146, w, 0.071, 0.138, frame)
  k.box(0, 3.135, 0.149, w, 0.632, 0.245, frame)
  k.box(0, 3.467, 0.184, w, 0.058, 0.365, frame)
  k.box(0, 3.423, 0.304, w, 0.037, 0.024, gasket)
  for (let i = 0; i <= bays; i++) {
    const u = step * (i - bays / 2)
    if (!u) continue
    const edge = i === 0 || i === bays
    k.box(u, 1.365 + foot / 2, 0.197, edge ? 0.144 : 0.076, 2.73 - foot, 0.226, frame)
    k.box(u, 1.365 + foot / 2, 0.31, edge ? 0.108 : 0.046, 2.73 - foot, 0.013, frame)
  }
  for (const side of [-1, 1]) {
    const x = (side * (step + w / 2)) / 2
    const wide = w / 2 - step
    k.box(x, 0.118 + floor - bury / 2, 0.178, wide, 0.236 + bury, 0.214, frame)
    k.box(x, 0.244 + floor, 0.214, wide, 0.049, 0.192, aluminium, 0.111)
    k.box(x, 0.048 + floor - bury / 2, 0.161, wide, 0.096 + bury, 0.261, 'stone:#807a70')
    k.box(side * (step - 0.073), 1.097 + floor, 0.125, 0.055, 2.201, 0.065, frame)
    k.box(side * 0.029, 1.097 + floor, 0.124, 0.05, 2.201, 0.066, frame)
    k.box(side * step * 0.5, 0.154 + floor, 0.121, step - 0.1, 0.169, 0.051, frame)
    if (!automatic) {
      const u = side * 0.134
      k.rod(u, 0.754 + floor, 0.224, u, 1.532 + floor, 0.224, 0.019, aluminium)
      for (const y of [0.805, 1.481]) k.rod(u, y + floor, 0.097, u, y + floor, 0.224, 0.016, aluminium)
    }
  }
  k.box(0, 0.041 + floor - bury / 2, 0.19, 2 * step - 0.083, 0.081 + bury, 0.369, aluminium)
  k.box(0, 2.18 + floor, 0.132, 2 * step - 0.07, 0.107, 0.139, frame)
  if (automatic) k.box(0, 2.183 + floor, 0.202, 0.176, 0.065, 0.074, gasket)
}

// Keep clear views through the sliding doors and the panes nearest the
// columns. Shallow racks vary in height and leave the shop visible behind.
function groceries(k: Kit, step: number, bay: number) {
  const shelf = 'metal:#85867e'
  const packets = ['#8a5839', '#96975b', '#a14534', '#dfc78a', '#8f7143', '#455f62']
  const depth = 0.174
  const width = step - 0.17
  const levels = bay === 1 ? 2 : 3
  for (const s of [-1, 1]) k.box((s * width) / 2, 0.68, depth, 0.027, 0.843, 0.134, shelf)
  for (let j = 0; j < levels; j++) {
    const y = 0.306 + j * 0.32
    k.box(0, y, depth, width, 0.043, 0.153, shelf)
    k.box(0, y, 0.254, width, 0.04, 0.017, '#353936')
    const bottles = bay === 2 && j > 0
    const count = bottles ? 10 : 7 + j
    const pitch = (width - 0.048) / count
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5 - count / 2) * pitch
      const batch = Math.floor(i / 3) + bay * 2 + j
      const tint = packets[batch % packets.length]
      const height = 0.152 + 0.024 * (batch % 4)
      if (bottles) {
        k.cyl(x, y + 0.117, depth, 0.039, 0.039, 0.194, tint, 8)
        k.cyl(x, y + 0.239, depth, 0.018, 0.018, 0.055, tint, 8)
        k.cyl(x, y + 0.114, depth, 0.04, 0.04, 0.081, '#cbb88b', 8)
      } else {
        k.box(x, y + 0.021 + height / 2, depth, pitch * 0.89, height, 0.112, tint)
        k.box(x, y + 0.024 + height * 0.62, 0.232, pitch * 0.61, 0.031, 0.009, '#dacfb6')
      }
      if (i % 3 === 1) k.box(x, y, 0.267, 0.103, 0.034, 0.01, '#ede0c5')
    }
  }
}

function express(k: Kit, w: number, floor: number) {
  glazing(k, w, 8, 'shopWindow:#8b999b', '#304252', true, floor)
  // Red wordmark, slanted blue bars and the smaller Express lettering.
  k.box(0, 3.128, 0.277, w - 0.124, 0.593, 0.021, chalk)
  k.sign(-0.843, 3.19, 0.293, 1.933, 0.395, 'TESCO', 'transparent', '#cc292e', 0, {
    ...sans,
    font: 'Georgia,serif',
    height: 1.055,
    weight: 900,
    tracking: 0.084,
  })
  for (let i = -2; i <= 2; i++) k.box(-0.843 + i * 0.331, 2.971, 0.297, 0.272, 0.052, 0.024, blue, 0, 0, 0.044)
  k.sign(0.849, 3.114, 0.294, 1.405, 0.443, 'express', 'transparent', blue, 0, sans)
  const step = w / 8
  for (const i of [1, 2, 5, 6])
    k.at((i - 3.5) * step, floor, 0, 0, () => groceries(k, step, i === 5 ? 2 : i - 1))
  for (let i = -8; i <= 8; i++) k.box((i * step) / 9, 1.085 + floor, 0.114, 0.062, 0.035, 0.016, chalk)
  k.sign(0.546, 1.431 + floor, 0.127, 0.521, 0.245, 'Hello', blue, chalk, 0, sans)
}

function oriel(k: Kit, x: number, w: number, n: number) {
  k.box(x, 5.9, 0.339, w, 3.56, 0.712, pale)
  k.box(x, 5.89, 0.697, w - 0.19, 3.276, 0.045, 'glass:#647677')
  for (let i = 0; i <= n; i++) {
    const u = x + (w - 0.176) * (i / n - 0.5)
    k.box(u, 5.9, 0.739, 0.129, 3.32, 0.193, bronze)
    k.box(u, 5.9, 0.836, 0.049, 3.32, 0.039, bronze)
  }
  for (const y of [4.295, 7.568]) k.box(x, y, 0.773, w, 0.089, 0.16, bronze)
  k.box(x, 4.127, 0.367, w + 0.069, 0.113, 0.85, pale)
}

export function christsLane(k: Kit, w: number, h: number, level: (u: number, depth: number) => number) {
  const bury = k.scope === 'district' ? 0.08 : 0
  const foot = Math.min(0, level(-w / 2, 0.05), level(w / 2, 0.05)) - bury
  k.box(0, (h + foot) / 2, 0.019, w + 0.015, h - foot, 0.054, 'portland:#f9e6cd')
  const main = w > 16
  if (main) {
    const joint = w * 0.045
    const frontage = joint + w / 2
    const cafe = w - frontage
    const left = joint - frontage / 2,
      right = joint + cafe / 2
    k.at(left, 0, 0, 0, () => express(k, frontage, level(left, 0.375)))
    k.at(right, 0, 0, 0, () => {
      const floor = level(right, 0.375)
      glazing(k, cafe, 6, 'cafeWindow:#ccbea4', green, false, floor)
      k.sign(0, 3.132, 0.278, 3.698, 0.456, 'STARBUCKS', 'transparent', chalk, 0, {
        ...sans,
        tracking: 0.112,
        weight: 900,
        raised: true,
      })
      for (const side of [-1, 1]) {
        const x = 0.322 * side * cafe
        k.box(x, 0.875 + floor, 0.157, cafe * 0.247, 0.077, 0.109, '#835b3d')
        for (const offset of [-0.53, 0.53]) {
          k.cyl(x + offset, 2.29 + floor / 2, 0.155, 0.009, 0.009, 0.665 - floor, gasket, 8)
          k.cyl(x + offset, 1.923 + floor, 0.155, 0.044, 0.136, 0.132, bronze, 10)
          k.ball(x + offset, 1.856 + floor, 0.155, 0.075, 0.046, 0.075, '!#f2cb94')
        }
      }
    })
    for (let i = 1; i <= 4; i++) k.box(w * (i / 5 - 0.5), 5.95, 0.052, 0.36, 3.22, 0.023, 'glass:#70685c')
    for (const x of [-w / 2 + 0.36, joint, w / 2 - 0.45]) {
      const base = level(x, 0.207) - bury
      k.box(x, 1.972 + base / 2, 0.207, 0.531, 3.93 - base, 0.436, pale)
    }
    oriel(k, w / 2 - 2.25, 4.26, 2)
  } else {
    glazing(k, w - 0.12, 6, 'cafeWindow:#8799a7', '#233554')
    k.sign(0, 3.133, 0.282, 3.392, 0.485, 'METRO BANK', 'transparent', chalk, 0, sans)
    for (const y of [0.946, 1.047]) k.box(0, y, 0.104, w - 0.324, 0.055, 0.013, '#c9d1db')
    oriel(k, -0.83, w * 0.791, 4)
  }
  // The overhead stone beam rests on the two full-height cylindrical piers.
  k.box(0, 3.832, 0.457, w, 0.671, 0.969, pale)
  k.box(0, 3.54, 0.872, w, 0.096, 0.244, bronze)
  k.box(0, h - 0.092, 0.091, w, 0.17, 0.19, pale)
  for (const x of main ? [-w * 0.406, w * 0.397] : [-w * 0.421, w * 0.44]) {
    const base = level(x, 0.713)
    k.cyl(x, 1.779 + base / 2, 0.713, 0.279, 0.279, 3.538 - base, pale, 20)
    k.cyl(x, 0.115 + base - bury / 2, 0.713, 0.286, 0.286, 0.23 + bury, 'stone:#a69a8e', 20)
    k.cyl(x, 3.457, 0.713, 0.291, 0.291, 0.072, bronze, 20)
  }
}

// The Cambridge Building Society, between KFC and the carriage entrance.
// All local dimensions use [0, span] to keep the shared passage unobstructed.
export function bankDisplay(k: Kit, span: number) {
  k.at(span / 2, 0, 0, 0, () => glazing(k, span - 0.143, 6, 'shopWindow:#919fa8', '#dddcd5'))
  const navy = '#23304d'
  k.box(span / 2, 3.122, 0.274, span - 0.126, 0.565, 0.024, chalk)
  k.sign(2.362, 3.155, 0.296, 3.427, 0.391, 'THE CAMBRIDGE', 'transparent', navy, 0, {
    ...sans,
    weight: 600,
    tracking: 0.058,
  })
  for (const s of [0.395, span - 0.428]) {
    for (const [i, c] of ['#c59232', '#ae4274', '#314373'].entries())
      k.box(s - 0.117 + 0.11 * i, 3.15, 0.298, 0.097, 0.194 + i * 0.048, 0.03, c)
  }
  for (const s of [-1, 1])
    k.box(2.362 + 0.263 * s, 2.99, 0.301, 0.513, 0.025, 0.021, s < 0 ? '#c78328' : '#365287')
  for (const s of [-1, 1]) {
    const x = span * (0.5 + s / 3)
    k.box(x, 0.51, 0.107, span / 3 - 0.138, 0.497, 0.024, '#a7b3b7')
    k.box(x, 0.785, 0.106, span / 3 - 0.138, 0.026, 0.022, '#d9dfdf')
    const poster = x - (s * span) / 12
    for (const dx of [-0.245, 0.245]) k.box(poster + dx, 2.312, 0.119, 0.008, 0.737, 0.012, aluminium)
    k.box(poster, 1.572, 0.136, 0.639, 0.887, 0.073, navy)
    k.box(poster, 1.572, 0.182, 0.605, 0.849, 0.026, chalk)
    k.box(poster, 1.687, 0.205, 0.57, 0.576, 0.018, s < 0 ? '#687f9e' : '#bb9552')
    for (let j = 0; j < 3; j++) k.box(poster, 1.219 + 0.053 * j, 0.206, 0.433, 0.018, 0.014, navy)
  }
  for (const y of [0.938, 1.052]) k.box(span / 2, y, 0.108, span - 0.241, 0.037, 0.017, '#d6d9d7')
}
