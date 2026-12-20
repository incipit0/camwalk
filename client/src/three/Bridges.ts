import { deck } from './CitySurface'
import { bankApron, raised, deckSteps, bridgeSection } from './bridgeProfile'
import { type Feature, type Vec2 } from '../geo'
import { absolute, type Kit } from './kit'
import { bridges, length, yawOf } from './streetPlan'
import { coursing, surfaceCover } from './Stonework'
import { silverFacing } from './SilverVault'
import { hostelSlip } from './causeway'
import { causewayRails } from './terrainRails'

const sides = [-1, 1]
const coping = '#d8cbb2',
  stone = 'stone:#fffef7',
  base = 'stone:#d7d1c9'

function span(k: Kit, from: Vec2, to: Vec2, paint: (width: number) => void) {
  k.at((from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2, yawOf(from, to), () => paint(length(from, to)))
}

// Close the abutments even where the OSM shoreline cuts obliquely
// across the road. The water-stained bottom course projects a little
// beyond the river wall. The cap dies into the underside of the span.
function abutments(k: Kit, f: Feature) {
  const { point, w, soffit, angle } = bridgeSection(f)
  for (const t of [0, 1]) {
    const [x, z] = point(t, 0)
    const y = soffit(t)
    k.at(x, 0, z, t ? angle + Math.PI : angle, () => {
      k.box(-0.241, -0.034, 0, 0.702, 0.314, w * 2 + 0.168, 'stone:#707561')
      if (y > 0.3) {
        k.box(-0.269, y / 2, 0, 0.64, y, w * 2 + 0.086, 'stone:#aea493')
        k.box(-0.25, y - 0.047, 0, 0.688, 0.231, w * 2 + 0.137, 'stone:#c2b799')
      } else {
        k.box(-0.269, 0.143, 0, 0.64, 0.156, w * 2 + 0.086, 'stone:#9b9b81')
      }
    })
  }
  const apron = bankApron(f)
  if (!apron) return
  const { a, b, c, d, y, end } = apron
  const garret = f.id === 'w143623493'
  const surface = garret ? 'wornFlags:#a39f8c' : 'asphalt:#686762'
  k.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], end, c[1]], surface)
  k.tri([a[0], y, a[1]], [c[0], end, c[1]], [d[0], end, d[1]], surface)
  // Retaining walls below the road. Carry the balustrade onto the dry
  // bank so neither the paving nor the player can hang over the water.
  const l = length(a, d),
    rise = end - y,
    tilt = Math.atan2(rise, l),
    run = Math.hypot(rise, l)
  for (const [x, z] of [a, b]) {
    k.at(x, y, z, angle, () => {
      k.box(l / 2, rise / 2 - 1.41, 0, run + 0.01, 2.8, 0.23, base, 0, 0, tilt)
      if (garret) {
        const iron = 'metal:#303636'
        k.box(l / 2, rise / 2 + 1.072, 0, run, 0.061, 0.106, iron, 0, 0, tilt)
        for (let i = 0; i < 13; i++) {
          const t = i / 13
          k.box(l * t, 0.53 + rise * t, 0, i ? 0.021 : 0.064, 1.077, 0.056, iron)
        }
      } else {
        k.box(l / 2, rise / 2 + 0.51, 0, run, 1.13, 0.386, 'portland:#bbb2a6', 0, 0, tilt)
        k.box(l / 2, rise / 2 + 1.083, 0, run, 0.118, 0.489, 'stone:#958f85', 0, 0, tilt)
      }
    })
  }
}

// The sixteen stone balls stand on plumb piers. Short balusters follow
// the varying deck instead of leaning with each section of coping.
function clarePiers(k: Kit, f: Feature) {
  const { point, angle, height, w } = bridgeSection(f)
  const len = length(f.points[0], f.points.at(-1)!)
  const bays = 7
  const pitch = (len - 0.53) / bays
  for (const side of sides) {
    for (let i = 0; i <= bays; i++) {
      const t = (0.265 + i * pitch) / len
      const [x, z] = point(t, side * w)
      k.at(x, height(t), z, angle, () => {
        k.box(0, 0.54, 0, 0.56, 1.15, 0.48, stone)
        k.box(0, 1.14, 0, 0.66, 0.14, 0.56, coping)
        k.box(0, 0.14, 0, 0.66, 0.29, 0.53, base)
        k.box(0, 0.63, -side * 0.246, 0.36, 0.57, 0.026, base)
        k.cyl(0, 1.28, 0, 0.16, 0.21, 0.15, coping, 10)
        k.ball(0, 1.54, 0, 0.233, 0.233, 0.233, stone)
      })
      if (i === bays) break
      const open = pitch - 0.56
      const count = Math.round(open / 0.376)
      for (let j = 0; j < count; j++) {
        const u = t + (0.28 + ((j + 0.5) * open) / count) / len
        const [x, z] = point(u, side * w)
        const y = height(u)
        k.cyl(x, y + 0.35, z, 0.132, 0.085, 0.197, coping, 8)
        k.cyl(x, y + 0.574, z, 0.057, 0.132, 0.255, coping, 8)
        k.cyl(x, y + 0.79, z, 0.114, 0.057, 0.184, coping, 8)
      }
    }
  }
}

