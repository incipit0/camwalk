import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { along, annulus, atSlit, drum, face, light, lining, type Hole, type Slit } from '../regional/lasdunHall'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Chapel of Fitzwilliam College, MacCormac Jamieson Prichard, 1990 to 1991. Grade II.
// Drum and parapet: Environment Agency lidar, December 2019. The circle is fitted
// to the mapped outline and stays within 0.25 m of it. East end and south side:
// views of 2003 and 2000. Interior and window grid: Francis Helminski, 11 October 2017.
// Estimated: the north passage, which repeats the south one, and all plain heights
// within 0.2 m. The west side joins the range next door, so it has no wall of its own.
// https://www.cambridge2000.com/cambridge2000/html/0003/P30810587.html
// https://www.cambridge2000.com/cambridge2000/html/0009/P9062432.html
// https://commons.wikimedia.org/wiki/File:Chapel_Fitzwilliam_College_Cambridge_University.jpg
const centre: Vec2 = [-817.51, -1229.37],
  r = 7.63,
  thick = 0.36,
  top = 9.45,
  roof = 8.75
// The brick turns from the south-east round to the link, then from the link to the north-east.
const south: Vec2 = [0.7, 3.05],
  north: Vec2 = [4.13, 5.49],
  link: Vec2 = [south[1], north[0]]
const brick = 'stock:#adb0c0',
  white = 'plaster:#ece9e0',
  steel = 'matte:#23282b',
  oak = 'matte:#b57f45',
  room = 'matte:#d9c8ad',
  glass = 'glass:#3f4a4e',
  clear = 'plateGlass:#b5c4c6'

/** Pale bands in pairs, a coping, and two dark slits near the east end. */
function curved(k: Kit, arc: Vec2, slit: number) {
  const slits: Slit[] = [
    [slit, 0.35, 0.36, 1.95],
    [slit, 3.2, 0.36, 2.02],
  ]
  drum(k, r, arc, [-0.5, top], brick, { slits })
  for (const y of [2.4, 3.1, 5.3, 6]) drum(k, r + 0.025, arc, [y - 0.07, y + 0.07], white)
  for (const [a, y, w, h] of slits)
    atSlit(k, r, a, () => {
      const hole: Hole = [-w / 2, y, w, h]
      lining(k, hole, 0.25, brick, 0.03)
      light(k, hole, -0.22, { frame: steel, glass, bar: 0.05 })
    })
}
/** The glazed east end: a grid of thin black frames on a concrete drum, with the altar behind. */
function eastEnd(k: Kit) {
  const [front, back, half, sill, high] = [7, 5.7, 2.9, 1.95, 8.5]
  const base: Vec2 = [-0.4, 0.4],
    concrete = 'plaster:#d9cdb2'
  drum(k, 7.25, base, [-0.4, sill], concrete)
  for (const y of [0.6, 1.28]) drum(k, 7.256, base, [y - 0.008, y + 0.008], 'matte:#a89c84')
  const rows = [3.05, 4.15, 5.25, 6.35, 7.45]
  // Frame of the front: X runs from the south, Z faces east.
  k.at(front, 0, 0, Math.PI / 2, () => {
    face(k, -half, half, sill, high, 0, clear)
    for (let i = 0; i <= 5; i++) k.box((i - 2.5) * 1.16, (sill + high) / 2, 0.02, 0.08, high - sill, 0.1, steel)
    for (const y of rows) k.box(0, y, 0.02, 2 * half, y === 5.25 ? 0.12 : 0.06, 0.09, steel)
    k.box(0, sill - 0.02, 0, 2 * half + 0.12, 0.18, 0.2, steel)
    k.box(0, high, 0, 2 * half + 0.12, 0.12, 0.16, steel)
  })
  for (const s of [-1, 1]) {
    // Short return, then a dark slot down to the ground beside the brick.
    const a: Vec2 = s > 0 ? [back, half] : [front, -half],
      b: Vec2 = s > 0 ? [front, half] : [back, -half]
    along(k, a, b, (w) => {
      face(k, 0, w, sill, high, 0, clear)
      for (const y of rows) k.box(w / 2, y, 0, w, 0.05, 0.07, steel)
      k.box(w / 2, high, 0, w, 0.12, 0.1, steel)
      k.box(w / 2, sill - 0.02, 0, w, 0.18, 0.12, steel)
    })
    const foot: Vec2 = [7.25 * Math.cos(0.4), s * 7.25 * Math.sin(0.4)],
      rear: Vec2 = [back - 0.1, s * half]
    along(k, s > 0 ? rear : foot, s > 0 ? foot : rear, (w) => face(k, 0, w, -0.4, sill, 0, concrete))
    const end = s > 0 ? south[0] : north[1],
      edge: Vec2 = [(r - 0.3) * Math.cos(end), (r - 0.3) * Math.sin(end)]
    // The cut end of the brick
    k.at(0, 0, 0, -end, () =>
      k.at(r - thick / 2, 0, 0, s > 0 ? Math.PI : 0, () => face(k, -thick / 2, thick / 2, -0.4, top, 0, brick))
    )
    along(k, s > 0 ? edge : rear, s > 0 ? rear : edge, (w) => {
      light(k, [0, -0.3, w, high + 0.3], 0, {
        frame: steel,
        glass,
        posts: [w / 2],
        rails: [2.3, ...rows.map((y) => y + 0.3)],
      })
      face(k, 0, w, high, roof + 0.3, 0, brick)
    })
  }
  sheet(
    k,
    [
      [back, high + 0.35, -half],
      [back, high + 0.35, half],
      [front, high + 0.04, half],
      [front, high + 0.04, -half],
    ],
    'glass:#90a2a6'
  )
  for (const z of [-1.74, -0.58, 0.58, 1.74]) k.rod(back, high + 0.37, z, front, high + 0.07, z, 0.04, steel, 4)
  k.at(back, 0, 0, Math.PI / 2, () => face(k, -half, half, high + 0.3, roof + 0.3, 0, brick))
  // Pale room behind the glass, raised above the crypt.
  sheet(
    k,
    [
      [0.4, sill, -6],
      [0.4, sill, 6],
      [front, sill, half],
      [front, sill, -half],
    ],
    'matte:#b98f5c'
  )
  sheet(
    k,
    [
      [front, high - 0.1, -half],
      [front, high - 0.1, half],
      [0.4, high - 0.1, 6],
      [0.4, high - 0.1, -6],
    ],
    room
  )
  k.at(0.4, 0, 0, Math.PI / 2, () => face(k, -6.4, 6.4, sill, high - 0.1, 0, room))
  drum(k, r - thick - 0.05, [south[0], 1.5], [sill, high - 0.1], room, { inward: true })
  drum(k, r - thick - 0.05, [4.78, north[1]], [sill, high - 0.1], room, { inward: true })
  for (const z of [-2.75, 2.75]) k.box(5.3, 5.2, z, 0.34, 6.5, 0.34, 'plaster:#d3bf9f')
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.14
    k.at(1.4 + 4.6 * Math.cos(a), 0, 4.6 * Math.sin(a), Math.PI / 2 - a, () =>
      k.box(0, sill + 0.5, 0, 0.66, 1, 0.07, oak)
    )
  }
  k.box(4.4, sill + 0.98, 0, 0.8, 0.08, 2.4, oak)
  k.box(4.4, sill + 0.5, 0, 0.5, 0.9, 0.6, '#cbb18b')
}

