import type { Vec2 } from '../../geo'
import { rigid, terrain, type Kit } from '../kit'
import { foliage, leafyShrub } from '../plants'
import {
  block,
  course,
  eared,
  flatArch,
  framed,
  gault,
  gravel,
  georgian,
  greyed,
  ionic,
  ketton,
  lead,
  ledge,
  lightSash,
  oakDoors,
  patches,
  slate,
  stack,
  stained,
  wall,
  warm,
  weathered,
  type Hole,
} from '../regional/downingEast'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Master's Lodge, at the south end of the East Range of Downing College. William
// Wilkins, 1807 to 1812. It is a residence, so it shares the search result of the
// range and its only camera stands on the quad.
// https://www.british-history.ac.uk/rchme/cambs/pp58-61
// https://britishlistedbuildings.co.uk/101125517-downing-college-east-and-west-range-including-the-hall-and-masters-lodge-cambridge
// West portico: Phil Blow, 22 March 2011,
//   https://commons.wikimedia.org/wiki/File:Downing_College_Master%27s_Lodge_-_geograph.org.uk_-_2885877.jpg
// Eaves, ridge and the width of the south portico: Environment Agency 1 m lidar.
// The listing and that width support four columns on the south. One summary of
// the RCHM survey says six. Openings away from the quad are estimated.
const foot = -0.35,
  floor = 0.42,
  capital = 7.2,
  eaves = 9,
  ridge = 10.42
const width = 12.06,
  mid = width / 2,
  over = 0.45
// Stone under the portico has kept its colour out of the rain.
const sheltered = 'portland:#dccaa9'
/** Depth of the back wall of the west portico, then of the east wall. */
const porch = -3.2,
  east = -28.35

/** Three fasciae, plain frieze and cornice, between two ends of a front in its own frame. */
function entablature(k: Kit, [l, r]: Vec2, [back, front]: Vec2) {
  for (const [low, high, out, finish] of [
    [capital, 7.48, 0, ketton],
    [7.48, 7.76, 0.02, ketton],
    [7.76, 8.02, 0.04, ketton],
    [8.02, 8.09, 0.1, greyed],
    [8.09, 8.6, 0, warm],
    [8.6, 8.7, 0.14, ketton],
  ] as [number, number, number, string][])
    block(k, [l - out, r + out], [back, front + out], [low, high], finish)
}

/** Pediment over a portico. Local Z = 0 is the face of the entablature. */
function pediment(k: Kit, half: number, rise: number) {
  const reach = half + over,
    pitch = Math.atan2(rise, reach),
    run = Math.hypot(rise, reach)
  k.tri(
    [-half, eaves - 0.02, 0.02],
    [half, eaves - 0.02, 0.02],
    [0, eaves + rise - 0.12, 0.02],
    'portland:#dccfb8'
  )
  for (const s of [-1, 1]) {
    k.box(
      (s * reach) / 2,
      eaves + rise / 2 - 0.02,
      over / 2,
      run + 0.06,
      0.2,
      over + 0.1,
      ketton,
      0,
      0,
      -s * pitch
    )
    k.box(
      (s * reach) / 2,
      eaves + rise / 2 + 0.11,
      over / 2 + 0.04,
      run + 0.1,
      0.07,
      over + 0.12,
      weathered,
      0,
      0,
      -s * pitch
    )
    k.box((s * half) / 2, eaves + rise / 2 - 0.16, 0.08, run - 0.3, 0.09, 0.14, greyed, 0, 0, -s * pitch)
  }
}

/** Square pier with a moulded cap, at the end of a wall behind the columns. */
function anta(k: Kit, [l, r]: Vec2, [back, front]: Vec2) {
  block(k, [l, r], [back, front], [floor, capital], ketton)
  block(k, [l - 0.06, r + 0.06], [back, front + 0.06], [floor, floor + 0.3], greyed)
  block(k, [l - 0.05, r + 0.05], [back, front + 0.05], [capital - 0.42, capital - 0.32], greyed)
  block(k, [l - 0.09, r + 0.09], [back, front + 0.09], [capital - 0.2, capital], ketton)
}

/** Two storeys of tall windows in eared surrounds, in a stone wall. */
function stoneSide(k: Kit, p: Vec2, q: Vec2, at: number[], door = false) {
  const holes = at.flatMap((x, i): Hole[] => [
    door && i === 1 ? { x, w: 1.3, sill: 0.45, head: 3.4 } : { x, w: 1.15, sill: 0.75, head: 3.4 },
    { x, w: 1.1, sill: 4.9, head: 6.75 },
  ])
  wall(k, p, q, [foot, 8.65], ketton, holes, (w) => {
    for (const o of holes) {
      georgian(k, o)
      eared(k, o, o.sill, 0.17)
      if (o.sill > 0.5) ledge(k, o)
    }
    course(k, w, [foot, 0.42], 0.06, stained)
    patches(k, w, [0.8, 8], holes, Math.round(w), at.length * 31 + Math.round(p[1] * 3))
  })
}

