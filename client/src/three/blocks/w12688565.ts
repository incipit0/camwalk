import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { gateRadius, gateDepth, spring } from './gibbsPassage'

// Fellows' Building. Tyack, fig. 6, and the restoration photographs.
// https://georgiangroup.org.uk/wp-content/uploads/2020/10/GGJ_2019_05_Tyack.pdf#page=9
// https://thomann-hanry.co.uk/projects/kings-college/
// https://commons.wikimedia.org/wiki/File:King%27s_College_-_Gibbs%27_Building.jpg
const stone = 'portland:#deceba'
const light = 'portland:#f3e6cf'
const worn = 'portland:#bbaa92'
const joint = 'portland:#8f806f'
const shade = '#453d35'
const paint = '#ede6d5'
const sides = [-1, 1]
type Point = [number, number, number]

function pediment(k: Kit, y: number, z: number, w: number, rise: number) {
  k.tri([-w / 2, y, z], [w / 2, y, z], [0, y + rise, z], stone)
  k.tri([-w / 2, y, -0.2], [0, y + rise, -0.2], [w / 2, y, -0.2], worn)
  k.box(0, y, z - 0.18, w + 0.21, 0.24, 0.83, light)
  k.box(0, y - 0.18, z - 0.19, w, 0.12, 0.69, worn)
  for (const s of sides) {
    const angle = -s * Math.atan2(rise, w / 2)
    k.box((s * w) / 4, y + rise / 2, z / 2 - 0.1, Math.hypot(w / 2, rise), 0.16, z + 0.2, stone, 0, 0, angle)
    for (const [dy, depth, height, tint] of [
      [-0.1, 0.56, 0.14, worn],
      [0.05, 0.79, 0.18, light],
      [0.18, 0.87, 0.09, stone],
    ] as const)
      k.box(
        (s * w) / 4,
        y + rise / 2 + dy,
        z - 0.21,
        Math.hypot(w / 2, rise) + 0.12,
        height,
        depth,
        tint,
        0,
        0,
        angle
      )
  }
}

function sash(k: Kit, x: number, sill: number, height: number, floor: number) {
  const w = floor === 1 ? 1.68 : 1.57
  const y = sill + height / 2
  const top = sill + height
  const rows = floor === 1 ? 6 : 4
  k.box(x, y, 0.083, w + 0.17, height + 0.11, 0.19, shade)
  k.box(x, y, 0.184, w, height, 0.04, floor === 2 ? 'glass:#81909a' : 'glass:#66767c')
  for (const s of sides) {
    k.box(x + (s * w) / 2, y, 0.22, 0.076, height, 0.07, paint)
    k.box(x + (s * w) / 6, y, 0.214, 0.035, height, 0.032, paint)
    if (floor) {
      k.box(x + s * (w / 2 + 0.18), y, 0.124, 0.209, height + 0.24, 0.324, stone)
      k.box(x + s * (w / 2 + 0.255), y, 0.28, 0.083, height + 0.28, 0.093, light)
    }
  }
  for (let j = 0; j <= rows; j++)
    k.box(x, sill + (height * j) / rows, 0.219, w, j % (rows / 2) ? 0.032 : 0.071, 0.051, paint)
  k.box(x, sill - 0.103, 0.181, w + 0.65, 0.17, 0.471, light)
  k.box(x, top + 0.152, 0.132, w + 0.553, 0.243, 0.326, stone)
  if (floor === 1) {
    k.box(x, top + 0.327, 0.161, w + 0.671, 0.127, 0.396, worn)
    k.box(x, top + 0.433, 0.2, w + 0.806, 0.126, 0.501, light)
  }
  if (floor !== 2) {
    k.box(x, top + 0.255, 0.219, 0.347, 0.516, 0.398, light)
    for (const s of sides) k.box(x + s * 0.185, top + 0.277, 0.242, 0.085, 0.475, 0.31, light, 0, 0, -s * 0.178)
  }
}

