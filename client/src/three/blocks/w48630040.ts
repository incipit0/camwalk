import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { facing } from '../regional/castleHillParts'
import { level, pane, pierced, type Hole } from '../regional/groveParts'
import { sheet, threshold, walls } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Babbage House, let as No. 1 Journey Campus. The office of the 1980s was taken
// back to its frame in the winter of 2025 to 2026 and rebuilt with a fourth floor
// to designs by Allies and Morrison, approved in March 2024. The letting brochure
// of September 2026 offers it from October 2026. No photograph of the finished
// building was found, so this follows the architects' computer views.
// https://www.alliesandmorrison.com/projects/babbage-house-cambridge
// https://journeyre.io/wp-content/uploads/2026/09/journey_No1-Journey-Campus-brochure2-SEP26.pdf
// Heights and widths are read off the drawn elevation, scaled to a storey of about
// 3.6 m. The height survey of 2019 shows the old building. The map still has its
// notched corner, which the new brickwork closes with a flat face here. The views
// show a sharp corner. The two rear sides and the roof are estimates.
const brick = 'stock:#8f9bbd',
  course = 'stock:#7a83a4',
  pale = 'paintedStock:#eceae2',
  trim = '#eeece5',
  dark = '#26282a',
  glass = 'glass:#4a5459'
const low = 6.3,
  mid = 9.95,
  white = 14.1,
  top = 14.9
/** Sill and head of the windows on each floor. */
const rows: Vec2[] = [
  [0.12, 2.75],
  [3.3, 5.7],
  [6.4, 9.15],
  [10.05, 12.85],
]
type Bay = { x: number; w: number; from?: number; to?: number; fin?: boolean }

function light(k: Kit, x: number, w: number, y: number, Y: number, deep: number, lights: number, fin: boolean) {
  const [l, r] = [x - w / 2, x + w / 2]
  pane(k, l, r, y, Y, -deep, glass)
  for (let i = 0; i <= lights; i++) {
    const u = l + 0.04 + ((w - 0.08) * i) / lights
    pane(k, u - 0.04, u + 0.04, y, Y, -deep + 0.05, dark)
  }
  for (const v of [y + 0.04, Y - 0.04]) pane(k, l, r, v - 0.04, v + 0.04, -deep + 0.045, dark)
  if (!fin) return
  // The long white sill slopes out of the opening, and the fin shades the glass.
  sheet(
    k,
    [
      [l - 0.06, y - 0.06, 0.07],
      [r + 0.06, y - 0.06, 0.07],
      [r, y + 0.26, -deep + 0.06],
      [l, y + 0.26, -deep + 0.06],
    ],
    trim
  )
  k.box(x, Y - 0.42, 0.02, w + 0.26, 0.15, 0.3, trim)
}

/** Brick wall with a grid of windows, a course of upright bricks at each floor and vents at the top. */
function front(
  k: Kit,
  [l, r]: Vec2,
  [foot, head]: Vec2,
  bays: Bay[],
  { finish = brick, vents = false, lights = 3 } = {}
) {
  const deep = 0.28,
    holes: (Hole & { lights: number; fin: boolean })[] = []
  for (const { x, w, from = 0, to = 3, fin = true } of bays)
    rows.forEach(([y, Y], i) => {
      if (i < from || i > to || y < foot - 0.2 || Y > head) return
      holes.push({ x, w, y, h: Y - y, deep, fin: fin && i > 0, lights: w > 2 ? lights : 1, lining: dark })
    })
  pierced(k, [l, r], [foot, head], finish, holes)
  for (const { x, w, y, h, fin, lights } of holes) light(k, x, w, y, y + h, deep, lights, fin)
  if (finish === brick)
    for (const y of [2.8, 5.76, 9.22]) if (y > foot && y + 0.4 < head) pane(k, l, r, y, y + 0.42, 0.012, course)
  if (vents)
    for (const { x, w } of bays) {
      pane(k, x - w / 2, x + w / 2, 13.75, 14.6, 0.012, '#3a383c')
      for (let i = 0; i < 9; i++) {
        const u = x - w / 2 + ((i + 0.5) * w) / 9
        pane(k, u - 0.08, u + 0.08, 13.75, 14.6, 0.03, brick)
      }
    }
}
const coping = (k: Kit, line: Vec2[], y: number, finish: string) => {
  for (const [i, b] of line.slice(1).entries())
    facing(k, line[i], b, (w) => k.box(0, y, -0.14, w + 0.06, 0.07, 0.4, finish))
}

