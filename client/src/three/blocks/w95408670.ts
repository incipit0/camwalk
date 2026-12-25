import { rng } from '../../art/pixel'
import type { Kit } from '../kit'
import {
  creeper,
  creeperLeaves as leaves,
  onWall,
  pitch,
  solid,
  wall,
  type Point2,
} from '../regional/emmanuelPlanes'
import { stonework } from '../regional/emmanuelStone'
import type { BuildingDetail } from './types'

// The Master’s Lodge, Emmanuel College. Tom Hancock with John S. L. Edwards,
// 1963–64. A creepered brick box stands on a podium, with a porch cut from
// its west corner. The 2017 view has the frame and podium painted white.
// https://www.geograph.org.uk/photo/5553483 (18 September 2017, porch and steps)
// https://cambridge2000.com/cambridge2000/html/0009/P9122515.html (12 September 2000)
// https://www.geograph.org.uk/photo/7018257 (13 November 2021, south-west side and brick)
// https://www.ukmoho.co.uk/html/building/6461.html
// The garden front and the returns to the Fellows’ Garden have no photograph.
const brick = 'stock:#ab9690',
  white = '#e8e6de',
  concrete = 'portland:#e6dcc6',
  lead = 'metal:#8b9094',
  fascia = 'metal:#4b5054'
const step = 'stone:#8d857c',
  copper = 'metal:#86a79c',
  joinery = '#f1efe8',
  glass = 'glass:#414e57'
const top = 5.2,
  deck = 1.1
// West corner of the outline. X runs along the court front to the garage
// and Z runs back to the Master’s Garden.
const corner: Point2 = [462.2, -20],
  yaw = 0.674
/** Outer faces of the main box and its two raised brick boxes. */
export const lodge = {
  main: { x: [0, 18.3], z: [0.3, 9.65], top },
  upper: [
    { x: [9, 13.4], z: [0.9, 5.05], top: 8.1 },
    { x: [8.1, 18.1], z: [5.05, 9.6], top: 8.1 },
  ],
} as const

function pane(k: Kit, x: number, y: number, w: number, h: number, bars = 0) {
  k.box(x, y, 0.004, w - 0.05, h - 0.05, 0.03, glass)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.028), y, 0.02, 0.056, h, 0.07, joinery)
    k.box(x, y + s * (h / 2 - 0.028), 0.02, w, 0.056, 0.07, joinery)
  }
  for (let i = 1; i <= bars; i++) k.box(x + w * (i / (bars + 1) - 0.5), y, 0.018, 0.045, h, 0.06, joinery)
}

function capped(k: Kit, x: Point2, z: Point2, y0: number, y1: number) {
  solid(k, x, [y0, y1 - 0.5], z, brick)
  solid(k, [x[0] - 0.012, x[1] + 0.012], [y1 - 0.5, y1 - 0.13], [z[0] - 0.012, z[1] + 0.012], concrete)
  solid(k, [x[0] - 0.05, x[1] + 0.05], [y1 - 0.13, y1], [z[0] - 0.05, z[1] + 0.05], lead)
}

function mainBox(k: Kit) {
  const base = -0.45,
    head = 4.62
  // Brick behind the porch and along both garden sides.
  solid(k, [3.7, 18.3], [base, head], [0.36, 9.6], brick)
  solid(k, [0.22, 3.71], [base, head], [2.4, 9.6], brick)
  // White frame at the porch, concrete along the rest of the roof edge.
  solid(k, [0, 18.32], [head, top - 0.2], [0.33, 9.63], concrete)
  solid(k, [-0.02, 3.72], [head - 0.06, top - 0.19], [0.3, 2.5], white)
  solid(k, [-0.06, 18.36], [top - 0.2, top], [0.26, 9.69], fascia)
  solid(k, [0.05, 18.25], [top, top + 0.012], [0.4, 9.55], 'metal:#767b7e')
  solid(k, [0, 0.9], [deck - 0.02, head], [0.32, 1.22], white)
  // Globe lamp on a short bracket, facing the court.
  k.cyl(0.45, 3.02, 0.24, 0.045, 0.045, 0.16, '#262a2b', 8, Math.PI / 2)
  k.ball(0.45, 3.12, 0.14, 0.13, 0.13, 0.13, '#f3f1ea')
  // Narrow door of dark glass in a white frame, on the return of the porch.
  onWall(k, [3.7, 0.36], [3.7, 2.4], () => {
    k.box(-0.1, (deck + 4.4) / 2, -0.02, 1.32, 3.3, 0.09, joinery)
    k.box(-0.24, 2.28, 0.03, 0.8, 2.1, 0.03, 'glass:#2b3135')
    k.box(-0.24, 3.93, 0.03, 0.8, 0.8, 0.03, glass)
    k.box(0.4, 2.7, 0.03, 0.2, 2.95, 0.03, glass)
    k.box(0.09, 2.15, 0.06, 0.03, 0.36, 0.04, '#33383a')
  })
  onWall(k, [3.7, 2.4], [0.22, 2.4], (w) => creeper(k, w, deck, head - 0.08, 41))
  onWall(k, [0.22, 2.42], [0.22, 9.6], (w) => k.at(-0.05, 0, 0, 0, () => creeper(k, w - 0.1, 0.15, 3.75, 42)))
  // Wall space runs from the garage to the porch.
  onWall(k, [18.3, 0.36], [3.7, 0.36], (w) => {
    k.at(3.6, 0, 0, 0, () => creeper(k, w - 7.2, deck, head - 0.02, 43, 1.7))
    k.at(3.9, 0, 0.1, 0, () => pane(k, 0, 2.62, 0.74, 0.92))
    k.box(3.9, 3.02, 0.13, 0.64, 0.05, 0.03, joinery)
  })
}

