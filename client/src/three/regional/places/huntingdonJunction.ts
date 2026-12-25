import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { meadow, spot } from '../eddingtonGround'
import { bin, lamp, stand, wand } from '../huntingdonFurniture'
import {
  band,
  buffer,
  cityLine,
  cover,
  gully,
  heading,
  inner,
  kerbed,
  lifted,
  line,
  north,
  opening,
  outer,
  outLine,
  hatch,
  path,
  redLane,
  ring,
  roadEnd,
  seam,
  soil,
  south,
  stone,
  tar,
  taper,
  white,
} from '../huntingdonRoad'
import { arrow, bollard, cycle, signal } from '../madingleyFurniture'
import { bend, dropped, kerb, lip, low, paint, patch, road, strip, stripe, type Edge } from '../madingleyRoad'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { thicket } from '../ruralParts'
import { on, railing } from './plans/huntingdon'
import * as at from './plans/huntingdonJunction'

// Huntingdon Road from the drive before Eddington Avenue to the playing field
// path. Kerbs come from the Environment Agency's 1 m terrain, and the stop
// boxes and islands from its laser intensity (11 December 2019 and 13 February
// 2023). Lanes, wands, signals, hedge and grass follow CycleStreets 227877 to
// 227879 (12 April 2026), 107235 to 107238 (6 April 2019) and Geograph 5533633
// (9 September 2017). Exact positions of posts, arrows and dashes, and the
// spread of the crowns, are estimates.
//
// Beyond the avenue the real south-west kerb lies 3 to 5 m further out, where
// the railing of the avenue stands. The mapped edge stays there. Both corners
// are tighter than the real ones, because the avenue keeps its mapped arms.
const mouth = 243,
  leaving = 'w449125068',
  entering = 'w1002088703'
const northKerb = dropped(line(north, seam, roadEnd), [on(roadEnd, -4)])
// The kerb of the avenue continues from each corner. Its crossing is flush.
const flush = spot(leaving, 71, -2.95)
const westTurn = bend([...on(mouth, south(mouth)), 0, ...on(256.95, 6.9), 3.2, ...flush, 0])
const eastTurn = bend([...spot(entering, 10.3, -2.95), 0, ...on(274.85, 4), 4.6, ...on(285, 4), 0])
const westLine = [...line(south, opening, mouth).slice(0, -1), ...westTurn]
const westKerb = dropped(westLine, [...[223.8, 226.4, 229].map((s) => on(s, south(s))), flush])
/** A path leaves the road here for the far side of the avenue. */
const eastKerb = dropped(
  [...eastTurn, ...line(4, 285, roadEnd).slice(1)],
  [on(309.6, 4), on(312, 4), on(roadEnd, 4)]
)
const northBack = [
  [seam, -10.7],
  [221, -10.7],
  [225, -10.5],
  [240, -10.4],
  [250, -10.2],
  [260, -9.7],
  [270, -9.4],
  [280, -9.1],
  [290, -9],
  [322, -8.9],
  [332, -6.4],
  [roadEnd, -5.88],
].map(([s, o]) => on(s, o))
/** Where grass begins beside the shared path, and ends at the path beyond the avenue */
const verge = 233.4,
  fork = 307.5

function* surfaces(k: Kit) {
  terrain(k, () => {
    band(k, north, south, seam, mouth, road, tar)
    // The lanes of the avenue begin 3.8 m from the axis.
    for (const [from, to] of [
      [mouth, 272.16],
      [272.16, 315.16],
      [315.16, roadEnd],
    ])
      band(k, north, 4, from, to, road, tar)
    strip(k, [on(roadEnd, -4), on(roadEnd, 4)], -0.8, 0, -0.03, road, tar(roadEnd))
  })
  for (const [a, b, c, turn] of [
    [on(mouth, 3.9), on(257.2, 3.9), spot(leaving, 71, -2.9), westTurn],
    [spot(entering, 10.3, -2.9), on(274.7, 3.9), on(285, 3.9), eastTurn],
  ] as const)
    pave(k, [a, b, c, ...[...turn].reverse()], road, tar(mouth))
  yield
  terrain(k, () => {
    band(k, (s) => north(s) + 0.2, cityLine, seam, 240, patch - 0.002, redLane)
    band(k, outLine, (s) => south(s) - 0.2, seam, mouth, patch - 0.002, redLane)
    // Boxes for cycles before both signals
    band(k, (s) => north(s) + 0.2, outer, 240, 244, patch - 0.002, redLane)
    band(k, 0.6, 3.8, 289.5, 293.5, patch - 0.002, redLane)
  })
  yield
}

