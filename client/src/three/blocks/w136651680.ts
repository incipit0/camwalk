import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { casements, face, masonry, slope } from '../regional/barnabasChurch'
import { coat } from '../regional/homeFinish'
import { glazed, houseDoor, pitched } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Cardozo Kindersley Workshop, letter cutters, at 152 Victoria Road: the Boys School of
// St Luke's of 1874 (conservation area appraisal of June 2012, page 48) with later wings.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Seen: https://www.geograph.org.uk/photo/8438876 (19 October 2026), from the south-west. The
// brick hall with three tall windows under one lintel, the dark name board beside them, the
// vent, the side stack with one red pot, the orange stack behind, the roof lights, and the
// wing with white boards above brick and glass.
// https://www.geograph.org.uk/photo/6663716 (24 September 2019), the gable from the front:
// the panes, the words on the board and the bushes behind the wall.
// Measured: ridges, eaves and the plan of the roofs in the Environment Agency 1 m height
// survey flown on 11 December 2019.
// Estimates: everything behind the hall and the wing, which no photograph shows, and the
// lettering of the board, which is not a copy of the workshop's own.
const brick = coat('gault:#a3916d').tint,
  boards = coat('board:#eceae3').tint,
  tile = coat('plain:#8d5a45').tint,
  orange = coat('brick:#a8633f').tint,
  white = '#eeece4',
  dark = '#33332f',
  base = -0.5

// Metres east along the front of the hall, then north from it.
const wall = (
  k: Kit,
  a: Vec2,
  b: Vec2,
  top: number,
  paint?: (w: number) => void,
  finish = brick,
  foot = base
) =>
  face(k, [a[0], -a[1]], [b[0], -b[1]], (w) => {
    masonry(k, [[0, foot], [w, foot], [w, top], [0, top]], [], finish) // prettier-ignore
    paint?.(w)
  })
const range = (
  k: Kit,
  [u, v]: Vec2,
  yaw: number,
  roof: Pick<Parameters<typeof pitched>[1], 'w' | 'd' | 'eaves' | 'ridge' | 'wall' | 'trim'>
) => k.at(u, 0, -v, yaw, () => pitched(k, { over: 0.25, verge: 0.18, finish: tile, ...roof }))
/** Roof light in the west slope of the hall, just above its tiles. */
function rooflight(k: Kit, v: number, long: number) {
  const at = (u: number) => 4 + (2.15 * u) / 3.8 + 0.06
  slope(
    k,
    [
      [1.5, at(1.5), -v],
      [1.5, at(1.5), -v - long],
      [2.9, at(2.9), -v - long],
      [2.9, at(2.9), -v],
    ],
    'glass:#6f8390'
  )
}

function hall(k: Kit) {
  range(k, [3.8, 4.9], Math.PI / 2, { w: 4.9, d: 3.8, eaves: 4, ridge: 6.15, wall: brick, trim: dark })
  wall(k, [0, 0], [7.6, 0], 4, () => {
    // Three windows of small panes share one lintel.
    for (const x of [3, 4.35, 5.7])
      casements(k, x, 1.15, 1.02, 2.6, 2, 4, { frame: white, sill: dark, head: '' })
    k.box(4.35, 3.92, 0.012, 4.2, 0.3, 0.05, '#ddd3bd')
    k.box(4.35, 4.98, 0.02, 0.62, 0.75, 0.05, dark)
    for (let i = 0; i < 5; i++) k.box(4.35, 4.72 + i * 0.13, 0.055, 0.5, 0.03, 0.05, '#5a5a54')
    k.box(1.35, 2.45, 0.02, 1.05, 1.3, 0.05, '#34393c')
    for (const [i, line] of ['David', 'Kindersley’s', 'Workshop'].entries())
      k.sign(1.35, 2.82 - i * 0.29, 0.05, 0.92, 0.25, line, '#34393c', '#e6e2d6', 0, { font: 'Georgia, serif' })
  })
  // West side to the forecourt, with its stack.
  wall(k, [0, 9.1], [0, 0], 4, () => {
    for (const x of [1.35, 6.4])
      casements(k, x, 0.75, 1.1, 2.55, 2, 4, { frame: white, sill: '#ddd8ca', head: '#ddd3bd' })
    k.box(4.1, 1.6, 0.14, 1.15, 4.2, 0.3, brick)
  })
  k.box(0.05, 4.5, -5, 0.62, 2.5, 0.85, brick)
  k.box(0.05, 5.78, -5, 0.74, 0.12, 0.97, brick)
  k.cyl(0.05, 6.12, -5, 0.1, 0.14, 0.56, 'terracotta:#b4553a', 8)
  rooflight(k, 2.4, 1.1)
  rooflight(k, 6.3, 1.1)
  // The large stack behind the ridge.
  k.box(4.6, 6.7, -8.6, 1.15, 1.9, 0.9, orange)
  k.box(4.6, 7.72, -8.6, 1.35, 0.16, 1.1, orange)
  // Low part along the east side.
  wall(k, [7.6, 0], [7.6, 9.4], 4, undefined, brick, 0)
  wall(k, [7.6, 3.2], [8.9, 3.2], 2.4)
  wall(k, [8.9, 3.2], [8.9, 12.2], 2.4, (w) => {
    for (const x of [1.6, 4.4, 7.2]) glazed(k, w - x, 1.05, 1.2, 1.05, { lights: 2, frame: white })
  })
  slope(
    k,
    [
      [9.1, 2.38, -3.1],
      [9.1, 2.38, -12.2],
      [7.6, 3, -12.2],
      [7.6, 3, -3.1],
    ],
    tile
  )
}

