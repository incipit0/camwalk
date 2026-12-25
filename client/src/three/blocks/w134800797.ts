import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  course,
  creeper,
  flatArch,
  gault,
  greyed,
  iron,
  ketton,
  stained,
  weathered,
  type Hole,
} from '../regional/downingEast'
import {
  balconette,
  bays,
  deck,
  downpipe,
  foot,
  framed,
  hips,
  lead,
  light,
  quadFront,
  shelf,
  stack,
  wall,
} from '../regional/howardParts'
import type { BuildingDetail } from './types'

// West Range of Downing College. William Wilkins, 1818 to 1821. Grade I. Ketton stone
// to the quad, Gault brick behind.
// https://www.british-history.ac.uk/rchme/cambs/pp58-61
// https://britishlistedbuildings.co.uk/101125517-downing-college-east-and-west-range-including-the-hall-and-masters-lodge-cambridge
// French windows, balconettes, climbers and the small windows further south:
//   undated view along the back from Howard Court on Wikimedia Commons.
// The quad front copies the East Range, because no photograph of it was found. Its
// doors stand where the mapped steps meet the wall, and they set the bays.
// Heights: Environment Agency 1 m lidar.
const top = 8.8,
  crest = 10.3
const wallTint = gault,
  south: Vec2 = [0, 14.84],
  middle: Vec2 = [19.6, 38.38],
  north: Vec2 = [43.98, 74.95]

/** Short stone side of a block that stands forward of its neighbour. */
function side(k: Kit, p: Vec2, q: Vec2, high = top) {
  wall(k, p, q, [foot, high - 0.05], ketton, [], (w) => {
    k.box(w / 2, (foot + 0.75) / 2, 0, w, 0.75 - foot, 0.1, stained)
    for (const [low, up, out, finish] of [
      [1.5, 0.8, 0.05, ketton],
      [0.28, 0.08, 0.42, ketton],
      [0.08, 0, 0.48, weathered],
    ] as const)
      course(k, w, [high - low, high - up], out, finish)
  })
}

const sashes = (at: number[]): Hole[] =>
  at.flatMap((x) => [
    { x, w: 1.05, sill: 1, head: 2.9 },
    { x, w: 1.05, sill: 4.95, head: 6.85 },
  ])
const tall = (at: number[], doors: number[] = []): Hole[] =>
  at.flatMap((x) => [
    { x, w: 1.1, sill: doors.includes(x) ? 0.08 : 0.75, head: 3.25 },
    { x, w: 1, sill: 4.75, head: 7.4 },
  ])
const small = (at: number[]): Hole[] =>
  at.flatMap((x) => [1.15, 3.9, 6.65].map((sill): Hole => ({ x, w: 0.95, sill, head: sill + 1.3 })))

/** Brick wall with white windows in flat arches, and a gutter along its top. */
function back(k: Kit, p: Vec2, q: Vec2, holes: Hole[], paint?: (w: number) => void, gutter = true) {
  wall(k, p, q, [foot, top], wallTint, holes, (w) => {
    for (const o of holes) {
      flatArch(k, o, undefined, 0.26)
      const french = o.head - o.sill > 2.3
      light(k, o, french ? { across: 2, up: 3, kind: 'casement' } : { across: 3, up: 4 })
      if (french && o.sill > 4) balconette(k, o.x, o.sill, 1.42)
      else if (o.sill > 0.5) shelf(k, o, greyed)
    }
    if (gutter) k.box(w / 2, top - 0.04, 0.08, w, 0.13, 0.18, 'metal:#33373a')
    paint?.(w)
  })
}

function roofs(k: Kit) {
  const low = top + 0.03,
    front = -0.05
  hips(k, { x: south, z: [-14, front] }, [low, crest], [5.4, 5.4])
  hips(k, { x: [middle[0] - 0.05, middle[1] + 0.05], z: [-14, -0.5] }, [low, crest], [5, 5])
  hips(k, { x: north, z: [-11.1, front] }, [low, crest], [5.2, 5.2])
  k.at(67.55, 0, -5.5, Math.PI / 2, () =>
    hips(k, { x: [0, 12.05], z: [-4.3, 4.3] }, [low, crest - 0.12], [0.1, 4.6])
  )
  deck(k, { x: [71.8, 75.05], z: [-13.68, -11] }, low, lead)
  // Low roofs over the links, with the taller blocks beside them
  for (const [a, b] of [
    [south[1], middle[0]],
    [middle[1], north[0]],
  ]) {
    deck(k, { x: [a, b], z: [-14.3, -1.3] }, 7.9, lead)
    wall(k, [a, -1.3], [a, -14], [7.85, low], gault)
    wall(k, [b, -14], [b, -1.3], [7.85, low], gault)
    wall(k, [b, -13.7], [a, -13.7], [7.85, low], gault)
  }
  const stone = 'stone:#d2c5a6'
  for (const [x, z] of [
    [48.6, -4.4],
    [55.4, -6],
    [62.6, -4.4],
    [70, -6],
    [22.4, -4.6],
    [29, -7],
    [35.6, -4.6],
    [4.2, -6.4],
    [10.9, -6.4],
  ])
    stack(k, [x, z], [9.4, 11.6], [1.5, 0.72], stone, { cap: weathered, pots: 3, pot: '#c9b48c' })
}

