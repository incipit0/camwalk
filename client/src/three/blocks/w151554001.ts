import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  arc,
  band,
  bayHalf,
  chimney,
  deck,
  downpipe,
  dressedBay,
  face,
  fronted,
  head,
  hipped,
  lead,
  leaf,
  navy,
  sash,
  slates,
  strip,
  wall,
  white,
} from '../regional/trumpingtonRowParts'
import { panel, type Opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Fitzwilliam House, dated 1727, at 31 Trumpington Street. The front follows
// photographs by The wub, 7 September 2013, and Smb1001, 19 March 2022. The flank
// and its stacks follow Bob Harvey, 1 November 2018. Plan: OpenStreetMap.
// Heights: Environment Agency 1 m lidar, which gives 10.4 m for the parapet.
// Estimated: exact window sizes, the roof behind the parapet and the whole rear.
// https://commons.wikimedia.org/wiki/File:31_Trumpington_Street,_Cambridge.jpg
// https://commons.wikimedia.org/wiki/File:30_Trumpington_Street,_Cambridge.jpg
// https://www.geograph.org.uk/photo/5970819
const brown = 'stock:#8f7466',
  red = 'brick:#c39d86',
  rust = 'brick:#b98f76',
  gault = 'stock:#b8b3a2',
  grey = 'plaster:#a9a294',
  cream = 'plaster:#cfc6b2',
  stone = 'stone:#cfc6b4'
const parapet = 10.4,
  bays = [1.35, 4.05, 6.75, 9.45, 12.2, 14.9],
  half = bayHalf
const floors: Vec2[] = [
  [1, 3.05],
  [4.3, 6.25],
  [7.2, 8.8],
]

function bay(k: Kit, x: number, index: number) {
  const door = index === 2
  const holes = floors.map(
    ([sill, top], i): Opening =>
      door && !i
        ? { x, w: 1.16, sill: 0.04, head: 2.78, depth: 0.34 }
        : { x, w: 1.15, sill, head: top, depth: 0.11 }
  )
  dressedBay(k, x, [-0.35, 9.2], holes, { red, brown, door, seed: index })
  if (index === 5) k.box(x, 3.17, 0.04, 0.24, 0.42, 0.09, rust)
  if (!door) band(k, [x - 0.82, x + 0.82], [-0.3, 0.72], 0.12, rust)
}

function doorcase(k: Kit, x: number) {
  leaf(k, x, 0.1, -0.31, 1.02, 2.3, navy, [0.34, 0.34, 0.18])
  // A pale chevron marks the lower panel.
  for (const s of [-1, 1]) k.box(x + s * 0.17, 0.62, -0.265, 0.4, 0.035, 0.02, '#4c5c8c', 0, 0, -s * 0.8)
  panel(k, x, 2.6, -0.3, 1.02, 0.28, 'glass:#46515a')
  k.box(x, 2.43, -0.29, 1.12, 0.07, 0.08, white)
  k.box(x, 0, 0.14, 1.34, 0.2, 0.62, stone)
  for (const s of [-1, 1]) {
    const u = x + s * 0.76
    k.box(u, 1.36, 0.08, 0.3, 2.8, 0.16, white)
    k.box(u, 0.16, 0.1, 0.36, 0.4, 0.2, white)
    // Carved capitals, as three rows of leaves.
    k.box(u, 2.82, 0.1, 0.34, 0.1, 0.22, white)
    for (const y of [2.9, 2.98])
      for (const v of [-0.12, 0, 0.12]) k.box(u + v, y, 0.12, 0.09, 0.09, 0.24, white)
    k.box(u, 3.06, 0.12, 0.42, 0.06, 0.28, white)
  }
  band(k, [x - 0.93, x + 0.93], [2.78, 3.09], 0.1, white)
  band(k, [x - 0.95, x + 0.95], [3.09, 3.36], 0.18, white)
  for (const s of [-1.5, -0.5, 0.5, 1.5]) {
    // Each roundel is a pair of half rings.
    const y = 3.22,
      [inner, outer] = [0, 0.03].map((out) => arc(x + s * 0.34, y, 0.075, 0.075, out, 6))
    const down = (line: Vec2[]) => line.map(([u, v]): Vec2 => [u, 2 * y - v])
    strip(k, inner, outer, 0.185, '#c9c4b7')
    strip(k, down(outer), down(inner), 0.185, '#c9c4b7')
  }
  band(k, [x - 1.06, x + 1.06], [3.36, 3.45], 0.34, white)
  k.tri([x - 1, 3.45, 0.2], [x + 1, 3.45, 0.2], [x, 3.88, 0.2], white)
  const pitch = Math.atan2(0.45, 1.06)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.52, 3.69, 0.18, 1.18, 0.1, 0.36, white, 0, 0, -s * pitch)
    k.box(x + s * 0.52, 3.75, 0.19, 1.2, 0.03, 0.4, lead, 0, 0, -s * pitch)
  }
}

