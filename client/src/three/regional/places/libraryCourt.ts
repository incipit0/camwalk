import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { yawOf } from '../../streetPlan'
import { face } from '../eddingtonGround'
import { barRail, bench, bollard, pierWall, stakes } from '../libraryParts'
import type { Place } from '../placePainters'
import { along, cycleStand, gardenWall, lampColumn, pave, shrub } from '../placeParts'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import plan, {
  benches,
  boundary,
  cabinets,
  court,
  courtStands,
  end,
  front,
  garage,
  gardens,
  headly,
  lamp,
  openGate,
  raised,
  shed,
  sideGates,
  southWall,
  yardRail,
} from './plans/libraryCourt'

// Headly Street by the Old Library, the yard of the community centre, the court
// west of the apartments and the path east of them.
// Court, yard, kerbs and yellow lines: Rock Townsend, September 2023,
//   https://www.rocktownsend.co.uk/community-projects/mill-road-community-centre-cambridge
//   https://www.rocktownsend.co.uk/residential-projects/phase-2-mill-road-cambridge
// Railing and gates: 20 May 2023, https://www.cambridge2000.com/cambridge2000/html/2023/P5203147o.html
// Garden walls and their trees: views of 2017 published in March 2018,
//   https://pactcambridge.org/wp-content/uploads/17_2245_FUL-TOWNSCAPE_AND_VIEWS_ASSESSMENT-2264815.pdf
// Lamp by the library: 2009 to 2023. Garage and shed behind the walls: 1 m lidar.
// Paths: OpenStreetMap. Estimated: the edges of beds and lawns, tree sizes, the doors
// in the garden walls and all planting east of the apartments.
const blocks = 'herringbone:#dbe3e2',
  tarmac = 'asphalt:#77787a',
  buff = 'aggregate:#cda876',
  edging = 'stone:#c9c6bd',
  bark = 'aggregate:#6b5544',
  mown = 'grass:#7d9c52',
  yellow = 'marking:#dcb84a',
  oldStock = 'stock:#a59478',
  boards = 'matte:#6d5a48'
const south = Math.PI - 1.2937 // Yaw of local X along the court path, and across it
const across = south + Math.PI / 2
const street = region.roads.find((f) => f.id === 'w1434947346')!
const limit = 55.4 // The yellow lines stop here, before the bend into Hazell Street

const ring = (at: (a: number, b: number) => Vec2, ...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => at(flat[2 * i], flat[2 * i + 1]))

/** Part of a mapped path in grey blocks or buff gravel, with a pale edge on both sides. */
const lane: NonNullable<Place['ribbon']> = (k, f, i, s) => {
  const gravel = f.id === 'w1180555479',
    half = gravel ? 0.95 : 0.9
  // The main path of the court already covers the ends of its loops.
  const [t, u] = gravel
    ? [0, 1]
    : f.id === 'w1361752771'
      ? [0.11, 0.637]
      : i === 0
        ? [0.363, 1]
        : i === 2
          ? [0, 0.642]
          : [0, 1]
  strip(k, s, -half, half, gravel ? buff : blocks, -0.012, t, u)
  for (const side of [-1, 1]) strip(k, s, side * half, side * (half + 0.07), edging, -0.006, t, u)
}

