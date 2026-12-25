import type { Vec2 } from '../../geo'
import { coat, flat, panel } from '../regional/homeFinish'
import type { Hole } from '../regional/homeFronts'
import type { Plane } from '../regional/homePlan'
import { alongEdge } from '../regional/homeRoof'
import {
  barge,
  bay,
  crest,
  door,
  eaves,
  house,
  opening,
  roof,
  stack,
  wall,
  window,
  type House,
  type Light,
} from '../regional/perneHouses'
import { gablesGarden } from '../regional/perneGardens'
import { perneRoundabout, splitterIslands } from '../regional/perneRoundabout'
import type { BuildingDetail } from './types'

// The Gables, on the corner of Cherry Hinton Road and Mowbray Road. White
// roughcast with a black timbered front gable, small-paned casements and a big
// brown tile roof that comes down almost to the hedge on the west side.
// https://www.geograph.org.uk/photo/7781379 (25 May 2024, front and stack)
// https://www.geograph.org.uk/photo/7694202 (23 January 2024, front and lettering)
// https://www.geograph.org.uk/photo/7941722 (17 December 2024, whole front)
// https://www.geograph.org.uk/photo/5244432 (1 October 2016, west side)
// The 2022 survey gives the ridges and the low rear part. Eaves and window
// heights are measured in the photographs. The ground floor is hidden by the
// hedge, so its windows, the door and the back are estimates.
const west = 12.8,
  end = 17.5,
  deep = 8.25
const eave = 5.2,
  high = 8.25,
  pitch = 0.78,
  ridge = (high - eave) / pitch
const front: Plane = [0, pitch, eave],
  back: Plane = [0, -pitch, high + pitch * ridge],
  east: Plane = [0.66, 0, eave],
  hip: Plane = [-pitch, 0, eave + pitch * west]
// The attic was later carried out to the west wall above this height.
const step = 6.65,
  cheek = (step - eave) / pitch
const mid = 6.45,
  half = 3.35,
  out = 0.75,
  crown = 7.72,
  rake = 0.755
const gable: Plane[] = [
  [rake, 0, crown - rake * mid],
  [-rake, 0, crown + rake * mid],
]
// Low roof across the corner. Its two slopes meet in a hip and die into the
// ridge of the west wing.
const wing = { from: 2, to: 6.6, ridge: 4.3, high: 6.05 }
const lowFront: Plane = [0, 0.774, 2.74],
  lowSide: Plane = [-0.774, 0, 2.74 + 0.774 * end],
  wingRoof: Plane[] = [
    [0, 0.84, wing.high - 0.84 * wing.ridge],
    [0, -0.84, wing.high + 0.84 * wing.ridge],
  ]
const tiles = 'plain:#4f433b',
  cap = '#4a3d36',
  white = coat('render:#eceae3'),
  black = '#2b2a29',
  frame = '#f2f1ec',
  dark = coat('tile:#463b36')
const casements = { lights: 4, glazing: 'bars', frame, sill: '#e2e0d8', deep: 0.09 } as const

function timbers(h: House) {
  const { k } = h
  // The gable stands forward of the main front.
  k.at(0, 0, out, 0, () => {
    const beam = 5.06
    k.box(mid, beam, 0.02, 2 * half, 0.24, 0.07, black)
    for (let i = -2; i <= 2; i++) {
      const x = mid + i * 0.92,
        top = crown - rake * Math.abs(i * 0.92) - 0.2
      k.box(x, (beam + top) / 2, 0.012, 0.15, top - beam, 0.05, black)
    }
    for (const x of [mid - 1.76, mid + 1.76]) {
      // Framed panels between the two floors.
      for (const [y, d] of [
        [3.49, 0.14],
        [2.4, 0.14],
      ])
        k.box(x, y, 0.012, 2.36, d, 0.05, black)
      for (const s of [-1.12, -0.38, 0.38, 1.12]) k.box(x + s, 2.95, 0.01, 0.12, 1, 0.045, black)
      for (const s of [-1.17, 1.17]) k.box(x + s, 4.23, 0.01, 0.1, 1.4, 0.045, black)
    }
  })
}

