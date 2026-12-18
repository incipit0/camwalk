import type { Feature, Vec2 } from '../geo'
import type { Kit } from './kit'
import { yawOf } from './streetPlan'
import { boundaryBoards } from './WestPaving'

// Gate centres are surveyed vertices. The widths, ironwork and colours are
// estimates. Keep the leaves closed on the original continuous collider.
const iron = 'metal:#303636'
const stone = 'portland:#c9bca3'
const trim = 'portland:#dfd2b8'
const sides = [-1, 1]

function railings(k: Kit, width: number) {
  k.box(0, 0.08, 0, width, 0.19, 0.27, stone)
  k.box(0, 0.197, 0, width, 0.059, 0.31, trim)
  for (const y of [0.34, 1.41, 1.52]) k.box(0, y, 0, width, 0.037, 0.06, iron)
  const n = Math.ceil(width / 0.156)
  for (let i = 0; i < n; i++) {
    const x = width * ((i + 0.5) / n - 0.5)
    k.box(x, 0.908, 0, 0.024, 1.391, 0.024, iron)
    k.cyl(x, 1.647, 0, 0.002, 0.037, 0.126, iron, 5)
  }
}

// Pair of stone gateways in Peterhouse's First Court screen.
// https://historicengland.org.uk/listing/the-list/list-entry/1125514
function peterhouse(k: Kit) {
  const spring = 2.16
  const radius = 0.81
  for (const s of sides) {
    k.box(s * 1.21, 1.55, 0, 0.8, 3.16, 0.52, stone)
    k.box(s * 1.31, 1.57, 0, 0.45, 2.72, 0.73, trim)
    for (const [y, w, h] of [
      [0.131, 0.65, 0.298],
      [0.318, 0.565, 0.08],
      [0.402, 0.503, 0.089],
      [2.852, 0.49, 0.068],
      [2.938, 0.579, 0.116],
      [3.04, 0.667, 0.093],
    ])
      k.box(s * 1.31, y, 0, w, h, w + 0.321, trim)
    k.box(s * 0.881, spring / 2, 0, 0.148, spring, 0.591, trim)
    k.box(s * 0.909, spring, 0, 0.253, 0.087, 0.64, trim)
    k.box(s * 0.028, 1.106, 0, 0.05, 2.126, 0.08, iron)
  }
  // Fill the space between the arch and the lintel on both faces.
  const count = 16
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * i) / count
    const b = (Math.PI * (i + 1)) / count
    const x = radius * Math.cos(a),
      y = spring + radius * Math.sin(a)
    const u = radius * Math.cos(b),
      v = spring + radius * Math.sin(b)
    for (const z of [-0.26, 0.26]) {
      k.tri([x, y, z], [u, v, z], [x, 3.12, z], stone)
      k.tri([x, 3.12, z], [u, v, z], [u, 3.12, z], stone)
    }
    const t = (a + b) / 2
    k.box(0.88 * Math.cos(t), spring + 0.88 * Math.sin(t), 0, 0.166, 0.19, 0.599, trim, 0, 0, t)
  }
  k.box(0, 3.019, 0, 0.205, 0.219, 0.692, trim)
  k.box(0, 3.241, 0, 3.239, 0.326, 0.697, stone)
  for (const y of [3.106, 3.391, 3.473]) k.box(0, y, 0, 3.481, 0.079, 0.94, trim)
  for (const s of sides) {
    const z = s * 0.362
    k.tri([-1.65, 3.49, z], [1.65, 3.49, z], [0, 4.039, z], stone)
    k.box(s * 0.861, 3.788, 0, 1.868, 0.143, 1, trim, 0, 0, -s * Math.atan(1 / 3))
    for (let i = 1; i <= 6; i++) {
      const x = s * i * 0.129
      const h = spring - 0.06 + Math.sqrt(radius * radius - x * x)
      k.box(x, 0.06 + h / 2, 0, 0.029, h, 0.029, iron)
    }
    for (const y of [0.303, 1.775]) scroll(k, s * 0.395, y, s, 0.224)
  }
  for (const y of [0.117, 0.507, 1.562, 1.98, spring]) k.box(0, y, 0, 1.62, 0.048, 0.07, iron)
}

// A diminishing coil in the plane of the bars.
function scroll(k: Kit, x: number, y: number, side: number, r: number) {
  let a = x,
    b = y + r
  for (let i = 1; i <= 14; i++) {
    const t = (i * Math.PI) / 6
    const d = r * (1 - i / 17)
    const u = x + side * d * Math.sin(t),
      v = y + d * Math.cos(t)
    k.rod(a, b, 0, u, v, 0, 0.016, iron, 6)
    a = u
    b = v
  }
}

