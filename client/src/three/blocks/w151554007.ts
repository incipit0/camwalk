import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { pitched, type P3 } from '../regional/placeParts'
import {
  band,
  chimney,
  deck,
  dormer,
  downpipe,
  face,
  fronted,
  head,
  lead,
  leaf,
  navy,
  pilaster,
  sash,
  strip,
  wall,
} from '../regional/trumpingtonRowParts'
import { panel, type Opening } from './botolphMasonry'
import { shallowDisplay } from './shopDisplays'
import type { BuildingDetail } from './types'

// Two shops of the 16th to 18th centuries and the ranges of Tunwell's Court,
// restored between 2016 and 2019. The front follows a square view by Smb1001,
// 19 March 2022, and the roof and gables two by Bob Harvey, 1 November 2018.
// Both views show a plain gable at the right-hand end. Plan: OpenStreetMap.
// Heights: Environment Agency 1 m lidar, with the ridge raised 0.3 m to allow for
// the width of its cells. Estimated: openings behind the front range, and the
// low roof behind the yard wall. No shop is named, because the last dated view
// of a tenant is from 2022.
// https://commons.wikimedia.org/wiki/File:39-40_Trumpington_Street,_Cambridge.jpg
// https://www.geograph.org.uk/photo/5970835
// https://britishlistedbuildings.co.uk/101331903-tunwells-court-cambridge-market-ward
const ochre = 'plaster:#ebcb90',
  olive = '#5f6b4c',
  shade = '#3b4433',
  oak = 'matte:#7a5a3c',
  red = 'brick:#c49a80',
  worn = 'brick:#ae9482',
  tile = 'slate:#93735f',
  crest = 'slate:#d3bb95'
// Old plain tiles, laid in short runs of plum, brown and buff.
const tiles = ['#8a6c5c', '#77594f', '#9c8068', '#84604f', '#6f5852', '#ad9274'].map((c) => 'slate:' + c)
const front = 11.3,
  depth = 4.9,
  joinery = { frame: olive, sill: olive }

/** Left and right ends of the front range at a depth, along the skewed party walls. */
const ends = (z: number): Vec2 => [-0.104 * z, front - 0.081 * z]
const sag = (t: number) => -0.13 * Math.sin(Math.PI * t) + 0.035 * Math.sin(9 * t)
/** A point on the street slope, by its share of the length and of the climb. */
const onRoof = (t: number, up: number): P3 => {
  const z = 0.22 - 2.62 * up,
    [l, r] = ends(z)
  return [l + (r + 0.12 - l) * t, 5.24 + 2.36 * up + sag(t) * (0.35 + 0.65 * up), z]
}

function streetRoof(k: Kit) {
  const [columns, rows] = [25, 13]
  let run = 0,
    tint = 0
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      if (run-- <= 0) {
        const n = (i * 7 + j * 13 + ((i * j) % 5)) % 11
        run = n % 4
        tint = (tint + 1 + (n % (tiles.length - 1))) % tiles.length
      }
      const uv = (a: number, b: number): Vec2 => [(a / columns) * front, (b / rows) * 3.52]
      const [p, q, r, s] = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ].map(([a, b]) => ({ at: onRoof(a / columns, b / rows), uv: uv(a, b) }))
      k.tri(p.at, q.at, r.at, tiles[tint], [p.uv, q.uv, r.uv])
      k.tri(p.at, r.at, s.at, tiles[tint], [p.uv, r.uv, s.uv])
    }
  // The far slope breaks to a shallower tail behind the open yard.
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6]
    const line = (t: number): P3[] => {
      const at = (z: number, y: number): P3 => {
        const [l, r] = ends(z)
        return [l + (r + 0.12 - l) * t, y, z]
      }
      return [onRoof(t, 1), at(-4.7, 5.25), at(-6.6, 3.7)]
    }
    const [p, q] = [line(a), line(b)]
    for (const j of i > 2 ? [0, 1] : [0]) {
      const at = (t: number, up: number): Vec2 => [t * front, up]
      k.tri(p[j], q[j], q[j + 1], tile, [at(a, 3 - j), at(b, 3 - j), at(b, -j)])
      k.tri(p[j], q[j + 1], p[j + 1], tile, [at(a, 3 - j), at(b, -j), at(a, -j)])
    }
    k.rod(...lift(p[0]), ...lift(q[0]), 0.1, crest, 6)
  }
}
const lift = ([x, y, z]: P3): P3 => [x, y + 0.01, z]

