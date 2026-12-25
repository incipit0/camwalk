import type { Vec2 } from '../../geo'
import {
  along,
  behind,
  brick,
  dark,
  foot,
  glass,
  groundAt,
  leadRoof,
  lowBlock,
  stone,
} from '../regional/burrellsParts'
import { sash, stack, timber } from '../regional/burrellsVillas'
import type { Kit } from '../kit'
import { pitched } from '../regional/placeParts'
import { quad } from '../regional/wychfieldParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Butler House, Burrell's Field, by David Roberts and Geoffrey Clarke, 1978 to 1979, with the
// common room of 1995 by MacCormac Jamieson Prichard in front.
//   Common room and terrace, 4 March 2000: https://www.cambridge2000.com/cambridge2000/html/0003/P3040219.html
//   Entrance side, 4 March 2007: https://commons.wikimedia.org/wiki/File:Burrell's_Field_main_entrance.jpg
// The map and the 1 m lidar of December 2019 give three stepped squares, their roofs and the
// vents on top. Estimated: which bay of each wall has an oriel, and the west porch.
const wall = 'stock:#e6b498',
  boards = 'matte:#5a4035',
  tiles = 'pantile:#e0a27c',
  leadTop = 'metal:#8b9296'
const eaves = 9.6
const wood = { paint: timber, rows: 0 }

function front(k: Kit, w: number, low: number, doors: boolean, flip: boolean) {
  quad(k, 0, w, low, 7.6, 0, wall)
  quad(k, 0, w, 7.6, eaves, 0.03, boards)
  k.box(w / 2, 7.6, 0.03, w, 0.14, 0.1, stone)
  const x = (t: number) => (flip ? 1 - t : t) * w
  // Oriels rise through two storeys on stone sills, with a lead top.
  for (const y of [2.55, 5.15]) {
    k.box(x(0.2), y + 0.42, 0.2, 2.7, 0.74, 0.4, wall)
    k.at(x(0.2), 0, 0.4, 0, () => sash(k, 0, y + 0.8, 2.6, 1.35, { ...wood, bars: 1 }))
    for (const s of [-1, 1]) k.box(x(0.2) + s * 1.32, y + 1.47, 0.2, 0.06, 1.4, 0.4, timber)
    k.box(x(0.2), y + 2.24, 0.24, 2.9, 0.16, 0.62, leadTop)
    sash(k, x(0.82), y + 0.75, 1.5, 1.4, { ...wood, bars: 1 })
    for (const t of [0.46, 0.58]) sash(k, x(t), y + 0.85, 0.6, 0.85, { ...wood, bars: 0 })
  }
  k.box(x(0.2), 2.55, 0.22, 2.8, 0.12, 0.5, stone)
  for (const t of [0.11, 0.22, 0.45, 0.56, 0.78, 0.89])
    k.at(0, 0, 0.03, 0, () => sash(k, x(t), 7.95, 1.05, 1.3, { ...wood, bars: 0 }))
  if (!doors) return
  k.box(x(0.52), 1.1, 0.03, 2.4, 2.3, 0.08, timber)
  quad(k, x(0.52) + 0.15, x(0.52) + 1.05, 0.25, 2.1, 0.08, glass)
  k.box(x(0.52), 2.36, 0.5, 2.9, 0.14, 1.1, leadTop)
}

