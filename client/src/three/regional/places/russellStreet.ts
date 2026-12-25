import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, sheet, shrub, stack, walls } from '../placeParts'
import {
  bays as parking,
  cintra,
  cintraDeep,
  cintraWide,
  edge,
  gate,
  george,
  lowWalls,
  parked,
  piers,
  rails,
  yardCar,
} from './plans/russellStreet'
import { hills } from './plans/stPaulsChurchyard'

// Cintra House on Hills Road, the car park of St George's Court and the yard across
// Russell Street from it.
//
// The building is missing from the map data, which has marked it as a construction
// site since May 2026. Its outline comes from OpenStreetMap way 169704332 and its
// height from the Environment Agency 1 m survey of 11 December 2019.
// Front: photograph of 28 August 2016,
// https://commons.wikimedia.org/wiki/File:Cintra_House,_Hills_Road,_Cambridge.jpg
// The Hills Road suburbs study of 2012 dates it to 1860 to 1865, by John Edlin.
// Car park with its low walls: https://www.geograph.org.uk/photo/974266, 30 July 2008.
// Yard: https://www.geograph.org.uk/photo/7042398, 13 December 2021.
// Estimates: the height of each floor, read from the photograph, the end and rear
// walls, the roof, any change made since 2016 and the slabs before the corner office.
const stucco = 'matte:#dcd9ce',
  trim = 'matte:#efede5',
  // Gault in the tint of the houses at either side.
  brick = 'stock:#fcffe4',
  chimney = 'stock:#e7e8da',
  joinery = '#f1efe8',
  glass = 'glass:#4a565c',
  blind = 'glass:#8ea39a',
  black = 'metal:#202325',
  stone = 'stone:#b3a58e',
  slabs = 'flags:#d9d0bf',
  gravel = 'aggregate:#cdc3ae',
  lead = 'matte:#6d6f6e'

const top = 19.3,
  ground = 1.6,
  bays = Array.from({ length: 13 }, (_, i) => 2.05 + i * 2.08 - cintraWide / 2)
const door = 6

/** Sash window with its sill height at y. A curved head rises above the height given. */
function sash(k: Kit, x: number, y: number, w: number, h: number, pane = glass, arch = 0) {
  k.box(x, y + (h + arch) / 2, 0.02, w + 0.4, h + arch + 0.24, 0.07, trim)
  k.box(x, y + h / 2, 0.062, w, h, 0.03, pane)
  if (arch) {
    const rim = [-1, -0.6, 0, 0.6, 1].map((t): [number, number, number] => [
      x + (t * w) / 2,
      y + h + arch * (1 - t * t),
      0.077,
    ])
    for (let i = 1; i < 4; i++) k.tri(rim[0], rim[i + 1], rim[i], pane)
    k.box(x, y + h + arch + 0.16, 0.09, 0.26, 0.42, 0.2, trim)
  }
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, y + h / 2, 0.085, 0.07, h, 0.05, joinery)
  for (const v of [0.035, h * 0.52]) k.box(x, y + v, 0.088, w, 0.07, 0.055, joinery)
  k.box(x, y - 0.1, 0.12, w + 0.46, 0.13, 0.26, trim)
}

