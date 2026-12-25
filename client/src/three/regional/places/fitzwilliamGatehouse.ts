import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, hedge, pave } from '../placeParts'
import { strip, thicket } from '../ruralParts'
import { barFence, cycleRow } from '../stEdmundsCycles'
import {
  arch,
  bays,
  beds,
  beech,
  board,
  bollards,
  bridge,
  camera,
  cars,
  court,
  flagpole,
  garden,
  lamps,
  lawn,
  leaves,
  rails,
  range,
  sign,
  stands,
  timbers,
  yews,
} from './plans/fitzwilliamGatehouse'

// Street side of Fitzwilliam College: front approach, cycle park, car park, lime
// avenue and the lawns round the Auditorium. Front path, sign, flagpole, hedges and
// arch: photographic survey of Storey's Way, 6 April 2016. Planting by the path:
// Geograph 732987 (21 March 2008). Avenue: the same survey and Geograph 5631193
// (19 December 2017). Car park: Cambridge 2000 (22 August 2000 and 24 May 2004).
// Forecourt, gravel garden and bridge: the architects' ground plan. Garden plants:
// Geograph 7565862 (6 August 2023). Beds in New Court: Geograph 7209863 (25 June 2022). Hedge lines and trees: 1 m lidar, December 2019.
// The arch stands at the first bend of the cycle path, where the 2016 picture lines
// up with the corner of the building. Real beds round the foyer lie half a metre
// below the lawn. The game keeps its bare ground there.
// Estimates: the size and place of the beds in New Court, bays and cars, stands,
// both open gates, lamps and single plants.
// https://www.geograph.org.uk/photo/732987
// https://www.geograph.org.uk/photo/7565862
const sandstone = 'flags:#c9c0ab',
  slabs = 'flags:#cfc7b5',
  gravel = 'aggregate:#b9a98d',
  buff = 'aggregate:#c2a878',
  soil = 'aggregate:#6a5645',
  // The tint of the footway in storeysWayHomes.ts, which runs on into this strip
  tarmac = 'asphalt:#a19b93',
  kerb = 'stone:#bdb6a8',
  white = 'marking:#dcdacf',
  black = 'enamel:#1d1f20',
  steel = 'metal:#3d4654',
  galvanised = 'metal:#a3a8aa'
const front = yawOf(court(0, 0), court(1, 0)),
  hall = yawOf(lawn(0, 0), lawn(1, 0))
const ring = (at: typeof court, ...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => at(flat[i * 2], flat[i * 2 + 1]))
/** Paint at ground level round a map point. */
const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  terrain(k, () => k.at(x, 0, z, yaw, paint))
/** Upright objects that keep their own level on a slope. */
const upright = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))
const plain = { weight: 500, height: 0.8, border: false }