// Planting stands on the podium between its white wall and the creeper.
function podium(k: Kit) {
  solid(k, [0.2, 10.1], [-0.45, deck], [-0.3, 2.45], white)
  solid(k, [0.95, 10], [deck, deck + 0.02], [-0.2, 0.3], '#4c3d2d')
  for (const x of [2.1, 4.2, 6.3, 8.4])
    solid(k, [x, x + 0.012], [-0.1, deck - 0.05], [-0.304, -0.29], '#c9c6bd')
  const random = rng(95408670)
  for (let i = 0; i < 150; i++) {
    const x = 1.05 + random(8.8),
      z = -0.15 + random(0.4),
      h = 0.16 + random(0.24),
      a = random(6.28),
      s = 0.1 + random(0.07)
    const tip: [number, number, number] = [x + s * Math.cos(a), deck + h, z + 0.6 * s * Math.sin(a)]
    const u = 0.06 * Math.sin(a),
      v = 0.06 * Math.cos(a)
    const tint = leaves[Math.floor(random(leaves.length))]
    k.tri([x - u, deck, z + v], [x + u, deck, z - v], tip, tint)
    k.tri([x + u, deck, z - v], [x - u, deck, z + v], tip, tint)
    if (i % 5 === 0) k.ball(tip[0], tip[1] + 0.02, tip[2], 0.05, 0.035, 0.05, '#c98a92')
  }
}

// Seven risers to a landing beside the porch. A shorter way leads down to
// the garden. The mapped steps lie along this side, outside the building.
function steps(k: Kit) {
  const left = -2.65,
    right = 0.3,
    n = 7,
    rise = deck / n,
    going = 0.31
  const front = -0.3,
    back = 3.1
  solid(k, [left + 0.06, right], [-0.45, deck - 0.05], [front, back], white)
  solid(k, [left + 0.06, right], [deck - 0.05, deck], [front - 0.03, back + 0.03], step)
  for (let i = 1; i < n; i++) {
    const y = deck - i * rise
    for (const [from, to, end] of [
      [front - i * going, front - (i - 1) * going, right],
      [back + (i - 1) * going, back + i * going, 0.15],
    ]) {
      solid(k, [left + 0.06, end], [-0.45, y - 0.05], [from, to], 'stone:#6f6860')
      solid(k, [left + 0.06, end], [y - 0.05, y], [from - 0.025, to + 0.025], step)
    }
  }
  const run = (n - 1) * going
  const profile: Point2[] = [
    [front - run - 0.25, -0.4],
    [back + run + 0.25, -0.4],
    [back + run + 0.25, 0.1],
    [back - 0.05, deck + 0.06],
    [front + 0.05, deck + 0.06],
    [front - run - 0.25, 0.1],
  ]
  // One raking white cheek closes both flights on the garden side.
  for (const [x, s] of [
    [left - 0.1, 1],
    [left + 0.06, -1],
  ]) {
    const ring = profile.map(([z, y]): [number, number, number] => [x, y, z])
    if (s < 0) ring.reverse()
    for (let i = 2; i < ring.length; i++)
      k.tri(
        ring[0],
        ring[i - 1],
        ring[i],
        white,
        [ring[0], ring[i - 1], ring[i]].map((p) => [p[2], p[1]]) as [number, number][]
      )
  }
  for (let i = 1; i < profile.length; i++) {
    const [z0, y0] = profile[i],
      [z1, y1] = profile[(i + 1) % profile.length]
    k.tri([left - 0.1, y0, z0], [left + 0.06, y0, z0], [left + 0.06, y1, z1], white)
    k.tri([left - 0.1, y0, z0], [left + 0.06, y1, z1], [left - 0.1, y1, z1], white)
  }
  const rail = 'metal:#d5d5d0'
  const line: Point2[] = [
    [front - run - 0.15, 0.14],
    [front + 0.05, deck + 0.06],
    [back - 0.05, deck + 0.06],
    [back + run + 0.15, 0.14],
  ]
  for (let i = 1; i < line.length; i++) {
    const [z0, y0] = line[i - 1],
      [z1, y1] = line[i]
    for (const h of [0.12, 0.92])
      k.rod(left - 0.02, y0 + h, z0, left - 0.02, y1 + h, z1, h > 0.5 ? 0.026 : 0.014, rail, 6)
    const m = Math.round(Math.hypot(z1 - z0, y1 - y0) / 0.36)
    for (let j = 0; j <= m; j++) {
      const t = j / m,
        y = y0 + t * (y1 - y0)
      k.box(left - 0.02, y + 0.46, z0 + t * (z1 - z0), j % m ? 0.018 : 0.036, 0.92, j % m ? 0.018 : 0.036, rail)
    }
  }
}

