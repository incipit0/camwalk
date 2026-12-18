import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { oldTicketOffice, roundel, westArms } from '../regional/stationArcade'
import { stationThreshold } from '../regional/stationSquare'
import { ivory, pale, recess, iron, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// https://www.oldticketoffice.com/
// https://historicengland.org.uk/listing/the-list/list-entry/1343683
// https://docs.planning.org.uk/20260427/179/TDSF9IDXG8F00/lumdt9f9hkoo9917.pdf#page=8
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/greater-anglia-refurbish-college-roundels-cambridge-railway
// Station Square, facing east. Count the bays from the taxi rank (north).
// The brochure, pp. 3–4, shows the four open portals and the stepped apron.
// https://s3-eu-west-1.amazonaws.com/agents-society-assets-files/7d369586fa13e4362fd1ad981868b833-1016138-one-station-square-brochure-v15.pdf#page=3
// https://www.geograph.org.uk/photo/7651182
// https://www.geograph.org.uk/photo/7915163
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/cambridge-station-175-years-old
const north: Vec2 = [1366.1, 1060],
  south: Vec2 = [1342.3, 1113.4]
const depth = 3.6
const yaw = Math.atan2(north[1] - south[1], south[0] - north[0])
const behind = ([x, z]: Vec2): Vec2 => [x - Math.sin(yaw) * depth, z - Math.cos(yaw) * depth]
const brick = 'stock:#fff0c8',
  wood = '#643a45',
  trim = '#412d2c'
const spring = 4.68

// Continuous spandrels between the arches. The upper wall is backed off
// the reveal, so the fanlight and rectangular panes share one glass line.
function arch(k: Kit, x: number, r: number, step: number) {
  type Point = [number, number, number]
  const point = (i: number, radius: number, z: number): Point => [
    x + radius * Math.cos((i * Math.PI) / 20),
    spring + radius * Math.sin((i * Math.PI) / 20),
    z,
  ]
  const corner = (s: number): Point => [x + (s * step) / 2, 8.242, 0.164]
  const finish = r + 0.179
  for (let i = 0; i < 20; i++) {
    const s = i < 10 ? 1 : -1
    k.tri([x, spring, -0.225], point(i, r, -0.225), point(i + 1, r, -0.225), 'glass:#778794')
    // Timber glazing bead, brick soffit, moulded arch and recessed joint.
    // Flat annuli replace the former string of short cylindrical rods.
    for (const [a, z, b, d, tint] of [
      [r - 0.047, -0.199, r + 0.019, -0.199, trim],
      [r, -0.234, r, 0.213, 'stock:#dbbd95'],
      [r, 0.213, r + 0.076, 0.213, ivory],
      [r + 0.076, 0.213, r + 0.096, 0.17, recess],
      [r + 0.096, 0.17, finish, 0.164, pale],
    ] as const) {
      const p = point(i, a, z),
        q = point(i + 1, a, z),
        u = point(i, b, d),
        v = point(i + 1, b, d)
      if (a === b) {
        // Unroll the vault so brick courses turn around the opening
        // without shearing or collapsing at either springing.
        const t = (i * r * Math.PI) / 20,
          next = ((i + 1) * r * Math.PI) / 20
        k.tri(p, u, q, tint, [
          [t, z],
          [t, d],
          [next, z],
        ])
        k.tri(q, u, v, tint, [
          [next, z],
          [t, d],
          [next, d],
        ])
      } else {
        k.tri(p, u, q, tint)
        k.tri(q, u, v, tint)
      }
    }
    k.tri(point(i, finish, 0.164), corner(s), point(i + 1, finish, 0.164), brick)
  }
  k.tri(corner(-1), point(10, finish, 0.164), corner(1), brick)
  for (const s of [-1, 1])
    k.tri(corner(s), [x + s * finish, spring, 0.164], [x + (s * step) / 2, spring, 0.164], brick)
  k.box(x, spring + r / 2, -0.184, 0.084, r, 0.085, wood)
}

// Shallow stage behind the public threshold. The imported wall remains
// the limit of travel. The gate line and glimpses of light are estimates.
function portal(k: Kit, x: number, step: number, r: number, bay: number) {
  const entrance = bay > 0
  k.box(x, 1.5, -depth + 0.08, step, 3.1, 0.087, '#a59b87')
  k.box(x, -0.009, -depth / 2, step, 0.036, depth + 0.09, 'stone:#b1aaa1')
  k.box(x, 2.92, -depth / 2, step, 0.086, depth, '#878377')
  k.box(x, 1.3, -3.427, 2.184, 2.648, 0.105, trim)
  k.box(x, 1.273, -3.349, 1.931, 2.475, 0.069, 'glass:#b5bdba')
  k.box(x, 2.316, -3.308, 1.908, 0.25, 0.038, '!#ead9b2')
  k.box(x, 1.167, -3.305, 1.914, 0.083, 0.031, '#bc885a')
  k.box(x, 1.56, -3.33, 0.084, 2, 0.065, iron)
  k.box(x, 2.16, -3.33, 1.87, 0.085, 0.065, iron)
  k.box(x, 2.38, -1.39, 1.4, 0.217, 0.152, iron)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.533, 2.683, -1.39, 0.033, 0.427, 0.035, iron)
    k.box(x + s * 0.31, 2.39, -1.305, 0.487, 0.027, 0.01, '!#deaa58')
    // The four openings look into one hall. Only the outermost jambs
    // return all the way to the rear wall.
    const outer = (bay === -1 && s < 0) || (bay === 2 && s > 0)
    const back = outer ? depth : 0.57
    k.box(x + s * (r - 0.06), 1.3, -back / 2, 0.12, 2.7, back, 'plaster:#ddd3b8')
    k.box(x + s * (r - 0.2), 1.29, 0.051, 0.39, 2.625, 0.131, wood)
    k.box(x + s * (r - 0.2), 1.56, 0.123, 0.253, 1.79, 0.026, 'glass:#3f4441')
    k.box(x + s * (r - 0.43), 1.29, 0.017, 0.096, 2.625, 0.224, trim)
    k.box(x + s * 0.73, 2.844, -2.24, 0.156, 0.087, 1.604, iron)
    k.box(x + s * 0.73, 2.777, -2.24, 0.12, 0.05, 1.56, '!#ffedc4')
    k.box(x + s * (r - 0.191), 0.376, 0.116, 0.237, 0.414, 0.039, '#492735')
    k.box(x + s * (r - 0.399), 1.033, 0.142, 0.027, 0.416, 0.047, 'metal:#ceb58d')
  }
  for (const i of [-1, 0, 1]) {
    const u = x + i * 0.94
    k.box(u, 0.51, -2.51, 0.24, 1.03, 0.898, iron)
    k.box(u, 1.04, -2.51, 0.255, 0.07, 0.91, 'metal:#b8b7ab')
    k.box(u, 1.077, -2.24, 0.145, 0.021, 0.155, '#e2b44b')
    k.box(u, 0.774, -2.055, 0.066, 0.046, 0.015, entrance ? '!#80db88' : '!#ec6844')
  }
  k.box(x, 2.88, 0.088, 2 * r, 0.55, 0.17, wood)
  k.box(x, 3.121, -0.112, 2 * r, 0.078, 0.462, trim)
  if (entrance) {
    k.box(x, 2.88, 0.19, 2.12, 0.323, 0.04, '#ebe9e2')
    k.box(x - 0.894, 2.88, 0.218, 0.332, 0.326, 0.023, '#d93643')
    for (const s of [-1, 1]) {
      k.box(x - 0.894, 2.88 + s * 0.044, 0.233, 0.284, 0.023, 0.009, '#fffafa')
      k.box(x - 0.894 + s * 0.022, 2.88 + s * 0.049, 0.233, 0.171, 0.024, 0.009, '#fffafa', 0, 0, -0.524)
    }
    k.sign(x - 0.08, 2.88, 0.216, 1.24, 0.312, 'Cambridge', '#ebe9e2', '#232c34', 0, {
      font: 'Arial',
      weight: 500,
      height: 0.77,
    })
  } else {
    k.cyl(x, 2.88, 0.204, 0.268, 0.268, 0.031, '#e6323a', 24, Math.PI / 2)
    k.box(x, 2.88, 0.226, 0.427, 0.093, 0.017, '#faf7f0')
  }
}

