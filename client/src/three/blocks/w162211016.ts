import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import {
  buff,
  deck,
  facing,
  felt,
  gault,
  glassOf,
  light,
  masonry,
  plane,
  slate,
  type Hole,
} from '../regional/carlyleParts'
import { coat, flat, panel, sheet } from '../regional/homeFinish'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Cambridge Artworks, 5 Green's Road: workshops of a cabinet maker, since 1994
// the studios and gallery of an artists' co-operative. Its site was still kept up
// in 2026. https://www.cambridgeartworks.com/
//
// Seen: the gable in the yard, in a photograph with an article of 2022: red brick
// mixed with buff, darker below, a concrete band at the eaves, the entrance in the
// corner, a door on to a timber deck, the letters, gravel and flags. Its sizes are
// read off that picture and fitted to the survey.
// https://cambsedition.co.uk/arts-culture/cambridge-artworks/
//
// Measured: two gabled ranges side by side with ridges at 7 m, flat roofs at 5.5 m
// at both ends and a low part of 3.7 m on the north, from the Environment Agency 1 m
// height survey flown on 11 December 2019. The walls follow the mapped outline. The
// yard is painted by the place primrose.
//
// Estimates: every wall but that gable, and the slates. The upright word of the sign
// reads upwards in the photograph and downwards here.
const red = coat('brick:#b5826a')
const white = 'matte:#e4e4de',
  tar = 'matte:#3b342e',
  oak = 'matte:#57483c',
  concrete = 'matte:#b09a75'
const eaves = 5.45,
  ridge = 7.05,
  valley = 5.75
/** Feet and ridges from the south corner of the gable in the yard, along that wall. */
const first = [0.1, 3.3, 5.6],
  second = [7, 8.5, 11.6]

/** White double doors with glass in the upper half. */
const entrance = (k: Kit, x: number, foot: number): Hole => ({
  x,
  y: foot,
  w: 1.38,
  h: 2.2 - foot,
  fill(z) {
    sheet(k, x - 0.69, x + 0.69, foot, 2.2, z, white)
    k.box(x, (foot + 2.1) / 2, z + 0.01, 0.025, 2.1 - foot, 0.02, '#8d8f8c')
    for (const s of [-1, 1])
      for (const at of [0.16, 0.47])
        sheet(k, x + s * at - 0.13, x + s * at + 0.13, 1.05, 1.98, z + 0.015, glassOf(at > 0.3 ? 1 : 2))
  },
})
const upperDoor = (k: Kit, x: number, y: number): Hole => ({
  x,
  y,
  w: 0.84,
  h: 2.26,
  fill(z) {
    sheet(k, x - 0.42, x + 0.42, y, y + 2.26, z, tar)
    sheet(k, x - 0.33, x + 0.33, y + 1.82, y + 2.17, z + 0.015, glassOf(2))
    sheet(k, x - 0.27, x + 0.27, y + 0.85, y + 1.62, z + 0.015, glassOf(0))
  },
})