function streetFront(h: House) {
  const { k } = h
  const [a, b] = [mid - half, mid + half]
  const base = h.foot([0, 0], [end, 0])
  const main = [front, east, hip]
  const bays: Light[] = [-1.76, 1.76].flatMap((s) => [
    { ...casements, x: half + s, low: 3.6, w: 2.24, h: 1.24 },
    { ...casements, x: half + s, low: 0.85, w: 2.24, h: 1.42 },
  ])
  wall(h, [a, -out], [b, -out], gable, white, bays.map(opening), base)
  k.at(a, 0, out, 0, () => bays.forEach((o) => window(k, o)))
  for (const [p, q] of [
    [
      [b, -out],
      [b, 0],
    ],
    [
      [a, 0],
      [a, -out],
    ],
  ] as [Vec2, Vec2][])
    wall(h, p, q, gable, white, [], base)
  timbers(h)
  barge(k, [mid - half - 0.32, -out - 0.3], [mid + half + 0.32, -out - 0.3], gable, 0.3, black)
  roof(
    k,
    gable,
    [
      [mid - half - 0.34, -out - 0.32],
      [mid + half + 0.34, -out - 0.32],
      [mid + half + 0.34, 3.35],
      [mid - half - 0.34, 3.35],
    ],
    tiles,
    4.6
  )
  crest(k, [mid, crown, -out - 0.32], [mid, crown, 3.3], cap)

  // Main front either side of the gable, with the lettering on the west.
  const small = { ...casements, lights: 2, w: 1, low: 3.68, h: 1.12 }
  const left: Light[] = [
    { ...small, x: 1.65 },
    { ...small, x: 1.65, low: 0.9, h: 1.35 },
  ]
  wall(h, [0, 0], [a, 0], main, white, left.map(opening), base)
  left.forEach((o) => window(k, o))
  const right: Light = { ...small, x: 1.4 }
  const entry: Hole = { kind: 'door', x: 1.4, w: 1, low: 0.05, top: 2.2, deep: 0.14, lights: 0 }
  wall(h, [b, 0], [west, 0], main, white, [opening(right), entry], base)
  k.at(b, 0, 0, 0, () => {
    window(k, right)
    door(k, entry.x, 0.05, 1, 2.15, -0.13, { paint: '#28406e', frame, glass: [1.1, 1.8] })
    for (const [text, y, w, size] of [
      ['THE GABLES', 3.33, 1.3, 0.62],
      ['DENTAL PRACTICE', 3.05, 1.85, 0.62],
    ] as const)
      k.sign(entry.x, y, 0.02, w, 0.24, text, 'transparent', '#33333a', 0, {
        font: 'Georgia,serif',
        height: size,
        weight: 600,
        border: false,
        pixelsPerMetre: 260,
      })
    k.box(entry.x + 0.86, 4.5, 0.06, 0.26, 0.2, 0.1, '#dcdad2')
  })
  eaves(k, [-0.34, -0.36], [a - 0.3, -0.36], eave - 0.36 * pitch, 0.36, black, black)
  eaves(k, [b + 0.3, -0.36], [west + 0.34, -0.36], eave - 0.36 * pitch, 0.36, black, black)
}