/** The stucco front of four storeys over a basement. */
function* front(k: Kit) {
  const w = cintraWide,
    band = (y: number, high: number, out: number) => k.box(0, y, out / 2, w + out * 1.2, high, out, trim)
  // Joints of the ground floor
  for (let y = 2.1; y < 6.2; y += 0.5) k.box(0, y, 0.004, w, 0.035, 0.02, 'matte:#bdb9ab')
  band(1.66, 0.22, 0.14)
  for (const [i, x] of bays.entries()) {
    if (i === door) continue
    sash(k, x, 2.95, 1.08, 2.4, blind)
    if (i < 5 || i > 7) {
      k.box(x, 0.72, 0.02, 1.1, 0.86, 0.06, trim)
      k.box(x, 0.72, 0.06, 0.9, 0.7, 0.02, glass)
    }
  }
  yield
  for (const x of bays) sash(k, x, 6.75, 1.08, 2.55, glass, 0.3)
  yield
  for (const x of bays) sash(k, x, 11.85, 1.02, 1.55, glass, 0.26)
  yield
  for (const x of bays) sash(k, x, 15.75, 0.98, 1.6, blind)
  yield
  // Courses and cornices, with brackets under the main one
  band(11.15, 0.2, 0.3)
  band(11.4, 0.1, 0.4)
  band(14.62, 0.22, 0.24)
  band(15.12, 0.3, 0.75)
  band(15.34, 0.14, 0.95)
  for (let i = 0; i < 42; i++) k.box(-w / 2 + 0.35 + i * ((w - 0.7) / 41), 14.87, 0.26, 0.22, 0.22, 0.46, trim)
  band(18.05, 0.2, 0.34)
  band(18.27, 0.16, 0.5)
  k.box(0, top + 0.04, -0.12, w + 0.12, 0.14, 0.44, trim)
  for (let i = 0; i <= 13; i++) {
    const x = i === 0 ? bays[0] - 1.05 : bays[i - 1] + 1.04
    k.cyl(x, 8.95, 0.07, 0.3, 0.36, 0.14, trim, 10, Math.PI / 2)
    k.box(x, 9.05, 0.17, 0.26, 0.42, 0.16, 'matte:#cbc6b6')
  }
  yield
  // Iron balcony along the first floor
  const deck = 6.42
  k.box(0, deck, 0.56, w + 0.3, 0.16, 1.12, trim)
  for (let i = 0; i <= 13; i++) {
    const x = i === 0 ? bays[0] - 1.05 : bays[i - 1] + 1.04
    k.box(x, deck - 0.3, 0.34, 0.16, 0.46, 0.6, 'matte:#7fa183')
  }
  for (const y of [0.16, 0.32, 0.86, 1]) k.box(0, deck + y, 1.04, w + 0.24, 0.035, 0.035, black)
  for (const s of [-1, 1])
    for (const y of [0.16, 0.86, 1]) k.box(s * (w / 2 + 0.1), deck + y, 0.55, 0.035, 0.035, 1, black)
  const n = 82
  for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * (w + 0.2), deck + 0.55, 1.04, 0.022, 0.94, 0.022, black)
  for (let i = 0; i < 41; i++)
    k.cyl(((i + 0.5) / 41 - 0.5) * (w + 0.2), deck + 0.6, 1.045, 0.17, 0.17, 0.02, black, 8, Math.PI / 2)
  yield
  // Doors at the head of the steps
  const x = bays[door]
  k.box(x, ground + 1.95, 0.03, 2.3, 3.9, 0.1, trim)
  k.box(x, ground + 1.8, 0.09, 1.72, 3.55, 0.05, '#1c1e20')
  for (const s of [-1, 1])
    for (const [y, high] of [
      [0.65, 0.8],
      [1.75, 1],
      [2.85, 0.8],
    ])
      k.box(x + s * 0.43, ground + y, 0.125, 0.6, high, 0.03, '#26292b')
  const rise = ground / 9
  for (let i = 0; i < 9; i++) {
    const deep = 2.7 - i * 0.28
    k.box(x, (i + 0.5) * rise - (i ? 0 : 0.15), deep / 2, gate.half * 2, rise + (i ? 0 : 0.3), deep, stone)
  }
  for (const s of [-gate.half + 0.06, -0.95, 0.95, gate.half - 0.06]) {
    k.rod(x + s, ground + 0.95, 0.25, x + s, 0.95, 2.62, 0.025, black, 5)
    for (const [y, z] of [
      [ground, 0.3],
      [ground / 2, 1.45],
      [0, 2.6],
    ])
      k.box(x + s, y + 0.46, z, 0.035, 0.96, 0.035, black)
  }
}

/** The end and rear walls in plain brick, with a flat roof behind the parapet. */
function* cintraHouse(k: Kit) {
  const site: Feature = {
    id: 'cintra',
    points: [cintra(0, 0), cintra(cintraWide, 0), cintra(cintraWide, -cintraDeep), cintra(0, -cintraDeep)],
    tags: {},
  }
  const level = foundationLevel(site)
  const faces: { x: number; z: number; yaw: number }[] = []
  rigid(k, level, () =>
    walls(k, site, top, (face, base, i) => {
      faces.push(face)
      const { w } = face,
        high = i === 0 ? top : i === 2 ? top - 1.6 : top - 0.5
      k.box(0, (high + base) / 2, -0.15, w, high - base, 0.3, i === 0 ? stucco : brick)
      if (i !== 2) return
      for (let row = 0; row < 4; row++)
        for (let j = 0; j < 8; j++) {
          const x = (j - 3.5) * 3.4,
            y = 3.2 + row * 4.2
          k.box(x, y, 0.02, 1.1, 1.9, 0.05, joinery)
          k.box(x, y + 0.47, 0.05, 0.94, 0.82, 0.02, glass)
          k.box(x, y - 0.44, 0.05, 0.94, 0.82, 0.02, glass)
        }
    })
  )
  yield
  const { x, z, yaw } = faces[0]
  // The front returns a little way round both corners.
  rigid(k, level, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.box((s * (cintraWide - 0.3)) / 2, top / 2, -0.55, 0.34, top, 1.06, stucco)
      const r = cintraWide / 2 - 0.2,
        flat = top - 1.7
      sheet(
        k,
        [
          [-r, flat, -0.2],
          [r, flat, -0.2],
          [r, flat, 0.2 - cintraDeep],
          [-r, flat, 0.2 - cintraDeep],
        ],
        lead
      )
      stack(k, -11.4, -5, flat, 21.4, chimney, 4)
      stack(k, 8.2, -5, flat, 21.2, chimney, 3)
      for (const u of [-2.6, 2.9]) stack(k, u, -4.4, flat, 21.2, trim, 2)
    })
  )
  yield
  const parts = front(k)
  // Each part needs the frame of the front, so it is entered anew.
  for (let done = false; !done; ) {
    rigid(k, level, () =>
      k.at(x, 0, z, yaw, () => {
        done = !!parts.next().done
      })
    )
    yield
  }
}