function yardGable(k: Kit, w: number, base: number) {
  const corner = 6.1
  // The boarded range hides the first gable up to its roof.
  panel(k, 0, corner, 3.6, eaves, 0, red)
  plane(k, [[first[0], eaves, 0], [corner, eaves, 0], [corner, valley, 0], [first[2], valley, 0]], red) // prettier-ignore
  plane(
    k,
    [
      [first[0], eaves, 0],
      [first[2], valley, 0],
      [first[1], ridge, 0],
    ],
    red
  )
  masonry(k, [corner, w], [base, 2.6], buff, [
    entrance(k, 6.86, Math.max(0.02, base + 0.16)),
    light(k, 8.32, 1.2, 0.95, 1.02, { frame: white, sill: white, lights: 2, rail: 0 }),
    light(k, 9.88, 1.04, 1.14, 1.2, { frame: white, sill: white, lights: 2, rail: 0, n: 3 }),
  ])
  panel(k, corner, 7.02, 2.6, 5, 0, gault)
  masonry(k, [7.02, w], [2.6, 5], red, [upperDoor(k, 7.64, 2.72)])
  panel(k, corner, 6.8, 5, valley, 0, red)
  panel(k, 6.8, w, 5, eaves, 0.02, flat(concrete))
  plane(k, [[6.8, eaves, 0], [w, eaves, 0], [second[1], ridge, 0], [second[0], valley, 0], [6.8, valley, 0]], red) // prettier-ignore
  k.box(6.6, valley, 0.08, 1.05, 0.11, 0.12, white)
  k.cyl(6.75, valley + 0.4, -0.7, 0.06, 0.06, 0.8, '#2f3132', 8)

  // Deck on slim posts, with rails on two sides.
  const [l, r, out, y] = [6.16, 10.3, 1.25, 2.6]
  k.box((l + r) / 2, y + 0.05, out / 2 + 0.02, r - l, 0.05, out, oak)
  k.box((l + r) / 2, y - 0.07, out - 0.02, r - l, 0.2, 0.07, tar)
  k.box(r - 0.04, y - 0.07, out / 2, 0.07, 0.2, out - 0.1, tar)
  for (const x of [l + 0.12, 9.92]) k.cyl(x, (y + base) / 2, out - 0.12, 0.04, 0.04, y - base, white, 8)
  for (const x of [l + 0.06, 8.06, r - 0.05]) k.box(x, y + 0.5, out, 0.1, 1.3, 0.08, oak)
  for (const at of [0.42, 0.72, 1.05]) {
    k.box((l + r) / 2, y + at, out + 0.05, r - l, at > 1 ? 0.12 : 0.05, 0.035, oak)
    k.box(r, y + at, out / 2, 0.035, at > 1 ? 0.12 : 0.05, out - 0.05, oak)
  }
  const style = { font: 'Arial,sans-serif', border: false, height: 0.86 }
  k.sign(8.98, 4.28, 0.03, 0.86, 0.52, 'art', 'transparent', '#17181a', 0, style)
  k.sign(9.64, 4.6, 0.03, 0.98, 0.32, 'works', '#17181a', '#ecebe6', 0, { ...style, vertical: true })
}

/** Towards the yard on the west, from the north. */
function west(k: Kit, w: number, base: number) {
  const big = (x: number, y: number, n: number, wide = 1.7) =>
    light(k, x, y, wide, 1.35, { frame: white, sill: '#bdb5a6', lights: 3, rail: 0.68, n })
  masonry(k, [0, w], [base, eaves], buff, [
    big(2.4, 1, 1),
    big(2.4, 3.5, 2),
    big(6.5, 1, 4),
    big(6.8, 3.5, 5, 1.4),
    big(9.6, 3.5, 6, 1.4),
    {
      x: 9.4,
      y: base + 0.12,
      w: 2.1,
      h: 2.3 - base,
      fill(z) {
        sheet(k, 8.35, 10.45, base + 0.12, 2.42, z, '#4d6a5c')
        for (let i = 1; i < 8; i++)
          k.box(8.35 + (i * 2.1) / 8, (base + 2.5) / 2, z + 0.01, 0.02, 2.2 - base, 0.015, '#3d564a')
      },
    },
    big(12, 3.5, 7, 1.4),
    big(14.8, 3.5, 8, 1.4),
    big(12.4, 1, 9),
    big(15.2, 1, 10),
    big(18.3, 1, 11, 1.3),
    big(18.3, 3.5, 12, 1.3),
  ])
  const at = (u: number) => 16.72 - u
  for (const [foot, top, end] of [first, second]) {
    const [l, r] = [at(end), at(foot)]
    const ring: [number, number, number][] = [[l, eaves, 0], [r, eaves, 0], [r, valley, 0], [at(top), ridge, 0], [l, valley, 0]] // prettier-ignore
    // Each gable starts from the eaves on one side and from the valley on the other.
    ring.splice(end > 9 ? 4 : 2, 1)
    plane(k, ring, red)
  }
  panel(k, at(second[0]), at(first[2]), eaves, valley, 0, red)
}

