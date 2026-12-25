import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { deck, face, grid, rect, shell, seen } from '../regional/cranmerParts'
import { fan, panel } from '../regional/hughesHall'
import type { BuildingDetail } from './types'

// George Thomson Building, Leckhampton. Philip Dowson of Arup Associates, 1963 and
// 1964, listed grade II (entry 1126003). Two towers with their frame of white precast
// concrete outside the glass, joined by a staggered link of brick and glass.
// Seen: Cambridge 2000, 20 July 2000, from the lawn on the south side.
// http://www.cambridge2000.com/cambridge2000/html/0007/P7201774.html
// The windows were renewed in 2013 in the same pattern.
// Description: https://historicengland.org.uk/listing/the-list/list-entry/1126003
// Roofs at 13.9 m and 11.2 m, link at about 10.5 m: Environment Agency lidar, 2019.
// Estimated: the sides which the photograph does not show, and the glass of the link.
const white = 'concrete:#cdcac0',
  frame = 'metal:#3b4046',
  glass = 'glass:#45525a',
  red = seen('brick:#94634f'),
  curtain = 'matte:#d8d4c8'
const [ground, storey, back] = [3.1, 2.7, 1.15]

/** One storey of one bay: beam with splayed corners, balustrade, and the room behind. */
function cell(k: Kit, x: number, X: number, y: number, closed: boolean) {
  const mid = (x + X) / 2,
    w = X - x
  k.box(mid, y - 0.14, -0.24, w, 0.34, 0.42, white)
  k.box(mid, y + 0.62, -0.2, w, 0.13, 0.2, white)
  k.box(mid, y + 0.27, -0.33, w, 0.06, 0.08, white)
  for (const s of [-1, 1]) {
    const [a, b] = [s < 0 ? x : X, s < 0 ? x + 0.5 : X - 0.5]
    const corner: Vec2[] = [
      [a, y - 0.75],
      [b, y - 0.3],
      [a, y - 0.3],
    ]
    fan(k, s < 0 ? corner : [corner[0], corner[2], corner[1]], -0.05, white)
  }
  // Glass wall at the back of the balcony.
  const n = 3
  if (closed) panel(k, x + 0.7, X - 0.7, y + 0.05, y + storey - 0.35, -back + 0.03, 'render:#e2dfd6')
  else k.box(x + 0.35, y + 1.3, -back - 0.02, 0.6, 2.2, 0.09, curtain)
  for (let i = 0; i <= n; i++) k.box(x + (i * w) / n, y + 1.2, -back + 0.03, 0.07, 2.35, 0.08, frame)
}
/** Four sides of a tower, with a pair of columns between the bays. */
function tower(k: Kit, box: [number, number, number, number], bays: Vec2, floors: number, hidden: number[]) {
  const top = ground + floors * storey
  const [x, X, z, Z] = box
  const ring = rect(x, X, z, Z)
  ring.forEach((a, i) =>
    face(k, a, ring[(i + 1) % 4], (w) => {
      const n = bays[i % 2],
        pitch = w / n
      for (let j = 0; j < n; j++) {
        const [l, r] = [j * pitch + 0.42, (j + 1) * pitch - 0.42]
        for (const c of [l, r]) k.box(c, top / 2 + 0.25, -0.2, 0.26, top + 1.1, 0.4, white)
        if (!hidden.includes(i))
          for (let f = 0; f < floors; f++) cell(k, l, r, ground + f * storey, (i + j) % 3 === 0)
        // Beam at the roof.
        k.box((l + r) / 2, top - 0.12, -0.24, r - l, 0.4, 0.4, white)
      }
      // Short ties between the columns of a pair.
      for (let j = 1; j < n; j++)
        for (let f = 0; f <= floors; f++)
          k.box(j * pitch, ground + f * storey - 0.12, -0.3, 0.84, 0.24, 0.2, white)
      panel(k, back, w - back, ground, top - 0.1, -back, glass)
    })
  )
  for (let f = 0; f < floors; f++)
    k.box(
      (x + X) / 2,
      ground + f * storey - 0.14,
      (z + Z) / 2,
      X - x - 0.5,
      0.26,
      Z - z - 0.5,
      'concrete:#c9c5bb'
    )
  deck(k, rect(x + 0.3, X - 0.3, z + 0.3, Z - 0.3), top, 'matte:#7b7b78')
  k.box((x + X) / 2, top - 0.14, (z + Z) / 2, X - x - 0.62, 0.26, Z - z - 0.62, white)
  // Open ground storey: dark glass well back, a brick core and a low brick platform.
  shell(k, rect(x + 2, X - 2, z + 2, Z - 2), [0, ground - 0.2], 'glass:#333b3e', {
    0: posts(k),
    1: posts(k),
    2: posts(k),
    3: posts(k),
  })
  k.box((x + X) / 2, ground / 2 - 0.1, (z + Z) / 2, 4, ground - 0.2, Z - z - 3.8, red)
  k.box((x + X) / 2, -0.12, (z + Z) / 2, X - x, 0.36, Z - z, red)
}
const posts = (k: Kit) => (w: number) => {
  const n = Math.round(w / 1.5)
  for (let i = 0; i <= n; i++) k.box((i * w) / n, ground / 2 - 0.1, 0.02, 0.07, ground - 0.2, 0.08, frame)
}