/** A passage between the chapel and the range, bridged in oak and glass. X runs along its mouth. */
function mouth(k: Kit, w: number, from: number, to: number) {
  const depth = 1.5,
    wide = to - from,
    mid = (from + to) / 2,
    head = 2.35
  const hole: Hole = [from, -0.4, wide, 5.65]
  face(k, 0, from, -0.4, 8.1, 0, brick)
  face(k, to, w, -0.4, 8.1, 0, brick)
  face(k, from, to, 5.25, 8.1, 0, brick)
  lining(k, hole, depth, brick, 0, 'flags:#c9c2b2')
  // Oak and glass doors at the back of the recess.
  light(k, [from, -0.1, wide, head + 0.1], -depth + 0.06, { frame: oak, glass, posts: [wide / 2], bar: 0.12 })
  k.box(mid, head + 0.45, -0.75, wide, 0.9, 0.5, oak)
  for (let i = 1; i < 7; i++) k.box(mid, head + i * 0.13, -0.497, wide, 0.015, 0.012, 'matte:#8a5c30')
  light(k, [from, head + 0.9, wide, 5.25 - head - 0.9], -0.6, {
    frame: steel,
    glass,
    posts: [wide / 2],
    bar: 0.06,
  })
  k.box(w / 2, 8.15, -0.15, w, 0.1, 0.38, white)
}

const model: BuildingDetail = {
  id: 'w112374493',
  name: 'Fitzwilliam College Chapel',
  view: [-802, -1221.5, -810.5, -1228.5, 4.5],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 18) return false
    k.at(centre[0], 0, centre[1], 0, () => {
      curved(k, south, 0.87)
      curved(k, north, 5.33)
      const whole: Vec2 = [south[0], north[1]]
      drum(k, r, link, [8, top], brick)
      drum(k, r + 0.05, whole, [top, top + 0.16], white)
      annulus(k, [r - thick, r + 0.05], whole, top + 0.16, white)
      drum(k, r - thick, whole, [roof, top + 0.16], brick, { inward: true })
      // Low metal cone inside the parapet, cut straight across above the east end.
      const n = 24,
        rim = Array.from({ length: n + 1 }, (_, i): P3 => {
          const a = whole[0] + ((whole[1] - whole[0]) * i) / n
          return [(r - thick) * Math.cos(a), roof, (r - thick) * Math.sin(a)]
        })
      rim.forEach((a, i) => k.tri([0, roof + 0.4, 0], rim[(i + 1) % (n + 1)], a, 'metal:#8b949b'))
      eastEnd(k)
      const at = (i: number): Vec2 => [p[i][0] - centre[0], p[i][1] - centre[1]]
      along(k, at(17), at(1), (w) => mouth(k, w, 0.75, 2.5))
      along(k, at(15), at(16), (w) => mouth(k, w, 0.4, 2.1))
      sheet(
        k,
        [15, 16, 17, 0, 1].map((i): P3 => [at(i)[0], 8.12, at(i)[1]]),
        'matte:#8f8d86'
      )
    })
    return true
  },
}
export default model