export default {
  id: 'w48630040',
  name: 'Babbage House',
  aliases: ['No. 1 Journey Campus'],
  view: [-441.7, -1086.5, -436.65, -1098.45, 5.5],
  mass(k, site: Feature) {
    const P = site.points
    /** Point on an edge, metres from its left end and in from the wall. */
    const at = (i: number, u: number, v = 0): Vec2 => {
      const a = P[i],
        b = P[(i + 1) % P.length],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [x, z] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
      return [a[0] + x * u + z * v, a[1] + z * u - x * v]
    }
    const split = 24.35,
      join = 18
    walls(k, site, top, (face, base, i) => {
      const { w } = face
      const half = w / 2
      if (i === 3) {
        // Huntingdon Road: six bays, then the low end with its roof terrace.
        const u = (d: number) => d - half
        const bays = [0, 1, 2, 3, 4, 5].map((n) => ({ x: u(2.3 + n * 4), w: 3, from: n > 3 ? 1 : 0 }))
        front(k, [-half, u(split)], [base, top], bays, { vents: true })
        front(k, [u(split), half], [base, low], [{ x: u(25.75), w: 1.5, from: 1, to: 1 }])
        front(k, [u(split), half], [low, 11.1], [{ x: u(25.75), w: 1.5, from: 2, to: 2, fin: false }], {
          finish: pale,
        })
        // Entrance: glass doors, a black wall and canopy, and panels of white brick.
        const floor = threshold(k, site, face, u(18.3)) + 0.02
        pane(k, u(16.75), u(19.7), floor, 2.72, 0.02, glass)
        for (const x of [16.8, 17.7, 18.5, 19.3, 19.65]) k.box(u(x), 1.36, 0.05, 0.08, 2.72, 0.08, dark)
        k.box(u(18.2), 2.3, 0.05, 2.9, 0.08, 0.08, dark)
        for (const x of [18.35, 18.65]) k.box(u(x), 1.1, 0.11, 0.03, 0.7, 0.05, '#b9b9b4')
        k.box(u(20.75), 1.38, 0.08, 2.1, 2.76, 0.16, dark)
        k.box(u(19.15), 2.9, 0.62, 5.4, 0.2, 1.24, dark)
        k.sign(u(20.9), 2.9, 1.25, 0.6, 0.17, 'NO.1', 'transparent', '#f1efe8')
        pane(k, u(21.85), u(23.8), 0.15, 2.72, 0.02, pale)
        pane(k, u(25), u(26.5), 0.15, 2.72, 0.02, pale)
      } else if (i === 16) {
        // Victoria Road: a narrow bay, four bays under the white floor, then the tall corner.
        const u = (d: number) => d - half
        const bays = [0, 1, 2, 3].map((n) => ({ x: u(4.35 + n * 3.92), w: 2.95, to: 2 }))
        front(k, [-half, u(join)], [base, mid], [{ x: u(1.25), w: 0.85, to: 2, fin: false }, ...bays])
        front(k, [u(join), half], [base, top], [{ x: u(20.15), w: 3 }], { vents: true })
      } else if (i === 6) front(k, [-half, half], [base, low], [{ x: 0, w: 1.5, from: 1, to: 1 }])
      else if (i === 9) {
        // Rear of the front wing. Its left end is the low part.
        const u = (d: number) => d - half
        front(k, [-half, u(1.6)], [base, low], [])
        front(
          k,
          [u(1.6), half],
          [base, top],
          [0, 1, 2, 3].map((n) => ({ x: u(4 + n * 4.3), w: 3, from: n ? 0 : 1 }))
        )
        k.box(u(4), 1.15, 0.03, 1.8, 2.3, 0.06, dark)
        front(k, [-half, u(1.6)], [low, 11.1], [], { finish: pale })
      } else if (i === 10)
        front(
          k,
          [-half, half],
          [base, mid],
          [0, 1, 2].map((n) => ({ x: -half + 3 + n * 4.6, w: 2.4, to: 2 })),
          { lights: 2 }
        )
      else if (i === 13)
        front(
          k,
          [-half, half],
          [base, mid],
          [-1.7, 1.7].map((x) => ({ x, w: 2, to: 2 })),
          { lights: 2 }
        )
      else if (i > 3 && i < 9) front(k, [-half, half], [base, low], [])
      else if (i > 10 && i < 16) front(k, [-half, half], [base, mid], [])
      if (i > 3 && i < 9) pane(k, -half, half, low, 11.1, 0, pale)
    })
    // The flat corner, over the notch of the old outline.
    const corner: [Vec2, Vec2] = [P[17], P[3]]
    facing(k, ...corner, (w) =>
      front(
        k,
        [-w / 2, w / 2],
        [-0.5, top],
        [-2.05, 2.05].map((x) => ({ x, w: 3 })),
        { vents: true }
      )
    )

    // Front wing: roof, and the walls that rise above the lower parts.
    const [a, b, c, d] = [at(16, join), at(3, split), at(9, 1.6), P[10]]
    level(k, [a, ...corner, b, c, d], top, '#8f918f')
    facing(k, b, c, (w) => pane(k, -w / 2, w / 2, 10.6, top, 0, brick))
    facing(k, d, a, (w) => pane(k, -w / 2, w / 2, mid - 0.3, top, 0, brick))
    coping(k, [a, ...corner, b, c, d, a], top, dark)
    // Terrace over the low end.
    level(k, [b, P[4], P[5], P[6], P[7], P[8], P[9], c], 10.65, 'flags:#cfcac0')
    coping(k, [b, P[4], P[5], P[6], P[7], P[8], P[9], c], 11.1, trim)

    // The white floor stands back from the brick, with a terrace at its north end.
    const [e, f, g, h] = [at(10, 0.2, 0.3), at(10, 13, 0.3), at(16, 2.4, 0.3), at(16, join, 0.3)]
    level(k, [d, ...P.slice(11, 17), a], mid, 'flags:#cfcac0')
    coping(k, [d, ...P.slice(11, 17), a], mid + 0.04, dark)
    facing(k, g, h, (w) =>
      front(
        k,
        [-w / 2, w / 2],
        [mid, white],
        [0, 1, 2, 3].map((n) => ({ x: -w / 2 + 1.95 + n * 3.92, w: 2.1, from: 3, fin: false })),
        {
          finish: pale,
          lights: 2,
        }
      )
    )
    facing(k, f, g, (w) =>
      front(
        k,
        [-w / 2, w / 2],
        [mid, white],
        [-2.5, 2.5].map((x) => ({ x, w: 2.4, from: 3, fin: false })),
        { finish: pale, lights: 2 }
      )
    )
    facing(k, e, f, (w) => pane(k, -w / 2, w / 2, mid, white, 0, pale))
    level(k, [e, f, g, h], white, '#8f918f')
    coping(k, [e, f, g, h], white, trim)
    return true
  },
} satisfies BuildingDetail
