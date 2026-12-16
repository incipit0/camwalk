import type { Vec2 } from '../geo'
import type { Kit } from './kit'

// K6s against the short north elevation of the Pitt Building. Keep the
// surveyed midpoint of n290577083 / n290577082 and set the small joint
// between the kiosks from the photograph, rather than two isolated boxes.
// https://s3.britishlistedbuildings.co.uk/lbimg/101/126/035/101126035-329075-800.jpg
const kiosks: Vec2[] = [
  [3.64, 187.91],
  [4.64, 187.5],
]
const cabinet: Vec2 = [2.54, 188.59]
const sign: Vec2 = [11.11, 177.79]
const yaw = -Math.PI + Math.atan2(3.17, 7.64)
const scarlet = 'enamel:#d62228',
  shadow = 'enamel:#831d22',
  lip = 'enamel:#b6171e'
const silver = 'metal:#bdb9a7',
  metal = 'metal:#423f39'
type P = [number, number, number]

export const silverFurniture = [
  ...kiosks.map((pos) => ({ pos, r: 0.575, h: 2.57 })),
  { pos: cabinet, r: 0.491, h: 1.09 },
  { pos: sign, r: 0.086, h: 2.83 },
]

function kiosk(k: Kit) {
  k.box(0, 0.067, 0, 0.932, 0.133, 0.932, shadow)
  k.box(0, 0.14, 0, 0.914, 0.045, 0.914, lip)
  k.box(0, 1.239, 0, 0.882, 2.213, 0.882, scarlet)
  for (let d = 0; d < 4; d++)
    k.at(0, 0, 0, (d * Math.PI) / 2, () => {
      for (const s of [-1, 1]) k.box(s * 0.399, 1.103, 0.449, 0.08, 1.911, 0.042, lip)
      k.box(0, 1.102, 0.457, 0.732, 1.921, 0.031, shadow)
      k.box(0, 1.1, 0.474, 0.711, 1.886, 0.024, scarlet)
      k.box(0, 1.2, 0.489, 0.599, 1.591, 0.018, 'glass:#696663')
      for (const s of [-1, 1]) {
        k.box(s * 0.303, 1.2, 0.508, 0.026, 1.623, 0.033, lip)
        k.box(s * 0.188, 1.2, 0.505, 0.015, 1.609, 0.023, scarlet)
      }
      for (let i = 0; i <= 8; i++) k.box(0, 0.4 + 0.2 * i, 0.506, 0.604, 0.021, 0.029, scarlet)
      if (!d) {
        k.box(-0.335, 1.175, 0.497, 0.031, 0.132, 0.029, silver)
        k.box(-0.334, 1.175, 0.517, 0.012, 0.105, 0.018, metal)
      }
      k.box(0, 2.091, 0.456, 0.853, 0.043, 0.114, lip, -0.21)
      k.box(0, 2.229, 0.451, 0.756, 0.208, 0.053, shadow)
      k.sign(0, 2.229, 0.479, 0.712, 0.168, 'TELEPHONE', '#eee1c9', '#4d3b36', 0, {
        border: false,
        weight: 400,
        tracking: 0.032,
      })
      k.box(0, 2.377, 0.463, 0.113, 0.021, 0.022, silver)
      for (const u of [-1, 0, 1]) k.ball(u * 0.036, 2.402, 0.462, 0.018, 0.027, 0.015, silver)
      k.box(0, 2.439, 0.465, 0.013, 0.042, 0.012, silver)
      // Shallow vaulted roof, cut on the diagonal at the four corners.
      const head = (x: number): P => [x, 2.387 + 0.106 * (1 - (x / 0.471) ** 2), 0.459]
      for (let i = -6; i < 6; i++) {
        const a = head(i * 0.0785),
          b = head((i + 1) * 0.0785)
        k.tri([0, 2.334, 0.459], a, b, lip)
        k.tri([0, 2.55, 0], a, b, scarlet)
        k.rod(...a, ...b, 0.018, shadow, 6)
      }
      for (const s of [-1, 1]) k.tri([0, 2.334, 0.459], [s * 0.471, 2.334, 0.459], head(s * 0.471), lip)
    })
}

export function silverCorner(k: Kit) {
  // Rectangular flags fill the widening between the Pitt wall and the
  // existing kerbed footway. The courses run parallel to the wall.
  const a: P = [-0.39, 0.042, 190.27],
    b: P = [8.49, 0.042, 186.59],
    c: P = [8.11, 0.043, 183.84],
    d: P = [-1.42, 0.043, 186.44]
  const flags = 'flags:#d3c8b3'
  k.tri(a, b, c, flags, [
    [0, 0],
    [9.62, 0],
    [10.32, 2.68],
  ])
  k.tri(a, c, d, flags, [
    [0, 0],
    [10.32, 2.68],
    [0.51, 3.92],
  ])
  for (const [x, z] of kiosks) k.at(x, 0.042, z, yaw, () => kiosk(k))
  k.at(cabinet[0], 0.042, cabinet[1], yaw, () => {
    k.box(0, 0.091, 0, 0.948, 0.198, 0.361, metal)
    k.box(0, 0.596, 0, 0.914, 0.863, 0.324, 'metal:#435036')
    for (const s of [-1, 1]) {
      k.box(s * 0.223, 0.616, 0.166, 0.427, 0.772, 0.019, 'metal:#505939')
      k.box(s * 0.044, 0.597, 0.185, 0.021, 0.094, 0.031, metal)
      for (let i = 0; i < 5; i++) k.box(s * 0.226, 0.869 + i * 0.022, 0.179, 0.326, 0.013, 0.014, '#283025')
    }
    k.box(0, 1.052, 0, 0.967, 0.074, 0.387, 'metal:#4c533b', 0.119)
    k.box(0.194, 0.724, 0.184, 0.154, 0.064, 0.008, '#c9c4b1')
  })
  k.at(1.672, 0, 189.095, yaw, () => {
    const rust = 'metal:#754534'
    k.cyl(0, 5.743, 0, 0.068, 0.068, 11.41, rust, 12)
    for (let i = 0; i < 6; i++) k.cyl(0, 0.338 + 2.103 * i, 0, 0.083, 0.083, 0.098, rust)
    k.rod(0, 0.29, 0, 0, 0.096, 0.144, 0.069, rust)
  })
  k.at(sign[0], 0.042, sign[1], -1.333, () => {
    k.cyl(0, 1.337, 0, 0.037, 0.044, 2.694, 'metal:#8e8f88', 10)
    for (const [r, z, colour] of [
      [0.466, 0.044, '#b71c20'],
      [0.349, 0.049, '#f4f0e8'],
    ] as const)
      k.tri([-r, 2.59 + 0.58 * r, z], [r, 2.59 + 0.58 * r, z], [0, 2.59 - 1.15 * r, z], colour)
    k.sign(0, 2.695, 0.054, 0.388, 0.122, 'GIVE', '#f4f0e8', '#282826', 0, {
      font: 'Arial',
      border: false,
      height: 0.83,
    })
    k.sign(0, 2.581, 0.054, 0.29, 0.113, 'WAY', '#f4f0e8', '#282826', 0, {
      font: 'Arial',
      border: false,
      height: 0.83,
    })
  })
  k.at(10.41, 0.002, 179.31, 0.229, () => {
    const white = 'marking:#e0ddd1'
    k.box(1.67, 0, 0, 0.128, 0.004, 1.201, white)
    for (const s of [-1, 1]) k.box(0.28, 0, s * 0.275, 2.896, 0.004, 0.123, white, 0, -s * 0.192)
  })
}
