import type { Kit } from '../kit'
import { face, field, inscription, millSpiceTerrace, oval, quad } from '../regional/millSpiceTerrace'
import { bulb, lamps, notice, shopEntrance, taper, windowBay } from '../regional/millSpiceWindows'
import type { BuildingDetail } from './types'

// September 2026 upload. Blue-black joinery, five brass lights, two banks
// of five bulbs behind the glass, brick-bond tiles and a narrow return.
// https://kanzaman.co.uk/wp-content/uploads/2026/09/shop01.jpg
// March 2022. Slatted counter, plate stacks and a silver extractor hood.
// https://www.google.com/maps/@52.201325,0.133743,3a,85y,213h,99t/data=!3m5!1e1!3m3!1sCIHM0ogKEICAgIDWpOq47QE!2e10!3e12
// October 2024. White oriel with a deep dark cap, short split dormer.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=fZFMP5ja6DN8uqZ6wqCcrg&heading=278&pitch=1&fov=28
const blue = '#395876',
  tin = 'metal:#4275a0',
  iron = 'metal:#35383d',
  white = '#f9edd7',
  room = 'restaurantWindow:#584939'
function cafeTable(k: Kit, x: number) {
  k.cyl(x, 0.702, 0.808, 0.329, 0.329, 0.048, tin, 14)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1])
      k.rod(x - s * 0.19, 0.691, 0.808 + d * 0.143, x + s * 0.211, -0.045, 0.808 + d * 0.143, 0.016, iron)
    k.at(x + s * 0.478, 0, 0.745, -s * 0.42, () => {
      for (const j of [-1, 0, 1]) k.box(0, 0.408, j * 0.117, 0.395, 0.038, 0.097, tin)
      for (const d of [-1, 1]) {
        k.rod(d * 0.158, -0.048, 0.181, d * 0.158, 0.875, -0.219, 0.014, iron)
        k.rod(d * 0.158, -0.048, -0.177, d * 0.158, 0.432, 0.171, 0.014, iron)
      }
      for (const y of [0.712, 0.835]) k.box(0, y, -0.191, 0.406, 0.079, 0.036, tin)
    })
  }
}

// Show the plate edges behind the privacy screen. Each stack has one
// back and a stepped profile rising towards the glass.
function plates(k: Kit, x: number, count: number, tint: string) {
  k.box(x, 0.834 + count * 0.021, 0.153, 0.219, count * 0.043, 0.082, tint)
  for (let i = 0; i < count; i++) {
    const y = 0.829 + i * 0.043
    face(k, x, y + 0.037, 0.199, 0.236, 0.008, '#b5a794')
  }
}

