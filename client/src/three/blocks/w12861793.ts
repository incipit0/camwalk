import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  annulus,
  arc,
  brick,
  brickTop,
  clear,
  dark,
  edge,
  glass,
  ground,
  hoop,
  panel,
  seam,
  steel,
  stone,
  timber,
  zinc,
} from '../regional/mathsCentreParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Betty and Gordon Moore Library by Edward Cullinan Architects, 2001: a drum of
// brick and stone under two rings of zinc, with a glass reading room on top.
// Measured: levels, set-backs and the fold of the top roof, Environment Agency
// 1 m lidar, December 2019.
// Courses, windows and entrance: Betty_Gordon_Moore_Lib_Cambridge.jpg, Wikimedia
// Commons, and cms.cam.ac.uk/history-construction-cms-buildings (2001).
// Estimated: the north and east sides, which repeat the photographed south-west.
const middle: [number, number] = [-975.07, -691.37],
  wall = 15.55,
  bays = 16,
  turn = (2 * Math.PI) / bays,
  /** Middle of the entrance bay, facing the gatehouse. */
  door = -0.17,
  around = Math.PI * 2

/** Brackets under a round roof. */
function brackets(k: Kit, r: number, y: number, count: number, over: number) {
  for (let i = 0; i < count; i++)
    k.at(0, 0, 0, (i * around) / count, () => k.box(0, y, r + over / 2, 0.06, 0.16, over, steel, 0.06))
}

function base(k: Kit) {
  const low = 5.05,
    deep = wall - 0.26,
    pier = 0.105
  for (let i = 0; i < bays; i++) {
    const mid = door + i * turn,
      [a, b] = [mid - turn / 2, mid + turn / 2]
    k.at(0, 0, 0, a, () =>
      k.box(0, (low + brickTop) / 2, wall - 0.17, 2 * pier * wall, brickTop - low, 0.36, brick)
    )
    // Beside the doors a narrow window at each side of the tall opening
    const open: [number, number][] = i
      ? [[a + pier, b - pier]]
      : [
          [a + pier, a + pier + 0.055],
          [b - pier - 0.055, b - pier],
        ]
    for (const [p, q] of open) {
      for (const [y, Y, finish] of [
        [8.84, 9.5, panel],
        [8, 8.63, dark],
        [6.32, 7.79, glass],
        [low, 6.13, panel],
      ] as const)
        arc(k, deep, p, q, y, Y, finish)
      const n = Math.max(1, Math.round((q - p) / 0.075))
      for (let j = 1; j < n; j++)
        k.at(0, 0, 0, p + ((q - p) * j) / n, () => k.box(0, 7.48, deep + 0.03, 0.07, 2.4, 0.08, steel))
    }
    if (!i) {
      for (const s of [-1, 1])
        k.at(0, 0, 0, mid + s * 0.075, () =>
          k.box(0, (low + brickTop) / 2, wall - 0.17, 0.55, brickTop - low, 0.36, brick)
        )
    }
    for (const y of [9.6, 8.735, 7.895, 6.225])
      if (i) hoop(k, deep, wall + 0.07, a, b, y - 0.095, y + 0.095, stone)
      else
        for (const [p, q] of [
          [a, mid - 0.058],
          [mid + 0.058, b],
        ])
          hoop(k, deep, wall + 0.07, p, q, y - 0.095, y + 0.095, stone)
    // Glass of the first floor
    arc(k, wall - 0.1, a, b, 9.75, 11.3, glass)
    for (let j = 0; j < 5; j++)
      k.at(0, 0, 0, a + (turn * j) / 5, () =>
        k.box(0, 10.52, wall - 0.06, j ? 0.08 : 0.55, 1.56, 0.12, j ? steel : panel)
      )
  }
  hoop(k, wall - 0.3, wall, 0, around, 11.3, 11.9, panel)
  // Entrance, two floors high and set back between brick piers
  k.at(0, 0, 0, door, () => {
    const y = ground(middle[0] + 16.2 * Math.sin(door), middle[1] + 16.2 * Math.cos(door))
    k.box(0, (y + 9.7) / 2, wall - 0.75, 1.9, 9.7 - y, 0.06, dark)
    for (const x of [-0.9, 0, 0.9]) k.box(x, (y + 9.7) / 2, wall - 0.7, 0.07, 9.7 - y, 0.1, steel)
    k.box(0, y + 2.5, wall - 0.68, 1.9, 0.4, 0.12, panel)
    for (const s of [-1, 1]) k.box(s * 0.12, y + 1.1, wall - 0.62, 0.04, 0.8, 0.06, edge)
    k.box(0, y - 0.01, wall - 0.1, 1.9, 0.06, 1.3, stone)
  })
}