function stairDoor(k: Kit, x: number) {
  for (let j = 0; j < 3; j++)
    k.box(x, 0.078 + j * 0.154, 0.618 - j * 0.15, 2.86 - j * 0.2, 0.159, 1.315 - j * 0.304, worn)
  k.box(x, 1.975, 0.109, 1.93, 3.06, 0.22, '#241f1c')
  for (const s of sides) {
    const u = x + s * 0.407
    k.box(u, 1.717, 0.223, 0.803, 2.515, 0.084, '#48362c')
    for (const y of [0.923, 1.713, 2.503]) {
      k.box(u, y, 0.267, 0.611, 0.65, 0.036, '#251d19')
      k.box(u, y, 0.285, 0.513, 0.551, 0.054, '#574031')
    }
    k.ball(x + s * 0.121, 1.363, 0.352, 0.055, 0.055, 0.062, 'metal:#c8a266')
    for (let j = 0; j < 7; j++)
      k.box(x + s * 1.071, 0.664 + j * 0.434, 0.188, j % 2 ? 0.32 : 0.49, 0.411, 0.436, stone)
  }
  k.box(x, 3.247, 0.219, 1.638, 0.446, 0.044, 'glass:#536366')
  for (let j = -2; j <= 2; j++) k.box(x + j * 0.323, 3.247, 0.26, 0.032, 0.456, 0.044, paint)
  k.box(x, 3.644, 0.178, 2.404, 0.329, 0.404, stone)
  k.box(x, 3.858, 0.226, 2.707, 0.149, 0.554, light)
}

// The gatehall is open to the back lawn. Each side builds half its vault.
// Above the Doric order the lunette is divided into three lights.
function arch(k: Kit, y: number, z: number, r: number, tint?: string) {
  let p: Point = [r, y, z]
  for (let i = 1; i <= 24; i++) {
    const angle = (i * Math.PI) / 24
    const q: Point = [r * Math.cos(angle), y + r * Math.sin(angle), z]
    if (tint) k.tri([0, y, z], p, q, tint)
    else {
      const top = y + r + 0.08
      k.tri(p, q, [p[0], top, z], stone)
      k.tri([p[0], top, z], q, [q[0], top, z], stone)
      const end = -gateDepth / 2 - 0.055
      k.tri(p, [p[0], p[1], end], q, joint, [
        [0, i * 0.365],
        [end, i * 0.365],
        [0, (i + 1) * 0.365],
      ])
      k.tri(q, [p[0], p[1], end], [q[0], q[1], end], joint, [
        [0, (i + 1) * 0.365],
        [end, i * 0.365],
        [end, (i + 1) * 0.365],
      ])
      for (const depth of [-0.14, -3.54]) k.rod(p[0], p[1], depth, q[0], q[1], depth, 0.091, worn, 8)
    }
    k.rod(...p, ...q, 0.161, light)
    const mid = angle - Math.PI / 48
    k.box(
      (r + 0.258) * Math.cos(mid),
      y + (r + 0.258) * Math.sin(mid),
      z - 0.092,
      0.288,
      (r + 0.28) * 0.132,
      0.332,
      stone,
      0,
      0,
      mid
    )
    p = q
  }
}

function centre(k: Kit, h: number) {
  const r = gateRadius
  arch(k, spring, 0.337, r)
  for (const s of sides) {
    k.box(s * (r + 0.104), spring / 2, -gateDepth / 4, 0.21, spring, gateDepth / 2 + 0.065, joint)
    for (const depth of [-0.14, -3.54]) {
      k.box(s * r, spring / 2, depth, 0.235, spring, 0.247, worn)
      k.box(s * r, spring - 0.07, depth, 0.378, 0.15, 0.422, stone)
    }
    k.box(s * r, 0.234, -gateDepth / 4, 0.243, 0.468, gateDepth / 2, worn)
    k.box(s * r, spring / 2, 0.333, 0.337, spring, 0.416, light)
    k.box(s * (r + 0.126), spring, 0.383, 0.751, 0.234, 0.577, stone)
    const x = s * 3.977
    k.box(x, 0.313, 0.589, 1.264, 0.626, 1.176, worn)
    k.cyl(x, 3.809, 0.624, 0.414, 0.537, 6.174, stone, 20)
    for (const [y, radius] of [
      [0.65, 0.605],
      [0.817, 0.565],
      [6.656, 0.459],
      [6.834, 0.545],
    ])
      k.cyl(x, y, 0.624, radius, radius, 0.158, light, 20)
    k.box(x, 6.998, 0.624, 1.203, 0.201, 1.183, light)
  }
  k.box(0, 6.729, 0.436, 0.537, 0.754, 0.573, light)
  k.box(0, 7.606, 0.591, 9.225, 1.052, 1.189, stone)
  k.box(0, 7.401, 0.649, 9.336, 0.124, 1.264, light)
  for (let j = -4; j <= 4; j++) {
    k.box(j, 7.709, 1.204, 0.388, 0.507, 0.112, worn)
    for (const d of [-0.126, 0, 0.126]) k.box(j + d, 7.709, 1.262, 0.074, 0.506, 0.065, light)
  }
  pediment(k, 8.221, 1.221, 9.681, 1.873)
  arch(k, 10.773, 0.321, 2.33, 'glass:#65777e')
  k.box(0, 10.711, 0.352, 5.411, 0.214, 0.411, light)
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.397
    const dy = Math.sqrt(2.33 ** 2 - x * x)
    const pier = Math.abs(j) === 2
    k.box(x, 10.773 + dy / 2, 0.37, pier ? 0.201 : 0.039, dy, pier ? 0.19 : 0.051, pier ? stone : paint)
  }
  for (const dy of [0.48, 0.96, 1.44, 1.92])
    k.box(0, 10.773 + dy, 0.351, 2 * Math.sqrt(2.33 ** 2 - dy * dy), 0.043, 0.047, paint)
  pediment(k, h + 0.128, 0.471, 15.717, 2.894)
}