/** Asphalt footways, granite kerbs and yellow lines over the standard street. */
function headlyStreet(k: Kit) {
  const s = roadSection(street, 0)
  terrain(k, () => {
    for (const side of [-1, 1]) {
      // The corner of Mill Road is flush.
      strip(k, s, side * s.half, side * 4.5, tarmac, [-0.031, -0.013], 0, 4.6 / s.d)
      // The kerb stones and the footway behind them, lifted over the standard ones
      const [start, full] = [4.6, 6.1]
      for (const [from, to, a, b] of [
        [start, full, -0.03, 0],
        [full, s.d, 0, 0],
      ]) {
        const span: [number, number] = [from / s.d, to / s.d],
          up = (y: number): Vec2 => [a ? -0.031 : y, b ? -0.031 : y]
        // Split like the standard ramp, which would show through along the other diagonal
        const quad = (r: number, R: number, low: Vec2, high: Vec2, finish: string) => {
          const at = (i: number, out: number, y: Vec2) => s.point(span[i], side * (s.half + out), y[i])
          face(k, at(0, r, low), at(0, R, high), at(1, R, high), finish)
          face(k, at(0, r, low), at(1, R, high), at(1, r, low), finish)
        }
        const [lip, cap, rear] = [0.036, 0.0405, 0.072].map(up)
        quad(0, 0.17, lip, cap, 'stone:#c4b9ae')
        quad(0.17, 4.43 - s.half, cap, rear, tarmac)
      }
      // The paving falls from the back of the footway to the walls.
      const back = (from: number, to: number, high: [number, number], wide: number) =>
        strip(k, s, side * 4.42, side * (4.42 + wide), tarmac, [high, [-0.012, -0.012]], from / s.d, to / s.d)
      if (side > 0) {
        back(6.1, s.d, [0.07, 0.07], 0.42)
        back(4.6, 6.1, [-0.03, 0.07], 0.42)
      } else {
        back(6.1, s.d, [0.07, 0.07], 0.2)
        back(4.6, 6.1, [-0.03, 0.07], 0.2)
      }
      // Double lines leave room for the bay beside the library.
      const runs =
        side > 0
          ? [
              [2.5, 7.5],
              [28.5, limit],
            ]
          : [[2.5, limit]]
      for (const [from, to] of runs)
        for (const r of [0.24, 0.4])
          strip(k, s, side * (2.95 - r), side * (2.95 - r - 0.07), yellow, -0.003, from / s.d, to / s.d)
    }
    for (let i = 0; i < 8; i++)
      strip(k, s, 1.02, 1.1, 'marking:#dcdad2', -0.003, (8 + i * 2.6) / s.d, (9 + i * 2.6) / s.d)
  })
}

/** Shrubs and grasses scattered over a rectangle of the court. */
function planted(k: Kit, [o, O]: Vec2, [s, S]: Vec2, every: number, high = 0.75) {
  const tints = ['#5d7f45', '#7a8f4d', '#4f7040', '#8b9a5a', '#6c8b50', '#94a06a']
  const n = Math.round(((O - o) * (S - s)) / every)
  for (let i = 0; i < n; i++) {
    const [x, z] = court(o + ((i * 0.61803 + 0.3) % 1) * (O - o), s + ((i + 0.5) / n) * (S - s))
    if (i % 3 === 2)
      rigid(k, k.ground(x, z), () =>
        clump(k, [x, 0, z], high * 0.95, high * 0.9, i % 2 ? '#b9b878' : '#9fae72', { seed: i, cards: 9 })
      )
    else shrub(k, x, z, high * (0.7 + ((i * 0.37) % 1) * 0.45), tints[i % tints.length])
  }
}

function gardenWalls(k: Kit) {
  for (const line of gardens) pierWall(k, line, 1.9, oldStock)
  // Boarded doors in the walls and at the garage
  const door = (s: number, w: number, h: number, o: number) =>
    along(k, [headly(s - w / 2, o), headly(s + w / 2, o)], Infinity, (size) => {
      k.box(0, h / 2, 0, size, h, 0.05, boards)
      for (const x of [-size / 2, size / 2]) k.box(x, h / 2 + 0.02, 0.01, 0.1, h + 0.08, 0.08, '#51463b')
      k.box(0, h + 0.03, 0.01, size + 0.1, 0.1, 0.08, '#51463b')
      for (let i = 1; i < size / 0.18; i++)
        k.box(i * 0.18 - size / 2, h / 2, 0.028, 0.014, h - 0.1, 0.008, '#4c4137')
    })
  door(30.4, 0.95, 1.85, -4.55)
  door(51.2, 0.95, 1.85, -4.55)
  door(43.6, 3.4, 2.1, -4.56)
  // Garage and shed, level at the height of their middles
  for (const [{ s, o }, h, finish] of [
    [garage, 2.5, 'stock:#9c8b70'],
    [shed, 2.6, 'stock:#a4957b'],
  ] as [typeof garage, number, string][]) {
    const [x, z] = headly((s[0] + s[1]) / 2, (o[0] + o[1]) / 2),
      wide = s[1] - s[0],
      deep = o[1] - o[0]
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, 1.2958, () => {
        k.box(0, h / 2 - 0.2, 0, wide, h + 0.3, deep, finish)
        k.box(0, h, 0, wide + 0.16, 0.12, deep + 0.16, '#6b6d6e')
      })
    )
  }
}

