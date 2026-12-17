import { city, type Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { drain } from './garretWindows'
import { sash } from './trumpingtonSashes'
import type { BuildingDetail } from './types'

// The college plan distinguishes the Porters’ Lodge on the south path
// from the ceremonial entrance on the axis of Main Court.
// https://www.caths.cam.ac.uk/sites/default/files/StCatharines-VisitorMap.pdf
// https://www.greatercambridgeplanning.org/media/1558/historic-core-appraisal-2016-trumpington-street.pdf#page=3
const brick = 'brick:#d5977d',
  stone = 'portland:#dec79c',
  cap = 'portland:#f0deba',
  base = 'stone:#aa9780',
  iron = 'metal:#282a27',
  brass = 'metal:#c79a48'
const sides = [-1, 1]

// Paired ashlar gate piers with Doric pilasters and ball finials.
// https://historicengland.org.uk/listing/the-list/list-entry/1332213
// https://malcolmreading.com/projects/st-catharines-college-cambridge
function pier(k: Kit, x: number) {
  k.box(x, 2.13, 0, 0.87, 4.26, 0.87, stone)
  for (const s of sides) {
    k.box(x, 2.03, s * 0.458, 0.59, 3.03, 0.131, cap)
    for (const y of [0.546, 3.457, 3.576]) k.box(x, y, s * 0.463, 0.705, 0.092, 0.205, stone)
  }
  for (const [y, size, h] of [
    [0.19, 1.11, 0.4],
    [0.432, 1.01, 0.1],
    [3.694, 1.042, 0.136],
    [4.028, 1.031, 0.085],
    [4.133, 1.205, 0.126],
    [4.234, 1.263, 0.093],
    [4.38, 0.669, 0.245],
  ])
    k.box(x, y, 0, size, h, size, y < 0.4 ? base : cap)
  k.cyl(x, 4.551, 0, 0.193, 0.326, 0.124, stone)
  k.ball(x, 4.91, 0, 0.363, 0.363, 0.363, stone)
}

function ring(k: Kit, x: number, y: number, r: number, n: number) {
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      b = (2 * Math.PI * (j + 1)) / n
    k.rod(
      x + r * Math.cos(a),
      y + r * Math.sin(a),
      0.12,
      x + r * Math.cos(b),
      y + r * Math.sin(b),
      0.12,
      0.022,
      iron,
      6
    )
  }
}

function mainGate(k: Kit) {
  // Retain the existing fence and its collision line. The low horizontal
  // rail doubles as the waist of the two closed leaves.
  for (const s of sides) {
    pier(k, s * 2.176)
    for (const x of [0.042, 1.682]) k.box(s * x, 1.617, 0.069, 0.077, 3.178, 0.093, iron)
    for (const y of [0.212, 0.498, 1.37, 2.5, 2.88]) k.box(s * 0.859, y, 0.081, 1.686, 0.064, 0.087, iron)
    for (let i = 1; i <= 9; i++) {
      const x = s * (0.047 + i * 0.163)
      k.box(x, 1.54, 0.072, 0.027, 2.86, 0.036, iron)
      k.cyl(x, 3.018, 0.074, 0.001, 0.047, 0.166, iron, 5)
    }
    for (let i = 0; i < 5; i++) ring(k, s * (0.207 + i * 0.324), 2.69, 0.148, 10)
    // Graduated scrolls rising from each hinge to the Catherine wheel.
    for (const [u, y, r] of [
      [1.466, 3.18, 0.185],
      [1.004, 3.35, 0.298],
      [0.603, 3.68, 0.164],
    ]) {
      ring(k, s * u, y, r, 14)
    }
    k.rod(s * 1.697, 3.198, 0.12, s * 0.29, 3.999, 0.12, 0.031, iron)
    k.box(s * 0.064, 1.461, 0.137, 0.117, 0.236, 0.047, iron)
  }
  ring(k, 0, 3.719, 0.438, 24)
  for (let i = 0; i < 10; i++) {
    const t = (Math.PI * i) / 5
    k.rod(0, 3.719, 0.12, Math.cos(t) * 0.459, 3.719 + Math.sin(t) * 0.459, 0.12, 0.019, iron, 6)
  }
  k.cyl(0, 3.719, 0.125, 0.105, 0.105, 0.071, iron, 12, Math.PI / 2)
}

