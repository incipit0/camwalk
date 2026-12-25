import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { boardFence, glazed, houseDoor, sheet, shrub, threshold, walls } from '../placeParts'
import { thicket } from '../ruralParts'
import { pier } from '../tenisonSouthParts'
import { fences, gate, shrubs } from './plans/tenisonSouthHomes'

// Six small stepped houses west of George Pateman Court, the same row as the four in
// patemanCourt.ts and drawn to match them. Council and sale records date the estate to 1976 to
// 1982. Outlines: OpenStreetMap. Roofs are flat and 5.4 to 5.6 m high in the Environment Agency
// 1 m survey of 11 December 2019.
// No usable photograph was found. Brick, boards, windows, doors, colours, garden fences and every
// plant are estimates in the manner of that date.
//
// The brick parapets of the access galleries on the flats of George Pateman Court are here too,
// because the kit has only rails. Seen in https://www.geograph.org.uk/photo/4849993 (October 2015).
// Streets/w4235437.ts draws the flats.
const brick = 'stock:#e9cfb4',
  boards = 'matte:#4f4034',
  shadow = 'matte:#2f2620',
  frame = '#5d4c3f',
  coping = 'stone:#d8cfc0'
const window = { frame, sill: 'stone:#b9ad9b' }
const h = 5.5

/** Two storeys under a flat roof. Doors open to the path on the north side, gardens lie south. */
const house = (paint: string, mirror: boolean) => (k: Kit, site: Feature) => {
  const s = mirror ? -1 : 1,
    south = site.points.length - 1
  walls(k, site, h, (face, base, i) => {
    const { w } = face
    k.box(0, (h - 0.05 + base) / 2, -0.1, w + 0.01, h - 0.05 - base, 0.2, brick)
    if (i === 1 || i === south) {
      k.box(0, h - 0.16, 0.04, w, 0.36, 0.1, boards)
      k.box(0, h + 0.03, -0.05, w, 0.04, 0.32, 'metal:#77787a')
    }
    if (i === 1) {
      const door = s * (w / 2 - 0.95),
        step = threshold(k, site, face, door)
      houseDoor(k, door, step, paint, frame, false)
      k.box(door, step + 2.38, 0.42, 1.5, 0.1, 0.86, boards)
      glazed(k, -s * 0.75, 1.05, 2, 1.3, { ...window, lights: 3 })
      // Stained boards between the floors, with a shadow line under each.
      k.box(0, 3.03, 0.025, w - 0.7, 0.62, 0.05, boards)
      for (const v of [0.16, 0.33, 0.5]) k.box(0, 2.72 + v, 0.052, w - 0.7, 0.014, 0.006, shadow)
      for (const x of [-1.2, 1.2]) glazed(k, x, 3.4, 1.75, 1.25, { ...window, sill: '' })
    } else if (i === south) {
      glazed(k, s * 0.95, 0.1, 1.8, 2.1, window)
      glazed(k, -s * 1.35, 1.05, 1.1, 1.15, window)
      for (const x of [-1.2, 1.2]) glazed(k, x, 3.35, 1.6, 1.25, window)
      k.rod(s * (w / 2 - 0.12), 0, 0.07, s * (w / 2 - 0.12), h - 0.35, 0.07, 0.04, 'matte:#2f2f2f', 6)
    } else if (w > 1.5) {
      // Party walls stand 15 cm proud at both ends and above the roof.
      for (const end of [-1, 1])
        k.box(end * (w / 2 + 0.065), (h + base) / 2, -0.12, 0.17, h - base, 0.26, brick)
      k.box(0, h + 0.1, -0.12, w + 0.3, 0.2, 0.26, brick)
      k.box(0, h + 0.22, -0.12, w + 0.34, 0.05, 0.32, coping)
    }
  })
  sheet(
    k,
    site.points.map(([x, z]) => [x, h, z]),
    'matte:#6a6b6b'
  )
}