function west(k: Kit) {
  // Platform and two steps below it. They meet the front of the range on the left.
  const joint = -1.72
  block(k, [0, width], [porch, 0], [foot, floor], greyed)
  for (const [out, top] of [
    [0.3, 0.28],
    [0.6, 0.14],
  ]) {
    block(k, [-out, width + out], [joint, out], [foot, top], ketton)
    block(k, [width - 0.1, width + out], [porch, joint], [foot, top], ketton)
  }
  for (const x of [-5.2, -3.12, -1.04, 1.04, 3.12, 5.2]) ionic(k, mid + x, -0.6, [floor, capital], [0.43, 0.36])

  // Beams over the columns, with the return on each side
  entablature(k, [0.4, width - 0.4], [-1.02, -0.18])
  for (const [l, r] of [
    [0.4, 1.24],
    [width - 1.24, width - 0.4],
  ])
    entablature(k, [l, r], [porch, -1.02])
  sheet(
    k,
    [
      [0.4, 7.7, porch],
      [width - 0.4, 7.7, porch],
      [width - 0.4, 7.7, -1],
      [0.4, 7.7, -1],
    ],
    greyed
  )
  block(k, [-over, width + over], [porch, over - 0.18], [8.7, 8.93], ketton)
  k.at(mid, 0, -0.18, 0, () => pediment(k, mid, ridge - eaves))

  // Three openings behind the columns. The middle one is a window above a blocked door.
  anta(k, [0.4, 1.22], [porch, -1.85])
  anta(k, [width - 1.22, width - 0.4], [porch, -1.85])
  const doors: Hole[] = [2.95, mid, width - 2.95].map((x, i) => ({
      x,
      w: 1.3,
      sill: i === 1 ? 1.35 : floor,
      head: 3.5,
      depth: 0.2,
    })),
    lights: Hole[] = doors.map(({ x }) => ({ x, w: 1.05, sill: 4.95, head: 6.6 }))
  k.at(0, 0, porch, 0, () =>
    wall(k, [0.34, 0], [width, 0], [floor, 7.7], sheltered, [...doors, ...lights], (w) => {
      doors.forEach((o, i) => {
        if (i === 1) georgian(k, o)
        else oakDoors(k, o, 'matte:#6f4e34')
        eared(k, o, floor)
        if (i === 1) k.box(o.x, (floor + o.sill) / 2, 0.01, o.w, o.sill - floor, 0.05, greyed)
      })
      for (const o of lights) {
        georgian(k, o)
        ledge(k, o)
      }
      patches(k, w, [0.8, 7.4], [...doors, ...lights], 10, 97)
    })
  )
  // The same wall above the ceiling, where it shows between the beam and the south side
  wall(k, [0.4, porch], [width, porch], [7.65, 8.72], ketton)
  // End of the range, seen from inside the portico
  wall(k, [0.36, porch], [0.36, -1.77], [floor, 7.7], ketton)
  wall(k, [0.35, -1.77], [0.35, porch], [floor, 7.7], ketton)
}

/** The south portico, in the frame of the wall behind it. X runs from west to east. */
function south(k: Kit, w: number, out: number) {
  const centre = w / 2
  block(k, [0, w], [-0.05, out], [foot, floor], greyed)
  for (const [step, top] of [
    [0.3, 0.28],
    [0.6, 0.14],
  ])
    block(k, [-step, w + step], [0.02, out + step], [foot, top], ketton)
  for (const x of [-4.75, -1.6, 1.6, 4.75]) ionic(k, centre + x, out - 0.6, [floor, capital], [0.43, 0.36])
  entablature(k, [0.2, w - 0.2], [out - 1.02, out - 0.18])
  for (const [l, r] of [
    [0.2, 1.04],
    [w - 1.04, w - 0.2],
  ])
    entablature(k, [l, r], [-0.1, out - 1.02])
  sheet(
    k,
    [
      [0.2, 7.7, 0],
      [w - 0.2, 7.7, 0],
      [w - 0.2, 7.7, out - 1],
      [0.2, 7.7, out - 1],
    ],
    greyed
  )
  block(k, [0.2 - over, w - 0.2 + over], [0, out + over - 0.18], [8.7, 8.93], ketton)
  k.at(centre, 0, out - 0.18, 0, () => pediment(k, centre - 0.2, 1.1))
}