function* cintraGarden(k: Kit) {
  const { middle, half } = gate
  pave(k, [cintra(-1.7, 0), edge(-1.7), edge(middle - half), cintra(middle - half, 0)], -0.024, gravel)
  pave(
    k,
    [cintra(middle + half, 0), edge(middle + half), edge(cintraWide), cintra(cintraWide, 0)],
    -0.024,
    gravel
  )
  pave(
    k,
    [cintra(middle - half, 2.4), edge(middle - half), edge(middle + half), cintra(middle + half, 2.4)],
    -0.012,
    slabs
  )
  yield
  for (const line of rails) {
    along(k, line, 2.2, (size, _, last) => {
      k.box(0, 0.06, 0, size, 0.24, 0.22, trim)
      for (const y of [0.3, 1.12]) k.box(0, y, 0, size, 0.04, 0.04, black)
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.66, 0, 0.05, 1.16, 0.05, black)
      const n = Math.round(size / 0.16)
      for (let i = 1; i < n; i++) k.box((i / n - 0.5) * size, 0.7, 0, 0.018, 0.98, 0.018, black)
    })
    yield
  }
  for (const [x, z] of piers)
    terrain(k, () =>
      k.at(x, 0, z, yawOf(edge(0), edge(10)), () => {
        k.box(0, 1.05, 0, 0.62, 2.3, 0.62, trim)
        k.box(0, 2.27, 0, 0.8, 0.14, 0.8, trim)
        k.box(0, 2.4, 0, 0.66, 0.12, 0.66, trim)
      })
    )
  // Clipped balls of box behind a low hedge
  const inside = (u: number, back: number): Vec2 => {
    const [x, z] = edge(u),
      [a, b] = cintra(0, 0),
      [c, d] = cintra(0, 1)
    return [x - (c - a) * back, z - (d - b) * back]
  }
  for (const [from, to] of [
    [-1, middle - half - 1],
    [middle + half + 1, cintraWide - 0.6],
  ])
    hedge(k, [inside(from, 0.5), inside(to, 0.5)], 0.42, 0.5, '#7f8d45')
  for (const u of [2.6, 6, 9.4, 19.4, 22, 24.6]) {
    const [x, z] = inside(u, 1.5)
    rigid(k, k.ground(x, z), () => k.ball(x, 0.62, z, 0.55, 0.68, 0.55, 'foliage:#4c6b3c'))
  }
  yield
  for (const u of [-1.1]) shrub(k, ...cintra(u, 2.2), 1.7, '#5c7a45')
  yield
}

function* georgeCourt(k: Kit) {
  pave(
    k,
    [george(0.2, 2.2), george(34.4, 2.2), [739.6, 830.6], [709.8, 841.5], george(1.6, 10.6), george(0.2, 5.6)],
    -0.028,
    'asphalt:#8f8d8a'
  )
  const yaw = yawOf(george(0, 0), george(1, 0))
  terrain(k, () => {
    for (let i = 0; i < 7; i++) {
      const [x, z] = george(parking.from + i * parking.wide, 5.3)
      k.at(x, 0, z, yaw, () => k.box(0, -0.018, 0, 0.09, 0.008, 4.6, 'marking:#dcdacf'))
    }
  })
  yield
  for (const line of lowWalls) gardenWall(k, line, 0.6, 'stock:#d0b88c', 'stock:#c2a877', 0.24)
  yield
  for (const [centre, paint] of parked) {
    parkedCar(k, { way: 'w4040802', segment: 3, centre, yaw, paint, scale: 1, height: 1 })
    yield
  }
  // Loose planting behind the low walls
  for (const [x, z] of [
    [708.2, 840.6],
    [711.8, 839.6],
    [714.9, 838.4],
    [724.4, 835.1],
    [728.6, 833.6],
    [733, 832],
    [737, 830.6],
  ])
    shrub(k, x, z, 0.8, '#7c8f4d')
  yield
}

/** Tarmac beside the homes of Russell Street and slabs before the corner office. */
function* yards(k: Kit) {
  pave(
    k,
    [
      [732.2, 843.1],
      [745.6, 838.2],
      [749.2, 849.7],
      [736.4, 854],
    ],
    -0.03,
    'asphalt:#8f8d8a'
  )
  const { at, yaw, paint } = yardCar
  parkedCar(k, { way: 'w4040802', segment: 2, centre: at, yaw, paint, scale: 1, height: 1 })
  yield
  pave(
    k,
    [hills(94.3, -9.6), hills(106, -9.6), [780.2, 729], [775.4, 731.8], [774.4, 732.3], [766.9, 718.7]],
    -0.02,
    slabs
  )
  yield
}

export default {
  *paint(k) {
    yield* cintraHouse(k)
    yield* cintraGarden(k)
    yield* georgeCourt(k)
    yield* yards(k)
  },
} satisfies Place