function balustrade(k: Kit, x: number, w: number, h: number) {
  for (const y of [h + 0.117, h + 1.058]) k.box(x, y, 0.031, w, 0.199, 0.477, stone)
  const n = Math.round(w / 0.483)
  for (let j = 0; j <= n; j++) {
    const u = x + w * (j / n - 0.5)
    if (j % 9 === 0 || j === n) {
      k.box(u, h + 0.594, 0.028, 0.594, 0.839, 0.483, stone)
      k.box(u, h + 1.103, 0.03, 0.684, 0.183, 0.588, light)
    } else {
      k.cyl(u, h + 0.609, 0.037, 0.083, 0.135, 0.795, stone, 8)
      k.cyl(u, h + 0.472, 0.037, 0.133, 0.173, 0.221, light, 8)
    }
  }
}

export default {
  id: 'w12688565',
  name: "Gibbs' Building",
  view: [-58.4, -21.3, -99.45, -30.83, 7.62],
  wall: stone,
  facade(k, { w, h, yaw }) {
    const long = w > 55
    const court = Math.sin(yaw) > 0.85
    const panel = (y: number, z: number, height: number, depth: number, tint: string) => {
      if (!long) return k.box(0, y, z, w, height, depth, tint)
      const half = w / 2 - gateRadius
      for (const s of sides) k.box(s * (gateRadius + half / 2), y, z, half, height, depth, tint)
    }
    panel(2.216, 0.018, 4.432, 0.139, joint)
    for (let j = 0; j < 11; j++) panel((j + 0.5) * 0.402, 0.078, 0.372, 0.151, j < 2 ? worn : stone)
    // Break the plinth and string course at the actual openings.
    function course(y: number, from: number, to: number) {
      const x = (from + to) / 2
      k.box(x, y, 0.116, to - from, 0.185, 0.338, worn)
      k.box(x, y + 0.144, 0.118, to - from, 0.157, 0.483, light)
    }
    const end = w / 2 + 0.194
    for (const y of [h - 0.727, h - 0.174]) course(y, -end, end)
    if (!long) {
      course(0.697, -end, end)
      course(4.436, -end, end)
    }
    for (const s of sides) {
      if (long) {
        const run = (y: number, a: number, b: number) => course(y, s > 0 ? a : -b, s > 0 ? b : -a)
        run(4.436, 3.922, end)
        if (court) {
          run(0.697, 3.922, 14.24)
          run(0.697, 16.328, 27.629)
          run(0.697, 29.717, end)
        } else run(0.697, 3.922, end)
      }
      for (const u of long ? [w / 2 - 0.436, 7.373] : [w / 2 - 0.436])
        for (let j = 0; j < 17; j++)
          k.box(s * u, 4.694 + (j + 0.5) * 0.526, 0.074, j % 2 ? 0.712 : 1.075, 0.497, 0.307, stone)
      if (long) balustrade(k, s * (w / 4 + 3.761), w / 2 - 7.972, h)
    }
    if (long) centre(k, h)
    else balustrade(k, 0, w - 0.481, h)

    // The surveyed stair entrances E/F and G/H fix the spacing of the
    // two groups of seven bays flanking the three-bay centre.
    const offsets = long ? [5.992, 9.722, 12.476, 15.284, 19.723, 24.191, 28.673, 33.132] : [0, 4.369]
    for (const offset of offsets)
      for (const s of offset ? sides : [0]) {
        const x = s * offset
        if (court && (offset === offsets[3] || offset === offsets[6])) stairDoor(k, x)
        else sash(k, x, 1.166, 2.325, 0)
        sash(k, x, 5.427, 3.064, 1)
        sash(k, x, 10.692, 2.245, 2)
      }
    return true
  },
} satisfies BuildingDetail