/** Shop window of tall lights with a pale blind along the top, set back in its opening. */
function lights(k: Kit, [a, b]: Vec2, [low, high]: Vec2, n: number, stock: number) {
  const x = (a + b) / 2,
    w = b - a
  k.at(x, low, -0.3, 0, () => shallowDisplay(k, w, high - low, stock))
  panel(k, x, high - 0.2, -0.186, w, 0.4, '#dcd8ca')
  for (let i = 0; i <= n; i++)
    k.box(a + (i * w) / n, (low + high) / 2, -0.15, i % n ? 0.045 : 0.09, high - low, 0.08, olive)
  k.box(x, high - 0.4, -0.15, w, 0.045, 0.07, olive)
  band(k, [a - 0.05, b + 0.05], [low - 0.09, low + 0.02], 0.06, olive, 0.3)
  k.box(x, (low - 0.45) / 2, -0.14, w + 0.1, low + 0.27, 0.26, red)
}

/** Half-glazed door with a light over it. */
function shopDoor(k: Kit, x: number, top: number) {
  leaf(k, x, 0.02, -0.14, 0.86, 2, olive, [0.32, 0.6], true)
  for (const s of [-1, 1]) k.box(x + s * 0.48, top / 2, -0.12, 0.11, top + 0.1, 0.12, olive)
  k.box(x, 2.06, -0.12, 0.9, 0.08, 0.12, olive)
  if (top > 2.3) panel(k, x, (2.1 + top) / 2, -0.14, 0.86, top - 2.1, '#dcd8ca')
  k.box(x, -0.06, -0.1, 0.98, 0.14, 0.4, 'stone:#c1b7a3')
}

function shops(k: Kit) {
  // No. 34, with its door on the right.
  lights(k, [0.42, 3.05], [0.55, 2.5], 4, 1)
  shopDoor(k, 3.76, 2.5)
  for (const x of [0.2, 4.47]) pilaster(k, x, 0.24, [-0.12, 2.5], 0.09, olive)
  band(k, [0.06, 4.62], [2.5, 2.96], 0.12, olive)
  band(k, [0.02, 4.68], [2.96, 3.02], 0.24, shade)
  // The gates of the court between old posts on stone blocks.
  for (const x of [4.75, 7.02]) {
    k.box(x, 1.5, -0.06, 0.21, 2.5, 0.24, oak)
    k.box(x, 0.09, -0.05, 0.27, 0.36, 0.3, 'stone:#cdbf9f')
  }
  k.box(5.88, 2.64, -0.08, 2.5, 0.2, 0.26, 'matte:#4a382a')
  band(k, [4.64, 7.16], [2.74, 2.79], 0.12, shade)
  panel(k, 5.88, 2.35, -0.4, 2.1, 0.4, 'glass:#39424a')
  for (const s of [-1, 1]) {
    const x = 5.88 + s * 0.52
    k.box(x, 1.09, -0.36, 1.02, 2.12, 0.06, olive)
    for (let i = 1; i < 7; i++) panel(k, x + (i / 7 - 0.5) * 1.02, 1.09, -0.328, 0.014, 2.08, shade)
    k.box(x - s * 0.42, 1.15, -0.31, 0.03, 0.14, 0.05, 'metal:#2b2c2b')
  }
  // No. 33, lower, with oak posts round its window.
  shopDoor(k, 8.02, 2.1)
  lights(k, [8.84, 11.08], [0.5, 2.1], 4, 4)
  for (const x of [7.4, 8.64, 11.2]) k.box(x, 1.22, -0.05, 0.15, 1.78, 0.2, oak)
  for (const x of [7.4, 8.64, 11.2]) k.box(x, 0.12, -0.05, 0.2, 0.44, 0.22, red)
  band(k, [7.2, 11.4], [2.1, 2.58], 0.12, olive)
  band(k, [7.16, 11.46], [2.58, 2.64], 0.24, shade)
}