function stoneBridge(k: Kit, f: Feature) {
  const { angle, point, w, height, soffit } = bridgeSection(f)
  const silver = f.id === 'w13488289',
    trinity = f.id === 'w166155996',
    clare = f.id === 'w25757308'
  const ashlar = 'stone:#eddfc8'
  // The Jan 2017 Trinity College panorama towards New Court shows darker
  // asphalt across the bridge than on the footpath along the avenue.
  const paving = trinity ? 'asphalt:#686762' : 'pavement:#ddcdb8'
  deck(f, (a, b, c, d, y, Y, t, u) => {
    const approach = t < 0 || u > 1
    const bottom = approach ? -0.12 : soffit(t),
      end = approach ? -0.12 : soffit(u)
    // Close the full width beneath the roadway. Each stone face runs
    // from the precisely sampled arch up to the thinner paving slab.
    k.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], paving)
    k.tri([a[0], y, a[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], paving)
    if (!approach && !silver) {
      k.tri([a[0], bottom, a[1]], [c[0], end, c[1]], [b[0], bottom, b[1]], base)
      k.tri([a[0], bottom, a[1]], [d[0], end, d[1]], [c[0], end, c[1]], base)
    }
    const dx = length(a, d)
    const tilt = Math.atan2(Y - y, dx)
    const l = Math.hypot(dx, Y - y)
    const i = Math.round(t * deckSteps)
    for (const side of sides) {
      const [x, z] = side < 0 ? a : b
      k.at(x, 0, z, angle, () => {
        // SouthPaving supplies the balustrade. SilverVault closes the
        // underside with the same arch chords as the punt clearance test.
        if (silver) return silverFacing(k, i, side, dx, y, Y, bottom, end)
        const left: [number, number, number] = [0, bottom, 0],
          right: [number, number, number] = [dx, end, 0],
          above: [number, number, number] = [0, y, 0],
          next: [number, number, number] = [dx, Y, 0]
        k.tri(left, side < 0 ? next : right, side < 0 ? right : next, base)
        k.tri(left, side < 0 ? above : next, side < 0 ? next : above, base)
        const rail = (offset: number, h: number, w: number, tint: string, joint = 0.01) =>
          k.box(dx / 2, (y + Y) / 2 + offset, 0, l + joint, h, w, tint, 0, 0, tilt)
        rail(-0.078, 0.193, 0.424, ashlar)
        if (approach) return
        const key = i === 9 || i === 10
        // Measure the arch band vertically. A box tilted to follow
        // the arch otherwise projects below the clear opening near
        // the banks. Recess the underside 2 mm behind the arch face.
        const archTilt = Math.atan2(end - bottom, dx)
        const size = Math.min(key ? 0.39 : 0.284, y - bottom - 0.02, Y - end - 0.02)
        k.box(
          dx / 2,
          (bottom + end + size) / 2 + 0.002,
          0,
          Math.hypot(dx, end - bottom) - 0.012,
          size * Math.cos(archTilt),
          key ? 0.48 : 0.36,
          key ? ashlar : i % 2 ? 'portland:#c4b49e' : 'portland:#d7c7af',
          0,
          0,
          archTilt
        )
        if (trinity) {
          // James Essex's 1765 bridge has a solid ashlar parapet.
          // https://historicengland.org.uk/listing/the-list/list-entry/1331804
          rail(0.509, 1.104, 0.37, 'stone:#958978')
          rail(0.091, 0.208, 0.453, base)
          const blocks = ['portland:#b7b3a9', 'portland:#bcbaab', 'portland:#b5ae9d', 'portland:#bbb2a6']
          for (let j = 0; j < 3; j++)
            rail(0.327 + j * 0.253, 0.245, 0.393, blocks[(5 * j + 3 * i + Math.floor(i * 0.45)) % 4], -0.008)
          rail(0.989, 0.063, 0.427, 'portland:#d4c6af')
          rail(1.083, 0.118, 0.489, 'stone:#958f85', -0.009)
        } else if (clare) {
          rail(0.07, 0.29, 0.35, base)
          rail(0.219, 0.07, 0.4, coping)
          rail(0.964, 0.19, 0.32, stone)
          rail(1.087, 0.105, 0.421, coping)
        } else {
          rail(0.115, 0.21, 0.36, ashlar)
          rail(0.92, 0.19, 0.34, ashlar)
          rail(1.055, 0.087, 0.424, '#ebdfc5')
          k.box(0, y + 0.55, 0, 0.175, 1.065, 0.31, ashlar)
          for (const v of [0.11, 0.89]) {
            const rise = y + (Y - y) * v
            k.rod(dx * v, rise + 0.48, 0, dx * 0.5, (y + Y) * 0.5 + 0.89, 0, 0.077, ashlar, 8)
            k.box(dx * v, rise + 0.343, 0, 0.09, 0.32, 0.215, ashlar)
          }
        }
      })
    }
  })
  if (clare) return clarePiers(k, f)
  for (const v of sides)
    for (const t of [0, 1]) {
      const [x, z] = point(t, v * w)
      const y = height(t)
      k.box(x, y + 0.594, z, 0.64, 1.29, 0.63, ashlar, 0, angle)
      k.box(x, y + 1.284, z, 0.74, 0.14, 0.72, '#e1d2b5', 0, angle)
    }
}