function counter(k: Kit, x: number, pane: number) {
  const left = x - pane / 4,
    right = x + pane / 4
  // Cane counter front on the left and a blue-grey privacy band in
  // front of stacks of dishes on the right.
  k.box(left + 0.228, 0.629, 0.124, pane / 2 - 0.487, 0.653, 0.11, '#89532e')
  const length = pane / 2 - 0.523
  for (let i = 0; i < 15; i++) {
    const u = left + 0.228 + ((i - 7) * length) / 15
    const dx = length / 30 - 0.005
    quad(
      k,
      [u - dx, 0.341, 0.184],
      [u + dx, 0.341, 0.206],
      [u + dx, 0.933, 0.206],
      [u - dx, 0.933, 0.184],
      ['#edb46b', '#db994d', '#d79950'][i % 3]
    )
  }
  k.box(left + 0.167, 0.972, 0.154, pane / 2 - 0.377, 0.107, 0.175, '#d6c8ab')
  for (const i of [-1, 0, 1]) {
    const u = left + 0.488 + i * 0.204
    taper(k, u, 1.087, 0.161, 0.081, 0.059, 0.134, '#eee9d6')
    for (let j = 0; j < 4; j++) face(k, u, 1.043 + j * 0.036, 0.24, 0.142, 0.012, '#bbb4a6')
  }
  // Clear counter case with angled uprights carrying the stack of tubs.
  const tubs = left + 0.331
  k.box(tubs, 1.361, 0.154, 0.437, 0.09, 0.131, '#d5b764')
  for (const s of [-1, 1]) {
    k.box(tubs + s * 0.21, 1.17, 0.16, 0.033, 0.34, 0.031, '#948b72', 0, 0, s * 0.328)
    const u = tubs - 0.028 + s * 0.09
    taper(k, u, 1.555, 0.177, 0.086, 0.076, 0.327, '#d7923e')
    for (let i = 0; i < 7; i++) face(k, u, 1.419 + i * 0.047, 0.264, 0.159, 0.008, '#fabe64')
  }
  oval(k, tubs - 0.086, 1.656, 0.269, 0.181, 0.182, '#e1bb6a', 10)
  oval(k, tubs - 0.086, 1.656, 0.273, 0.139, 0.139, '#403538', 10)
  k.box(right, 0.794, 0.146, pane / 2 - 0.083, 0.089, 0.184, '#a6a096')
  face(k, right, 0.533, 0.121, pane / 2 - 0.126, 0.403, '#6b726e')
  for (let j = -2; j <= 2; j++)
    plates(k, right + j * 0.267, 4 + ((j + 2) % 3), j === 0 || j === -1 ? '#a0644a' : '#f8f1df')
  face(k, right, 1.31, 0.269, pane / 2 - 0.1, 0.012, '#b4b9ae')
  // Rotary spit and a brushed steel extractor with a chequered lip.
  const spit = right + 0.357
  face(k, spit - 0.095, 1.479, 0.082, 0.976, 1.298, '#393434')
  k.box(spit, 1.451, 0.128, 0.028, 1.23, 0.026, '#c3b7a9')
  k.box(right + 0.24, 2.37, 0.12, pane / 2 - 0.612, 0.575, 0.074, '#706e66')
  // Irregular tapered layers above the dishes, with a narrow lit edge.
  for (let i = 0; i < 13; i++) {
    const width = 0.135 + 0.029 * Math.sin(i * 1.73) - Math.max(0, i - 8) * 0.013
    const y = 1.26 + i * 0.034,
      z = 0.165 + 0.021 * Math.cos(i * 0.347)
    for (const s of [-1, 1]) {
      const u = spit + s * width,
        v = spit + s * (width + 0.016 * Math.sin(i * 0.92))
      quad(
        k,
        [spit, y, z + 0.055],
        [u, y + 0.01, z],
        [v, y + 0.047, z],
        [spit, y + 0.034, z + 0.055],
        ['#cf8841', '#b3713d', '#e4b368', '#eda864'][(i + (s === 1 ? 2 : 0)) % 4]
      )
    }
  }
  k.box(right + 0.242, 2.035, 0.133, pane / 2 - 0.594, 0.521, 0.123, '#9a9890')
  face(k, right + 0.242, 1.81, 0.201, pane / 2 - 0.602, 0.027, '#d4cebd')
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 4; j++) {
      const u = right + 0.218 + i * 0.109 + (j % 2) * 0.054,
        y = 1.881 + j * 0.109
      quad(
        k,
        [u - 0.044, y, 0.201],
        [u, y - 0.043, 0.201],
        [u + 0.044, y, 0.201],
        [u, y + 0.043, 0.201],
        ['#c8c6b9', '#d4cbb8', '#bfb7a5'][(i + 8 * j + 8) % 3]
      )
    }
  // The clock hangs on a dark timber partition under a stepped cornice.
  // The shelves stop short of the opening to the kitchen on the right.
  const clock = left - 0.082,
    partition = left + 0.132
  face(k, partition, 1.571, 0.078, 1.084, 1.472, '#372f2b')
  face(k, partition, 2.225, 0.096, 1.111, 0.125, '#6f5e51')
  face(k, partition, 2.159, 0.108, 1.121, 0.025, '#aa9880')
  face(k, partition - 0.174, 1.53, 0.086, 0.018, 1.216, '#6b5b51')
  face(k, partition, 1.494, 0.093, 1.077, 0.021, '#95826d')
  face(k, clock, 1.993, 0.109, 0.012, 0.306, '#857156')
  oval(k, clock, 1.736, 0.123, 0.333, 0.343, '#c5ae81')
  oval(k, clock, 1.736, 0.127, 0.312, 0.319, '#382b2a')
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    const dx = Math.cos(angle),
      dy = Math.sin(angle)
    k.tri(
      [clock + dx * 0.106, 1.736 + dy * 0.106, 0.136],
      [clock + dx * 0.148 + dy * 0.011, 1.736 + dy * 0.148 - dx * 0.011, 0.136],
      [clock + dx * 0.148 - dy * 0.011, 1.736 + dy * 0.148 + dx * 0.011, 0.136],
      '#d3b684'
    )
  }
  for (const s of [-1, 1])
    k.tri(
      [clock - 0.011, 1.727, 0.144],
      [clock + 0.011, 1.741, 0.144],
      [clock + 0.077 * s, 1.801, 0.144],
      white
    )
  for (const s of [-1, 1]) {
    const centre = x + (s * pane) / 4
    for (let i = -2; i <= 2; i++) bulb(k, centre + i * 0.113, 1.993, 0.241, 2.664)
  }
}