function* surfaces(k: Kit) {
  // Tarmac from the footway to the hedges, and the mouth of the car park
  pave(
    k,
    ring(court, -36.6, 20.3, -11.2, 19.95, 9.9, 18.5, 9.9, 16.6, 8, 16.6, -30, 17.3, -36.6, 17),
    -0.012,
    tarmac
  )
  pave(
    k,
    ring(court, 15.2, 18.45, 27.1, 18.45, 36.4, 20.95, 36.4, 18.2, 33.6, 17.4, 16.6, 16.1, 15.2, 16.1),
    -0.012,
    tarmac
  )
  yield
  // The footway behind the bend, between the bed, the cycle path and the carriage road
  const corner: Vec2[] = [
    [-855.3, -1111.9],
    [-853.7, -1110.9],
    [-852.6, -1110.6],
    [-851.3, -1108.1],
    [-852, -1107],
    [-853.3, -1108.2],
  ]
  pave(k, corner, -0.026, tarmac)
  // Loose gravel at the sign, and beds on both sides of the path
  pave(k, ring(court, 9.9, 18.5, 12.05, 18.5, 12.05, 14.4, 9.9, 14.4), -0.018, 'aggregate:#9c948a')
  pave(k, ring(court, 6, 14.4, 12.05, 14.4, 12.05, 7.7, 8.4, 7.7, 8.4, 10.6, 6, 10.6), -0.03, soil)
  pave(k, ring(court, 0.4, 5.6, 12.05, 5.6, 12.05, 0.02, -3.6, 0.02, -3.6, 4.2), -0.03, soil)
  pave(k, ring(court, 15.15, 11.6, 16.4, 11.6, 16.4, 0.02, 15.15, 0.02), -0.03, soil)
  pave(
    k,
    ring(court, 36.4, 20.6, 41.9, 23.4, 42.7, 20, 42.7, 15.3, 41, 14.5, 34, 14.5, 34, 17.4, 36.4, 18.2),
    -0.03,
    soil
  )
  yield
  // Cycle park behind the hedge
  pave(k, ring(court, 16.5, 11.9, 41, 11.5, 41, 3.3, 16.5, 3.3), -0.024, 'aggregate:#b3a48c')
  pave(k, ring(court, 16.5, 3.1, 39.3, 3.1, 39.3, 0.02, 16.5, 0.02), -0.032, soil)
  yield
  // Car park, clear of the buildings
  pave(
    k,
    ring(
      court,
      ...[-34.1, 16.3, -33.4, 16.4, 5.6, 15.1, 5.7, 10.4, 8.3, 10.4, 8.3, 6.7, 0.4, 6.6, -4.7, 4.2],
      ...[-4.85, -14.4, -7, -15.4, -10.5, -14.5, -16, -1.2, -32.8, -0.3, -32.8, -5.3, -37.4, -4.6, -36.5, 12.4]
    ),
    -0.014,
    gravel
  )
  // Its lane runs on to the doors in the corner of the yard.
  pave(
    k,
    ring(court, -10.5, -14.5, -7, -15.4, -4.85, -14.4, -0.1, -14.4, -0.1, -18.9, -10.4, -19.2),
    -0.014,
    gravel
  )
  yield
  pave(k, ring(court, -17.1, -2, -15.9, -1.6, -10.4, -14.9, -10.4, -19.6, -17.1, -19.6), -0.03, 'grass:#87985c')
  // Auditorium forecourt and the garden that wraps the foyer
  pave(k, ring(lawn, 28.5, 0.02, 34.45, 0.02, 34.45, 15.7, 28.5, 15.7), -0.016, slabs)
  const { left, right, back, front } = garden
  pave(k, ring(lawn, left, front, right, front, right, 0.05, left, 0.05), -0.034, 'aggregate:#bfa98a')
  pave(k, ring(lawn, 40.1, 0.05, right, 0.05, right, -14.8, 40.1, -14.8), -0.034, 'aggregate:#bfa98a')
  pave(k, ring(lawn, left, -14.8, right, -14.8, right, back, left, back), -0.034, 'aggregate:#bfa98a')
  yield
  // Rough grass under the limes
  for (const [s, S] of [
    [43.4, 49.2],
    [53.6, 58.4],
  ])
    for (const [t, T] of [
      [10.5, -8],
      [-8, -28],
    ]) {
      pave(k, ring(court, s, t, S, t, S, T, s, T), -0.036, 'grass:#8f9f5c')
      yield
    }
  // Bay lines
  terrain(k, () => {
    for (const { from, count, t } of [bays.street, bays.lodge])
      for (let i = 0; i <= count; i++) {
        const [x, z] = court(from + i * 2.45, (t[0] + t[1]) / 2)
        k.at(x, 0, z, front + Math.PI / 2, () => k.box(0, -0.006, 0, t[1] - t[0], 0.004, 0.08, white))
      }
  })
  yield
  // The link from the car park runs on to the front path.
  pave(k, ring(court, 8.2, 5.7, 11.3, 5.7, 11.3, 7.55, 8.2, 7.55), -0.018, sandstone)
  // Low stone edging. The path leans a little from the square of the building.
  for (const side of [-1.58, 1.58]) {
    const edge = (t: number) => [13.73 - 0.0114 * t + side, t]
    const gaps =
      side < 0
        ? [
            [18.3, 7.5],
            [5.7, 0.1],
          ]
        : [
            [18.3, 14.3],
            [11.6, 0.1],
          ]
    for (const [t, T] of gaps)
      along(k, ring(court, ...edge(t), ...edge(T)), 2.7, (size) => k.box(0, 0.01, 0, size, 0.12, 0.12, kerb))
  }
  yield
}

