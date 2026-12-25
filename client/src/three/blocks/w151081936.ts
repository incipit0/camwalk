import type { Vec2 } from '../../geo'
import { terrainHeight } from '@camwalk/shared'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import {
  cantedBay,
  iron,
  light,
  panel,
  pierced,
  pipe,
  sash,
  slate,
  type Hole,
} from '../regional/stationTerrace'
import type { BuildingDetail } from './types'

// The Flying Pig, 106 Hills Road, about 1840. Closed since 2021 and to reopen
// within Botanic Place, so this is the restored outside without its hoarding.
// Front: Capturing Cambridge, uploaded 2017, and views of 20 December 2023 and
// 1 October 2026. Heights: Environment Agency 1 m lidar, 11 December 2019. The
// south gable, the wing and its rear windows are estimates.
// https://capturingcambridge.org/hills-road-area/hills-road/106-hills-road-the-crown-inn-the-flying-pig/
const blue = 'matte:#6a9dbb',
  plinth = '#23272b',
  white = '#eceae3',
  brick = 'stock:#d3bfa2',
  pink = 'stock:#dcab90',
  lead = 'metal:#3b3f42',
  boards = '#25282a'
/** Half the front, and how far the front range and the wing run back from it. */
const half = 4.51,
  deep = 7.8,
  end = 16.7
const range = { eaves: 6.1, ridge: 7.9 },
  wing = { eaves: 5.3, ridge: 7, x: -1 }

/** Two sashes of eight panes in a broad frame. */
function eightOverEight(k: Kit, hole: Hole) {
  const [x, y, w, h] = hole,
    pane = w - 0.12
  sash(k, hole, 2, white, 0.09)
  for (const u of [-0.25, 0.25]) k.box(x + u * pane, y + h / 2, -0.04, 0.022, h - 0.1, 0.02, white)
  for (const v of [0.25, 0.75]) k.box(x, y + v * h, -0.036, pane, 0.022, 0.02, white)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.07), y + h / 2, 0.025, 0.14, h + 0.28, 0.05, white)
  k.box(x, y + h + 0.08, 0.03, w + 0.28, 0.16, 0.06, white)
  k.box(x, y - 0.06, 0.05, w + 0.3, 0.11, 0.12, white)
}

function lantern(k: Kit, x: number) {
  k.rod(x, 3.36, 0, x, 3.42, 0.24, 0.016, iron, 5)
  k.cyl(x, 3.12, 0.24, 0.1, 0.07, 0.3, '!#e9dfb8', 6)
  k.cyl(x, 3.32, 0.24, 0.03, 0.13, 0.12, iron, 6)
  k.cyl(x, 2.95, 0.24, 0.08, 0.05, 0.05, iron, 6)
}

function front(k: Kit, low: number, step: number) {
  const sashes: Hole[] = [
    [-2.72, 3.7, 1.25, 1.6],
    [0, 3.7, 0.95, 1.6],
    [2.72, 3.7, 1.25, 1.6],
  ]
  const door: Hole = [0, step, 0.95, 2.2]
  pierced(k, [-half, half], [low, range.eaves], [...sashes, door], blue)
  for (const s of [-1, 1]) panel(k, s > 0 ? 0.6 : -half, low, s > 0 ? half : -0.6, 0.35, 0.02, plinth)
  for (const hole of sashes) eightOverEight(k, hole)
  // Sunk lines in the render mark tall panels between the windows.
  for (const [x, y, w, h] of [
    [-4.03, 1.5, 0.66, 4.2],
    [-1.27, 3.65, 0.62, 2],
    [1.27, 3.65, 0.62, 2],
    [4.03, 3.65, 0.5, 2],
  ])
    for (const s of [-1, 1]) {
      k.box(x + (s * w) / 2, y + h / 2, 0.006, 0.025, h, 0.012, '#54849f')
      k.box(x, y + h / 2 + (s * h) / 2, 0.006, w, 0.025, 0.012, '#54849f')
    }
  for (const x of [-2.72, 2.72])
    cantedBay(k, x, {
      half: [0.95, 0.52],
      d: 0.55,
      low,
      sill: 0.75,
      top: 3,
      wall: blue,
      frame: white,
      foot: plinth,
      cap: lead,
    })
  k.at(0, step, 0, 0, () => {
    k.box(0, 1.08, -0.1, 0.87, 2.16, 0.05, '#2f343b')
    for (const s of [-1, 1])
      for (const [y, h] of [
        [0.42, 0.56],
        [1.1, 0.5],
        [1.74, 0.5],
      ])
        k.box(s * 0.2, y, -0.068, 0.3, h, 0.02, '#3a4048')
    k.box(0, 0.8, -0.05, 0.22, 0.05, 0.02, 'metal:#6d6a5e')
    k.box(0, -0.06, 0.24, 1.3, 0.16, 0.5, 'stone:#6f6b66')
    k.box(0, 2.46, 0.26, 1.7, 0.09, 0.56, boards)
    k.box(0, 2.37, 0.2, 1.5, 0.1, 0.42, boards)
    for (const s of [-1, 1]) {
      k.box(s * 0.68, 2.22, 0.14, 0.1, 0.34, 0.26, boards)
      k.box(s * 0.68, 2.02, 0.07, 0.08, 0.16, 0.12, boards)
    }
  })
  k.sign(0, 3.1, 0.062, 2, 0.45, 'FLYING PIG', '#eeece4', '#b8964a', 0, {
    font: 'Georgia,serif',
    height: 0.66,
    border: false,
    raised: true,
    tracking: 0.06,
  })
  k.box(0, 3.1, 0.028, 2.06, 0.51, 0.056, '#d8d5cb')
  for (const x of [-1.22, 1.22]) lantern(k, x)
  k.box(0, range.eaves - 0.08, 0.14, 2 * half + 0.1, 0.26, 0.28, boards)
}