function wings(k: Kit) {
  // White boards above brick and glass, along the back of the forecourt.
  range(k, [1.15, 12.1], 0, { w: 6.45, d: 3, eaves: 5.4, ridge: 7.05, wall: boards, trim: white })
  wall(k, [-5.3, 9.1], [7.6, 9.1], 5.4, undefined, boards, 2.5)
  wall(k, [-5.3, 9.1], [0, 9.1], 2.5, () => {
    glazed(k, 1.7, 0.75, 2.3, 1.55, { lights: 3, frame: white })
    glazed(k, 4.15, 0.75, 1.2, 1.55, { lights: 2, frame: white })
    k.box(2.65, 2.5, 0.03, 5.3, 0.16, 0.08, white)
    for (const x of [1.7, 4]) glazed(k, x, 3.45, 1.05, 1.2, { lights: 2, frame: dark })
  })
  wall(
    k,
    [-5.3, 15.1],
    [-5.3, 9.1],
    5.4,
    () => glazed(k, 3, 3.4, 1.5, 1.25, { lights: 2, frame: dark }),
    boards,
    2.5
  )
  wall(k, [-5.3, 20.5], [-5.3, 9.1], 2.5, () => {
    k.box(5.7, 2.5, 0.03, 11.4, 0.16, 0.08, white)
    houseDoor(k, 9.6, 0, '#39434a', white)
    glazed(k, 7.3, 0.75, 2, 1.55, { lights: 3, frame: white })
    glazed(k, 3, 0.95, 1.4, 1.2, { lights: 2, frame: white })
  })
  wall(k, [7.6, 9.1], [7.6, 15.1], 5.4, undefined, brick, 2.4)

  // Two ranges run back from it with a narrow yard between them.
  range(k, [-2.3, 17.1], Math.PI / 2, { w: 3.4, d: 3, eaves: 5.2, ridge: 6.5, wall: brick, trim: white })
  wall(
    k,
    [-5.3, 20.5],
    [-5.3, 15.1],
    5.2,
    () => glazed(k, 2.7, 3.4, 1.3, 1.2, { lights: 2, frame: white }),
    brick,
    2.5
  )
  wall(k, [0.7, 20.5], [-5.3, 20.5], 5.2, (w) => {
    glazed(k, w / 2, 0.95, 1.6, 1.2, { lights: 2, frame: white })
    glazed(k, w / 2, 3.35, 1.3, 1.2, { lights: 2, frame: white })
  })
  wall(k, [0.7, 15.1], [0.7, 20.5], 5.2, undefined, brick, 3.8)
  wall(k, [2.1, 20.5], [0.7, 20.5], 4)
  k.box(1.4, 3.95, -17.8, 1.4, 0.1, 5.4, 'leaded:#5b6066')

  range(k, [4.5, 18.8], Math.PI / 2, { w: 3.8, d: 2.4, eaves: 5, ridge: 6.6, wall: brick, trim: white })
  range(k, [6.6, 15.5], 0, { w: 2.3, d: 3.2, eaves: 4.7, ridge: 6.65, wall: brick, trim: white })
  wall(k, [8.9, 12.2], [8.9, 18.7], 4.7, (w) => {
    for (const x of [1.7, w - 1.7]) glazed(k, x, 0.95, 1.4, 1.25, { lights: 2, frame: white })
    glazed(k, w / 2, 3.2, 1.3, 1.2, { lights: 2, frame: white })
  })
  wall(k, [8.9, 18.7], [7, 18.7], 4.7)
  wall(k, [7.6, 12.2], [8.9, 12.2], 4.7, undefined, brick, 2.3)
  wall(k, [6.9, 18.7], [6.9, 22.6], 5)
  wall(k, [6.9, 22.6], [2.1, 22.6], 5, (w) => glazed(k, w / 2, 0.95, 1.5, 1.2, { lights: 2, frame: white }))
  wall(k, [2.1, 22.6], [2.1, 15.1], 5)
}

const model: BuildingDetail = {
  id: 'w136651680',
  name: 'Cardozo Kindersley Workshop',
  aliases: ['Kindersley Workshop', 'Letter cutters', '152 Victoria Road'],
  view: [-51.5, -1277.8, -41, -1290, 2.6],
  wall: brick,
  roof: tile,
  eaves: 4,
  mass(k, { points }) {
    if (points.length !== 12) return false
    const [a, b] = [points[1], points[2]]
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      hall(k)
      wings(k)
    })
    return true
  },
}
export default model