function rear(k: Kit, ring: Vec2[]) {
  back(k, ring[14], ring[15], sashes([2.4, 5.6, 8.8, 11.7]), () =>
    // The stone front turns the corner.
    k.box(0.35, 4.25, 0.02, 0.7, 9, 0.12, ketton)
  )
  back(k, ring[15], ring[16], sashes([1.65]))
  back(k, ring[16], ring[17], [])
  back(k, ring[17], ring[0], sashes([2.2, 6.4]), (w) => downpipe(k, w - 0.3, [0, top], iron))
  back(k, ring[0], ring[1], sashes([2, 5]))
  back(k, ring[1], ring[2], sashes([2, 5.8, 9.6, 13.4, 17.2]), (w) => {
    for (const x of [3.9, w - 0.35]) downpipe(k, x, [0, top], iron)
  })
  back(k, ring[2], ring[3], tall([1.6], [1.6]))
  const french = [2, 4.55, 7.1, 10.05, 12.6, 15.15, 17.7, 20.25],
    ground = french.map((x): Hole => ({ x, w: 1.1, sill: 0.1, head: 3.3 }))
  back(
    k,
    ring[3],
    ring[4],
    [
      ...tall(french, [2, 12.6]),
      ...small([23.1, 25.6, 28.1, 30.6]).filter((o) => o.x !== 23.1 || o.sill > 2),
      { x: 22.85, w: 1.1, sill: 0.1, head: 2.5 },
      ...sashes([33.4, 39.9, 42.2]),
      { x: 36.7, w: 1.05, sill: 4.95, head: 6.85 },
      { x: 36.7, w: 1.2, sill: 0.1, head: 2.6 },
    ],
    (w) => {
      // The first three bays end in a parapet instead of a gutter.
      k.box(4.25, 8.95, -0.12, 8.5, 0.42, 0.3, gault)
      k.box(4.25, 9.2, -0.11, 8.7, 0.12, 0.46, greyed)
      for (const x of [8.55, 21.75, 31.9]) downpipe(k, x, [0, top], iron)
      k.box((8.7 + w) / 2, top - 0.04, 0.08, w - 8.7, 0.13, 0.18, 'metal:#33373a')
      const green = '#5c7d3a'
      creeper(k, [5.1, 9.6], [0.1, 3.9], green, 120, 31, ground)
      creeper(k, [13.2, 18.2], [0.1, 3.4], green, 120, 47, ground)
      creeper(k, [28.6, 34], [0.1, 3], green, 90, 63)
    },
    false
  )
  // The kitchen covers this end up to its own roof.
  back(k, ring[4], ring[5], [])
}

const model: BuildingDetail = {
  id: 'w134800797',
  name: 'West Range, Downing College',
  aliases: ['Downing College West Range'],
  partOf: 'w13221601',
  view: [411.5, 393.5, 394.5, 391.7, 4.6],
  wall: ketton,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 18) return false
    framed(k, site, 5, (ring, grade) => {
      const flush = (x: number) => grade(x) + 0.12,
        raised = (x: number) => grade(x) + 0.25
      quadFront(k, ring[5], ring[6], top, bays(1.9, 2.7, 5, { 2: { door: flush(7.3), step: true } }), {
        ends: [0, 1],
        seed: 11,
      })
      quadFront(k, ring[7], ring[8], 7.95, [{ x: 2.37, door: flush(17.2), step: true }], {
        ends: [0, 0],
        seed: 5,
      })
      quadFront(k, ring[9], ring[10], top, bays(1.59, 2.6, 7, { 4: { door: flush(31.6), step: true } }), {
        seed: 23,
        pilasters: Array.from({ length: 8 }, (_, i) => 0.3 + i * 2.597),
      })
      quadFront(k, ring[11], ring[12], 7.95, [{ x: 2.75, door: raised(41.1) }], { ends: [0, 0], seed: 7 })
      quadFront(
        k,
        ring[13],
        ring[14],
        top,
        bays(3.02, 3.463, 8, { 2: { door: raised(53.9) }, 5: { door: raised(64.3) } }),
        { seed: 31 }
      )
      for (const i of [6, 8, 10, 12]) side(k, ring[i], ring[i + 1])
      // Blocking course above the middle block
      const [a, b] = middle
      k.box((a + b) / 2, 9.5, -0.3, b - a - 0.1, 1.45, 0.4, greyed)
      k.box((a + b) / 2, crest, -0.3, b - a, 0.14, 0.52, weathered)
      for (const x of [a + 0.25, b - 0.25]) k.box(x, 9.5, -2.3, 0.4, 1.45, 3.7, greyed)
      roofs(k)
      rear(k, ring)
    })
    return true
  },
}
export default model
