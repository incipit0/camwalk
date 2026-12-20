import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { rigid, terrain, type Kit } from '../kit'
import type { BuildingDetail } from './types'
import { arcadeFront } from '../ArcadeFront'
import { arcadeGarage, garagePoint, garageSplitter } from '../arcadePlan'

// On St Tibb's Row, the change from w41189619 to underground w27110491
// is a node on the arcade's south-east wall. Service access stays behind
// the two lowered barriers at the existing limit of the playable road.
// https://capturingcambridge.org/centre/st-tibbs-row/st-tibbs-row/
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=52.20367%2C0.12195&heading=320&pitch=0&fov=84
const { mouth, yaw, left, right } = arcadeGarage
const cos = Math.cos(yaw),
  sin = Math.sin(yaw)
const west = -3.856,
  east = 3.97
const depth = 5.28,
  skew = -0.642,
  head = 3.986
const dark = 'metal:#303435',
  grey = 'metal:#878d8c',
  sage = 'metal:#8c9c95'
const ivory = 'plaster:#e6d8c1',
  buff = 'portland:#cabc9e',
  yellow = 'marking:#f4bd2c'
const sides = [-1, 1]

// The Edwardian Norwich Union carving was moved above the service road.
// Narrow bracket shelf, a draped cartouche and a putto at either shoulder.
// https://www.theedkins.co.uk/jo/walks/sculpture.htm
// https://www.theedkins.co.uk/jo/walks/sctibbsb.jpg
function carving(k: Kit) {
  const sandstone = 'stone:#dcc29f',
    warm = 'stone:#b49875',
    worn = 'stone:#b49e73'
  k.box(0, 1.015, 0.069, 2.532, 2.034, 0.046, 'metal:#737870')
  k.box(0, -0.065, 0.262, 2.402, 0.102, 0.469, grey)
  for (const x of [-0.86, 0, 0.86]) k.box(x, -0.175, 0.189, 0.073, 0.116, 0.384, dark, -0.316)
  k.box(0, 0.048, 0.247, 2.348, 0.116, 0.336, warm)
  k.box(0, 0.126, 0.251, 2.376, 0.049, 0.362, worn)
  k.box(0, 0.596, 0.221, 0.661, 0.529, 0.223, sandstone)
  k.box(0, 0.872, 0.243, 0.749, 0.041, 0.294, sandstone)
  k.ball(0, 1.367, 0.245, 0.315, 0.537, 0.141, warm)
  k.ball(0, 1.491, 0.333, 0.195, 0.258, 0.112, sandstone)
  k.ball(0, 1.495, 0.361, 0.156, 0.212, 0.107, worn)
  k.cyl(0, 1.959, 0.248, 0.114, 0.211, 0.265, sandstone, 9)
  for (const s of sides) {
    k.rod(1.088 * s, 0.203, 0.236, 0.572 * s, 0.484, 0.243, 0.095, worn)
    k.rod(0.584 * s, 0.485, 0.243, 0.051 * s, 0.228, 0.249, 0.132, warm)
    k.ball(0.57 * s, 0.518, 0.237, 0.24, 0.156, 0.167, worn)
    k.box(0.573 * s, 0.605, 0.263, 0.476, 0.041, 0.297, sandstone)
    for (let j = 0; j <= 14; j++) {
      const a = (j * Math.PI) / 14
      k.ball(
        s * (0.203 + 0.137 * Math.cos(a) + 0.068 * Math.sin(a * 3)),
        1.225 + 0.496 * Math.cos(a),
        0.367,
        0.056,
        0.072,
        0.081,
        sandstone
      )
    }
    // Stances follow the shallow relief rather than mirroring the pose.
    const hip = 0.558 * s,
      chest = 0.592 * s
    k.ball(hip, 1.178, 0.296, 0.148, 0.176, 0.114, sandstone)
    k.ball(chest, 1.404, 0.271, 0.159, 0.253, 0.138, sandstone)
    k.ball(chest, 1.734, 0.3, 0.121, 0.146, 0.11, sandstone)
    for (let i = 0; i <= 6; i++) {
      const a = (Math.PI * i) / 6
      k.ball(chest + 0.106 * Math.cos(a), 1.773 + 0.078 * Math.sin(a), 0.314, 0.044, 0.048, 0.074, warm)
    }
    for (const t of sides) {
      const x = hip + t * 0.084,
        knee = x + t * 0.028
      k.rod(x, 1.13, 0.311, knee, 0.897, 0.35, 0.075, sandstone)
      k.rod(knee, 0.897, 0.35, x + t * 0.063, 0.671, 0.313, 0.047, sandstone)
      k.ball(x + t * 0.093, 0.651, 0.337, 0.077, 0.044, 0.097, sandstone)
    }
    k.rod(0.476 * s, 1.552, 0.271, 0.158 * s, 1.876, 0.226, 0.057, sandstone)
    const y = s < 0 ? 1.285 : 1.427
    k.rod(0.681 * s, 1.529, 0.327, 0.571 * s, y + 0.061, 0.462, 0.061, sandstone)
    k.rod(0.571 * s, y + 0.061, 0.462, 0.321 * s, y, 0.447, 0.051, sandstone)
    k.ball(0.311 * s, y, 0.447, 0.066, 0.049, 0.052, sandstone)
  }
}