function courtPaving(k: Kit) {
  // Main path, narrower beside the flats
  pave(k, ring(court, 0.78, -3, 4.33, -3, 4.33, 8.1, 0.78, 8.1), -0.009, blocks)
  pave(k, ring(court, 0.78, 8.1, 5.3, 8.1, 5.3, 50.6, 0.78, 50.6), -0.014, blocks)
  pave(k, ring(court, 5.3, 8.1, 5.37, 8.1, 5.37, 48.6, 5.3, 48.6), -0.008, edging)
  // Approach to the lobby, and the seats in buff gravel
  pave(k, ring(court, 8.5, 8.1, 12.4, 8.1, 12.4, 19.4, 10.4, 19.6, 8.5, 20.1), -0.015, blocks)
  pave(k, ring(court, 6.45, 22.4, 9.36, 21.35, 9.36, 29.75, 6.45, 31), -0.016, buff)
  pave(k, ring(court, 11.14, 35.8, 12.9, 35.8, 12.9, 41.4, 11.14, 41.4), -0.016, buff)
  pave(k, ring(court, 11.14, 22.2, 13.9, 22.2, 13.9, 25.6, 11.14, 25.6), -0.016, blocks)
  pave(k, ring(court, 6.38, 22.4, 6.45, 22.4, 6.45, 31, 6.38, 31), -0.008, edging)
}
function courtBeds(k: Kit) {
  const bed = (...flat: number[]) => pave(k, ring(court, ...flat), -0.026, bark)
  bed(0.02, 0, 0.78, 0, 0.78, 47.9, 0.02, 47.9)
  bed(5.37, 11.1, 8.5, 11.1, 8.5, 19.9, 5.37, 21)
  bed(5.37, 22.7, 6.38, 22.4, 6.38, 31.1, 5.37, 31.5)
  bed(11.14, 25.6, 14.2, 25.6, 14.2, 35.8, 11.14, 35.8)
  bed(12.9, 35.8, 14.2, 35.8, 14.2, 41.4, 12.9, 41.4)
  bed(11.14, 41.4, 14.2, 41.4, 14.2, 48.5, 11.14, 48.5)
  bed(5.37, 33.4, 7, 32.7, 6.6, 44.7, 5.37, 44.7)
  bed(-19.75, 0, -18.95, 0, -18.95, 34, -19.75, 34)
  pave(k, ring(court, 7, 32.7, 9.3, 31.7, 9.36, 44.7, 6.6, 44.7), -0.022, mown)
  pave(k, ring(court, 5.37, 46.7, 11.14, 46.7, 11.14, 48.5, 5.37, 48.5), -0.022, mown)
}

