import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { both, brickwork, rain, survey, tiles } from '../regional/selwynRange'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Garden store beside White Cottage. The 2022 surface gives a ridge about
// 3.8 m high over the east side and a lower strip along the west. The 2023
// college map draws a tiled gable roof and a glass lean-to there. No photograph
// was found. Brick, doors and glazing are plain estimates without any signs.
const origin: Vec2 = [-677.1, 389.9],
  turn = (-0.6 * Math.PI) / 180
const brick = 'brick:#b3958a',
  tile = 'slate:#a59a95',
  white = '#dfddd4',
  pane = 'glass:#8c9a99'
const south = 4.57,
  north = -4.62,
  east = 2.7,
  joint = -1.3,
  west = -2.85
const foot = 2.4,
  ridge = 3.8

function paint(k: Kit, level: number) {
  const wall = survey(k, origin, turn, level)
  const mid = (east + joint) / 2,
    half = (east - joint) / 2,
    t = (ridge - foot) / half
  for (const side of ['s', 'n'] as const)
    wall(side, joint, east, side === 's' ? south : north, ({ w, base }) => {
      brickwork(k, w, base, foot, ridge + 0.02, [], brick)
      k.box(0, (0.24 + base) / 2, 0.01, w, 0.24 - base, 0.06, 'brick:#85736c')
      for (const s of both)
        k.box(
          (s * w) / 4,
          (foot + ridge) / 2 - 0.05,
          0.05,
          Math.hypot(half, ridge - foot) + 0.2,
          0.15,
          0.05,
          '#5b5047',
          0,
          0,
          -s * Math.atan(t)
        )
    })
  wall('e', north, south, east, ({ w, base }) => {
    brickwork(k, w, base, foot, foot, [{ x: 1.4, w: 2.2, sill: base, head: 2.08 }], brick)
    k.box(1.4, 1.03, -0.08, 2.2, 2.1, 0.07, '#4e5a4c')
    for (let i = 1; i < 12; i++)
      k.box(1.4 + (i / 12 - 0.5) * 2.2, 1.03, -0.042, i === 6 ? 0.03 : 0.012, 2.06, 0.01, '#39433a')
    k.box(1.4, 2.13, 0.0, 2.44, 0.14, 0.1, 'brick:#85736c')
    k.box(0, foot - 0.2, 0.22, w, 0.09, 0.1, rain)
  })
  // Lean-to glasshouse on a low brick base against the west wall.
  const eave = 1.62,
    top = 2.0
  wall('w', north, south, joint, ({ w, base }) => brickwork(k, w, base, foot, foot, [], brick))
  wall('w', north, south, west, ({ w, base }) => {
    k.box(0, (0.62 + base) / 2, -0.08, w, 0.62 - base, 0.16, brick)
    panel(k, 0, (0.62 + eave) / 2, -0.04, w, eave - 0.62, pane, 0.96)
    const n = 12
    for (let i = 0; i <= n; i++)
      k.box((i / n - 0.5) * (w - 0.05), (0.62 + eave) / 2, -0.03, 0.05, eave - 0.62, 0.06, white)
    for (const y of [0.65, eave]) k.box(0, y, -0.02, w, 0.06, 0.1, white)
  })
  for (const side of ['s', 'n'] as const)
    wall(side, west, joint, side === 's' ? south : north, ({ w, at, base }) => {
      const a = at(west),
        b = at(joint)
      k.box(0, (0.62 + base) / 2, -0.08, w, 0.62 - base, 0.16, brick)
      k.tri([a, 0.62, -0.04], [b, 0.62, -0.04], [b, top, -0.04], pane)
      k.tri([a, 0.62, -0.04], [b, top, -0.04], [a, eave, -0.04], pane)
      for (const x of [a, 0, b]) k.box(x, 1.2, -0.03, 0.05, 1.16, 0.06, white)
      k.box(0, (eave + top) / 2, -0.02, w + 0.05, 0.06, 0.08, white, 0, 0, Math.atan2(top - eave, b - a))
    })
  const over = west - 0.12,
    dip = eave - 0.12 * ((top - eave) / (joint - west)) + 0.03
  k.tri([over, dip, north], [over, dip, south], [joint, top + 0.03, south], pane)
  k.tri([over, dip, north], [joint, top + 0.03, south], [joint, top + 0.03, north], pane)
  for (let i = 0; i <= 12; i++) {
    const z = north + ((south - north) * i) / 12
    k.rod(over, dip + 0.02, z, joint, top + 0.05, z, 0.022, white, 4)
  }
  for (const s of both) {
    const u = mid + s * (half + 0.24)
    tiles(
      k,
      [
        [u, foot - 0.24 * t, north - 0.1],
        [u, foot - 0.24 * t, south + 0.1],
        [mid, ridge, south + 0.1],
        [mid, ridge, north - 0.1],
      ],
      tile
    )
  }
  k.box(mid, ridge + 0.02, (north + south) / 2, 0.2, 0.09, south - north + 0.2, 'brick:#b98676')
}

const model: BuildingDetail = {
  id: 'w119695175',
  name: 'White Cottage Garden Store',
  partOf: 'w112682557',
  view: [-680, 396.4, -677, 394.45, 1.7],
  wall: brick,
  roof: tile,
  eaves: foot,
  mass(k, site) {
    const level = foundationLevel(site)
    k.at(origin[0], 0, origin[1], -turn, () => paint(k, level))
    return true
  },
}
export default model