// Low copper roof over the open carport, a glazed lobby and the old rubble
// wall towards the hall. The two roof lights show in the view of 2000.
function garage(k: Kit) {
  const eaves = 2.86,
    ridge = 3.55
  solid(k, [14, 18.2], [-0.45, eaves], [-4.2, 0.4], brick)
  solid(k, [10.35, 14.05], [-0.45, eaves], [-1.85, 0.4], '#dedbd1')
  solid(k, [13.9, 14.02], [-0.45, eaves], [-5.6, -1.8], 'stock:#a58a72')
  // Rubble store behind the wall, with a strip of glass under the roof.
  const store: Point2[] = [
    [14.1, -8.02],
    [11.6, -8],
    [10.08, -5.54],
    [14.1, -5.54],
  ]
  const garden: [Point2, Point2][] = [
    [store[1], store[2]],
    [store[0], store[1]],
    [store[3], store[0]],
    [store[2], store[3]],
  ]
  for (const [a, b] of garden) {
    wall(stonework(k), a, b, -0.45, 2.12, 'rubble:#d3cfc8')
    onWall(k, a, b, (w) => {
      k.box(0, 2.19, -0.1, w + 0.02, 0.14, 0.26, 'stock:#b89a8e')
      k.box(0, 2.56, -0.14, w, 0.62, 0.03, glass)
      const n = Math.max(1, Math.round(w / 0.8))
      for (let i = 0; i <= n; i++) k.box(w * (i / n - 0.5), 2.56, -0.1, 0.05, 0.62, 0.07, joinery)
    })
  }
  // White lobby door and side lights facing the court.
  onWall(k, [10.33, -1.85], [10.33, 0.36], () => {
    for (const [x, w, tint] of [
      [-0.78, 0.6, '#e9e6dc'],
      [-0.02, 0.76, 'glass:#5b666b'],
      [0.72, 0.6, glass],
    ] as const) {
      k.box(x, 1.36, 0.02, w, 2.6, 0.04, tint)
      for (const s of [-1, 1]) k.box(x + s * (w / 2), 1.36, 0.04, 0.07, 2.7, 0.08, joinery)
    }
    k.box(0, 2.72, 0.04, 2.2, 0.12, 0.08, joinery)
    k.box(-0.62, 1.2, 0.06, 0.04, 0.2, 0.05, '#353a3b')
  })
  for (const z of [-5.48, -1.9]) k.box(10.2, 1.2, z, 0.11, 3.3, 0.11, '#2f3437')
  // Copper slopes up from the court. Its far side falls to the garden.
  const west = 9.85,
    mid = 14.15,
    east = 18.4
  const slope = (points: [number, number, number][]) => pitch(k, points, copper)
  slope([
    [west, eaves + 0.12, -5.6],
    [west, eaves + 0.12, 0.34],
    [mid, ridge, 0.34],
    [mid, ridge, -5.6],
  ])
  // The outer bay follows the slanting garden wall.
  slope([
    [west, eaves + 0.12, -5.6],
    [mid, ridge, -5.6],
    [mid, ridge, -8.25],
    [11.45, eaves + 0.12 + ((11.45 - west) / (mid - west)) * (ridge - eaves - 0.12), -8.25],
  ])
  slope([
    [east, eaves + 0.12, 0.34],
    [east, eaves + 0.12, -4.4],
    [mid, ridge, -4.4],
    [mid, ridge, 0.34],
  ])
  const edge = (a: [number, number, number], b: [number, number, number]) => {
    // Fascia and soffit, 16 cm deep, facing out from each eave.
    const low = (p: [number, number, number]): [number, number, number] => [p[0], p[1] - 0.18, p[2]]
    pitch(k, [low(a), low(b), b, a], '#3c4a47')
  }
  const corner = eaves + 0.12 + ((11.45 - west) / (mid - west)) * (ridge - eaves - 0.12)
  edge([west, eaves + 0.12, -5.6], [west, eaves + 0.12, 0.34])
  edge([11.45, corner, -8.25], [west, eaves + 0.12, -5.6])
  edge([mid, ridge, -8.25], [11.45, corner, -8.25])
  edge([mid, ridge, -4.4], [mid, ridge, -8.25])
  edge([east, eaves + 0.12, -4.4], [mid, ridge, -4.4])
  edge([east, eaves + 0.12, 0.34], [east, eaves + 0.12, -4.4])
  // Close the triangle between the store wall and the ridge, and the ceiling.
  wall(k, [14.12, -4.2], [14.12, -8.04], 2.6, ridge - 0.15, brick)
  wall(k, [18.22, -4.22], [14.05, -4.22], 2.6, eaves + 0.1, brick, ridge - 0.12)
  for (const z of [-8.25, -4.4])
    if (z < -5) wall(k, [mid, z + 0.2], [11.5, z + 0.2], 2.6, ridge - 0.15, brick, corner - 0.16)
  pitch(
    k,
    [
      [west, eaves - 0.05, 0.34],
      [west, eaves - 0.05, -5.6],
      [mid, eaves - 0.05, -5.6],
      [mid, eaves - 0.05, 0.34],
    ],
    '#6d675c'
  )
  for (let i = 0; i <= 11; i++) {
    const z = 0.28 - i * 0.53
    k.rod(west, eaves + 0.145, z, mid, ridge + 0.025, z, 0.016, 'metal:#76988d', 5)
    if (i < 9) k.rod(mid, ridge + 0.025, z, east, eaves + 0.145, z, 0.016, 'metal:#76988d', 5)
  }
  for (const [x, z] of [
    [12.6, -1.2],
    [12.6, -2.6],
  ]) {
    const y = eaves + 0.12 + ((x - west) / (mid - west)) * (ridge - eaves - 0.12)
    k.cyl(x, y + 0.07, z, 0.42, 0.46, 0.16, 'metal:#8d9693', 16)
    k.ball(x, y + 0.14, z, 0.4, 0.2, 0.4, '#e7e9e4')
  }
}