const part = ({ line, lift }: Edge, from: number, to?: number): Edge => ({
  line: line.slice(from, to),
  lift: lift.slice(from, to),
})
const paved = (k: Kit, edge: Edge) => {
  lip(k, low(edge, 0.22), 1, 1.9, 0.003, path)
  strip(k, edge.line, 1.9, 2.4, 0.003, -0.05, meadow)
}
/** The shared path beside it lies lower. */
const shared = (k: Kit, edge: Edge) => lip(k, low(edge, 0.22), 1, 1.4, -0.014, path)
const grassed = (k: Kit, edge: Edge) => lip(k, low(edge, 0.3), 1, 0.6, -0.022, meadow)

function* footways(k: Kit) {
  pave(k, [...northKerb.line, ...[...northBack].reverse()], 0.001, path)
  pave(k, [...northBack.slice(1, -2), ...[...at.hedge].reverse()], -0.008, soil)
  yield
  terrain(k, () => {
    kerb(k, low(northKerb, 0.5), -1, false, stone)
    lip(k, low(northKerb, 0.22), -1, 1.2, 0.003, path)
  })
  cover(k, [-1, [on(roadEnd, -4), [-1668, -2100.4]], [on(roadEnd, -6.2), [-1667, -2102.5]]])
  cover(k, [1, [on(roadEnd, 4), [-1672.7, -2093.9]], [on(roadEnd, 6.2), [-1674.2, -2092.3]]])
  yield
  // The south-west footway opens into the shared path to Eddington.
  pave(
    k,
    [
      ...line(south, opening, verge),
      on(240.2, 10.7),
      on(239, 11.8),
      on(230, 11.4),
      ...railing.slice(1).reverse(),
      on(opening, 6.7),
    ],
    -0.018,
    path
  )
  // Grass fills both corners, up to the paths of the avenue.
  pave(
    k,
    [
      ...line(south, verge, mouth),
      ...westTurn.slice(1),
      on(255, 10.1),
      on(241.5, 10.2),
      on(239.5, 10.1),
      on(verge, 5.1),
    ],
    -0.026,
    meadow
  )
  pave(
    k,
    [
      ...eastTurn.slice(0, -1),
      on(fork, 4),
      on(303.3, 8.3),
      on(291.4, 13.9),
      on(286.6, 17.8),
      on(276.2, 17.5),
      spot(entering, 10.3, -4.4),
    ],
    -0.026,
    meadow
  )
  yield
  terrain(k, () => {
    for (const [edge, [x], before, after] of [
      [westKerb, on(verge, south(verge)), shared, grassed],
      [eastKerb, on(fork, 4), grassed, paved],
    ] as const) {
      kerb(k, low(edge, 0.5), 1, false, stone)
      const split = edge.line.findIndex((p) => p[0] > x)
      before(k, part(edge, 0, split + 1))
      after(k, part(edge, split))
    }
  })
  yield
}

/** Kerbed islands that hold the signals. Their ends point along the road. */
const islands = [
  ring(
    [244.6, -0.1, 0.3],
    [246, -0.8, 0.8],
    [250, -0.8, 0.8],
    [251.4, 0, 0.3],
    [250, 0.7, 0.8],
    [246, 0.65, 0.8]
  ),
  ring(
    [281, -0.4, 0.3],
    [282.4, -1.1, 0.8],
    [287.6, -1.05, 0.8],
    [289.2, -0.35, 0.3],
    [287.6, 0.4, 0.8],
    [282.4, 0.4, 0.8]
  ),
]
/** The hatched strip beyond the avenue narrows to one line between the two streams. */
const left = taper(290, -1.1, 316, -0.35, 333, 0),
  right = taper(290, 0.3, 316, -0.25, 333, 0)

