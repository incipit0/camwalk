import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, alongParts, cycleStand, lampColumn, pave, shrub } from '../placeParts'
import { roadSection } from '../roadSection'
import { strip, thicket, tuft } from '../ruralParts'
import { steel } from '../stationOffices'
import plan, {
  beds,
  benches,
  bollards,
  cabinet,
  columns,
  hedgeLine,
  hoops,
  lamps,
  planters,
  ramp,
  road,
  tenison,
  totems,
  westHoops,
  type Block,
} from './plans/stationForecourts'

// Forecourts of 10, 20, 21 and 22 Station Road, and lines on Tenison Road.
// Beds and entrance path at No. 10: surveyed site plan of October 2025 in
// https://democracy.cambridge.gov.uk/documents/s71678/4%20Feb%20Committee%20Plans%20Pack.pdf
// Beds, edges, guarded trees, benches, hoops, light columns and signs at 10, 20
// and 22: undated and 2025 developer's photographs, https://www.cb1cambridge.co.uk/offices
// Lamp and trees outside No. 21: photograph by David Churchill, same site.
// Yellow lines on Tenison Road: Capturing Cambridge, image of 1 October 2026.
// Estimated: depths of the beds at 20 and 22, all furniture positions, the drives
// and ramp between the blocks, the planters and east passage at No. 21 and every plant.
const flagstone = 'flags:#e8dcc6',
  warm = 'flags:#e6d2ba',
  asphalt = 'asphalt:#8f8f90',
  granite = 'portland:#dfd9cf',
  mulch = 'aggregate:#6f5b49',
  timber = 'matte:#6d4634'
const level = -0.012

type Greens = { core: string[]; tints: string[] }
const beech: Greens = {
    core: ['#6a6f3a', '#747038', '#5f6d38'],
    tints: ['#b5b77e', '#c7ab74', '#a3b178', '#b99a63'],
  },
  laurel: Greens = {
    core: ['#4d6b34', '#466332', '#55733a'],
    tints: ['#a3ba85', '#8ba873', '#b4c592', '#7c9a68'],
  },
  mixed: Greens = {
    core: ['#5c7a3c', '#66803f', '#546f3a'],
    tints: ['#c0cf9c', '#a7bd84', '#ced79f', '#91ab75'],
  },
  copper: Greens = {
    core: ['#74502f', '#5f6b36', '#7d5533'],
    tints: ['#c98f62', '#a9b27a', '#b97a52', '#d3a26c'],
  }

/** Paving between two distances along the road and two behind its axis. */
const court = (k: Kit, [s, S, o, O]: [number, number, number, number], finish = flagstone, y = level) =>
  terrain(k, () => k.convexGround([road(s, o), road(s, O), road(S, O), road(S, o)], y, finish))

/** Raised bed with a stone edge, mulch and rows of shrubs. */
function* bed(k: Kit, [name, s, S, o, O]: Block) {
  const low = name.includes('tree'),
    height = low ? 0.24 : 0.35
  court(k, [s + 0.1, S - 0.1, o + 0.1, O - 0.1], mulch, height - 0.09)
  const edges: [Vec2, Vec2][] = [
    [road(s, o + 0.15), road(S, o + 0.15)],
    [road(s, O - 0.15), road(S, O - 0.15)],
    [road(s + 0.15, o + 0.3), road(s + 0.15, O - 0.3)],
    [road(S - 0.15, o + 0.3), road(S - 0.15, O - 0.3)],
  ]
  for (const edge of edges)
    along(k, edge, 6, (size) => k.box(0, height / 2 - 0.06, 0, size, height + 0.12, 0.3, granite))
  yield
  const greens = name === 'drive' ? copper : name.startsWith('22') ? laurel : mixed,
    // Rows run along the longer side. The tallest plants stand at the back.
    turned = S - s < O - o,
    [a, b, c, d] = turned ? [o, O, s, S] : [s, S, o, O],
    at = (along: number, across: number) => (turned ? road(across, along) : road(along, across)),
    rows = Math.max(1, Math.round((d - c - 0.9) / 1.15)),
    step = (d - c - 0.9) / rows,
    tall = low ? 0.55 : name.startsWith('22') ? 0.95 : 0.72
  // Leave room for the sign at No. 10.
  const from = a + (name === '10-front' ? 1.6 : 0.7)
  for (let i = 0; i < rows; i++) {
    const across = c + 0.45 + (i + 0.5) * step,
      height = tall + i * 0.12
    thicket(k, [at(b - 0.7, across), at(from, across)], step + 0.1, height + 0.2, {
      ...(i % 3 === 1 ? mixed : greens),
      rough: 0.3,
      sprays: 10,
      size: 0.72,
    })
    yield
    // Rounder plants break the line of each row.
    const tints = name === 'drive' ? ['#8a5a35', '#7f8a45'] : ['#6f8a4a', '#8b9a52', '#5b7c44', '#7c8f3f']
    for (let t = from + 1 + (i % 2) * 1.4, n = i; t < b - 0.8; t += 3.1, n++)
      shrub(k, ...at(t, across + (n % 2 ? 0.25 : -0.3)), height + 0.32, tints[n % tints.length])
    yield
  }
  for (let t = from, n = 0; t < b - 0.6; t += 0.83, n++)
    tuft(k, ...at(t, c + 0.48 + (n % 3) * 0.08), 0.62 + (n % 4) * 0.06, n % 3 ? '#8d9a56' : '#b1a673')
}

