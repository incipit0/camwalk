import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { Hole } from '../regional/downingEast'
import { deck, foot, framed, light, onWall, wall } from '../regional/howardParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Senior Combination Room of Downing College. Howell, Killick, Partridge and Amis,
// 1966 to 1970. Posts, beams, roofs and stone slabs from the garden side:
// https://www.cambridge2000.com/cambridge2000/html/0008/P8152064.html (15 August 2000).
// Plan: OpenStreetMap. Roof heights: Environment Agency 1 m lidar.
// Estimated: the west side and the cross-shaped roof between the four slopes.
// The real room stands on three steps of grey stone. The mapped paths touch its walls
// and have no raised floor, so the steps are drawn flat in places/howardCourt.ts and
// the walls start with a plinth instead.
const concrete = 'matte:#d3d0c4',
  shade = 'matte:#c0bdb1',
  stone = 'portland:#d3bd8e',
  metal = 'metal:#3c4043',
  edge = 'metal:#2f3335',
  bronze = 'matte:#4a3b30',
  dark = 'glass:#26303a'
const inset = 0.6,
  plinth = 0.45,
  beam: Vec2 = [3.5, 4.05],
  upper: Vec2 = [4.7, 5.2]

type Fill = 'glass' | 'stone' | 'door'
/**
 * One side of the room, in the frame of its outline: posts and beams outside, walls set back.
 * The walls of two sides meet behind the post at each free corner.
 */
function side(k: Kit, w: number, kinds: Fill[], [first, last]: [boolean, boolean]) {
  const posts = [0.14, w / 3, (2 * w) / 3, w - 0.14]
  k.box(w / 2, (foot + plinth) / 2, -inset / 2, w, plinth - foot, inset, 'stone:#b9b4a6')
  k.box(w / 2, plinth - 0.03, -inset / 2 + 0.03, w + 0.06, 0.07, inset, 'stone:#c6c1b3')
  posts.forEach((x, i) => {
    const inner = i === 1 || i === 2,
      high = inner ? 5.45 : 4.5
    k.box(x, (plinth + high) / 2, -0.14, 0.28, high - plinth, 0.28, concrete)
    // The beams run past each other beside the post.
    k.box(x, (beam[0] + beam[1]) / 2, 0.06, 0.36, 0.34, 0.24, concrete)
    if (inner) k.box(x, (upper[0] + upper[1]) / 2, 0.06, 0.36, 0.34, 0.24, concrete)
  })
  k.box(w / 2, (beam[0] + beam[1]) / 2, -0.17, w, beam[1] - beam[0], 0.24, concrete)
  k.box(w / 2, (upper[0] + upper[1]) / 2, -0.17, w / 3, upper[1] - upper[0], 0.24, concrete)
  kinds.forEach((kind, i) => {
    // Neighbouring bays meet behind the inner posts.
    const l = i ? posts[i] : first ? inset : 0.28,
      r = i < 2 ? posts[i + 1] : w - (last ? inset : 0.28),
      wide = r - l
    k.at(l, 0, -inset, 0, () => {
      const glass: Hole = {
        x: kind === 'stone' ? wide / 2 : wide * 0.52,
        w: kind === 'door' ? 1.9 : wide - 0.9,
        sill: plinth,
        head: beam[0] + 0.1,
        depth: 0.1,
      }
      const holes = kind === 'stone' ? [] : [glass]
      wall(k, [0, 0], [wide, 0], [plinth, beam[1]], stone, holes, () => {
        for (let y = plinth + 0.62; y < beam[0]; y += 0.62)
          for (const [a, b] of holes.length
            ? [
                [0, glass.x - glass.w / 2],
                [glass.x + glass.w / 2, wide],
              ]
            : [[0, wide]])
            k.box((a + b) / 2, y, 0.002, b - a, 0.012, 0.008, 'matte:#a8966e')
        if (!holes.length) return
        light(k, glass, {
          across: kind === 'door' ? 2 : 1,
          up: 1,
          kind: kind === 'door' ? 'casement' : 'fixed',
          frame: bronze,
          tint: dark,
        })
        k.box(glass.x, plinth + 0.72, -0.05, glass.w - 0.1, 0.12, 0.08, bronze)
      })
      // Dark clerestory between the beams
      if (i === 1) wall(k, [0, 0.35], [wide, 0.35], [beam[1], upper[0]], dark)
    })
  })
}

