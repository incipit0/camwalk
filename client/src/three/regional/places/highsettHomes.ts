import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { boardedHouses, brick, garageRow, townHouses, yellow } from '../highsettHomesParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { gardenWall, hedge, pave, shrub } from '../placeParts'
import { brickWalls, cars, close, fronts, garages, hedges, orders } from './plans/highsettHomes'

// Later phases of Highsett, by Eric Lyons for Span: the boarded houses of Phase II, 1962, and the
// short terraces of town houses of Phase III, 1963 to 1964, which won an RIBA award in 1966.
//
// Seen: 43 to 47, 55 to 67, 72 to 76 and 82 to 85 in Geograph 3954121 to 3954163, 23 April 2014,
// the front of 59 at https://www.modernism-in-metroland.co.uk/highsett.html, the front, back and
// plan of an end house of 82 to 85 in Rightmove 171364832 (2025), and the garages in the case study
// https://www.weymede.co.uk/downloads/HighsettCambridge.pdf, which also describes the roofs, all
// falling to a gutter along the middle. House numbers and the plan of 77 to 85: the plan in the
// particulars of 13 Tenison Avenue. The 31 houses of Phase III fill the outlines exactly.
// Average roof heights: Environment Agency 1 m lidar, 2019.
//
// Estimated: heights of the single roofs, the order of the parts along each terrace, all backs but
// one, the front of 68 to 70, the number of houses in each boarded terrace and their north and east
// sides, the length and place of the garages, the trees and the planting.
const slabs = 'flags:#c4bdb0',
  soil = 'aggregate:#76604d',
  // The finish of the mapped roads, so that the road and its forecourts make one surface.
  tarmac = 'asphalt:#c6c1b7'
type Front = (s: number, o: number) => Vec2
const band = (at: Front, [s, S]: Vec2, [o, O]: Vec2) => [at(s, o), at(S, o), at(S, O), at(s, O)]
const greens = ['#5d7f45', '#46683a', '#6d8a4a', '#54703f', '#8d9a45']

function* forecourts(k: Kit) {
  for (const [at, w, out] of [
    [fronts.north, 24.5, 5.9],
    [fronts.south, 24.8, 2.7],
    [fronts.east, 13.4, 6.4],
    [fronts.middle, 16, 2.3],
    [fronts.upper, 19.5, 5.4],
    [fronts.lower, 26.4, 3.4],
  ] as [Front, number, number][]) {
    // From the wall of the recess, which stands 0.9 m behind the front.
    pave(k, band(at, [0, w], [-0.9, out]), -0.012, slabs)
    yield
  }
  for (const [name, line, depth, height] of brickWalls) {
    gardenWall(k, line, height, yellow, brick, depth)
    if (/0|left/.test(name)) yield
  }
  yield
  // A shrub or two inside each forecourt, against the dividing wall.
  for (const [at, w, n, out] of [
    [fronts.north, 24.5, 5, 3.9],
    [fronts.east, 13.4, 3, 3.4],
    [fronts.upper, 19.5, 4, 2.6],
    [fronts.lower, 26.4, 5, 2.6],
  ] as [Front, number, number, number][])
    for (let i = 0; i < n; i++) {
      shrub(k, ...at(((i + 0.42) * w) / n, out), 0.75 + ((i * 3) % 4) * 0.13, greens[(i * 2 + n) % 5])
      yield
    }
}

/** Beds and short drives before 71 to 76, up to the edge of the road. */
function* drives(k: Kit) {
  const at = fronts.long
  pave(k, band(at, [0, 29.2], [-0.3, 7.2]), -0.015, tarmac)
  for (const [i, [s, S]] of (
    [
      [0.2, 3.6],
      [9, 15.2],
      [16.4, 19.2],
      [23.4, 29],
    ] as Vec2[]
  ).entries()) {
    pave(k, band(at, [s, S], [1.2, 6.8]), -0.008, soil)
    yield
    for (let u = s + 0.9, j = 0; u < S - 0.4; u += 1.7, j++) {
      shrub(k, ...at(u, j % 2 ? 2.6 : 5.3), 0.9 + ((i + j * 3) % 4) * 0.2, greens[(i + j * 2) % 5])
      yield
    }
  }
  for (const [centre, yaw, tint] of cars) {
    parkedCar(k, { way: 'w4235431', segment: 0, centre, yaw, paint: tint, scale: 0.95, height: 1 })
    yield
  }
}