/** Zinc ring from its eaves to the drum above, with standing seams. */
function cover(k: Kit, R: number, r: number, low: number, high: number, inside: number) {
  annulus(k, r, R, 0, around, high, low, zinc, 0.1)
  annulus(k, inside, R, 0, around, low + (R - inside) * 0.12 - 0.16, low - 0.16, timber, 0.13, true)
  arc(k, R, 0, around, low - 0.17, low + 0.01, edge, 0.1)
  for (let i = 0; i < 64; i++)
    k.at(0, 0, 0, (i * around) / 64, () =>
      sheet(
        k,
        [
          [-0.035, low + 0.03, R],
          [0.035, low + 0.03, R],
          [0.02, high + 0.03, r],
          [-0.02, high + 0.03, r],
        ],
        seam
      )
    )
}

/** Two halves of a folded roof over the reading room. The fold runs almost east and west. */
function crown(k: Kit) {
  const r = 5.7,
    R = 6.7,
    top = (z: number) => 19.35 + 0.22 * Math.abs(z)
  k.at(0, 0, 0, 0.2, () => {
    hoop(k, 5.4, r + 0.05, 0, around, 16.2, 17.1, panel)
    arc(k, r, 0, around, 17.1, (a) => top(r * Math.cos(a)) - 0.12, clear, 0.2)
    for (let i = 0; i < 24; i++) {
      const a = (i * around) / 24,
        y = top(r * Math.cos(a)) - 0.12
      k.at(0, 0, 0, a, () => k.box(0, (17.1 + y) / 2, r + 0.03, 0.07, y - 17.1, 0.1, steel))
    }
    arc(k, r + 0.05, 0, around, 18.3, 18.4, steel, 0.2)
    for (const s of [1, -1]) {
      const n = 18
      for (let i = 0; i < n; i++) {
        const p = (j: number, drop: number): P3 => {
          const a = (j / n - 0.5) * Math.PI + (s > 0 ? 0 : Math.PI),
            [x, z] = [R * Math.sin(a), R * Math.cos(a)]
          return [x, top(z) - drop, z]
        }
        const o: P3 = [0, top(0), 0],
          u: P3 = [0, top(0) - 0.22, 0]
        sheet(k, [o, p(i, 0), p(i + 1, 0)], zinc)
        sheet(k, [u, p(i + 1, 0.22), p(i, 0.22)], timber)
        sheet(k, [p(i, 0.22), p(i + 1, 0.22), p(i + 1, 0), p(i, 0)], edge)
      }
    }
  })
}

const model: BuildingDetail = {
  id: 'w12861793',
  name: 'Betty and Gordon Moore Library',
  aliases: ['Moore Library'],
  view: [-990, -664, -978, -684, 6],
  wall: brick,
  eaves: 6,
  roofRise: 0,
  mass(k, site) {
    k.at(middle[0], -foundationLevel(site), middle[1], 0, () => {
      base(k)
      cover(k, 16.9, 12.2, 11.8, 12.4, wall - 0.2)
      brackets(k, wall, 11.75, 48, 1.3)
      hoop(k, 11.9, 12.1, 0, around, 12.3, 13.35, panel)
      arc(k, 12.05, 0, around, 13.35, 14.8, glass, 0.1)
      for (let i = 0; i < 48; i++)
        k.at(0, 0, 0, (i * around) / 48, () => k.box(0, 14.08, 12.08, 0.08, 1.5, 0.12, steel))
      arc(k, 12.1, 0, around, 14.8, 15.35, steel, 0.13)
      cover(k, 13.3, 5.4, 15.2, 16.75, 12)
      brackets(k, 12.1, 15.12, 36, 1.15)
      crown(k)
    })
    return true
  },
}
export default model