// Trinity Lane end of Clare's forecourt. The measured single leaf is 1.12 m.
// https://historicengland.org.uk/listing/the-list/list-entry/1000617
// https://www.accessable.co.uk/clare-college/old-court/access-guides/clare-college-old-court
function clare(k: Kit) {
  for (const s of sides) {
    const x = s * 1.487
    k.box(x, 0.176, 0, 0.839, 0.393, 0.839, stone)
    k.box(x, 0.39, 0, 0.786, 0.087, 0.786, trim)
    k.box(x, 1.62, 0, 0.683, 2.404, 0.683, stone)
    for (let j = 0; j < 8; j++) k.box(x, 0.583 + j * 0.296, 0, 0.734, 0.273, 0.734, trim)
    for (const [y, w, h] of [
      [2.831, 0.779, 0.1],
      [2.939, 0.859, 0.12],
      [3.026, 0.944, 0.072],
    ])
      k.box(x, y, 0, w, h, w, trim)
    // Pedestal, flared body and lid of the stone vase.
    k.box(x, 3.12, 0, 0.477, 0.133, 0.477, stone)
    k.cyl(x, 3.274, 0, 0.109, 0.196, 0.182, trim)
    k.cyl(x, 3.481, 0, 0.283, 0.109, 0.247, stone)
    k.cyl(x, 3.691, 0, 0.172, 0.283, 0.189, trim)
    k.cyl(x, 3.802, 0, 0.211, 0.211, 0.069, stone)
    k.ball(x, 3.853, 0, 0.166, 0.103, 0.166, trim)
    k.ball(x, 3.995, 0, 0.064, 0.088, 0.064, stone)
    for (const u of [0.031, 1.077]) k.box(s * u, 1.229, 0, 0.055, 2.33, 0.086, iron)
    for (let j = 1; j <= 7; j++) k.box(s * j * 0.137, 1.21, 0, 0.026, 2.295, 0.028, iron)
    for (const y of [0.103, 0.547, 1.13, 1.266, 2.174, 2.353]) k.box(s * 0.568, y, 0, 1.101, 0.049, 0.073, iron)
    // Raised, symmetrical iron overthrow spanning the two leaves.
    for (const u of [0.304, 0.814]) scroll(k, s * u, 0.315, s, 0.214)
    scroll(k, s * 0.406, 2.776, -s, 0.363)
    scroll(k, s * 0.892, 2.588, s, 0.191)
    k.rod(s * 1.12, 2.789, 0, 0, 3.248, 0, 0.025, iron)
    k.rod(s * 0.979, 2.384, 0, s * 0.255, 3.132, 0, 0.017, iron)
  }
  k.rod(0, 2.328, 0, 0, 3.371, 0, 0.029, iron)
  k.ball(0, 3.396, 0, 0.062, 0.081, 0.062, iron)
}

// Main drive and freestanding lodge on the Harvey Court plan. Gate design
// estimated from the drive width and the existing West Road boundary.
// https://www.cai.cam.ac.uk/discover/visiting-caius/harvey-court-site-map
function harvey(k: Kit) {
  for (const s of sides) {
    k.box(s * 2.548, 0.833, 0, 0.193, 1.738, 0.205, iron)
    k.box(s * 2.548, 1.743, 0, 0.222, 0.086, 0.225, iron)
    for (const u of [0.054, 2.383]) k.box(s * u, 0.84, 0, 0.08, 1.427, 0.089, iron)
    for (const y of [0.187, 1.365, 1.516]) k.box(s * 1.225, y, 0, 2.41, 0.072, 0.087, iron)
    for (let j = 1; j < 16; j++) k.box(s * (0.058 + 0.145 * j), 0.847, 0, 0.032, 1.33, 0.034, iron)
    k.rod(s * 2.382, 0.183, -0.031, s * 0.063, 1.372, -0.031, 0.025, iron)
  }
}

type Screen = { centres: Vec2[]; half: number; gate: (k: Kit) => void }
const screens: Record<string, Screen> = {
  w104344510: { centres: [[-103.86, -125.98]], half: 1.5, gate: clare }, // n1490410954
  w157556353: {
    centres: [
      [89.03, 318.68],
      [101.29, 334.55],
    ],
    half: 1.565,
    gate: peterhouse,
  },
  w137041095: { centres: [[-493.46, 134.46]], half: 2.55, gate: harvey }, // n1503333247
}

// Cut only the two spans touching each surveyed entrance. Draw the gate
// once, on the outgoing span, bisecting the angle at the wall vertex.
export function collegeGateSpan(k: Kit, wall: Feature, a: Vec2, b: Vec2, w: number, yaw: number) {
  const screen = screens[wall.id]
  if (!screen) return false
  const at = (p: Vec2) => screen.centres.some(([x, z]) => x === p[0] && z === p[1])
  const start = at(a) ? screen.half : 0
  const end = at(b) ? screen.half : 0
  if (!start && !end) return false
  if (start) {
    const previous = wall.points[wall.points.indexOf(a) - 1]
    k.at(a[0], 0, a[1], (yawOf(previous, a) + yaw) / 2, () => screen.gate(k))
  }
  const span = w - start - end
  const mid = start + span / 2
  k.at(a[0] + mid * Math.cos(yaw), 0, a[1] - mid * Math.sin(yaw), yaw, () => {
    if (screen.gate === harvey) boundaryBoards(k, span)
    else railings(k, span)
  })
  return true
}