function* garageCourt(k: Kit) {
  const { from, to, front, back } = garages
  pave(k, band(close, [from - 0.4, to + 1.5], [2.9, front + 0.1]), -0.01, tarmac)
  yield
  const [a, b] = [close(from, front), close(to, front)],
    mid = close((from + to) / 2, front)
  rigid(k, k.ground(...mid), () =>
    // The doors face the road, so the row runs from its other end.
    k.at(mid[0], 0, mid[1], yawOf(b, a), () => garageRow(k, to - from, back - front))
  )
  yield
}

function* gardens(k: Kit) {
  for (const [name, line, depth, height] of hedges) {
    hedge(k, line, height, depth, name === 'beech' ? '#bd7a68' : name === 'path' ? '#7f9450' : '#6b8a52')
    yield
  }
  // A flagged way across the lawn between 68 to 76 and the two-storey houses.
  pave(k, band(fronts.upper, [10.6, 12.8], [5.3, 16]), -0.012, slabs)
  yield
  // Beds along the boarded houses, with a path past the porches.
  for (const [at, w, n] of [
    [fronts.west, 32.8, 7],
    [fronts.path, 44.9, 10],
  ] as [Front, number, number][]) {
    const home = (w - 0.75) / n
    pave(k, band(at, [0, w], [2.5, 3.6]), -0.017, slabs)
    for (let i = 0; i < n; i++) {
      pave(k, band(at, [i * home + 0.4, (i + 1) * home - 1.7], [0.05, 1.1]), -0.02, soil)
      pave(k, band(at, [(i + 1) * home - 1.5, (i + 1) * home - 0.2], [1.1, 2.5]), -0.018, slabs)
      if (i % 2) shrub(k, ...at(i * home + 1.6, 0.8), 0.6 + (i % 3) * 0.12, greens[i % 5])
      yield
    }
  }
  // A lamp post like those in the photographs, by the hedge at the road.
  const [x, z] = fronts.north(27, 5.2)
  terrain(k, () => {
    k.cyl(x, 1.2, z, 0.035, 0.045, 2.7, 'metal:#2f5145', 8)
    k.ball(x, 2.65, z, 0.13, 0.13, 0.13, '#e8e6dc')
  })
}

const place: Place = {
  // A plain roadway, without the pavements which the map would put across the forecourts.
  ribbon(k, _f, _i, { half, point }) {
    const [a, b, c, d] = [
      point(0, -half, -0.014),
      point(0, half, -0.014),
      point(1, half, -0.014),
      point(1, -half, -0.014),
    ]
    k.tri(a, b, c, tarmac)
    k.tri(a, c, d, tarmac)
  },
  *paint(k) {
    yield* forecourts(k)
    yield* drives(k)
    yield* garageCourt(k)
    yield* gardens(k)
  },
  homes: {
    w134796145: boardedHouses(3, 7),
    w134796143: boardedHouses(3, 10),
    w134696816: townHouses({ edge: 0, homes: orders.north, floors: 3, upper: 'tall' }),
    w134696821: townHouses({ edge: 0, homes: orders.south, floors: 3, upper: 'tall' }),
    w134696835: townHouses({ edge: 3, homes: orders.middle, floors: 3, upper: 'tall' }),
    w134696842: townHouses({ edge: 2, homes: orders.east, floors: 3, upper: 'tall' }),
    w134696826: townHouses({ edge: 3, homes: orders.long, floors: 3, upper: 'band', step: 0.3 }),
    w134696844: townHouses({ edge: 2, homes: orders.upper, floors: 2, upper: 'band' }),
    w134696832: townHouses({ edge: 2, homes: orders.lower, floors: 2, upper: 'band' }),
  },
}
export default place