/** A straight strip of paving between two points. */
function path(k: Kit, a: Vec2, b: Vec2, half: number) {
  const d = length(a, b),
    u = ((b[1] - a[1]) * half) / d,
    v = ((b[0] - a[0]) * half) / d
  terrain(k, () =>
    k.convexGround(
      [
        [a[0] + u, a[1] - v],
        [a[0] - u, a[1] + v],
        [b[0] - u, b[1] + v],
        [b[0] + u, b[1] - v],
      ],
      0.012,
      'flags:#cfc6b6'
    )
  )
}
/** From the doors, which stand 0.95 m from one end of each north wall, to the mapped footpath. */
const ways: [Vec2, Vec2][] = [
  [
    [1082.8, 934.5],
    [1084.7, 927.0],
  ],
  [
    [1084.4, 935.9],
    [1086.7, 927.5],
  ],
  [
    [1092.1, 938.7],
    [1094.2, 929.2],
  ],
  [
    [1093.8, 940.1],
    [1096.5, 929.8],
  ],
  [
    [1104.5, 938.3],
    [1106.2, 932.0],
  ],
  [
    [1106.0, 939.8],
    [1108.1, 932.5],
  ],
]

/** Galleries of the flats along edge 1: from and to, in metres from the viewer's left. */
const galleries: [id: string, runs: Vec2[]][] = [
  ['w134688427', [[4.25, 25.5]]],
  [
    'w134688425',
    [
      [0, 13.24],
      [17.66, 30.9],
    ],
  ],
  ['w134688426', [[0, 9.73]]],
]
const buff = 'gault:#c0a473'
/** A parapet with its two ends, around a gallery which stands out 1.3 m. */
function parapet(k: Kit, [l, r]: Vec2, floor: number) {
  const heights: Vec2 = [floor - 0.22, floor + 1.1]
  pier(k, (l + r) / 2, 1.34, r - l, 0.12, heights, buff)
  for (const x of [l + 0.06, r - 0.06]) pier(k, x, 0.64, 0.12, 1.28, heights, buff)
  k.box((l + r) / 2, floor + 1.13, 1.34, r - l + 0.06, 0.06, 0.18, 'matte:#8f8268')
  for (const x of [l + 0.06, r - 0.06]) k.box(x, floor + 1.13, 0.66, 0.18, 0.06, 1.3, 'matte:#8f8268')
}

const place: Place = {
  *paint(k) {
    for (const [id, runs] of galleries) {
      const site = region.buildings.find((f: Feature) => f.id === id)
      if (!site) continue
      const [, a, b] = site.points
      rigid(k, foundationLevel(site), () =>
        k.at(a[0], 0, a[1], yawOf(a, b), () => {
          for (const run of runs) for (const floor of [2.467, 4.933]) parapet(k, run, floor)
        })
      )
      yield
    }
    for (const [a, b] of ways) path(k, a, b, 0.55)
    yield
    for (const line of fences) boardFence(k, line, 1.5, '#7a6650')
    boardFence(k, gate, 1.8, '#7a6650')
    yield
    for (const line of shrubs) {
      thicket(k, [...line].reverse(), 0.6, 0.95, { rough: 0.22, size: 0.5, sprays: 14 })
      yield
    }
    for (const [x, z, size, tint] of [
      [1083.4, 946.4, 0.8, '#6b7f45'],
      [1088.4, 947.6, 0.7, '#7d6f45'],
      [1078.2, 944.8, 1, '#5d7f45'],
      [1085, 933.4, 0.6, '#75824a'],
      [1094.6, 937.4, 0.7, '#6f8148'],
      [1105.6, 937, 0.6, '#58733f'],
    ] as const)
      shrub(k, x, z, size, tint)
  },
  homes: {
    w134686508: house('#3f3a37', true),
    w134686493: house('#3d5068', false),
    w134686481: house('#7a3a30', true),
    w134686474: house('#4d5f4a', false),
    w134686471: house('#8a6a35', true),
    w134686491: house('#5d2f3a', false),
  },
}
export default place