function roofs(k: Kit) {
  const [from, to] = [-0.12, 10.02]
  for (const [[foot, top, end], low, high] of [
    [first, eaves, valley],
    [second, valley, eaves],
  ] as const) {
    plane(k, [[foot, low, -to], [foot, low, -from], [top, ridge, -from], [top, ridge, -to]], slate) // prettier-ignore
    plane(k, [[end, high, -from], [end, high, -to], [top, ridge, -to], [top, ridge, -from]], slate) // prettier-ignore
    k.box(top, ridge + 0.02, -(from + to) / 2, 0.2, 0.09, to - from, felt)
  }
  const level = (y: number, ...ring: Vec2[]) =>
    deck(
      k,
      ring.map(([u, v]): Vec2 => [u, -v]),
      y,
      felt
    )
  level(valley - 0.01, [first[2], 0], [second[0], 0], [second[0], to], [first[2], to])
  level(eaves - 0.02, [-3.4, 3.1], [0.15, 3.3], [0.15, to], [-3.4, 10.04])
  level(eaves - 0.02, [second[2], 7], [15.25, 7], [16.72, 9.75], [second[2], 9.9])
  level(3.7, [second[2], 0.15], [15.25, 7], [second[2], 7])
  // Walls that stand over the low part.
  k.at(second[2], 0, -7, 0, () => panel(k, 0, 3.65, 3.6, eaves, 0, buff))
  k.at(second[2], 0, -0.1, Math.PI / 2, () => panel(k, 0, 6.9, 3.6, eaves, 0, buff))
}

const model: BuildingDetail = {
  id: 'w162211016',
  name: 'Cambridge Artworks',
  view: [262.2, -1239.9, 253, -1241, 3.2],
  wall: 'brick:#a05b41',
  eaves,
  roofRise: 1.6,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6) return false
    const level = foundationLevel(site)
    const wall = (i: number, paint: (w: number, base: number) => void) => {
      const [a, b] = [p[i], p[(i + 1) % 6]]
      const { base } = wallProfile(a, b, level, -0.12)
      facing(k, a, b, (w) => paint(w, base))
    }
    wall(2, (w, base) => yardGable(k, w, base))
    wall(3, (w, base) => {
      const step = 7.95
      masonry(k, [0, step], [base, 3.72], buff, [
        light(k, 2.6, 1.05, 1.9, 1.3, { frame: white, sill: '#bdb5a6', lights: 3, rail: 0 }),
        light(k, 5.7, 1.05, 1.9, 1.3, { frame: white, sill: '#bdb5a6', lights: 3, rail: 0, n: 2 }),
      ])
      panel(k, step, w, base, eaves, 0, buff)
      k.box(step / 2, 3.72, 0.04, step, 0.12, 0.16, tar)
      k.box((step + w) / 2, eaves, 0.04, w - step, 0.12, 0.16, tar)
    })
    wall(4, (w, base) => west(k, w, base))
    for (const i of [5, 0, 1])
      wall(i, (w, base) => {
        const windows =
          i === 5
            ? [1.8, 4.9].flatMap((x, n) =>
                [1, 3.5].map((y) =>
                  light(k, x, y, 1.5, 1.3, { frame: white, sill: '#bdb5a6', lights: 3, rail: 0.68, n })
                )
              )
            : []
        masonry(k, [0, w], [base, eaves], buff, windows)
        k.box(w / 2, eaves, 0.04, w, 0.12, 0.16, tar)
      })
    k.at(p[2][0], 0, p[2][1], yawOf(p[2], p[3]), () => roofs(k))
    return true
  },
}
export default model