const model: BuildingDetail = {
  id: 'w148617063',
  name: 'George Thomson Building',
  view: [-1154, 319.5, -1160, 316.2, 6],
  wall: white,
  eaves: 13.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 22) return false
    grid(k, [-1167.4, 315.1], 10.3, () => {
      tower(k, [0, 12.52, -12.77, 0], [3, 3], 4, [])
      tower(k, [12.8, 21.65, -33.42, -20.81], [2, 3], 3, [])
      // Link in three steps. Its corners are the mapped ones.
      const link: Vec2[] = [
        [8.46, -12.6],
        [8.5, -16.39],
        [10.55, -16.35],
        [10.56, -21.33],
        [12.9, -21.33],
        [12.9, -29.06],
        [10.06, -29.07],
        [10.09, -26.1],
        [7.87, -26.03],
        [7.85, -21.65],
        [6.33, -21.68],
        [6.38, -16.91],
        [4.55, -16.89],
        [4.6, -12.6],
      ]
      const high = 10.6
      const slot = (w: number) => {
        if (w < 1.4) return
        const g = Math.min(w - 0.7, 2.6)
        k.box(w / 2, high / 2 + 0.05, 0.01, g, high - 0.4, 0.03, glass)
        for (let i = 0; i <= 2; i++)
          k.box(w / 2 + (i / 2 - 0.5) * g, high / 2 + 0.05, 0.03, 0.07, high - 0.4, 0.07, frame)
        for (let y = ground - 0.2; y < high; y += storey) k.box(w / 2, y, 0.03, g, 0.32, 0.07, white)
      }
      shell(k, link, [-0.35, high], red, {
        ...Object.fromEntries(link.map((_, i) => [i, i % 2 ? undefined : slot])),
        2: (w) => {
          // Way in from the path between the towers.
          slot(w)
          k.box(w / 2, 1.1, 0.05, 1.7, 2.2, 0.05, 'glass:#6d7672')
          for (const s of [-1, 0, 1]) k.box(w / 2 + s * 0.85, 1.1, 0.09, 0.08, 2.24, 0.06, frame)
          k.box(w / 2, 2.62, 0.55, 2.8, 0.18, 1.1, white)
        },
        4: null,
        13: null,
      } as Record<number, ((w: number) => void) | null>)
      deck(k, link, high, 'matte:#7b7b78')
      for (const [a, b] of [
        [7.2, -19.2],
        [9.4, -24],
      ])
        k.box(a, high + 0.5, b, 2.2, 1, 2.6, white)
    })
    return true
  },
}
export default model