function screen(k: Kit) {
  // The two surveyed fences meet at the end of footway w157588947.
  const south = city.walls.find((f) => f.id === 'w157588990')!.points,
    north = city.walls.find((f) => f.id === 'w580264550')!.points
  const centre = north[0],
    yaw = yawOf(south[3], north[2])
  k.at(centre[0], 0, centre[1], yaw, () => mainGate(k))
  for (const [a, b] of [
    [south[3], south[4]],
    [north[1], north[2]],
  ]) {
    const w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 0.223, 0, w, 0.461, 0.385, brick)
      k.box(0, 0.496, 0, w, 0.112, 0.468, cap)
      for (const y of [0.66, 2.123]) k.box(0, y, 0.043, w, 0.054, 0.083, iron)
      const count = Math.ceil(w / 0.42) * 3
      for (let i = 0; i < count; i++) {
        const x = (i / count - 0.5) * w
        k.box(x, 1.408, 0.043, 0.03, 1.751, 0.032, iron)
        k.cyl(x, 2.334, 0.043, 0.001, 0.046, 0.176, iron, 5)
      }
    })
  }
}

function lodge(k: Kit) {
  k.box(0, 1.311, 0.076, 1.806, 2.623, 0.099, 'wood:#493126')
  for (const s of sides) {
    k.box(s * 0.447, 1.682, 0.145, 0.674, 1.477, 0.041, 'glass:#99a69f')
    k.box(s * 0.447, 0.492, 0.151, 0.684, 0.584, 0.051, 'wood:#634737')
    k.box(s * 0.448, 1.68, 0.177, 0.039, 1.534, 0.038, 'wood:#492f25')
    for (const y of [1.409, 1.946]) k.box(s * 0.447, y, 0.173, 0.715, 0.039, 0.04, 'wood:#492f25')
    k.rod(s * 0.095, 0.992, 0.224, s * 0.095, 1.329, 0.224, 0.022, brass)
    k.box(s * 1.063, 1.425, 0.119, 0.325, 2.85, 0.287, stone)
    k.box(s * 1.063, 0.183, 0.14, 0.417, 0.378, 0.32, base)
    k.box(s * 1.063, 2.652, 0.149, 0.404, 0.142, 0.343, cap)
  }
  k.box(0, 2.921, 0.115, 2.508, 0.463, 0.323, stone)
  k.box(0, 3.217, 0.136, 2.743, 0.151, 0.461, cap)
  k.sign(0, 2.924, 0.286, 1.993, 0.243, 'PORTERS’ LODGE', '#342922', '#ead8a9', 0, {
    font: 'Georgia',
    tracking: 0.048,
  })
}

export default {
  id: 'w157588854',
  name: 'St Catharine’s College',
  aliases: ['St Catharine’s', 'St Catharine’s College Porters’ Lodge', 'Catz'],
  view: [9.11, 111.39, -8.33, 122.54, 4.64],
  wall: brick,
  roof: 'slate:#af795c',
  facade(_k, { yaw }) {
    return Math.sin(yaw) > 0.88 || Math.cos(yaw) < -0.88
  },
  extra(k, f, h) {
    // Cross the survey splits either side of the door on one datum. The
    // inbound path w157588945 turns south to the third survey vertex.
    function range(a: Vec2, b: Vec2, n: number, entrance = false) {
      const w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        for (const [y, height, d] of [
          [0.18, 0.389, 0.131],
          [3.791, 0.142, 0.17],
          [h - 0.368, 0.257, 0.201],
          [h - 0.106, 0.184, 0.358],
        ]) {
          k.box(0, y, 0.046, w + 0.064, height, d, y === 0.18 ? base : stone)
        }
        for (let j = 0; j < n; j++) {
          const x = w * ((j + 0.5) / n - 0.5)
          if (!entrance || j !== 2) sash(k, x, 1.968, 1.345, 2.036, 0, 3)
          sash(k, x, 5.636, 1.352, 2.064, 0, 3)
          sash(k, x, 8.935, 1.352, 1.552, 0, 3)
        }
        if (entrance) {
          k.at(length(a, f.points[2]) - w / 2, 0, 0.022, 0, () => lodge(k))
          drain(k, -w / 2 + 0.271, h)
        }
      })
    }
    range(f.points[6], f.points[5], 3)
    range(f.points[5], f.points[4], 1)
    range(f.points[3], f.points[0], 5, true)
    screen(k)
  },
} satisfies BuildingDetail