// The low rail beside the cobbled slip and the short return at Jerwood
// follow the landing. They cannot share Thornton's rigid foundation.
// https://www.geograph.org.uk/photo/5157196 and /photo/7790495
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf
function garretLanding(k: Kit) {
  const { start: end, angle: approach, run, offset, rails, bollards, lamp } = hostelSlip
  const iron = 'metal:#353d3e'
  const levels = [0.438, 0.903]
  for (const [a, b] of rails) causewayRails(k, a, b, iron, levels)
  for (const [x, z] of bollards) {
    k.cyl(x, 0.413, z, 0.072, 0.095, 0.827, 'stone:#7b786a', 8)
    k.cyl(x, 0.817, z, 0.075, 0.09, 0.054, iron, 8)
  }
  k.at(lamp[0], 0, lamp[1], approach, () => {
    k.cyl(0, 1.947, 0, 0.043, 0.084, 3.899, iron)
    k.cyl(0, 0.711, 0, 0.109, 0.144, 1.423, iron)
    k.cyl(0, 3.977, 0, 0.183, 0.131, 0.413, 'glass:#e8e2d4', 6)
    k.cyl(0, 4.253, 0, 0.052, 0.24, 0.175, iron, 6)
  })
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
    // Match each section of the stone base to the endpoints of its cap.
    const slab = run / 19
    for (let i = 0; i < 19; i++) {
      const x = (i + 0.5) * slab
      k.box(x, 0.065, offset, slab, 0.149, 0.176, 'stone:#a69d8c')
      k.box(x, 0.14, offset, slab - 0.013, 0.022, 0.211, 'stone:#b2aa95')
    }
    for (let i = 0; i <= 10; i++) {
      const u = (i * run) / 10
      k.box(u, 0.163, offset, 0.191, 0.032, 0.19, iron)
      k.cyl(u, 0.526, offset, 0.049, 0.071, 0.838, iron)
      k.cyl(u, 0.201, offset, 0.087, 0.088, 0.125, iron)
      for (const y of levels) {
        k.ball(u, y, offset, 0.077, 0.087, 0.077, iron)
        k.cyl(u, y, offset, 0.061, 0.061, 0.194, 'metal:#5a5144', 10, 0, 0, Math.PI / 2)
      }
    }
    // A short return connects the balustrade to the Jerwood corner.
    for (const v of [1.94, 2.84]) k.cyl(1.834, 0.524, v, 0.039, 0.059, 0.956, iron)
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
  const { angle, point, w, height } = bridgeSection(f)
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
      k.at(x, height(t), z, angle, () => {
        for (const u of [-0.073, 0.073]) k.box(u, 0.542, 0, 0.034, 1.083, 0.074, iron)
        k.box(0, 0.89, 0, 0.186, 0.073, 0.093, iron)
        k.box(0, 1.112, 0, 0.24, 0.047, 0.192, iron)
        k.box(0, 1.137, 0, 0.249, 0.013, 0.198, 'metal:#847d6d')
      })
    }
}

export function riverside(k: Kit): void {
  for (const f of bridges) {
    // The tangent trusses and sloped planks are rendered together in QueensBridge.
    if (!raised(f) || f.id === 'w148215555') continue
    const garret = f.id === 'w143623493'
    absolute(k, () => {
      abutments(k, f)
      if (garret) garretHostel(k, f)
      else stoneBridge(k, f)
    })
    if (garret) garretLanding(k)
  }
}