// Enamel transfer on the left pane. The covered bowl sits just above
// the horizontal bars and the pale lettering on the glass.
function transfer(k: Kit, x: number) {
  const enamel = '#c6eeea'
  k.sign(x, 1.075, 0.294, 0.859, 0.18, 'Kan Zaman', 'transparent', enamel, 0, {
    height: 0.96,
    weight: 600,
    raised: true,
  })
  k.sign(x, 0.847, 0.294, 0.955, 0.104, 'The Taste of Lebanon', 'transparent', white, 0, {
    height: 0.984,
    weight: 600,
    raised: true,
  })
  for (const s of [-1, 1]) face(k, x, 1.075 + s * 0.101, 0.291, 0.816, 0.012, enamel)
  for (const s of [-1, 1]) {
    quad(
      k,
      [x, 1.202, 0.292],
      [x + s * 0.054, 1.202, 0.292],
      [x + s * 0.119, 1.293, 0.292],
      [x, 1.293, 0.292],
      enamel
    )
    k.tri([x + s * 0.039, 1.285, 0.29], [x + s * 0.005, 1.285, 0.29], [x + s * 0.066, 1.397, 0.29], enamel)
  }
  oval(k, x, 1.292, 0.296, 0.252, 0.026, enamel, 10)
  oval(k, x, 1.294, 0.298, 0.197, 0.011, blue, 10)
  k.at(x + 0.029, 1.407, 0.294, 0, () => {
    const point = (angle: number, r: number): [number, number, number] => [
      0.095 * Math.cos(angle) * r + 0.026 * Math.sin(angle) * r,
      -0.083 * Math.cos(angle) * r + 0.029 * Math.sin(angle) * r,
      0,
    ]
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        b = ((i + 1) * Math.PI) / 5
      quad(k, point(a, 1), point(b, 1), point(b, 0.74), point(a, 0.74), enamel)
    }
  })
}

function tileJoints(k: Kit, x: number, z: number, width: number, count: number) {
  for (let i = 0; i < 4; i++) {
    const y = 0.012 + i * 0.083
    face(k, x, y, z, width, 0.006, '#a6a093')
    for (let j = 0; j < count; j++) {
      const u = x + ((j + (i % 2) * 0.5) / count - 0.5) * width
      face(k, u, y + 0.041, z + 0.002, 0.006, 0.079, '#a6a093')
    }
  }
}