const garden: [Vec2, Vec2] = [
  [-723.9, -268.9],
  [-710.8, -279.9],
]
const model: BuildingDetail = {
  id: 'w133762426',
  name: 'Butler House, Burrell’s Field',
  partOf: 'w133762415',
  view: [-746, -297.5, -741, -283, 5],
  eaves,
  roofRise: 0,
  mass(k, site) {
    const low = foot(k, site)
    // Middle, width and depth of each square, then the sides with a door.
    for (const [x, z, w, d, door] of [
      [-737.6, -276.75, 11.9, 12, 2],
      [-728, -284.6, 11.5, 11.5, 2],
      [-719, -291.6, 11.8, 11.5, 2],
    ])
      k.at(x, 0, z, -0.089, () => {
        for (let i = 0; i < 4; i++) {
          const [across, deep] = i % 2 ? [d, w] : [w, d]
          k.at(0, 0, 0, (i * Math.PI) / 2, () =>
            k.at(-across / 2, 0, deep / 2, 0, () => front(k, across, low, i === door, i > 1))
          )
        }
        const roof = { finish: tiles, wall: boards, trim: '#3f332c' }
        pitched(k, {
          ...roof,
          w: w / 2,
          d: d / 2,
          eaves,
          ridge: 11.9,
          hips: [w / 2 - 0.4, w / 2 - 0.4],
          over: 0.6,
        })
        k.box(0, 11.75, 0, 3.8, 1.1, 3.8, boards)
        for (const y of [11.75, 12.05]) k.box(0, y, 0, 3.94, 0.1, 3.94, '#8a7464')
        pitched(k, { ...roof, w: 1.9, d: 1.9, eaves: 12.3, ridge: 13.1, hips: [1.75, 1.75], over: 0.35 })
      })
    k.at(-732.6, 0, -283.4, -0.089, () => stack(k, 0, 0, 10, 13.2, wall, 1))
    lowBlock(
      k,
      site,
      [
        [-743.3, -277.8],
        [-743, -282.8],
        [-743.1, -280.9],
        [-745.6, -281.1],
        [-746, -278.1],
      ],
      2.5
    )
    lowBlock(
      k,
      site,
      [
        [-731.7, -276],
        [-729.8, -276],
        [-728.6, -274],
        [-729.4, -273.2],
        [-729.9, -269.4],
        [-725.7, -268.9],
        [-724.6, -269.7],
        [-723.9, -268.9],
        [-710.8, -279.9],
        [-710.4, -285.1],
        [-714, -285.7],
        [-722, -286.2],
        [-731.7, -282],
      ],
      2.8,
      [7, 10, 11, 12]
    )
    // Common room: pairs of stone posts, three wide windows and a door at each end.
    along(k, ...garden, (w) => {
      const sill = groundAt(k, site, behind(...garden, w / 2, -0.4)) + 0.05
      quad(k, 0, w, low, sill, 0, stone)
      quad(k, 0, w, sill, 2.8, 0, glass)
      k.box(w / 2, 2.62, 0.06, w, 0.4, 0.2, stone)
      for (const x of [0.2, 0.75, 1.95, 2.6, 6.2, 6.85, 10.25, 10.9, 14.5, 15.15, 16.35, 16.9])
        k.box(x, (sill + 2.5) / 2, 0.08, 0.32, 2.5 - sill, 0.26, stone)
      for (const x of [4.4, 8.55, 12.7]) k.box(x, (sill + 2.5) / 2, 0.03, 0.09, 2.5 - sill, 0.06, dark)
      for (const x of [1.35, 15.75])
        for (const y of [sill + 0.06, 0.9, 1.7]) k.box(x, y, 0.03, 0.9, 0.09, 0.06, dark)
    })
    const at = (s: number, t: number) => behind(...garden, s, t)
    leadRoof(k, [at(-0.9, -0.9), at(18, -0.9), at(18, 7), at(-0.9, 7)], 2.86)
    const high: Vec2[] = [at(0, 0.3), at(17.1, 0.3), at(17.1, 6.6), at(0, 6.6)]
    high.forEach((a, i) =>
      along(k, a, high[(i + 1) % 4], (w) => {
        quad(k, 0, w, 3, 3.75, 0, glass)
        const n = Math.round(w / 1.15)
        for (let j = 0; j <= n; j++) k.box((j / n) * w, 3.38, 0.03, 0.09, 0.75, 0.08, dark)
      })
    )
    leadRoof(k, [at(-0.7, -0.4), at(17.8, -0.4), at(17.8, 7.3), at(-0.7, 7.3)], 3.75)
    // Brick ends of the common room
    for (const s of [0, 17.1]) {
      const [x, z] = at(s, 1.4)
      k.at(x, 0, z, yawOf(...garden), () => k.box(0, 1.4, 0, 0.5, 2.7, 2.6, brick))
    }
    return true
  },
}
export default model