/** Two pairs of words on dark slate in a brick frame. */
function slate(k: Kit) {
  upright(k, sign.at, front, () => {
    const brick = 'stock:#a08c84'
    k.box(0, 0.38, 0, sign.w, 1.06, sign.d, brick)
    k.box(0, 0.94, 0, sign.w + 0.02, 0.075, sign.d + 0.02, 'stock:#87787a')
    k.box(0.1, 0.5, sign.d / 2 + 0.012, 1.26, 0.66, 0.024, 'matte:#3c4148')
    for (const [y, text, w] of [
      [0.66, 'FITZWILLIAM', 1.08],
      [0.38, 'COLLEGE', 0.74],
    ] as const)
      k.sign(0.1, y, sign.d / 2 + 0.027, w, 0.2, text, '#3c4148', '#d3b062', 0, plain)
  })
}

/** White shield over a scroll, as cut on the boards. */
function badge(k: Kit, x: number, y: number, h: number) {
  k.box(x, y + h * 0.1, 0.003, h * 0.7, h * 0.56, 0.006, '#e9e8e2')
  k.tri(
    [x - h * 0.35, y - h * 0.18, 0.006],
    [x, y - h * 0.46, 0.006],
    [x + h * 0.35, y - h * 0.18, 0.006],
    '#e9e8e2'
  )
  for (const s of [-1, 1])
    k.box(x + s * h * 0.3, y - h * 0.36, 0.004, h * 0.36, h * 0.13, 0.006, '#e9e8e2', 0, 0, s * 0.5)
}