function stationFront(k: Kit, w: number) {
  const step = w / 15,
    r = step * 0.406
  // The higher entrance range steps up from the flanking wings. Heights
  // are scaled from the bay pitch, with no regional LiDAR for this site.
  k.box(0, 6.49, -0.507, w, 3.75, 0.464, brick)
  k.box(0, 8.376, -4.51, w + 0.32, 0.16, 10.34, 'slate:#777272')
  // Close both returns of the recessed shell, including the short rise
  // between the wing roof and the higher ticket hall.
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 0.112)
    k.box(x, 3.54, -depth / 2, 0.224, 7.28, depth + 0.24, brick)
    k.box(x, 7.74, -4.81, 0.224, 1.17, 9.62, brick)
  }
  k.box(0, 7.74, -9.53, w, 1.17, 0.18, brick)
  k.box(0, 8.214, 0.27, w + 0.35, 0.194, 0.83, pale)
  k.box(0, 8.316, 0.694, w + 0.43, 0.13, 0.122, iron)
  k.box(0, 7.486, 0.173, w, 0.145, 0.238, pale)
  k.box(0, 7.33, 0.164, w, 0.066, 0.19, ivory)
  k.box(0, 6.937, 0.181, w, 0.077, 0.145, pale)
  k.cyl(0, 10.015, -0.71, 0.027, 0.049, 3.21, 'metal:#c2c0b9', 8)
  k.ball(0, 11.63, -0.71, 0.063, 0.072, 0.063, pale)
  for (let j = -7; j <= 7; j++) {
    const x = j * step
    const door = j >= -1 && j <= 2
    arch(k, x, r, step)
    k.box(x, 4.548, -0.159, 2 * r, 0.312, 0.168, wood)
    k.box(x, 4.085, -0.141, 2 * r, 0.084, 0.126, trim)
    const sill = door ? 3.13 : 0.852
    k.box(
      x,
      (sill + spring) / 2,
      -0.271,
      2 * r,
      spring - sill,
      0.091,
      j < -2 ? 'glass:#627985' : 'glass:#829399'
    )
    k.box(x, (sill + spring) / 2, -0.172, 0.097, spring - sill, 0.121, wood)
    for (const s of [-1, 1]) {
      k.box(x + s * (r - 0.038), (sill + spring) / 2, -0.151, 0.074, spring - sill, 0.176, trim)
    }
    if (door) portal(k, x, step, r, j)
    else {
      k.box(x, 0.378, -0.076, 2 * r, 0.883, 0.446, brick)
      k.box(x, 0.817, -0.024, 2 * r + 0.035, 0.139, 0.492, recess)
      k.box(x, 0.918, -0.152, 2 * r, 0.069, 0.184, trim)
      // Blinds on the south range stop above the sill.
      if (j > 2)
        for (const s of [-1, 1]) {
          const low = 1.34 + 0.13 * ((j + (s > 0 ? 1 : 0)) % 3)
          k.box(
            x + s * r * 0.5,
            (low + 4.04) / 2,
            -0.213,
            r - 0.104,
            4.04 - low,
            0.018,
            j % 2 ? '#9a9489' : '#8b8b83'
          )
          k.box(x + s * r * 0.5, low, -0.202, r - 0.098, 0.038, 0.035, 'metal:#a29b90')
        }
    }
    for (let i = -3; i <= 3; i++) {
      const u = x + (i * step) / 7
      k.box(u, 7.939, 0.291, 0.153, 0.39, 0.49, pale)
      // Small round bosses occupy the frieze under the brackets.
      for (let n = 0; n < 8; n++) {
        const pt = (a: number): [number, number, number] => [
          u + 0.086 * Math.cos((a * Math.PI) / 4),
          7.13 + 0.086 * Math.sin((a * Math.PI) / 4),
          0.169,
        ]
        k.tri([u, 7.13, 0.204], pt(n), pt(n + 1), pale)
      }
      k.box(u, 7.814, 0.252, 0.158, 0.345, 0.153, pale, 0.86)
    }
  }
  // One brick pier between adjacent openings. The roundels use simplified
  // colour and shield motifs in place of the individual coats of arms.
  for (let i = 0; i <= 15; i++) {
    const end = i === 0 || i === 15,
      span = (step - 2 * r) * (end ? 0.5 : 1)
    const x = (i - 7.5) * step + (i === 0 ? span / 2 : i === 15 ? -span / 2 : 0)
    k.box(x, 2.28, -0.15, span, 4.71, 0.632, brick)
    k.box(x, 0.063, 0.106, span + 0.043, 0.196, 0.269, recess)
    k.box(x, 0.822, 0.137, span + 0.015, 0.192, 0.163, pale)
    k.box(x, spring - 0.156, 0.121, span + 0.066, 0.143, 0.256, pale)
    k.box(x, spring - 0.057, 0.15, span + 0.15, 0.062, 0.293, ivory)
    k.box(x, spring + 0.02, 0.16, span + 0.207, 0.094, 0.331, pale)
    const centre = end ? x + (i === 0 ? 0.191 : -0.191) : x
    roundel(k, centre, 6.499, 0.164, westArms[i], [0, 2, 2, 1, 1, 2, 2, 0, 1, 0, 0, 2, 3, 3, 2, 0][i])
    if (i >= 6 && i <= 10) {
      k.box(x, 1.584, 0.192, 0.195, 0.286, 0.061, '#f9f3e9')
      k.cyl(x, 1.627, 0.233, 0.068, 0.068, 0.026, '#b93b40', 12, Math.PI / 2)
      k.box(x, 1.492, 0.227, 0.167, 0.051, 0.015, '#b93b40')
    }
  }
  stationThreshold(k, w)
}

const model: BuildingDetail = {
  id: 'w5639400',
  name: 'Cambridge Railway Station',
  // Keep the established landing and face the first signed entrance (bay 9).
  view: [1334, 1076, 1352.61, 1090.26, 2.88],
  eaves: 7.18,
  roofRise: 0,
  wall: 'stock:#d8c5a3',
  // Set back only the render shell, leaving the surveyed outer wall and
  // the existing camera, collision ring and ticket-hall endpoints intact.
  shell(f) {
    return { ...f, points: f.points.map((p) => (near(p, ...north) || near(p, ...south) ? behind(p) : p)) }
  },
  facade(k, { a, b, w }) {
    if (near(a, 1386.9, 1029.8) && near(b, 1376, 1054.3)) {
      oldTicketOffice(k, w)
      return true
    }
    if (!near(a, ...behind(north)) || !near(b, ...behind(south))) return false
    k.at(0, 0, depth, 0, () => stationFront(k, w))
    return true
  },
}
export default model