function mainRoof(h: House) {
  const { k } = h
  const o = 0.36
  const planes = [front, back, east, hip]
  // Up to the step the west end is hipped. Above it the tiles run on over the
  // attic wall, down to the wing behind.
  const rest = 6.1
  roof(
    k,
    planes,
    [
      [-o, -o],
      [west + o, -o],
      [west + o, cheek],
      [-o, cheek],
    ],
    tiles,
    4.6,
    [0, 2]
  )
  roof(
    k,
    planes,
    [
      [-o, rest],
      [west + o, rest],
      [west + o, deep + o],
      [-o, deep + o],
    ],
    tiles,
    4.6,
    [1, 2]
  )
  roof(
    k,
    [front, back, east],
    [
      [-o, cheek],
      [west + 0.22, cheek],
      [west + 0.22, rest],
      [-o, rest],
    ],
    tiles,
    4.6
  )
  roof(
    k,
    planes,
    [
      [4, -o],
      [west + o, -o],
      [west + o, deep + o],
      [4, deep + o],
    ],
    tiles,
    4.6,
    [3]
  )
  const [peak, far] = [(high - eave) / 0.66, west + 0.22]
  crest(k, [peak, high, ridge], [far, high, ridge], cap)
  const low = eave - o * pitch
  crest(k, [(low - eave) / 0.66, low, -o], [peak, high, ridge], cap, 0.08)
  crest(k, [(low - eave) / 0.66, low, deep + 0.1], [peak, high, ridge], cap, 0.08)
  crest(
    k,
    [west + o - 0.05, low + 0.03, -o + 0.05],
    [west - cheek + 0.05, step - 0.04, cheek - 0.05],
    cap,
    0.06
  )

  // Cheek below the step and the attic wall over the low roof, both hung with tile.
  k.at(0, 0, -cheek - 0.03, 0, () => {
    const x = west - (step - eave) / pitch
    k.tri([x, step, 0], [west, eave, 0], [west, step, 0], dark.tint, [
      [x, step],
      [west, eave],
      [west, step],
    ])
    k.box((x + west) / 2, step - 0.03, 0.05, west - x + 0.4, 0.1, 0.12, black)
  })
  const attic: Light = {
    x: ridge - cheek,
    low: 6.45,
    w: 1.2,
    h: 0.98,
    lights: 3,
    glazing: 'bars',
    frame,
    deep: 0.06,
  }
  const [p, q]: [Vec2, Vec2] = [
    [west, cheek],
    [west, rest],
  ]
  wall(h, p, q, [front, back], dark, [opening(attic)], eave - 0.3)
  alongEdge(k, p, q, () => window(k, attic))
  barge(k, [far, cheek - 0.02], [far, rest], [front, back], 0.2, black)
  stack(k, [7.5, ridge], [0.98, 0.76], [7.2, 9.4], 'brick:#7d5a49', {
    rows: 1,
    each: 2,
    high: 0.16,
    tint: '#6b5347',
  })
}

function lowRoof(h: House) {
  const { k } = h
  const o = 0.3,
    lip = lowFront[2] - o * 0.774
  roof(
    k,
    [lowFront],
    [
      [west, -o],
      [end + o, -o],
      [end - wing.ridge, wing.ridge],
      [west, wing.ridge],
    ],
    tiles,
    2
  )
  const side: Vec2[][] = [
    [
      [end + o, -o],
      [end + o, 2.03],
      [end - 2.03, 2.03],
    ],
    [
      [end - 2.03, 2.03],
      [end - 1.6, 2.03],
      [end - wing.ridge, wing.ridge],
    ],
  ]
  for (const ring of side) roof(k, [lowSide], ring, tiles, 2)
  // Mortared hip and the lead flashing up the main wall. Both show pale.
  crest(
    k,
    [end + o, lip, -o],
    [end - wing.ridge, lowFront[1] * wing.ridge + lowFront[2], wing.ridge],
    '#6e6963',
    0.045
  )
  k.rod(west + 0.03, lip + 0.05, o, west + 0.03, wing.high + 0.1, -wing.ridge, 0.045, '#787d80', 5)
  roof(
    k,
    wingRoof,
    [
      [west, wing.from - 0.3],
      [end + 0.24, wing.from - 0.3],
      [end + 0.24, wing.to + 0.3],
      [west, wing.to + 0.3],
    ],
    tiles,
    3.8
  )
  crest(k, [west, wing.high, wing.ridge], [end + 0.24, wing.high, wing.ridge], cap)
  barge(k, [end + 0.25, wing.from - 0.3], [end + 0.25, wing.to + 0.3], wingRoof, 0.22, black)
  const eaveAt = wing.high - 0.84 * (wing.ridge - wing.from + 0.3)
  eaves(k, [end - 1.5, wing.from - 0.3], [end + 0.24, wing.from - 0.3], eaveAt, 0.3, black, black)
  eaves(k, [west - 0.1, -o], [end + o, -o], lip, o, black, black)
  eaves(k, [end + o, -o], [end + o, wing.from], lip, o, black, black)

  wall(h, [west, 0], [end, 0], [lowFront, lowSide], white)
  wall(h, [end, 0], [end, wing.from], [lowSide, lowFront], white)
  wall(h, [west, wing.from], [end, wing.from], wingRoof, white)
  wall(h, [end, wing.from], [end, wing.to], wingRoof, white)
  // White box bay under the west gable, five lights in twos and threes.
  alongEdge(k, [end, wing.from], [end, wing.to], () => {
    const [a, b] = [0.62, 3.2],
      proud = 0.46
    bay(
      k,
      [
        [a, 0],
        [a, proud],
        [b, proud],
        [b, 0],
      ],
      [[3.22, 4.38]],
      {
        base: h.foot([end, wing.from], [end, wing.to]),
        top: 4.42,
        lower: white,
        apron: white,
        head: flat(frame),
        frame,
        lights: 5,
        glazing: 'bars',
      }
    )
    k.box((a + b) / 2, 4.49, proud / 2 + 0.03, b - a + 0.16, 0.15, proud + 0.1, black)
    k.box((a + b) / 2 + 0.35, 2.55, proud + 0.02, 1.05, 0.85, 0.04, '#e9eaec')
    k.cyl((a + b) / 2 + 0.62, 2.4, proud + 0.05, 0.13, 0.13, 0.02, '#27418c', 12, Math.PI / 2)
  })
}