function barriers(k: Kit) {
  // The raised footway outside the Hilton ends to the left of these two
  // vehicle lanes. Offset the splitter to the centre of the carriageway.
  const { u: centre, v: nose, r: half } = garageSplitter
  k.box(centre, 0.091, -0.879, half * 2, 0.189, 2.115, buff)
  k.cyl(centre, 0.091, nose, half, half, 0.189, buff, 18)
  for (const s of sides) {
    const end = s < 0 ? left : right
    const start = centre + s * 0.164
    k.box(start, 0.65, -0.075, 0.173, 0.936, 0.347, 'metal:#b5ae99')
    const run = Math.abs(end - start) - 0.087
    for (let j = 0; j < 7; j++)
      k.box(
        start + (s * (j + 0.5) * run) / 7,
        1.041,
        0.094,
        run / 7,
        0.102,
        0.061,
        j % 2 ? '#c9423b' : '#eeeae2'
      )
  }
  k.cyl(centre, 1.284, 0.153, 0.029, 0.037, 2.231, grey, 8)
  k.box(centre, 1.966, nose, 0.458, 0.643, 0.056, '#ab3833')
  k.box(centre, 1.918, 0.211, 0.412, 0.503, 0.017, '#e8e5da')
  for (let j = 0; j < 4; j++)
    k.box(centre, 2.016 - j * 0.065, 0.224, j % 2 ? 0.239 : 0.294, 0.021, 0.008, '#795752')
}

function threshold(k: Kit) {
  const run = right - left,
    c = (left + right) / 2
  // The survey rises about 16 cm inside the recess. Carry the asphalt
  // and its paint over the same triangles as the road outside the gates.
  function apron(x: number, y: number, z: number, w: number, h: number, d: number, tint: string, angle = 0) {
    if (k.scope !== 'district') return k.box(x, y, z, w, h, d, tint, 0, angle)
    const a = w / 2,
      b = d / 2
    const ring: Vec2[] = [
      [-a, -b],
      [-a, b],
      [a, b],
      [a, -b],
    ]
    k.at(x, 0, z, angle, () => terrain(k, () => k.convexGround(ring, y + h / 2, tint)))
  }
  // Recess the rendered floor, walls and soffit along the mapped tunnel.
  // Fade the lighting past the metal sill, before the underground bend.
  k.box(c + skew, head / 2, -depth + 0.021, run, head, 0.046, '#121415')
  k.box(c, head + 0.077, -depth / 2, run + 1.61, 0.156, depth + 0.096, '#393b38')
  const asphalt = ['#e4dfcf', '#c2bcaa', '#948d7f', '#716b62', '#57534a', '#433e38']
  for (let j = 0; j < 6; j++) {
    const t = (j + 0.5) / 6
    const offset = skew * t
    const z = -t * depth
    const colour = ['#908876', '#6e6a61', '#524f48', '#383935', '#272923', '#191b1a'][j]
    for (const x of [left, right])
      k.box(x + offset, head / 2, z, 0.104, head, depth / 6 + 0.024, colour, 0, Math.atan2(-skew, depth))
    apron(c + offset, -0.027, z, run + 0.148, 0.065, depth / 6, 'asphalt:' + asphalt[j])
  }
  for (const x of [left + 0.169, right - 0.169])
    for (let j = 0; j < 4; j++) {
      apron(
        x + (skew * (j + 0.5)) / 6,
        0.011,
        (-(j + 0.5) * depth) / 6,
        0.089,
        0.009,
        depth / 6 + 0.008,
        yellow,
        0.121
      )
    }
  for (const s of sides) {
    for (let j = 0; j < 4; j++)
      apron(c + 1.192 * s - 0.243 - 0.091 * j, 0.015, -1.059 - 0.746 * j, 1.943, 0.01, 0.187, yellow, s * 0.354)
    k.box(c + 1.209 * s, head - 0.039, -0.469, 0.783, 0.073, 0.326, dark)
    k.box(c + 1.209 * s, head - 0.091, -0.469, 0.721, 0.063, 0.278, '!#f9edd2')
    k.box(c + 2.163 * s, head + 0.021, 0.154, 0.056, 0.041, 0.144, dark)
    k.rod(c + 2.163 * s, head + 0.021, 0.198, c + 2.163 * s, head - 0.326, 0.198, 0.012, dark)
  }
  k.box(c, head - 0.329, 0.198, run - 0.189, 0.142, 0.099, 'metal:#efc643')
  barriers(k)
}