/** Gable wall with a stack at its peak. */
function gable(k: Kit, low: number, holes: Hole[]) {
  const w = deep / 2
  pierced(k, [-w, w], [low, range.eaves], holes, brick, { depth: 0.09 })
  k.tri([-w, range.eaves, 0], [w, range.eaves, 0], [0, range.ridge, 0], brick)
  const run = Math.hypot(w + 0.2, range.ridge - range.eaves + 0.1),
    pitch = Math.atan2(range.ridge - range.eaves, w)
  for (const s of [-1, 1])
    k.box((s * w) / 2, (range.eaves + range.ridge) / 2 - 0.02, 0.08, run, 0.2, 0.06, boards, 0, 0, -s * pitch)
  // Odd courses of pinker brick
  for (let i = 0; i < 26; i++) {
    const u = ((i * 0.618) % 1) * 2 * w - w,
      v = 0.6 + ((i * 0.382) % 1) * (range.eaves - 0.9)
    if (w - Math.abs(u) < 0.4) continue
    if (holes.some(([x, y, a, h]) => Math.abs(u - x) < a / 2 + 0.6 && v > y - 0.3 && v < y + h + 0.4)) continue
    panel(k, u - 0.23, v, u + 0.23, v + 0.075, 0.004, pink)
  }
  for (const hole of holes) {
    const [x, y, a, h] = hole
    if (h > 1.4) sash(k, hole, 2, '#dedacd', 0.09)
    else light(k, hole, -0.09, '#dedacd', [0], 0.5)
    k.box(x, y + h + 0.13, 0.012, a + 0.4, 0.26, 0.03, 'stone:#a99c86')
    k.box(x, y - 0.05, 0.04, a + 0.2, 0.1, 0.12, 'stone:#a99c86')
  }
  k.box(0, 8, -0.32, 1.05, 2, 0.62, brick)
  k.box(0, 9.05, -0.32, 1.17, 0.24, 0.74, 'stock:#b5a283')
  for (const u of [-0.28, 0.28]) k.cyl(u, 9.3, -0.32, 0.1, 0.12, 0.3, '#a5644a', 8)
}