function* markings(k: Kit) {
  for (const edge of islands) kerbed(k, edge, 'pavers:#b9ada1')
  yield
  const bar = (s: number, l: number, r: number, width: number) =>
    strip(k, [on(s, l), on(s, r)], -width / 2, width / 2, paint, paint, white)
  terrain(k, () => {
    stripe(k, line(cityLine, seam, 239.9), 0, 0.17, white)
    stripe(k, line(buffer, seam, 239), 0, 0.14, white)
    stripe(k, line(outLine, seam, 221), 0, 0.17, white)
    stripe(k, line(outLine, 221, 231), 0, 0.17, white, 1, 1)
    stripe(k, line(outLine, 231, mouth), 0, 0.17, white)
    // The right-turn lane into the avenue
    stripe(k, line(inner, 205, 217), 0, 0.1, white, 1, 1)
    stripe(k, line(inner, 217, 239.9), 0, 0.1, white)
    stripe(k, line(outer, 203, mouth), 0, 0.1, white, 4, 2)
    for (const o of [left, right]) stripe(k, line(o, 294, 316), 0, 0.1, white, 4, 2)
    stripe(k, line(left, 317, 333), 0, 0.1, white, 4, 2)
    hatch(k, 295, 312, left, right)
    // Stop lines, with the first of each pair for motor traffic
    bar(240, cityLine(240), outer(240) - 0.1, 0.25)
    bar(244.1, north(244) + 0.3, outer(244) - 0.1, 0.25)
    bar(293.6, 0.4, 3.7, 0.25)
    bar(289.5, 0.5, 3.7, 0.25)
  })
  yield
  terrain(k, () => {
    for (const s of [221, 233]) {
      arrow(k, ...on(s, (inner(s) + outer(s)) / 2), heading(s) - Math.PI / 2, 1)
      arrow(k, ...on(s, (cityLine(s) + inner(s)) / 2), heading(s) - Math.PI / 2, 0)
    }
    cycle(k, ...on(219, (north(219) + cityLine(219)) / 2), heading(219) - Math.PI / 2)
    cycle(k, ...on(242, -4.6), heading(242) - Math.PI / 2)
    cycle(k, ...on(237, (south(237) + outLine(237)) / 2), heading(237) + Math.PI / 2)
    cycle(k, ...on(291.5, 2.2), heading(291) + Math.PI / 2)
    for (const s of [228, 262, 298]) gully(k, s, north(s) + 0.28)
    for (const s of [216, 240]) gully(k, s, south(s) - 0.28)
  })
  yield
}

function* furniture(k: Kit) {
  const yaw = heading(250)
  const put = ([x, z]: Vec2, turn: number, paint: () => void) =>
    terrain(k, () => k.at(x, 0, z, yaw + turn, paint))
  at.lamps.forEach((p, i) => put(p, i ? 0 : Math.PI, () => lamp(k)))
  put(at.bin, 0, () => bin(k, 'enamel:#2b6a55'))
  yield
  // Faces turn to the drivers who wait for them.
  at.signals.forEach((p, i) => put(p, i < 2 ? -Math.PI / 2 : Math.PI / 2, () => signal(k, 0, 0, 0)))
  at.bollards.forEach((p, i) =>
    put(p, i ? Math.PI / 2 : -Math.PI / 2, () => k.at(0, -0.04, 0, 0, () => bollard(k, 0, 0, 0)))
  )
  yield
  const run = Array.from({ length: 8 }, (_, i) => 213 + i * 3.5)
  run.forEach((s, i) => stand(k, s, cityLine(s) + 0.02, () => wand(k, !i || i === run.length - 1)))
  yield
}

const place: Place = {
  *paint(k) {
    for (const parts of [surfaces, footways, markings]) yield* lifted(k, parts(k))
    thicket(k, at.hedge.slice(0, 5), 1.2, 2.2, { rough: 0.16, sprays: 6, size: 0.8 })
    yield
    thicket(k, at.hedge.slice(4), 1.2, 2.2, { rough: 0.16, sprays: 6, size: 0.8 })
    yield
    yield* furniture(k)
  },
}
export default place