function streetFront(k: Kit) {
  const hole = (x: number, w: number, sill: number, high: number, d = 0.12): Opening => ({
    x,
    w,
    sill,
    head: high,
    depth: d,
  })
  const upper = [hole(2.35, 1.35, 3.1, 4.55), hole(9.65, 1.3, 2.95, 4.35)],
    middle = hole(5.85, 1, 3.98, 4.9)
  wall(
    k,
    [0, front],
    [-0.35, 5.2],
    ochre,
    [
      ...upper,
      middle,
      hole(2.34, 4, -0.1, 2.5, 0.3),
      hole(5.88, 2.3, -0.1, 2.75, 0.4),
      hole(9.33, 3.7, -0.1, 2.1, 0.3),
    ],
    olive
  )
  for (const o of upper) {
    sash(k, o, joinery)
    for (const s of [-1, 1])
      k.box(o.x + s * (o.w / 2 + 0.05), (o.sill + o.head) / 2, 0.02, 0.1, o.head - o.sill + 0.1, 0.05, olive)
    band(k, [o.x - o.w / 2 - 0.18, o.x + o.w / 2 + 0.18], [o.head + 0.02, o.head + 0.09], 0.16, olive)
  }
  sash(k, middle, { ...joinery, across: 4 })
  k.box(middle.x, 4.44, -0.05, 0.08, 0.9, 0.08, olive)
  for (const [x, y] of [
    [3.95, 3.85],
    [4.55, 3.86],
    [4.22, 3.3],
  ])
    k.box(x, y, 0.02, 0.13, 0.13, 0.05, 'metal:#33352f')
  k.box(6.75, 3.34, 0.03, 0.24, 0.36, 0.07, 'stone:#d5b877')
  // Dentils under the gutter.
  band(k, [0, front + 0.05], [4.93, 5.2], 0.13, olive)
  for (let x = 0.12; x < front; x += 0.17) panel(k, x, 5.02, 0.134, 0.08, 0.09, shade)
  band(k, [-0.02, front + 0.16], [5.14, 5.25], 0.31, 'metal:#2f302f')
  downpipe(k, front + 0.08, [3.2, 5.1], false)
  shops(k)
  // Brick wall of the yard beside No. 31.
  const door = hole(2.98, 0.85, -0.02, 2, 0.16)
  k.at(front, 0, 0, 0, () => {
    wall(k, [0, 3.76], [-0.3, 3.05], worn, [door], worn)
    head(k, door, 0.26, 'brick:#d79a7a')
    k.box(door.x, 0.99, -0.13, 0.85, 2.02, 0.06, navy)
    for (let i = 1; i < 6; i++) panel(k, door.x + (i / 6 - 0.5) * 0.85, 1, -0.098, 0.012, 1.96, '#141f3f')
    band(k, [0, 3.76], [2.83, 2.92], 0.04, worn)
    band(k, [0, 3.76], [3.05, 3.2], 0.07, 'brick:#a08b7b', 0.3)
  })
}

/** Rendered range on its own frame, with its ridge along X. */
function range(k: Kit, x: number, z: number, yaw: number, w: number, d: number, eaves: number, ridge: number) {
  k.at(x, 0, z, yaw, () =>
    pitched(k, { w, d, eaves, ridge, finish: tile, wall: ochre, over: 0.22, verge: 0.12, trim: olive })
  )
}
const small = (x: number, sill: number, w = 0.85, h = 1): Opening => ({
  x,
  w,
  sill,
  head: sill + h,
  depth: 0.1,
})