function* entrance(k: Kit) {
  slate(k)
  upright(k, flagpole, front, () => {
    k.box(0, 0.05, 0, 0.42, 0.24, 0.42, '#d9d7cf')
    k.cyl(0, 5.3, 0, 0.035, 0.07, 10.5, '#eceae4', 10)
    k.cyl(0, 10.6, 0, 0.07, 0.07, 0.07, '#eceae4', 10)
  })
  upright(k, camera, front + 0.5, () => {
    k.cyl(0, 1.95, 0, 0.055, 0.07, 4, black, 8)
    k.box(0, 3.95, 0, 0.7, 0.06, 0.06, black)
    for (const s of [-1, 1]) k.box(s * 0.36, 3.86, 0.14, 0.13, 0.13, 0.42, '#d6d8d6', 0.25)
  })
  yield
  // Arch over the cycle path, read from the street
  const [a, b] = arch,
    w = length(a, b)
  upright(k, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yawOf(a, b), () => {
    for (const s of [-1, 1]) k.box((s * w) / 2, 1.35, 0, 0.09, 2.95, 0.09, black)
    k.box(0, 2.8, 0, w, 0.06, 0.07, black)
    for (const s of [-1, 1])
      k.at(0, 2.5, 0, s < 0 ? Math.PI : 0, () => {
        k.box(0, 0, 0.018, w - 0.1, 0.5, 0.02, '#262b3a')
        k.at(0, 0, 0.03, 0, () => {
          // Equal grounds fill the whole face, so no edge shows round the words.
          const [l, m, r] = [0.05 - w / 2, -0.72, w / 2 - 0.05]
          k.sign((l + m) / 2, 0, 0.002, m - l, 0.5, ' ', '#262b3a', '#f0efe9', 0, plain)
          for (const [y, text] of [
            [0.125, 'Fitzwilliam College'],
            [-0.125, 'Cycle Park'],
          ] as const)
            k.sign((m + r) / 2, y, 0.002, r - m, 0.25, text, '#262b3a', '#f0efe9', 0, plain)
          k.at(0, 0, 0.003, 0, () => badge(k, -1.02, 0, 0.4))
        })
      })
  })
  // Board on two posts beside it
  upright(k, board, front + 0.35, () => {
    for (const s of [-1, 1]) k.box(s * 0.62, 0.42, -0.06, 0.09, 1.1, 0.09, '#8b8778')
    k.box(0, 0.82, 0, 1.9, 0.34, 0.05, '#23262e')
    k.sign(-0.14, 0.82, 0.027, 1.45, 0.24, 'FITZWILLIAM COLLEGE', '#23262e', '#efeee8', 0, plain)
    k.at(0, 0, 0.026, 0, () => badge(k, 0.76, 0.83, 0.24))
  })
  yield
  for (const [p, q] of rails) {
    // Short lengths step with the ground.
    const n = Math.ceil(length(p, q) / 5.5)
    const at = (i: number): Vec2 => [p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]
    for (let i = 0; i < n; i++) {
      barFence(k, ...at(i), ...at(i + 1), 1.8, 0.15)
      yield
    }
  }
  for (const [p, q] of leaves) barFence(k, ...p, ...q, 1.8, 0.14)
  yield
  for (const [i, p] of lamps.entries())
    upright(k, p, 0, () => {
      const h = i > 3 ? 3.7 : 3.3
      k.cyl(0, h / 2 - 0.05, 0, 0.04, 0.055, h + 0.1, galvanised, 8)
      k.cyl(0, h + 0.1, 0, 0.1, 0.07, 0.26, 'glass:#d8dcd4', 8)
      k.cyl(0, h + 0.27, 0, 0.05, 0.32, 0.06, galvanised, 14)
    })
  for (const p of bollards)
    upright(k, p, 0, () => {
      k.cyl(0, 0.4, 0, 0.07, 0.07, 1, black, 8)
      k.cyl(0, 0.82, 0, 0.073, 0.073, 0.08, '#d9d8cf', 8)
    })
  yield
  k.at(...([court(0, 0)[0], 0, court(0, 0)[1], front] as const), () => {
    for (const [i, [from, to]] of stands.runs.entries())
      k.at(0, 0, stands.t, Math.PI / 2, () =>
        cycleRow(k, 0, from, to, 1.15, (n) => [1, 0, 2, 1, 0, 1, 0][(n + i * 3) % 7])
      )
  })
  yield
}

const copper = {
  core: ['#96814f', '#9c7b4b', '#8a864e'],
  tints: ['#cfa878', '#bdb983', '#d6b488', '#c49a68', '#aeb078'],
  rough: 0.05,
  sprays: 10,
  size: 0.42,
}
const dark = foliage('#4c6a3c'),
  sword = foliage('#7d6a4c')