/** One roof slope: lowest at its outer corner and highest at the inner one, open at the inner edges. */
function slope(k: Kit, outer: Vec2, inner: Vec2) {
  const [low, mid, high, thick] = [4.85, 5.85, 6.7, 0.34]
  const ring: P3[] = [
    [outer[0], low, outer[1]],
    [inner[0], mid, outer[1]],
    [inner[0], high, inner[1]],
    [outer[0], mid, inner[1]],
  ]
  // Going round anticlockwise as seen from above, so that every face looks outwards
  if ((inner[0] - outer[0]) * (inner[1] - outer[1]) > 0) ring.reverse()
  const drop = ([x, y, z]: P3, by = thick): P3 => [x, y - by, z]
  sheet(k, ring, metal)
  sheet(k, ring.map((p) => drop(p)).reverse(), edge)
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % 4]
    sheet(k, [drop(p), drop(q), q, p], edge)
    // Glass fills the space down to the beams and the low roof.
    const wide = Math.hypot(q[0] - p[0], q[2] - p[2]),
      open = [p, q].some((c) => c[0] === inner[0] && c[2] === inner[1])
    const pull = (c: P3): P3 => {
      const at = (n: number, from: number, to: number) => n + Math.sign(to - from) * (n === from ? 0.75 : -0.12)
      return [at(c[0], outer[0], inner[0]), c[1] - thick * 0.5, at(c[2], outer[1], inner[1])]
    }
    const [a, b] = [pull(p), pull(q)],
      base = open ? 5.1 : beam[1] - 0.02
    if (wide > 1) sheet(k, [[a[0], base, a[2]], [b[0], base, b[2]], b, a], dark)
  })
  // Seams of the sheet metal, down the slope
  for (let i = 1; i < 6; i++) {
    const t = i / 6,
      x = outer[0] + (inner[0] - outer[0]) * t
    k.rod(x, low + (mid - low) * t + 0.01, outer[1], x, mid + (high - mid) * t + 0.01, inner[1], 0.022, edge, 4)
  }
}

const model: BuildingDetail = {
  id: 'w134800796',
  name: 'Senior Combination Room, Downing College',
  aliases: ['Downing College SCR'],
  partOf: 'w13221601',
  view: [404.5, 489.5, 394.5, 482.5, 3],
  wall: stone,
  eaves: 5.6,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    framed(k, site, 0, (ring) => {
      const [a, b, c, d] = ring,
        at = (p: Vec2, q: Vec2, kinds: Fill[], free: [boolean, boolean]) =>
          onWall(k, p, q, (w) => side(k, w, kinds, free))
      at(a, b, ['glass', 'stone', 'glass'], [true, true])
      at(b, c, ['stone', 'door', 'glass'], [true, false])
      at(d, a, ['glass', 'stone', 'glass'], [false, true])
      // The kitchen stands against the north side.
      wall(k, c, d, [3.9, 5.2], stone)
      const [w, deep] = [b[0], -c[1]],
        over = 0.55
      deck(k, { x: [0.3, w - 0.3], z: [-deep, -0.3] }, 5.12, 'matte:#54585a')
      for (const [x, X] of [
        [-over, w / 3 + 0.1],
        [w + over, (2 * w) / 3 - 0.1],
      ])
        for (const [z, Z] of [
          [over, -deep / 3 - 0.1],
          [-deep + 0.02, (-2 * deep) / 3 + 0.1],
        ])
          slope(k, [x, z], [X, Z])
      // Narrow rooflight along the middle
      k.box(w / 2, 5.42, -deep / 2, 1.1, 0.56, deep - 1.6, dark)
      k.box(w / 2, 5.74, -deep / 2, 1.3, 0.09, deep - 1.4, shade)
    })
    return true
  },
}
export default model