function roof(k: Kit, ring: Vec2[]) {
  // The south eaves reach 1 cm further. At the exact width `sheet` rounds away a corner.
  const [l, r] = [-over, width + over + 0.01],
    [front, back] = [over - 0.2, east - 0.25],
    slope = (ridge - eaves) / (mid + over)
  sheet(
    k,
    [
      [l, eaves, back],
      [l, eaves, front],
      [mid, ridge, front],
      [mid, ridge, back],
    ],
    slate
  )
  sheet(
    k,
    [
      [r, eaves, front],
      [r, eaves, back],
      [mid, ridge, back],
      [mid, ridge, front],
    ],
    slate
  )
  k.rod(mid, ridge + 0.02, front, mid, ridge + 0.02, back, 0.08, lead, 6)
  // Behind the south pediment, down to its valleys
  const [near, far] = [ring[1][1] + 0.25, ring[4][1] - 0.35],
    out = ring[2][0] + over - 0.18,
    z = (near + far) / 2,
    top = eaves + 1.1,
    valley = r - 1.1 / slope
  const planes: P3[][] = [
    [
      [out, eaves, near],
      [out, top, z],
      [valley, top, z],
      [r, eaves, near],
    ],
    [
      [r, eaves, far],
      [valley, top, z],
      [out, top, z],
      [out, eaves, far],
    ],
  ]
  // Start each plane at its eaves, where the slates begin.
  for (const [a, b, c, d] of planes) sheet(k, [d, a, b, c], slate)
  k.rod(valley, top + 0.02, z, out, top + 0.02, z, 0.08, lead, 6)
}

function sides(k: Kit, ring: Vec2[]) {
  const [, a, b, , c, e, f] = ring
  stoneSide(k, [width - 0.02, porch], a, [1.9, 5.3])
  // Behind the south portico
  stoneSide(k, a, c, [2.1, 5.45, 8.8], true)
  k.at(a[0], 0, a[1], Math.PI / 2, () => {
    south(k, a[1] - c[1], b[0] - a[0])
    for (const [l, r] of [
      [0.2, 1.02],
      [a[1] - c[1] - 1.02, a[1] - c[1] - 0.2],
    ])
      anta(k, [l, r], [-0.05, 0.55])
  })
  stoneSide(k, c, e, [1.8, 5.1])
  // Brick at the back, below a gable
  const holes = [2.2, 5.9, 9.6].flatMap((x): Hole[] => [
    { x, w: 1.05, sill: 1, head: 2.9 },
    { x, w: 1.05, sill: 4.95, head: 6.8 },
  ])
  wall(k, e, f, [foot, 8.95], gault, holes, () => {
    for (const o of holes) {
      flatArch(k, o)
      lightSash(k, o)
      ledge(k, o, greyed)
    }
  })
  const z = e[1]
  sheet(
    k,
    [
      [width + 0.1, 8.95, z],
      [0.4, 8.95, z],
      [mid, ridge - 0.06, z],
    ],
    gault
  )
  // Over the lower roofs of the range
  wall(k, f, [0.36, -1.7], [4.8, 8.7], ketton)
  for (const [p, q] of [
    [f, [0.36, -1.7]],
    [[width - 0.02, porch], a],
    [c, e],
  ] as [Vec2, Vec2][])
    wall(k, p, q, [8.55, 8.7], ketton, [], (w) => {
      course(k, w, [8.6, 8.72], 0.14, ketton)
      course(k, w, [8.72, 8.94], over, ketton)
    })
  for (const [x, y] of [
    [mid, -4.6],
    [mid, -23.2],
  ])
    stack(k, [x, y], [ridge - 0.5, 11.5], [0.8, 2], ketton, { cap: weathered, along: false, pots: 4 })
}

/** Gravel before the south half of the west portico, and the laurels that hide the garden. */
function grounds(k: Kit) {
  terrain(k, () =>
    k.convexGround(
      [
        [494.1, 411.7],
        [499.6, 420.2],
        [508.2, 417.4],
        [504.7, 411.7],
      ],
      -0.034,
      gravel
    )
  )
  const leaves = foliage('#4c6b3a')
  for (const [x, z, size] of [
    [509.9, 419.2, 3],
    [512.6, 418.4, 2.4],
    [511.6, 421.9, 3.2],
    [508.5, 424.4, 2.6],
  ])
    rigid(k, k.ground(x, z), () =>
      leafyShrub(k, [x, -0.05, z], 1.15 * size, 0.95 * size, leaves, { seed: x % 6, sides: 7, cards: 170 })
    )
}

const model: BuildingDetail = {
  id: 'w134800795',
  name: 'Ionic portico, East Range, Downing College',
  partOf: 'w13221601',
  view: [491.5, 414, 503.2, 409.1, 4.8],
  wall: ketton,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 9) return false
    framed(k, site, 8, (points) => {
      // Corner 0 of this frame is the last in the outline.
      west(k)
      sides(k, points)
      roof(k, points)
    })
    if (k.scope === 'district') grounds(k)
    return true
  },
}
export default model