/** Timber bench with a slatted back, on steel legs. It faces local -Z. */
function bench(k: Kit) {
  for (const x of [-1.05, 0, 1.05]) {
    k.box(x, 0.21, 0.02, 0.07, 0.44, 0.42, steel)
    k.box(x, 0.62, 0.24, 0.07, 0.5, 0.05, steel, 0.16)
  }
  for (const z of [-0.17, -0.05, 0.07, 0.19]) k.box(0, 0.45, z, 2.4, 0.04, 0.1, timber)
  for (const y of [0.58, 0.7, 0.82]) k.box(0, y, 0.2 + (y - 0.5) * 0.16, 2.4, 0.09, 0.035, timber, 0.16)
}

/** Dark mesh guard round a young tree, over a square grille. */
const guard = (k: Kit, [x, z]: Vec2) =>
  rigid(k, k.ground(x, z), () => {
    k.cyl(x, 0.9, z, 0.2, 0.31, 1.78, 'perforated:#4b4743', 12)
    terrain(k, () =>
      k.at(x, 0, z, turn, () =>
        k.convexGround(
          [
            [-0.6, -0.6],
            [-0.6, 0.6],
            [0.6, 0.6],
            [0.6, -0.6],
          ],
          level + 0.007,
          'grate:#6a655e'
        )
      )
    )
  })

/** Blue sign block with bronze numerals on both faces. */
function totem(k: Kit, number: string) {
  k.box(0, 1.17, 0, 0.64, 2.34, 0.17, 'metal:#3b2f2b')
  for (const turn of [0, Math.PI])
    k.at(0, 0, 0, turn, () => {
      k.box(0, 1.17, 0.088, 0.58, 2.26, 0.012, 'matte:#1f5f96')
      k.sign(0, 1.83, 0.1, 0.54, 0.5, number, '#1f5f96', '#40302a', 0, {
        font: 'Arial,sans-serif',
        height: 0.92,
        border: false,
      })
      k.sign(0, 1.42, 0.1, 0.54, 0.12, 'STATION ROAD', '#1f5f96', '#f3f3ee', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.6,
        border: false,
        tracking: 0.05,
        pixelsPerMetre: 480,
      })
    })
}

/** Slim white column with a lit head. */
function lightColumn(k: Kit) {
  k.cyl(0, 1.05, 0, 0.075, 0.075, 2.14, 'metal:#d9dcdc', 10)
  k.cyl(0, 2.33, 0, 0.07, 0.07, 0.42, '!#f4f1e4', 10)
  k.cyl(0, 2.57, 0, 0.075, 0.075, 0.06, 'metal:#d9dcdc', 10)
}

const turn = yawOf(road(0, 0), road(10, 0))
/** Paint in the frame of the road, at ground level. +X runs east and +Z south. */
const stand = (k: Kit, s: number, o: number, paint: () => void, yaw = turn) => {
  const [x, z] = road(s, o)
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))
}