// The short light next to the entrance turns back to the recessed jamb.
// Continue the tiled riser, sill and glazing along the same splay.
function returnLight(k: Kit, start: number, run: number) {
  const depth = 0.118,
    length = Math.hypot(run, depth)
  k.box(start + 0.028, 1.522, 0.109, 0.056, 2.295, 0.163, blue)
  k.at(start + run / 2, 0, 0.281 - depth / 2, -Math.atan2(depth, run), () => {
    face(k, 0, 1.529, -0.022, length, 2.256, '#433b34')
    k.box(0, 1.523, 0, length + 0.016, 2.253, 0.007, 'plateGlass:#bdcfce')
    face(k, 0, 2.641, 0.012, length + 0.006, 0.046, blue)
    notice(k, 0.026, 1.591, 0.008, 0.188, 0.329, '#f6e9d3', '#674b32')
    const inset = (0.04 * depth) / run
    face(k, -inset, 0.143, -0.04, length, 0.394, '#443435')
    tileJoints(k, -inset, -0.036, length, 1)
    face(k, -inset, 0.307, -0.029, length, 0.029, '#242027')
    k.box(0.007, 0.371, -0.015, length + 0.012, 0.068, 0.091, blue)
  })
}

function kanZaman(k: Kit, w: number) {
  const pane = w - 1.433,
    x = 0.509,
    run = 0.368,
    front = x + run / 2
  shopEntrance(k, 0.721 - w / 2, 1.018, blue, room, 2.212, 0.5, 0.029)
  k.box(0.721 - w / 2, 2.489, 0.13, 1.02, 0.574, 0.218, blue)
  field(k, 0.721 - w / 2, 2.479, 0.271, 0.737, 0.466, blue, '#202937')
  k.box(x + pane / 4, 1.062, 0.26, pane / 2 - 0.1, 0.494, 0.01, 'plateGlass:#becac3')
  returnLight(k, x - pane / 2, run)
  windowBay(k, front, pane - run, 0.377, 2.666, blue, room, 'plateGlass:#ced7d6', '#443435', 0.021)
  k.box(x, 2.718, 0.168, pane, 0.129, 0.252, blue)
  k.box(x, 1.506, 0.287, 0.05, 2.327, 0.07, blue)
  tileJoints(k, front, 0.244, pane - run, 10)
  counter(k, x, pane)
  notice(k, x - pane * 0.342, 1.573, 0.293, 0.178, 0.263, '#64977d', '#41483a')
  transfer(k, x - pane * 0.229)
  k.sign(0.288, 3.061, 0.328, 1.857, 0.485, 'Kan Zaman', 'transparent', white, 0, {
    raised: true,
    font: 'Trebuchet MS,Arial,sans-serif',
    height: 1.011,
    weight: 600,
    tracking: -0.054,
  })
  inscription(k, w / 2 - 0.441, 2.937, 0.331, 0.122, '22', white)
  k.sign(0.794 - w / 2, 2.937, 0.331, 0.933, 0.132, '01223643255', 'transparent', white, 0, {
    height: 1.025,
    font: 'Arial,sans-serif',
    tracking: 0.016,
  })
  lamps(k, w, '#c1a075')
  // The exposed flex hangs in shallow loops between the brass lights.
  for (let i = -2; i < 2; i++) {
    const cord = (s: number, t: number): [number, number, number] => [
      (i + s) * w * 0.177,
      3.546 + t - (i === -1 || i === 0 ? 0.812 : 0.496) * s * (1 - s),
      0.538,
    ]
    for (let j = 0; j < 4; j++) {
      const a = j / 4,
        b = (j + 1) / 4
      quad(k, cord(a, -0.004), cord(b, -0.004), cord(b, 0.004), cord(a, 0.004), '#b2afa3')
    }
  }
  for (const s of [-1, 1]) cafeTable(k, x + (s * pane) / 4)
}

const model: BuildingDetail = {
  id: 'w135037214',
  name: 'Kan Zaman',
  aliases: ['20 Mill Road', '22 Mill Road'],
  view: [1116.8, 286.41, 1110.3, 296.25, 3.97],
  ...millSpiceTerrace(
    {
      front: [1112.8, 297.8],
      wall: 'stock:#d4cdbb',
      offset: -0.18,
      bayWidth: 1.583,
      frame: '#f6f0e4',
      cap: '#36404a',
      flat: 20,
      flatPaint: '#363943',
      paint: blue,
      stack: true,
    },
    kanZaman
  ),
}
export default model