function* planting(k: Kit) {
  thicket(k, beech.west, 1.15, 2.2, copper)
  yield
  thicket(k, beech.east, 1.15, 1.7, copper)
  yield
  for (const [line, depth, height] of yews) {
    hedge(k, line, height, depth, '#5d7c3c')
    yield
  }
  const rand = rng(1124)
  const plant = (at: Vec2, paint: (x: number, z: number) => void) =>
    rigid(k, k.ground(...at), () => paint(...at))
  // Tall grasses and phormium left of the path, low shrubs at the lodge
  for (let i = 0; i < 58; i++) {
    const near = i % 5 < 2,
      at = court(near ? 6.8 + rand(4.7) : -2.4 + rand(13.8), near ? 8.3 + rand(5.7) : 0.9 + rand(4.1))
    if (Math.hypot(at[0] - flagpole[0], at[1] - flagpole[1]) < 0.6) continue
    plant(at, (x, z) => {
      if (i % 5 === 2) leafyShrub(k, [x, -0.03, z], 1.3, 0.95, dark, { seed: i })
      else if (i % 7 === 3) clump(k, [x, -0.03, z], 1.3, 1.6, '#7f7a58', { seed: i, cards: 18 })
      else
        clump(k, [x, -0.03, z], 0.75 + rand(0.35), 1.15, ['#c7a873', '#b9a66f', '#cdb27f'][i % 3], {
          seed: i,
          cards: 16,
        })
    })
    if (i % 6 === 5) yield
  }
  // Grasses below the seven bays, and shrubs round the board
  for (let i = 0; i < 24; i++)
    plant(court(17.2 + i * 0.93, 1.5 + (i % 3) * 0.55), (x, z) =>
      clump(k, [x, -0.03, z], 0.95 + (i % 4) * 0.12, 0.95, i % 4 ? '#b8ab76' : '#8fa062', {
        seed: i,
        cards: 12,
      })
    )
  yield
  for (const [s, t, size, look] of [
    [37.4, 19, 1.3, dark],
    [38.6, 17, 1.6, foliage('#7f8f55')],
    [36, 16.4, 1.2, dark],
    [41.2, 17.2, 1.2, sword],
    [41.4, 21.4, 0.9, foliage('#6d8a47')],
  ] as const)
    plant(court(s, t), (x, z) => leafyShrub(k, [x, -0.03, z], 1.2 * size, 0.85 * size, look, { seed: s }))
  yield
  // Bed along the east wall of the Squash Courts
  for (let i = 0; i < 9; i++)
    plant(court(-16.1 + (i % 2) * 0.3, -3.2 - i * 1.75), (x, z) =>
      i % 3
        ? clump(k, [x, -0.03, z], 0.45, 1, '#8c9c62', { seed: i, cards: 16 })
        : leafyShrub(k, [x, -0.03, z], 1.1, 0.9, dark, { seed: i })
    )
  yield
  // Daffodils and seed heads in the rough grass
  for (let i = 0; i < 80; i++) {
    const s = i % 2 ? 43.8 + rand(5) : 54 + rand(4)
    plant(court(s, 9.5 - rand(36)), (x, z) =>
      clump(k, [x, -0.05, z], 0.22 + rand(0.1), 0.3, i % 3 ? '#93a55f' : '#d8c65c', {
        seed: i,
        cards: 6,
        spikes: i % 3 === 0,
      })
    )
    if (i % 20 === 19) yield
  }
}

/** Kitchen bed inside clipped box, then taller flowers, in front of New Court. */
function* courtBeds(k: Kit) {
  pave(k, beds.box.slice(0, 4), -0.03, soil)
  pave(k, beds.wild, -0.03, soil)
  hedge(k, beds.box, 0.38, 0.38, '#5f7f3e')
  yield
  const rand = rng(7209)
  const plant = (s: number, t: number, paint: (x: number, z: number) => void) => {
    const [x, z] = range(s, t)
    rigid(k, k.ground(x, z), () => paint(x, z))
  }
  for (let i = 0; i < 15; i++)
    plant(44.3 + (i % 5) * 1.55 + rand(0.4), -21.4 + Math.floor(i / 5) * 2 + rand(0.5), (x, z) =>
      clump(k, [x, -0.03, z], 0.28 + rand(0.12), 0.8, i % 4 ? '#8fa865' : '#a9b98a', { seed: i, cards: 9 })
    )
  // Standard roses
  for (const [s, t] of [
    [45.2, -18],
    [47.6, -20.4],
    [50, -17.6],
  ])
    plant(s, t, (x, z) => {
      k.cyl(x, 0.55, z, 0.015, 0.02, 1.2, '#5c4c3a', 5)
      leafyShrub(k, [x, 0.95, z], 0.5, 0.45, foliage('#8d9a74'), { seed: s, sides: 5 })
    })
  yield
  for (let i = 0; i < 42; i++) {
    const look = i % 6
    plant(34.9 + rand(6.5), -21.8 + rand(4.9), (x, z) =>
      clump(k, [x, -0.03, z], 0.65 + rand(0.45), 1, ['#7f9358', '#b3b88c', '#73884f', '#949c66'][look % 4], {
        seed: i,
        cards: look > 3 ? 12 : 10,
        spikes: look === 1,
      })
    )
    if (i % 10 === 9) yield
  }
}