// No photograph shows these sides. Repeat the brick, the pale band and plain
// white windows. Buttresses follow the description quoted on the UK Modern House site.
function gardenSides(k: Kit) {
  onWall(k, [0.22, 9.62], [18.3, 9.62], (w) => {
    const n = 6
    for (let i = 0; i <= n; i++) k.box(w * (i / n - 0.5) * 0.972, 2.1, 0.1, 0.46, 5.1, 0.44, brick)
    for (let i = 0; i < n; i++) pane(k, w * ((i + 0.5) / n - 0.5) * 0.972, 2.72, 2.42, 3.1, 1)
    // Stop the plinth inside the two end buttresses.
    k.box(0, 0.45, 0.02, w * 0.972, 1.5, 0.12, white)
  })
  onWall(k, [8.1, 9.6], [18.1, 9.6], (w) => {
    for (let i = 0; i < 4; i++) pane(k, w * ((i + 0.5) / 4 - 0.5), 6.45, 1.5, 1.3, 1)
  })
  onWall(k, [18.3, 9.6], [18.3, 5.7], () => pane(k, 0, 2.7, 1.5, 1.4, 1))
  solid(k, [18.25, 21.55], [-0.45, 2.62], [1.55, 5.62], brick)
  solid(k, [18.25, 21.62], [2.62, 2.8], [1.48, 5.69], concrete)
  solid(k, [18.25, 21.66], [2.8, 2.9], [1.44, 5.73], fascia)
  onWall(k, [21.55, 5.62], [21.55, 1.55], () => {
    for (const x of [-0.9, 0.9]) pane(k, x, 1.65, 1.1, 1.2, 1)
  })
}

const model: BuildingDetail = {
  id: 'w95408670',
  name: 'Master’s Lodge, Emmanuel College',
  view: [453.5, -28, 464, -21.4, 3],
  wall: brick,
  roof: 'metal:#767b7e',
  eaves: top,
  roofRise: 0,
  mass(k) {
    k.at(corner[0], 0, corner[1], yaw, () => {
      mainBox(k)
      for (const { x, z, top } of lodge.upper) capped(k, x, z, 5.1, top)
      podium(k)
      steps(k)
      garage(k)
      gardenSides(k)
    })
    return true
  },
}
export default model