const paint: Place['paint'] = function* (k) {
  headlyStreet(k)
  yield
  // Pavement in front of the library, and round it to the school
  pave(k, ring(headly, 0.6, 4.4, 4.6, 4.4, 4.6, 5.45, 0.8, 5.35), -0.013, tarmac)
  pave(k, ring(headly, 4.6, 4.82, 34.5, 4.82, 34.4, 6.32, 4.6, 5.44), -0.013, tarmac)
  pave(
    k,
    [
      headly(0.3, 2.95),
      [1528.8, 537.9],
      [1529.75, 539.05],
      [1537.6, 541.55],
      [1538.8, 542.95],
      [1543.4, 544.25],
      [1542.5, 547.5],
      [1556.6, 551.6],
      [1559.6, 558.2],
      [1544.4, 549.6],
      [1528.9, 540.8],
    ],
    -0.014,
    tarmac
  )
  // The verge below Mill Road, asphalt in 2017 and 2022, and the slot beside the school
  pave(
    k,
    [
      [1523.3, 539.6],
      [1543.2, 551.9],
      [1556.3, 559.3],
      [1554.9, 562.2],
      [1538.2, 552.2],
      [1521.9, 541.5],
    ],
    -0.021,
    'asphalt:#a5a09a'
  )
  pave(
    k,
    [
      [1537.45, 541.7],
      [1538.95, 543.1],
      [1543, 529.2],
      [1541.4, 529.2],
    ],
    -0.02,
    tarmac
  )
  // The gap between the two carriageways at the corner
  pave(k, [[1525.6, 538.9], headly(0.3, 1.2), headly(0.3, 2.95), [1528.9, 540.8]], -0.013, 'asphalt:#c6c1b7')
  yield
  // Yard of the community centre and the passages behind its railing
  pave(
    k,
    [
      headly(34.4, 4.82),
      [1539.77, 506.97],
      [1547.72, 509.37],
      [1550.4, 509.45],
      [1553.95, 497],
      [1555, 496.8],
      [1556.1, 493.1],
      [1552.75, 491.6],
      [1549.75, 502],
      headly(41.9, 4.82),
    ],
    -0.009,
    blocks
  )
  pave(
    k,
    [
      [1560.2, 494.2],
      [1559, 498.1],
      [1560.65, 498.55],
      [1562.05, 494],
    ],
    -0.009,
    blocks
  )
  // Open yard behind 117 Mill Road
  pave(k, ring(headly, 17.8, -4.6, 21.9, -4.6, 21.9, -11.5, 17.8, -11.5), -0.014, tarmac)
  yield
  // Paving between the south pavement of Hazell Street and the buildings
  const hazell = (t: number, r: number): Vec2 => [1552.8 + 0.966 * t - 0.2595 * r, 482 + 0.2595 * t + 0.966 * r]
  const flat = (...flat: number[]) => pave(k, ring(hazell, ...flat), -0.013, tarmac)
  flat(-7.4, 4.4, 12.1, 4.4, 12.1, 10, 6, 9.9, 2.4, 9.35, -7.6, 9.2)
  flat(12.1, 4.4, 33.3, 4.4, 33.1, 7.7, 12.1, 7.25)
  flat(33.3, 4.4, 56.4, 4.4, 56.4, 8.6, 37.4, 8.3, 33.2, 7.7)
  // Below the cut corner of the Gatehouse
  pave(k, [headly(51.3, 4.3), headly(55.4, 4.3), hazell(-7.4, 4.4), hazell(-6.7, 9.2)], -0.013, tarmac)
  yield
  courtPaving(k)
  yield
  courtBeds(k)
  yield

  gardenWalls(k)
  yield
  pierWall(k, boundary, 2, 'stock:#bfa77e', { every: 4 })
  yield
  barRail(k, yardRail[0], yardRail[1], 1.8)
  for (const [a, b] of sideGates) barRail(k, a, b, 1.8)
  terrain(k, () => {
    // Shut double gates in the middle of the railing
    const [a, b] = yardRail
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (const x of [-0.88, 0.88]) k.box(x, 0.98, 0, 0.1, 2, 0.1, 'metal:#2a2c2d')
      for (const x of [-0.8, -0.04, 0.04, 0.8]) k.box(x, 0.93, 0, 0.05, 1.7, 0.05, 'metal:#2a2c2d')
      k.box(0.14, 1.05, -0.02, 0.2, 0.26, 0.09, 'metal:#2a2c2d')
      for (const x of [-0.42, 0.46]) {
        k.box(x, 1.32, -0.045, 0.3, 0.42, 0.012, '#eceee9')
        k.sign(x, 1.32, -0.053, 0.27, 0.12, 'NO PARKING', '#eceee9', '#24333c', Math.PI, {
          font: 'Arial,sans-serif',
          border: false,
          height: 0.7,
        })
      }
    })
  })
  yield
  for (const line of southWall) gardenWall(k, line, 1.8, 'brick:#d6cfd2', 'brick:#b5a9a8', 0.26)
  barRail(k, openGate[0], openGate[1], 1.8)
  yield

  // Cycles by the library and in the court
  k.at(...([end(0, 0)[0], 0, end(0, 0)[1]] as [number, number, number]), 2.8467, () =>
    terrain(k, () => {
      for (const x of [-0.6, 0.5, 1.6]) cycleStand(k, x, 1.3)
    })
  )
  const cycle = ([x, z]: Vec2, yaw: number, paint: string) =>
    rigid(k, k.ground(x, z), () => k.at(x, -0.01, z, yaw, () => bicycle(k, paint, false)))
  cycle(end(-0.36, 1.3), 2.8467, '#4f7fa3')
  yield
  cycle(end(0.78, 1.28), 2.8467 + Math.PI, '#c9ccca')
  yield
  for (const [o, s] of courtStands) {
    const [x, z] = court(o, s)
    terrain(k, () => k.at(x, 0, z, across + Math.PI / 2, () => cycleStand(k, 0, 0)))
  }
  cycle(court(13.05, 24.35), across + Math.PI / 2, '#8a3f3b')
  yield

  for (const [o, s, lengthwise] of benches) bench(k, ...court(o, s), lengthwise ? south : across)
  for (const [o, s] of [
    [6, 21.2],
    [6, 32],
    [11.45, 22.9],
    [11.4, 30],
    [11.4, 35.4],
    [9.1, 44.4],
    [5.75, 39.5],
    [5.75, 12.5],
    [5.75, 16.5],
    [8.2, 20.6],
  ])
    bollard(k, ...court(o, s))
  for (const [x, z] of [
    court(-22.2, 6),
    court(-22.2, 15),
    court(-25.6, 23.5),
    court(-28, 29.5),
    court(-24.2, 34.4),
    end(-4.6, 0.7),
  ])
    bollard(k, x, z)
  for (const [x, z] of plan.trees.slice(0, 4)) stakes(k, x, z)
  yield
  terrain(k, () => {
    // Timber bin
    const [x, z] = court(12.4, 40.55)
    k.at(x, 0, z, south, () => {
      k.box(0, 0.5, 0, 0.62, 1, 0.56, 'matte:#9c8a72')
      k.box(0, 0.78, 0.285, 0.44, 0.2, 0.02, '#2a2826')
      k.box(0, 1.03, 0, 0.68, 0.06, 0.62, 'metal:#4b4f50')
    })
  })
  // Raised bed below the balconies
  const [o, O] = raised.o,
    [s, S] = raised.s
  gardenWall(
    k,
    ring(
      court,
      o + 0.12,
      s + 0.12,
      O - 0.12,
      s + 0.12,
      O - 0.12,
      S - 0.12,
      o + 0.12,
      S - 0.12,
      o + 0.12,
      s + 0.12
    ),
    0.42,
    'brick:#d6cfd2',
    'brick:#b5a9a8',
    0.22
  )
  const [rx, rz] = court((o + O) / 2, (s + S) / 2)
  rigid(k, k.ground(rx, rz), () =>
    k.at(rx, 0, rz, across, () => {
      k.box(0, 0.2, 0, O - o - 0.3, 0.32, S - s - 0.3, 'matte:#59483a')
      for (let i = 0; i < 9; i++)
        clump(
          k,
          [-1.3 + i * 0.33, 0.35, ((i * 0.618) % 1) * 1.5 - 0.75],
          0.75,
          0.7,
          i % 2 ? '#a9b476' : '#8fa267',
          {
            seed: i,
          }
        )
    })
  )
  yield

  planted(k, [0.3, 0.55], [1, 47], 0.42, 0.72)
  yield
  planted(k, [5.7, 8.2], [11.6, 19], 1.1)
  planted(k, [5.65, 6.15], [23, 31], 0.55, 0.6)
  yield
  planted(k, [11.7, 13.9], [26.2, 35.2], 0.95)
  planted(k, [13.2, 13.9], [36, 41.2], 0.5)
  planted(k, [11.7, 13.9], [41.9, 48], 1.1)
  yield
  planted(k, [5.7, 6.4], [34, 44.4], 0.6, 0.6)
  planted(k, [-19.45, -19.25], [1, 8.3], 0.2, 0.7)
  planted(k, [-19.45, -19.25], [11.8, 33], 0.2, 0.7)
  yield
  // Looser shrubs in the grass towards the railway
  planted(k, [-34, -24.5], [2, 20], 13, 1.15)
  planted(k, [-36, -29], [20, 40], 11, 1.2)
  yield
  // Behind the garden walls, and self-sown at the foot of the library
  for (const [a, b, size, tint] of [
    [24, -5.6, 1.7, '#5a7a42'],
    [27, -5.5, 1.3, '#7b8f4e'],
    [34, -5.8, 2, '#4d6e3b'],
    [38.5, -5.9, 1.6, '#6d8748'],
    [48.4, -5.8, 1.9, '#58793f'],
    [53.4, -5.7, 1.5, '#82945a'],
    [56.4, -5.9, 2, '#517240'],
  ] as [number, number, number, string][])
    shrub(k, ...headly(a, b), size, tint)
  for (const [x, out, size] of [
    [2.7, 0.42, 0.45],
    [3.6, 0.4, 0.45],
    [6.7, 0.4, 0.5],
  ])
    shrub(k, ...front(x, out), size, '#76904c')
  for (let i = 0; i < 5; i++)
    shrub(k, ...end(-3.7 + i * 0.7 + (i > 1 ? 3 : 0), 0.32), 0.5 + (i % 3) * 0.12, '#6f8a4a')
  yield
  lampColumn(k, ...lamp, -1.846, 7.4)
  terrain(k, () => {
    for (const [x, out, w] of cabinets) {
      const [u, v] = front(x, out)
      k.at(u, 0, v, yawOf(front(-1, 0), front(1, 0)), () => {
        k.box(0, 0.5, 0, w, 1.06, 0.42, 'enamel:#2f5a45')
        k.box(0, 1.05, 0, w + 0.06, 0.05, 0.48, 'enamel:#2f5a45')
        k.box(0, 0.52, 0.213, 0.012, 0.9, 0.01, '#1c3a2c')
      })
    }
  })
}

const place: Place = { paint, ribbon: lane }
export default place