const model: BuildingDetail = {
  id: 'w151081936',
  name: 'The Flying Pig',
  view: [985, 1060, 975.4, 1061.6, 2.6],
  eaves: range.eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6) return false
    const x = (p[3][0] + p[4][0]) / 2,
      z = (p[3][1] + p[4][1]) / 2,
      yaw = Math.atan2(p[3][1] - p[4][1], p[4][0] - p[3][0])
    const low = -0.6
    const grade = (u: number, v: number) => {
      if (k.scope === 'building') return 0
      const px = x + u * Math.cos(yaw) + v * Math.sin(yaw),
        pz = z - u * Math.sin(yaw) + v * Math.cos(yaw)
      return terrainHeight(px, pz) - foundationLevel(site)
    }
    k.at(x, 0, z, yaw, () => {
      front(k, low, grade(0, 0.4))
      // South gable on the left, north gable on the right
      k.at(-half, 0, -deep / 2, -Math.PI / 2, () => gable(k, low, [[-1.4, 3.6, 0.95, 1.05]]))
      k.at(half, 0, -deep / 2, Math.PI / 2, () =>
        gable(k, low, [
          [2.3, 3.75, 1, 0.95],
          [2.05, 1, 0.75, 1.55],
        ])
      )
      // Rear of the front range beside the wing
      k.at((wing.x - half) / 2, 0, -deep, Math.PI, () => {
        const w = (wing.x + half) / 2
        pierced(k, [-w, w], [low, range.eaves], [[0.2, 3.6, 0.9, 1.4]], brick)
        sash(k, [0.2, 3.6, 0.9, 1.4], 1, '#dedacd')
      })
      const { eaves, ridge } = wing,
        w = half - wing.x,
        d = (end - deep) / 2,
        mid = (half + wing.x) / 2
      const north: Hole[] = [
          [-3.4, 2.5, 0.55, 1.9],
          [-2.5, 2.5, 0.55, 1.9],
          [0.9, 3.3, 1, 1.4],
          [2, 0.9, 1, 1.4],
        ],
        south: Hole[] = [
          [-1.8, 3.3, 0.9, 1.3],
          [1.8, 3.3, 0.9, 1.3],
          [1.6, 0.9, 1, 1.4],
        ]
      for (const [s, holes] of [
        [1, north],
        [-1, south],
      ] as const)
        k.at(s > 0 ? half : wing.x, 0, -(deep + d), (s * Math.PI) / 2, () => {
          pierced(k, [-d, d], [low, eaves], holes, brick)
          for (const hole of holes) {
            sash(k, hole, 2, '#dedacd')
            k.box(hole[0], hole[1] + hole[3] + 0.12, 0.012, hole[2] + 0.3, 0.24, 0.03, 'stone:#a99c86')
          }
          if (s < 0) k.box(-0.6, 1, 0.02, 0.95, 2.05, 0.06, '#30424f')
          k.box(0, eaves - 0.02, 0.09, 2 * d, 0.11, 0.12, iron)
        })
      k.at(mid, 0, -end, Math.PI, () => {
        pierced(k, [-w / 2, w / 2], [low, eaves], [], brick)
        k.tri([-w / 2, eaves, 0], [w / 2, eaves, 0], [0, ridge, 0], brick)
      })
      // Both roofs. The wing runs in under the rear slope of the range.
      const over = 0.24,
        fall = ((range.ridge - range.eaves) / (deep / 2)) * over
      const [l, r, f] = [-half - 0.1, half + 0.1, range.eaves - fall + 0.08]
      sheet(
        k,
        [
          [l, f, over],
          [r, f, over],
          [r, range.ridge + 0.06, -deep / 2],
          [l, range.ridge + 0.06, -deep / 2],
        ],
        slate
      )
      sheet(
        k,
        [
          [r, f, -deep - over],
          [l, f, -deep - over],
          [l, range.ridge + 0.06, -deep / 2],
          [r, range.ridge + 0.06, -deep / 2],
        ],
        slate
      )
      k.rod(l, range.ridge + 0.08, -deep / 2, r, range.ridge + 0.08, -deep / 2, 0.09, 'slate:#5f6265', 6)
      const near = -deep / 2 - 1.9,
        drop = ((ridge - eaves) / (w / 2)) * 0.2
      sheet(
        k,
        [
          [half + 0.2, eaves - drop + 0.05, near],
          [half + 0.2, eaves - drop + 0.05, -end - 0.1],
          [mid, ridge + 0.05, -end - 0.1],
          [mid, ridge + 0.05, near],
        ],
        slate
      )
      sheet(
        k,
        [
          [wing.x - 0.2, eaves - drop + 0.05, -end - 0.1],
          [wing.x - 0.2, eaves - drop + 0.05, near],
          [mid, ridge + 0.05, near],
          [mid, ridge + 0.05, -end - 0.1],
        ],
        slate
      )
      // Crested ridge tiles
      k.rod(mid, ridge + 0.07, near, mid, ridge + 0.07, -end - 0.1, 0.08, 'slate:#5f6265', 6)
      for (let v = near - 0.3; v > -end; v -= 0.45)
        k.box(mid, ridge + 0.17, v, 0.05, 0.12, 0.2, 'slate:#5f6265')
      k.box(mid, ridge + 0.5, -13.4, 0.6, 1.9, 0.6, brick)
      k.box(mid, ridge + 1.4, -13.4, 0.72, 0.16, 0.72, 'stock:#b5a283')
      k.cyl(mid, ridge + 1.66, -13.4, 0.1, 0.12, 0.36, '#c0a27c', 8)
      pipe(k, half + 0.07, -deep + 0.5, low, range.eaves - 0.7)
    })
    return true
  },
}
export default model