/** Ramp mouth. Darker bands stand for the slope that the ground cannot take. */
function descent(k: Kit, [, s, S, o, O]: Block) {
  const tones = ['#6b6b6c', '#525254', '#3d3d40', '#2b2b2e', '#1d1d20']
  tones.forEach((tone, i) => {
    const step = (O - o) / tones.length
    court(k, [s, S, o + i * step, o + (i + 1) * step], 'asphalt:' + tone, -0.006)
  })
  const wall = 'portland:#c9c5bc'
  for (const at of [s + 0.15, S - 0.15])
    along(k, [road(at, o), road(at, O)], 5, (size, _, last) => {
      k.box(0, 0.25, 0, size, 0.7, 0.3, wall)
      for (const x of last ? [-size / 2 + 0.05, 0, size / 2 - 0.05] : [-size / 2 + 0.05, 0])
        k.box(x, 0.85, 0, 0.05, 0.52, 0.05, dark)
      for (const y of [0.82, 1.09]) k.box(0, y, 0, size, 0.05, 0.05, dark)
    })
  // The far end closes in a dark opening below a beam.
  stand(k, (s + S) / 2, O, () => {
    k.box(0, 0.4, 0, S - s - 0.6, 0.8, 0.06, 'matte:#17181a')
    k.box(0, 0.95, 0, S - s, 0.34, 0.36, wall)
  })
  stand(k, (s + S) / 2, o + 0.4, () => {
    const w = S - s - 0.9
    k.box(-w / 2, 0.55, 0, 0.3, 1.1, 0.3, 'metal:#d2a72e')
    k.box(w / 2, 0.45, 0, 0.1, 0.9, 0.1, dark)
    for (let i = 0; i < 6; i++)
      k.box(-w / 2 + ((i + 0.5) * w) / 6, 0.95, 0, w / 6, 0.1, 0.05, i % 2 ? '#c23a31' : '#ecebe6')
  })
}
const dark = 'metal:#3a3d40'

