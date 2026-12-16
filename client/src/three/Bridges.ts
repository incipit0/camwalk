import { raised, stoneBridge, deck, bridgeSection } from './CitySurface'
import { type Feature, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { bridges, length, roadWidth, yawOf } from './streetPlan'
import { coursing, surfaceCover } from './Stonework'

export { punt } from './punt'

const sides = [-1, 1]
const coping = '#d8cbb2',
  stone = 'stone:#fffef7',
  base = 'stone:#d7d1c9'

function span(k: Kit, from: Vec2, to: Vec2, paint: (width: number) => void) {
  k.at((from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2, yawOf(from, to), () => paint(length(from, to)))
}

// Parapets of the level crossings.
function parapet(k: Kit, span: number, z: number, name: string) {
  if (name === 'Trinity Bridge') {
    // James Essex's 1765 bridge has a solid ashlar parapet.
    // https://historicengland.org.uk/listing/the-list/list-entry/1331804
    k.box(0, 0.509, z, span, 1.104, 0.37, 'stone:#958978')
    k.box(0, 0.091, z, span, 0.208, 0.453, base)
    for (let i = 0; i < 3; i++) {
      const n = 18 + (i % 2),
        w = span / n
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * w - span / 2
        k.box(
          x,
          0.327 + i * 0.253,
          z,
          w - 0.008,
          0.245,
          0.393,
          ['portland:#b7b3a9', 'portland:#bcbaab', 'portland:#b5ae9d', 'portland:#bbb2a6'][
            (5 * i + 3 * j + Math.floor(j * 0.45)) % 4
          ]
        )
      }
    }
    k.box(0, 0.989, z, span, 0.063, 0.427, 'portland:#d4c6af')
    for (let i = 0; i < 16; i++)
      k.box(((i - 7.5) * span) / 16, 1.083, z, span / 16 - 0.009, 0.118, 0.489, 'stone:#958f85')
    return
  }
  const clare = name === 'Clare Bridge'
  const bays = clare ? 7 : 5
  const pitch = (span - 0.53) / bays
  const normal = Math.sign(z)
  const trim = coping
  k.box(0, 0.07, z, span, 0.29, 0.35, base)
  k.box(0, 0.219, z, span, 0.07, 0.4, trim)
  k.box(0, 0.964, z, span, 0.19, 0.32, stone)
  k.box(0, 1.087, z, span + 0.08, 0.105, 0.421, trim)
  for (let i = 0; i <= bays; i++) {
    const x = (i - bays / 2) * pitch
    k.box(x, 0.54, z, 0.56, 1.15, 0.48, stone)
    k.box(x, 1.14, z, 0.66, 0.14, 0.56, trim)
    k.box(x, 0.14, z, 0.66, 0.29, 0.53, base)
    k.box(x, 0.63, z - normal * 0.246, 0.36, 0.57, 0.026, base)
    if (clare) {
      k.cyl(x, 1.28, z, 0.16, 0.21, 0.15, trim, 10)
      k.ball(x, 1.54, z, 0.233, 0.233, 0.233, stone)
    }
    if (i === bays) break
    const open = pitch - 0.56
    const count = Math.round(open / 0.376)
    for (let j = 0; j < count; j++) {
      const u = x + 0.28 + ((j + 0.5) * open) / count
      k.cyl(u, 0.35, z, 0.132, 0.085, 0.197, trim, 8)
      k.cyl(u, 0.574, z, 0.057, 0.132, 0.255, trim, 8)
      k.cyl(u, 0.79, z, 0.114, 0.057, 0.184, trim, 8)
    }
  }
}

// The east landing has worn tarmac with three iron covers. The low
// rail beside the cobbled slip is already traced in w165737342.
// https://www.geograph.org.uk/photo/5157196 and /photo/7790495
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf
function garretLanding(k: Kit, end: Vec2) {
  const approach = yawOf(end, [-211.01, -225.82])
  const iron = 'metal:#353d3e'
  k.at(end[0], 0, end[1], approach, () => {
    // Carry bitumen all the way to the red brick plinth. The buried
    // kerb returns to the lane only beyond the library.
    coursing(
      k,
      [
        [0, 0],
        [1.869, 0],
        [2.02, 0],
        [12, 0],
        [20.74, 0],
      ],
      (a, b, strip, i) => {
        const edge = [2.94, 2.94, 4.517, 4.232, 3.987]
        strip(1.923, edge[i], 0.054, 'asphalt:#a8a493', 0.055, 1.923, edge[i + 1])
        if (i < 3) strip(-1.851, 1.925, 0.013, 'asphalt:#999a94', 0.054)
      }
    )
    // The road meets the bridge on a skew. An expansion plate carries
    // the full width through the joint without an uncovered corner.
    k.box(0.008, 0.044, 0, 0.203, 0.025, 3.835, 'metal:#9c9e99', 0, -0.032)
    k.box(0.005, 0.058, 0, 0.022, 0.007, 3.836, '#464741', 0, -0.032)
    for (let i = -5; i <= 5; i++)
      for (const u of [-0.071, 0.071]) k.cyl(u - i * 0.011, 0.06, i * 0.338, 0.012, 0.012, 0.007, iron, 6)
    for (const [x, v, w, d] of [
      [1.82, -0.19, 0.526, 0.422],
      [5.54, 0.819, 0.368, 0.612],
      [6.09, -1.041, 0.307, 0.313],
    ])
      surfaceCover(k, x, v, 0.034 + v * 0.01085, 0, w, d)
    // Low mottled setts from the boat landing merge into the
    // narrower verge by the brewery. Leave the lane level for walking.
    coursing(
      k,
      [
        [-1, 0],
        [3.68, 0],
        [6.67, 0],
        [14.28, 0],
        [19.7, 0],
      ],
      (a, b, strip, i) => {
        const offset = [4.36, 3.953, 3.751, 3.968, 3.956]
        strip(-1.965, -2.46, 0.029, 'wornFlags:#a39f8c', 0.029, -1.965, -2.46, 0.797)
        strip(-2.46, -offset[i], 0.027, 'cobble:#969a80', 0.027, -2.46, -offset[i + 1], 1.561)
        strip(
          -offset[i] + 0.297,
          -offset[i],
          0.028,
          'cobble:#858866',
          0.028,
          -offset[i + 1] + 0.297,
          -offset[i + 1],
          1.561
        )
      }
    )
    // Slab caps and collars below the existing two-bar railing.
    for (let i = 0; i < 19; i++) k.box((i + 0.5) * 1.14, 0.14, -1.933, 1.127, 0.022, 0.211, 'stone:#b2aa95')
    for (let i = 0; i < 10; i++) {
      const u = i * 2.175
      k.box(u, 0.163, -1.929, 0.191, 0.032, 0.19, iron)
      for (const y of [0.438, 0.903])
        k.cyl(u, y, -1.929, 0.061, 0.061, 0.194, 'metal:#5a5144', 10, 0, 0, Math.PI / 2)
    }
    // A short return connects the balustrade to the Jerwood corner.
    for (const v of [1.94, 2.84]) k.cyl(1.834, 0.524, v, 0.039, 0.059, 0.956, iron)
    for (const y of [0.442, 0.906]) {
      k.rod(0, y, 1.903, 1.834, y, 1.94, 0.025, iron)
      k.rod(1.834, y, 1.94, 1.834, y, 2.84, 0.025, iron)
    }
    for (let i = 1; i < 8; i++) k.box(1.834, 0.522, 1.94 + i * 0.109, 0.021, 0.795, 0.021, iron)
  })
  // Trinity wall down to the slip. Frame the old blind opening in
  // masonry over the mapped fence, continuous with the brewery wall.
  span(k, [-232.22, -216.95], [-225.92, -220.39], (d) => {
    k.box(0, 1.526, 0, d + 0.08, 3.072, 0.361, 'stock:#bba984')
    k.box(0, 0.172, 0, d + 0.083, 0.394, 0.416, 'stock:#928a73')
    for (let i = 0; i < 7; i++) k.box(((i - 3) * d) / 7, 3.104, 0, d / 7 - 0.009, 0.115, 0.448, 'stone:#99896e')
    k.box(0.341, 1.642, 0.226, 2.302, 2.861, 0.172, 'stock:#c5aa85')
    k.box(0.341, 1.744, 0.321, 1.259, 1.619, 0.032, 'stock:#82735c')
    k.box(0.341, 1.697, 0.342, 1.181, 1.528, 0.027, 'stock:#a39171')
    k.box(0.341, 0.914, 0.346, 1.43, 0.152, 0.251, 'stone:#9c8e73')
    k.box(0.341, 2.677, 0.313, 1.54, 0.23, 0.164, 'stock:#d0b896')
  })
  // Return the wall onto the Cam bank. The rail and punt approach sit
  // under the trees, north of the slip. https://www.geograph.org.uk/photo/6299081
  k.at(-232.22, 0, -216.95, yawOf([-232.22, -216.95], [-234.64, -239.48]), () => {
    coursing(
      k,
      [
        [0, 0],
        [2.75, 0],
        [6.41, 0],
        [15.1, 0],
        [22.66, 0],
      ],
      (a, b, strip, i) => {
        const widths = [0, 6.63, 13.41, 8.19, 7.74]
        strip(0, widths[i], -0.036, 'grass:#809455', -0.036, 0, widths[i + 1])
      }
    )
    coursing(
      k,
      [
        [15.76, 3.99],
        [13.11, 3.29],
        [10.15, 1.38],
        [8.76, 1.34],
      ],
      (a, b, strip) => strip(-0.84, 0.84, -0.004, 'asphalt:#999a94')
    )
    k.box(3.42, 0.165, 0.06, 6.84, 0.512, 0.251, 'stock:#918367')
    k.box(3.42, 0.439, 0.06, 6.84, 0.055, 0.267, 'stone:#91886f')
    for (const h of [0.552, 1.285]) k.box(3.42, h, 0.06, 6.84, 0.029, 0.046, iron)
    for (let i = 0; i <= 48; i++) k.box(i * 0.1425, 0.94, 0.06, 0.019, 1.038, 0.019, iron)
  })
}

function garretHostel(k: Kit, f: Feature) {
  // Two courses per physics section maintain uninterrupted joints
  // at the crown. The fine uprights sit on a nearly flush perimeter.
  // https://www.geograph.org.uk/photo/7360795
  const { angle, point, w } = bridgeSection(f)
  const iron = 'metal:#303636'
  let course = 0
  deck(f, (a, b, c, d, y, Y) => {
    const l = length(a, d),
      tilt = Math.atan2(Y - y, l),
      span = Math.hypot(l, Y - y)
    const p: [number, number, number] = [a[0], y, a[1]],
      q: [number, number, number] = [b[0], y, b[1]],
      r: [number, number, number] = [c[0], Y, c[1]],
      s: [number, number, number] = [d[0], Y, d[1]]
    const run = course * 0.9,
      t = run + 0.9
    const flag = 'wornFlags:#d4c9ae'
    k.tri(p, q, r, flag, [
      [0, run],
      [2.39, run],
      [2.39, t],
    ])
    k.tri(p, r, s, flag, [
      [0, run],
      [2.39, t],
      [0, t],
    ])
    k.at(a[0], y, a[1], angle, () => {
      k.box(l / 2, (Y - y) / 2 - 0.136, w, span + 0.012, 0.254, w * 2 + 0.028, 'stone:#b2ad9e', 0, 0, tilt)
      for (const u of [0, 0.5]) k.box(u * l, u * (Y - y), w, 0.011, 0.003, w * 2 - 0.198, '#766f63', 0, 0, tilt)
    })
    for (const [x, z] of [a, b])
      k.at(x, y, z, angle, () => {
        const mid = (Y - y) / 2
        k.box(l / 2, mid - 0.092, 0, span + 0.011, 0.202, 0.188, base, 0, 0, tilt)
        k.box(l / 2, mid + 0.006, 0, span + 0.005, 0.015, 0.204, 'metal:#665f52', 0, 0, tilt)
        k.box(l / 2, mid + 1.072, 0, span + 0.01, 0.061, 0.106, iron, 0, 0, tilt)
        k.box(l / 2, mid + 1.109, 0, span + 0.008, 0.017, 0.116, 'metal:#807964', 0, 0, tilt)
        for (let j = 0; j < 9; j++) k.box((j * l) / 9, 0.53 + (mid * j * 2) / 9, 0, 0.021, 1.057, 0.046, iron)
      })
    course++
  })
  for (const t of [0, 1])
    for (const v of [-w, w]) {
      const [x, z] = point(t, v)
      k.at(x, 0.036, z, angle, () => {
        for (const u of [-0.073, 0.073]) k.box(u, 0.542, 0, 0.034, 1.083, 0.074, iron)
        k.box(0, 0.89, 0, 0.186, 0.073, 0.093, iron)
        k.box(0, 1.112, 0, 0.24, 0.047, 0.192, iron)
        k.box(0, 1.137, 0, 0.249, 0.013, 0.198, 'metal:#847d6d')
      })
    }
  garretLanding(k, point(1, 0))
}
function crossing(k: Kit, f: Feature) {
  const a = f.points[0],
    b = f.points[f.points.length - 1]
  // Its tangent trusses and sloped planks are rendered together in QueensBridge.
  if (f.tags.name === 'Mathematical Bridge') return
  if (f.tags.name === 'Garret Hostel Lane Bridge') return garretHostel(k, f)
  if (raised(f)) return stoneBridge(k, f)
  const { name } = f.tags
  span(k, a, b, (len) => {
    const width = roadWidth(f)
    if (name) {
      for (const s of sides) parapet(k, len, (s * width) / 2, name)
    }
  })
}

export function riverside(k: Kit): void {
  for (const f of bridges) if (f.tags.name) crossing(k, f)
}