/** White sign on an iron bracket. The shield carries no lettering. */
function hangingSign(k: Kit, x: number) {
  k.rod(x, 4.02, 0, x, 4.02, 0.98, 0.018, 'metal:#23262a', 6)
  k.rod(x, 3.7, 0, x, 4.02, 0.5, 0.014, 'metal:#23262a', 6)
  k.box(x, 3.6, 0.62, 0.03, 0.7, 0.55, '#edeae2')
  for (const s of [-1, 1])
    k.at(x + s * 0.018, 3.6, 0.62, (s * Math.PI) / 2, () => {
      const crest = arc(0, -0.02, 0.13, 0.13, 0, 6).map(([u, v]): Vec2 => [u, -v - 0.02])
      strip(
        k,
        crest,
        crest.map(([u]) => [u, 0.2]),
        0,
        '#b5533e'
      )
      panel(k, 0, 0.07, 0.004, 0.05, 0.26, '#e8dcb6')
      panel(k, 0, 0.09, 0.006, 0.26, 0.05, '#e8dcb6')
    })
}

function front(k: Kit, w: number) {
  // Brown brick between the red strips.
  const joints = [0, ...bays.flatMap((x) => [x - half, x + half]), w]
  for (let i = 0; i < joints.length; i += 2) {
    const [a, b] = [joints[i], joints[i + 1]]
    if (b > a) wall(k, [a, b], [-0.35, 9.2], brown)
  }
  bays.forEach((x, i) => bay(k, x, i))
  const door = bays[2]
  for (const run of [[0, door - 0.95] as Vec2, [door + 0.95, w] as Vec2]) {
    band(k, run, [-0.3, 0.62], 0.06, rust)
    band(k, run, [0.62, 0.7], 0.035, rust)
  }
  // Moulded cornice under a lead top, then the parapet.
  band(k, [0, w], [9.12, 9.24], 0.06, red)
  for (let x = 0.1; x < w; x += 0.24) k.box(x, 9.29, 0.06, 0.12, 0.09, 0.12, red)
  band(k, [0, w], [9.33, 9.45], 0.16, red)
  band(k, [-0.02, w + 0.02], [9.45, 9.57], 0.24, red)
  band(k, [-0.03, w + 0.03], [9.57, 9.61], 0.27, lead)
  wall(k, [0, w], [9.2, parapet - 0.07], brown)
  band(k, [-0.02, w + 0.02], [parapet - 0.07, parapet], 0.03, 'stone:#9c917f', 0.34)
  doorcase(k, door)
  hangingSign(k, door + 1.4)
  downpipe(k, w - 0.12, [-0.1, 9.3])
}

/** The free flank over the yard of Tunwell's Court, from the rear to the street. */
function flank(k: Kit, w: number) {
  const join = w - 6.5
  wall(k, [join, w], [-0.3, 7.2], grey)
  wall(k, [join, w], [7.2, parapet - 0.07], brown)
  band(k, [join, w], [parapet - 0.07, parapet], 0.03, 'stone:#9c917f', 0.34)
  const holes = [1.2, 4.35, 7.4].flatMap((sill) =>
    [join - 1.9, join - 4.2, join - 8.6].map((x): Opening => ({ x, w: 1, sill, head: sill + 1.6, depth: 0.1 }))
  )
  wall(k, [0, join], [-0.3, 10], cream, holes, cream)
  for (const o of holes) sash(k, o, { across: 2 })
  // Handrail along the flat roof.
  for (const y of [10.45, 10.9]) k.box(join / 2, y, -0.25, join, 0.035, 0.035, 'metal:#2f3234')
  for (let i = 0; i <= 8; i++) k.box((i * join) / 8, 10.45, -0.25, 0.035, 0.9, 0.035, 'metal:#2f3234')
  const pots = ['#a34f3a', '#b05a41', '#a34f3a']
  chimney(k, [w - 3.4, -0.42], [1.7, 0.8], [9.9, 12.5], 'brick:#c2937a', pots, 0.5)
  chimney(k, [join - 5.6, -0.7], [1.3, 0.8], [9.9, 12.1], 'brick:#c2937a', pots, 0.5)
}

const model: BuildingDetail = {
  id: 'w151554001',
  name: 'Fitzwilliam House',
  aliases: ['31 Trumpington Street'],
  view: [167.2, 410.4, 173.75, 404.25, 4.6],
  wall: brown,
  eaves: parapet,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 12) return false
    fronted(k, site, 11, (ring) => {
      front(k, ring[0][0])
      face(k, ring[10], ring[11], (w) => flank(k, w))
      // The other sides meet neighbours and small yards.
      for (const i of [1, 2, 3, 4, 5, 6])
        face(k, ring[i], ring[i + 1], (w) => wall(k, [0, w], [-0.3, 10], gault))
      for (const i of [7, 8, 9])
        face(k, ring[i], ring[i + 1], (w) => {
          const n = Math.round(w / 2.7)
          const holes = [1.1, 4.3, 7.4].flatMap((sill, floor) =>
            Array.from({ length: n }, (_, j): Opening => {
              const x = ((j + 0.5) * w) / n
              return { x, w: 1.05, sill, head: sill + (floor < 2 ? 1.8 : 1.45), depth: 0.1 }
            })
          )
          wall(k, [0, w], [-0.3, 10], gault, holes)
          for (const o of holes) {
            sash(k, o)
            head(k, o, 0.26, 'stock:#d8cfb8')
          }
          band(k, [0, w], [9.93, 10.02], 0.05, 'stone:#a89d8a', 0.25)
        })
      deck(k, ring, 9.95)
      // Low slate roof behind the parapet of the front range.
      hipped(
        k,
        [
          [0.9, -6.3],
          [0.9, -0.5],
          [15.8, -0.5],
          [15.4, -6.3],
        ],
        [
          [3.6, -3.4],
          [13, -3.4],
        ],
        [10, 11.5],
        slates
      )
    })
    return true
  },
}
export default model