function staircase(k: Kit) {
  // The hotel walkway immediately beside the portal is at +1.218 m.
  const middle = -3.021
  const foot = 1.218 + k.ground(middle, 2.428) - k.ground(0, 0)
  for (const x of [-2.346, -2.129]) {
    // Return both pipes into the cladding over the concrete pier.
    const brass = 'metal:#be955d'
    k.cyl(x, 2.638, 0.226, 0.065, 0.065, 2.86, brass, 10)
    k.ball(x, 4.068, 0.226, 0.066, 0.066, 0.066, brass)
    k.rod(x, 4.068, 0.226, x, 4.068, 0.049, 0.065, brass, 10)
    k.cyl(x, 4.068, 0.113, 0.086, 0.086, 0.032, 'metal:#6d5636', 12, Math.PI / 2)
    for (const y of [1.518, 2.733, 3.867]) {
      k.cyl(x, y, 0.226, 0.081, 0.081, 0.07, 'metal:#805e38')
      k.box(x, y, 0.116, 0.072, 0.052, 0.161, dark)
    }
  }
  for (let j = 0; j < 10; j++) {
    const z = 0.322 + j * 0.234,
      y = foot + ((9 - j) * (2.82 - foot)) / 9
    k.box(middle, y, z, 1.033, 0.048, 0.237, grey)
    k.box(middle, y + 0.013, z + 0.107, 1.033, 0.029, 0.023, 'metal:#c1c4be')
    for (const s of sides) if (j % 3 === 0) k.cyl(middle + 0.5 * s, y + 0.441, z, 0.021, 0.021, 1.017, grey, 7)
  }
  for (const s of sides)
    for (const lift of [-0.064, 0.446, 0.932])
      k.rod(
        middle + s * 0.501,
        2.82 + lift,
        0.322,
        middle + s * 0.501,
        foot + lift,
        2.428,
        lift < 0 ? 0.066 : 0.024,
        grey
      )
}

export default {
  id: 'w273015950',
  name: 'Grand Arcade · St Tibb’s Row',
  view: [306.27, 37.85, 299.49, 29.99, 4.71],
  shell(b) {
    const i = b.points.findIndex(([x, z]) => x === mouth[0] && z === mouth[1])
    if (i < 0) return b
    const inset = [
      garagePoint(right, 0),
      garagePoint(right + skew, -depth),
      garagePoint(left + skew, -depth),
      garagePoint(left, 0),
    ]
    // Stop the 20 m mall roof at the rear of the two lower historic
    // elevations on St Andrew's Street. ArcadeFront supplies these bays.
    const first = b.points.findIndex(([x, z]) => x === 351.64 && z === -15.48)
    return { ...b, points: [...b.points.slice(Math.max(first, 0), i), ...inset, ...b.points.slice(i + 1)] }
  },
  facade(_k, { x, z }) {
    if (x > 343 && x < 347 && z > -29 && z < -26) return true
    // Suppress only the repeated sash windows inside the service bay.
    const u = (x - mouth[0]) * cos - (z - mouth[1]) * sin
    const v = (x - mouth[0]) * sin + (z - mouth[1]) * cos
    return u > west && u < east && v > -depth - 0.012 && v < 0.023
  },
  extra(k, b, eaves) {
    const foundation = foundationLevel(b)
    arcadeFront(k, foundation)
    // The service road is two metres below the mall's median foundation.
    // Extend only the cladding above this portal up to the existing roof.
    const level = k.ground(...mouth)
    const drop = foundation - level,
      h = eaves + drop
    function portal() {
      const mid = (east + west) / 2
      // Reinstate the full upper span and roof directly over the apron.
      k.box(mid, (h + head) / 2, -depth / 2, east - west, h - head, depth, sage)
      k.box(mid, h - 0.063, -depth / 2, east - west, 0.147, depth + 0.015, grey)
      const pitch = (east - west) / 3
      for (const s of [-1, 0, 1]) {
        k.box(mid + s * pitch, (h + head) / 2, 0.048, pitch - 0.013, h - head, 0.101, sage)
      }
      for (const s of sides)
        k.box(mid + (s * pitch) / 2, (h + head) / 2, 0.102, 0.017, h - head, 0.008, '#ded8c5')
      k.at(mid, head + 1.154, 0.102, 0, () => carving(k))
      k.box((west + left) / 2, head / 2, 0.029, left - west, head, 0.119, buff)
      k.box(left - 0.183, head / 2, 0.102, 0.364, head, 0.297, ivory)
      k.box((east + right) / 2, head / 2, 0.033, east - right, head, 0.114, grey)
      for (let i = 0; i < 6; i++)
        k.box((east + right) / 2, 0.339 + 0.664 * i, 0.095, east - right, 0.019, 0.023, dark)
      k.box(3.598, 1.628, 0.133, 0.502, 1.604, 0.085, dark)
      for (let j = 0; j < 15; j++)
        k.box(3.598, 0.912 + 0.101 * j, 0.174, 0.444, 0.054, 0.041, 'metal:#171e20', -0.52)
      threshold(k)
      staircase(k)
    }
    rigid(k, level, () => k.at(mouth[0], k.scope === 'building' ? -drop : 0, mouth[1], yaw, portal))
  },
} satisfies BuildingDetail