function* gravelGarden(k: Kit) {
  // Timber edge towards the lawn
  for (const line of timbers)
    along(k, line, 2.4, (size) => k.box(0, 0.1, 0, size + 0.02, 0.42, 0.14, 'matte:#5b4e42'))
  // Five level rails on flat posts beside the bridge
  for (const line of bridge)
    along(k, line, 1.2, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.45, 0, 0.09, 1.1, 0.05, steel)
      for (const y of [0.18, 0.36, 0.54, 0.72]) k.box(0, y, 0, size, 0.03, 0.025, steel)
      k.box(0, 0.98, 0, size + 0.04, 0.05, 0.1, steel)
    })
  yield
  const rand = rng(7565)
  const looks = [foliage('#8b9879'), foliage('#7c4f52'), foliage('#6f8a4c'), foliage('#98834f')]
  for (let i = 0; i < 120; i++) {
    const s = garden.left + 0.6 + rand(garden.right - garden.left - 1.2),
      t = garden.back + 0.6 + rand(garden.front - garden.back - 1.2)
    // Keep the foyer, the bridge path and a way in from the forecourt clear.
    if ((s < 40.9 && t < 0.8 && t > -15.5) || (t > 12.6 && s > 34)) continue
    const [x, z] = lawn(s, t)
    rigid(k, k.ground(x, z), () => {
      const kind = i % 7,
        size = 0.8 + rand(0.5)
      if (kind < 3)
        leafyShrub(k, [x, -0.03, z], 0.9 * size, 0.42 * size, looks[(i >> 1) % 4], {
          seed: i,
          sides: 5,
          cards: 26,
        })
      else {
        clump(k, [x, -0.03, z], 0.42 * size, 0.62 * size, '#8a9a66', { seed: i, cards: 9 })
        // Loose heads above the leaves
        const bloom = ['#9b97b8', '#c9ab58', '#a9a5bd', '#b9785a'][kind - 3]
        for (let j = 0; j < 4; j++) {
          const a = i + j * 1.7
          clump(k, [x + Math.cos(a) * 0.17, 0.2, z + Math.sin(a) * 0.17], 0.42 * size, 0.13, bloom, {
            seed: a,
            cards: 2,
            spikes: true,
          })
        }
      }
    })
    if (i % 12 === 11) yield
  }
}

const place: Place = {
  *paint(k) {
    yield* surfaces(k)
    yield* entrance(k)
    yield* planting(k)
    yield* courtBeds(k)
    yield* gravelGarden(k)
    for (const [s, t, paint, turned] of cars) {
      parkedCar(k, {
        way: 'w100307862',
        segment: 2,
        centre: court(s, t),
        yaw: front + (turned ? Math.PI : 0),
        paint,
        scale: 0.96,
        height: 1,
      })
      yield
    }
  },
  ribbon(k, f, i, s) {
    const wide = (half: number, finish: string, y: number, from = 0) =>
      strip(k, s, -half, half, finish, y, from / s.d)
    switch (f.id) {
      case 'w93722451':
        return wide(1.5, sandstone, -0.016)
      case 'w112374501':
      case 'w112374515':
        return wide(0.9, sandstone, -0.016)
      case 'w100307856':
        // It starts behind the footway.
        return wide(1.3, 'aggregate:#b3a48c', -0.018, i ? 0 : 5.4)
      case 'w112374505':
        // The carriage road lies over its first metres.
        if (!i) strip(k, s, -1.6, 1.6, buff, -0.027, 0.6 / s.d, 4.3 / s.d)
        return wide(1.6, buff, -0.014, i ? 0 : 4)
      case 'w100307860':
      case 'w100307862':
      case 'w1532421679':
        // The footway carries on across the entrance.
        return wide(1.8, gravel, -0.014, f.id === 'w100307862' && !i ? 6.3 : 0)
      default:
        return wide(0.95, slabs, -0.016)
    }
  },
}
export default place