function rest(h: House) {
  const { k } = h
  const main = [front, back, east, hip]
  wall(h, [west, 0], [west, deep], [[0, 0, eave]], white)
  const upper: Light[] = [2.4, 6.4, 10].map((x) => ({
    x,
    low: 3.7,
    w: 1.4,
    h: 1.1,
    lights: 2,
    glazing: 'plain',
    frame,
  }))
  const lower = upper.slice(1).map((o) => ({ ...o, low: 0.95, h: 1.3 }))
  const all = [...upper, ...lower]
  wall(h, [west, deep], [0, deep], main, white, all.map(opening))
  alongEdge(k, [west, deep], [0, deep], () => all.forEach((o) => window(k, o)))
  const landing: Light = { x: 4.4, low: 3.7, w: 0.8, h: 1.05, lights: 1, glazing: 'bars', frame }
  wall(h, [0, deep], [0, 0], main, white, [opening(landing)])
  alongEdge(k, [0, deep], [0, 0], () => window(k, landing))
  const low = eave - 0.36 * pitch
  eaves(k, [-0.36, deep + 0.36], [-0.36, -0.36], eave - 0.36 * 0.66, 0.36, black, black)
  eaves(k, [west, deep + 0.3], [-0.36, deep + 0.3], low, 0.3, black, black)

  // Single storey behind the wing, with a hip to the garden.
  const [a, b, last] = [end - 7.6, end, 12.6]
  const planes: Plane[] = [
    [0.33, 0, 2.4 - 0.33 * a],
    [-0.33, 0, 2.4 + 0.33 * b],
    [0, -0.45, 2.4 + 0.45 * last],
  ]
  roof(
    k,
    planes,
    [
      [a - 0.2, wing.to],
      [b + 0.2, wing.to],
      [b + 0.2, last + 0.2],
      [a - 0.2, last + 0.2],
    ],
    tiles,
    2.2
  )
  const ringOf: Vec2[] = [
    [b, wing.to],
    [b, last],
    [a, last],
    [a, deep],
  ]
  for (let i = 1; i < ringOf.length; i++) wall(h, ringOf[i - 1], ringOf[i], planes, white)
  wall(h, [end, wing.to], [west, wing.to], wingRoof, white)
}

const model: BuildingDetail = {
  id: 'w170760357',
  name: 'The Gables, Cherry Hinton Road',
  aliases: ['The Gables Dental Practice'],
  view: [2391.5, 1894.4, 2410.5, 1933.8, 3.8],
  mass: (k, b) => {
    house(k, b, 1, 2, (h) => {
      streetFront(h)
      mainRoof(h)
      lowRoof(h)
      rest(h)
      if (k.scope === 'district') gablesGarden(k)
    })
    // The islands lie in the same district, 20 m from this corner.
    if (k.scope === 'district') {
      perneRoundabout(k)
      splitterIslands(k)
    }
    return true
  },
}

export default model