function* paint(k: Kit) {
  // No. 10. Paving runs on under the glass at each entrance.
  pave(
    k,
    [
      road(55.7, 8.1),
      road(56.2, 8.1),
      road(56.2, 11.3),
      road(92.6, 11.3),
      road(92.6, 18.2),
      [1037.5, 1030.2],
      [1035.8, 1037.4],
      [1032.1, 1036.6],
      [1036.3, 1021.2],
    ],
    level,
    flagstone
  )
  court(k, [62.1, 67.2, 8.1, 11.3])
  court(k, [85.2, 94.6, 8.1, 11.3])
  yield
  // Lane between 10 and 20, then the forecourt of 20
  court(k, [92.6, 101.4, 11.3, 12.6])
  court(k, [92.6, 101.1, 12.6, 17.4])
  court(k, [92.6, 101.1, 17.4, 20.7], asphalt)
  court(k, [92.6, 102, 20.7, 60.6], asphalt)
  court(k, [100.4, 101.4, 8.1, 11.3])
  court(k, [101.1, 131, 12.6, 20.7])
  court(k, [113.7, 118.3, 8.1, 12.6])
  yield
  // Service drive with its ramp, and the forecourt of 22
  court(k, [130.4, 139.6, 8.1, 12.6], asphalt)
  court(k, [131, 139.6, 12.6, 20.7], asphalt)
  court(k, [130.4, 139.6, 20.7, 28], asphalt)
  court(k, [139.6, 142.4, 17.6, 20], asphalt)
  court(k, [139.6, 143, 20, 28], asphalt)
  court(k, [130.8, 132, 28, 50], asphalt)
  court(k, [138.4, 143, 28, 50], asphalt)
  court(k, [130.8, 143, 50, 60.6], asphalt)
  descent(k, ramp)
  yield
  court(k, [142.4, 143.4, 8.1, 12.4])
  court(k, [142.4, 173.5, 12.4, 20])
  court(k, [155.6, 160.1, 8.1, 12.4])
  court(k, [172.3, 173.5, 8.1, 12.4])
  // A darker course edges the three entrance paths.
  for (const [s, S, O] of [
    [62.1, 67.2, 11.3],
    [113.7, 118.3, 12.6],
    [155.6, 160.1, 12.4],
  ])
    for (const at of [s, S - 0.28]) court(k, [at, at + 0.28, 8.1, O], 'flags:#b8ad9b', level + 0.006)
  yield
  // Apron of 21. The square east of it has its own paving.
  pave(
    k,
    [
      [1166.8, 1027.9],
      [1169.6, 1016.2],
      [1173.1, 1001.6],
      [1177.7, 982.2],
      [1179.3, 975.4],
      [1192, 975.4],
      tenison(50, -1),
      tenison(1, -1),
      [1203.1, 1034.7],
      [1203.4, 1035.7],
      [1201, 1045.4],
      [1179.7, 1039.7],
      [1166.2, 1036.1],
    ],
    level,
    warm
  )
  // The passage between No. 21 and the hotel
  pave(
    k,
    [
      [1203.4, 1035.7],
      [1207.9, 1037.1],
      [1216, 1005.4],
      [1212.1, 1005.4],
    ],
    level,
    asphalt
  )
  yield
  for (const item of beds) yield* bed(k, item)
  thicket(k, hedgeLine, 1.35, 2.05, { ...beech, rough: 0.05, sprays: 9, size: 0.5 })
  yield

  benches.forEach(([s, o]) => stand(k, s, o, () => bench(k), turn + Math.PI))
  yield
  for (const [, s, S, , O] of hoops)
    for (let at = s + 0.3; at < S; at++) stand(k, at, O - 0.4, () => cycleStand(k, 0, 0))
  const edge = yawOf(tenison(0, 0), tenison(10, 0))
  const beside = (s: number, q: number, draw: () => void) => {
    const [x, z] = tenison(s, q)
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, edge, draw))
  }
  for (const [, s, S, q, Q] of westHoops)
    for (let at = s + 0.4; at < S; at++) beside(at, (q + Q) / 2, () => cycleStand(k, 0, 0))
  yield
  // A cycle leans on a hoop at each block that has one in its photographs.
  stand(k, 73.95, 15, () => bicycle(k, '#b5562c', false))
  yield
  stand(k, 167.05, 16.8, () => bicycle(k, '#2f8f8b', false))
  yield
  for (const [name, s, S, q, Q] of planters) {
    beside((s + S) / 2, (q + Q) / 2, () => k.box(0, 0.32, 0, S - s, 0.72, Q - q, 'metal:#3b3f42'))
    const middle = (q + Q) / 2
    thicket(k, [tenison(S - 0.25, middle), tenison(s + 0.25, middle)], 0.55, name.endsWith('1') ? 1.25 : 1.15, {
      ...laurel,
      sprays: 5,
      size: 0.5,
    })
  }
  yield

  totems.forEach(([s, o, side], i) =>
    stand(k, s, o, () => totem(k, i ? '22' : '10'), turn + (side ? Math.PI / 2 : 0))
  )
  for (const [s, o] of columns) stand(k, s, o, () => lightColumn(k))
  // Bollards protect the doors.
  for (const [s, o] of bollards) stand(k, s, o, () => k.cyl(0, 0.5, 0, 0.055, 0.055, 1.02, steel, 10))
  yield
  // The trees in raised beds need no guard.
  plan.trees.forEach(([x, z], i) => {
    if (![1, 2, 3, 4, 7].includes(i)) guard(k, [x, z])
  })
  yield
  // Low railing between No. 10 and the wall of Kett House
  yield* alongParts(
    k,
    [
      [1032.2, 1036.7],
      [1033.6, 1037],
    ],
    2,
    (size) => {
      for (const y of [0.12, 1.75]) k.box(0, y, 0, size, 0.05, 0.05, dark)
      for (let i = 0; i <= 12; i++) k.box((i / 12 - 0.5) * size, 0.95, 0, 0.022, 1.8, 0.022, dark)
    }
  )

  // Lines on Tenison Road. The mouth south of z 1026 belongs to Station Road.
  const way = region.roads.find((f) => f.id === 'w373696930')!
  let before = 0
  for (let i = 0; i < way.points.length - 1; i++) {
    const part = roadSection(way, i),
      end = i === way.points.length - 2 ? 0.962 : 1
    terrain(k, () => {
      for (const side of [-1, 1])
        for (const inset of [0.25, 0.4]) {
          const r = side * (part.half - inset)
          strip(k, part, r - 0.035, r + 0.035, 'marking:#d9b43c', -0.003, i ? 0 : 0.3, end)
        }
      for (let s = 2 - (before % 6); s < part.d * end - 2; s += 6)
        if (s >= 0) strip(k, part, -0.05, 0.05, 'marking:#dddbd0', -0.003, s / part.d, (s + 2) / part.d)
    })
    before += part.d
  }
  // Give way where Great Northern Road meets Tenison Road.
  const side = region.roads.find((f) => f.id === 'w373696931')!
  terrain(k, () => {
    const part = roadSection(side, 1)
    for (const s of [0.1, 0.55])
      for (let r = 0.2; r < 2.6; r += 0.9)
        strip(k, part, r, r + 0.6, 'marking:#dddbd0', -0.002, s / part.d, (s + 0.2) / part.d)
  })
  yield
  const face = yawOf([1178.1, 961.7], [1162.1, 1028.5])
  for (const [x, z] of lamps) lampColumn(k, x, z, face + Math.PI, 8)
  terrain(k, () =>
    k.at(cabinet[0], 0, cabinet[1], face + Math.PI, () => {
      k.box(0, 0.64, 0, 1.2, 1.32, 0.45, 'enamel:#3f5a46')
      k.box(0, 1.31, 0, 1.26, 0.05, 0.51, 'enamel:#36503d')
      for (const x of [-0.3, 0.3]) k.box(x, 0.66, 0.23, 0.56, 1.14, 0.02, 'enamel:#466350')
    })
  )
}

const place: Place = { paint }
export default place