const model: BuildingDetail = {
  id: 'w151554007',
  name: '33 and 34 Trumpington Street',
  aliases: ["Tunwell's Court shops"],
  view: [152.5, 398, 163.4, 392.5, 3],
  wall: ochre,
  eaves: 5.2,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    fronted(k, site, 5, (ring) => {
      streetFront(k)
      streetRoof(k)
      for (const x of [2.55, 9.55])
        dormer(k, x, [5.44, 0.9], {
          w: 1.1,
          low: 5.7,
          high: 6.6,
          cap: 'hip',
          rise: 0.42,
          cheek: ochre,
          frame: olive,
          finish: tiles[2],
          across: 4,
        })
      chimney(k, [3.6, -3.3], [0.95, 0.6], [5.8, 8.3], 'stock:#c4bca6', ['#a34f3a', '#a34f3a'], 0.45)
      // Mortar fillet against the taller house on the left.
      const [foot, top] = [onRoof(0, 0), onRoof(0, 1)]
      k.rod(foot[0] + 0.03, foot[1] + 0.03, foot[2], top[0] + 0.03, top[1] + 0.03, top[2], 0.04, '#8f887b', 5)
      // Gable over the yard, then its verge.
      face(k, [front, 0], [ends(-6.6)[1], -6.6], () => {
        const line: Vec2[] = [
          [0, 5.28],
          [2.4, 7.53],
          [4.7, 5.22],
          [6.6, 3.67],
        ]
        strip(
          k,
          line.map(([x]) => [x, 2.6]),
          line,
          0,
          ochre
        )
        line.slice(1).forEach(([x, y], i) => {
          const [u, v] = line[i]
          k.rod(u, v, 0.09, x, y, 0.09, 0.045, crest, 5)
        })
      })
      deck(k, ring, 0.12, 'flags:#b9b2a2')
      deck(
        k,
        [
          [front, -0.1],
          [15.06, -0.1],
          [15.5, -6.2],
          [front + 0.5, -6.2],
        ],
        2.95,
        lead
      )
      face(k, [15.5, -6.2], [front + 0.5, -6.2], (w) => wall(k, [0, w], [0, 2.95], worn))

      // North range, along the boundary with Peterhouse.
      face(k, ring[2], ring[4], (w) => {
        range(k, 9.35, -2.65, 0, 9.35, 2.65, 4.9, 7.2)
        const holes = [2.4, 6].flatMap((x) => [small(x, 0.95), small(x, 3.3)])
        wall(k, [0, w], [-0.3, 4.9], ochre, holes, olive)
        for (const o of holes) sash(k, o, { ...joinery, across: 2 })
        k.at(w, 0, -5.3, Math.PI, () => wall(k, [0, w], [0, 4.9], ochre))
      })
      // East end: the north range, a link, a gabled block and a wall.
      face(k, ring[1], ring[2], (w) => {
        const holes = [small(2.6, 1), small(5.2, 1), small(3.9, 3.7), small(w - 2.7, 1), small(w - 2.7, 3.4)]
        wall(k, [1.3, w], [-0.3, 4.9], ochre, holes, olive)
        for (const o of holes) sash(k, o, { ...joinery, across: 2 })
        wall(k, [1.3, 6.5], [4.85, 5.6], ochre)
        wall(k, [0, 1.3], [-0.3, 2.6], worn)
        range(k, 3.9, -3.15, Math.PI / 2, 3.15, 2.6, 5.6, 8.5)
        deck(
          k,
          [
            [6.5, 0],
            [8.4, 0],
            [8.4, -6],
            [6.5, -6],
          ],
          4.9,
          lead
        )
        face(k, [8.4, -6], [6.5, -6], (n) => wall(k, [0, n], [0, 4.9], ochre))
        face(k, [6.5, 0], [6.5, -6.3], (n) => wall(k, [0, n], [4.85, 5.6], ochre))
        face(k, [1.3, -6.3], [1.3, 0], (n) => wall(k, [0, n], [0, 5.6], ochre))
        // The end that rises over the yard, seen from the street.
        face(k, [6.5, -6.3], [1.3, -6.3], (n) => {
          const over = small(n / 2, 3.5, 1.15, 1.25)
          wall(k, [0, n], [0, 5.6], ochre, [over], olive)
          sash(k, over, joinery)
          k.box(n / 2, 6.55, 0.03, 1.2, 0.85, 0.09, olive)
          for (const s of [-1, 0, 1]) panel(k, n / 2 + s * 0.36, 6.55, 0.08, 0.31, 0.66, 'glass:#3f4b57')
          band(k, [0, n], [5.55, 5.65], 0.06, olive)
        })
      })
      // South range beside the yard.
      range(k, 9.7, -10.1, Math.PI / 2, 3.6, 2.05, 3, 4.8)
      face(k, [11.75, -6.5], [11.75, -13.7], (w) => {
        const holes = [small(1.8, 1), small(5, 1)]
        wall(k, [0, w], [0, 3], ochre, holes, olive)
        for (const o of holes) sash(k, o, { ...joinery, across: 2 })
      })
      face(k, [7.65, -13.7], [7.65, -6.5], (w) => wall(k, [0, w], [0, 3], ochre))
      face(k, [11.75, -13.7], [7.65, -13.7], (w) => wall(k, [0, w], [0, 3], ochre))
    })
    return true
  },
}
export default model
