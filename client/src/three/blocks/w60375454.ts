import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { boards, house, opening, plate, type House } from '../regional/ladyMargaretParts'
import { court, eaves as rafters, plaque } from '../regional/stEdmundsCourts'
import type { BuildingDetail } from './types'

// The Geoffrey Cook Building of St Edmund's College: rooms over a projecting
// ground floor, with glazed gables and boarded balconies between them. The north
// side follows a photograph on Wikimedia Commons, "Geoffrey Cook Building.jpg",
// reference only. The other sides repeat it. Heights and roof shape: Environment
// Agency 1 m LiDAR, December 2019. See tools/buildings/sites/w60375454.json.
const floor = 3.3,
  plateY = 5.6,
  ridge = 8.9,
  slope = 0.72
const brick = '=' + court.brick,
  board = '=matte:#6b6663'
/** Middle and half width of each gable, on the north side and on the south. */
const north: Vec2[] = [
    [-2, 2.95],
    [-16.8, 2.95],
    [-31.7, 2.95],
  ],
  south: Vec2[] = [
    [2.05, 2.15],
    [-16.55, 2.95],
    [-30.95, 2.2],
  ]
const top = (half: number) => plateY + half * slope

/** White glazed gable four lights wide, on the front of a bay. */
function glazing(k: Kit, half: number) {
  const peak = top(half),
    r = half - 0.12,
    line = (x: number) => peak - 0.3 - Math.abs(x) * slope
  plate(
    k,
    [
      [-half, floor],
      [half, floor],
      [half, plateY],
      [0, peak],
      [-half, plateY],
    ],
    0,
    '=' + court.white
  )
  const n = 4,
    gap = 0.12
  for (let i = 0; i < n; i++) {
    const l = -r + (2 * r * i) / n + gap / 2,
      m = -r + (2 * r * (i + 1)) / n - gap / 2
    plate(
      k,
      [
        [l, floor + 0.28],
        [m, floor + 0.28],
        [m, plateY - 0.1],
        [l, plateY - 0.1],
      ],
      0.02,
      '=' + court.glass
    )
    const [a, b] = [line(l), line(m)]
    const ring: Vec2[] = [
      [l, plateY + 0.06],
      [m, plateY + 0.06],
      [m, Math.max(b, plateY + 0.06)],
      [l, Math.max(a, plateY + 0.06)],
    ]
    plate(
      k,
      ring.filter(([, y], j) => j < 2 || y > plateY + 0.07),
      0.02,
      '=' + court.glass
    )
  }
  k.box(0, floor + 0.06, 0.08, 2 * half + 0.1, 0.12, 0.2, court.stone)
}
/** Stone courses round the projecting ground floor. */
const bands = (k: Kit, w: number) => {
  k.box(0, 1.5, 0.012, w + 0.02, 0.2, 0.03, court.stone)
  k.box(0, floor - 0.08, 0.04, w + 0.06, 0.16, 0.1, court.stone)
}
const ground = { high: floor, draw: bands }
const front = [2.9, 6.6, 10.2, 14.2, 17.9, 21.6, 25.3, 29, 32.6]
const spec: House = {
  eaves: plateY,
  wall: brick,
  split: floor,
  cover: '=' + court.slate,
  trim: court.white.slice(6),
  door: '#e6e5df',
  usual: {
    step: 3.4,
    w: 1.9,
    lights: 3,
    rows: [
      [-0.05, 1.35],
      [3.7, 1.35],
    ],
  },
  sides: {
    1: {
      upper: board,
      open: [
        ['p', 0.2, 0, 1.8, 2.2, 2],
        ['w', 0.5, 0.6, 1.9, 1.5, 3],
        ['p', 0.8, 0, 1.8, 2.2, 2],
        ['p', 0.3, 3.4, 1.7, 2, 2],
        ['p', 0.7, 3.4, 1.7, 2, 2],
      ],
    },
    5: {
      upper: board,
      open: [
        ['w', 0.5, 0.6, 1.9, 1.5, 3],
        ['p', 0.5, 3.4, 1.7, 2, 2],
      ],
    },
    2: ground,
    3: {
      ...ground,
      open: [
        ['w', 0.2, 0.6, 1.9, 1.5, 3],
        ['w', 0.5, 0.6, 1.9, 1.5, 3],
        ['w', 0.8, 0.6, 1.9, 1.5, 3],
      ],
    },
    4: ground,
    6: ground,
    7: { ...ground, open: [['w', 0.5, 0.6, 2.4, 1.5, 4]] },
    8: ground,
    19: { ...ground, open: [['w', 0.5, 0.6, 2.4, 1.5, 4]] },
    0: ground,
    18: ground,
    12: { ...ground, open: [] },
    14: { ...ground, open: [] },
    13: {
      high: floor,
      open: front.map((at) => ['w', at / 35.5, -0.05, at === 32.6 || at === 17.9 ? 2.6 : 1.9, 1.35, 4]),
      draw(k, w) {
        bands(k, w)
        plaque(k, 35.45 / 2 - 2.6, 2.4, 0, 0.62, 0.68, ['The', 'Geoffrey', 'Cook', 'Building'], 0.085)
      },
    },
    15: {
      open: [
        ['d', 0.14, 0, 1, 2.1],
        ['w', 0.14, 2.45, 0.95, 2.3, 1],
      ],
      draw: (k, w) => {
        bands(k, w)
        k.box(0.8, 2.5, 0.08, 0.14, 0.5, 0.14, court.black)
      },
    },
  },
  roofs: [
    { at: [-35.95, 5, 2.4, 11.45], eaves: plateY, ridge, over: 0.62, gable: brick },
    ...north.map(([c, r]) => ({
      at: [c - r, c + r, 7, 12.6] as [number, number, number, number],
      eaves: plateY,
      ridge: top(r),
      turn: true,
      hips: [-1, 0] as Vec2,
      over: 0.4,
      gable: '=' + court.white,
    })),
    ...south.map(([c, r]) => ({
      at: [c - r, c + r, 1.2, 7] as [number, number, number, number],
      eaves: plateY,
      ridge: top(r),
      turn: true,
      hips: [0, -1] as Vec2,
      over: 0.4,
      gable: '=' + court.white,
    })),
  ],
  lids: [
    [floor, 'felt:#77756f', [-34.9, floor, 11.4], [-34.9, floor, 13.3], [0.6, floor, 13.3], [0.6, floor, 11.4]],
    [floor, 'felt:#77756f', 2, 3, 4, 5],
    [floor, 'felt:#77756f', 6, 7, 8, 9],
    [floor, 'felt:#77756f', 0, [-0.2, floor, 2.4], 18, 19],
  ],
  inner: [
    [
      [-34.8, 11.42],
      [0.6, 11.42],
      floor,
      plateY,
      [0.24, 0.32, 0.66, 0.74].map((at) => ['p', at, floor + 0.05, 1.4, 2, 2]),
      board,
    ],
    [[-11.7, 2.38], [-21.4, 2.38], floor, plateY, [], board],
    [[-28.7, 2.38], [-33.2, 2.38], floor, plateY, [], board],
    [[4.3, 2.38], [-0.2, 2.38], floor, plateY, [], board],
  ],
  extra(k) {
    const cheeks = (r: number, deep: number) => {
      for (const s of [-1, 1])
        k.box(s * (r - 0.06), (floor + plateY) / 2, -deep / 2, 0.12, plateY - floor, deep, court.white)
    }
    for (const [c, r] of north)
      k.at(c, 0, 12.6, 0, () => {
        k.at(0, 0, 0.02, 0, () => glazing(k, r))
        cheeks(r, 1.2)
      })
    for (const [c, r] of south)
      k.at(c, 0, 1.2, Math.PI, () => {
        k.at(0, 0, 0.02, 0, () => glazing(k, r))
        cheeks(r, 1.2)
      })
    // Boards, rails and rafter feet between the gables
    const between = (from: number, to: number, v: number, yaw: number, rail: number, boarded = true) =>
      k.at((from + to) / 2, 0, v, yaw, () => {
        const w = to - from
        if (boarded) boards(k, -w / 2, w / 2, floor, plateY, 0.034, 0.16, '#4d4946')
        rafters(k, w, plateY, (ridge - plateY) / 4.5, 0.6)
        if (rail) {
          k.box(0, floor + 1.05, rail, w, 0.06, 0.06, court.white)
          k.box(0, floor + 0.2, rail, w, 0.05, 0.05, court.white)
          const n = Math.round(w / 0.9)
          for (let i = 0; i <= n; i++)
            k.box(-w / 2 + (i * w) / n, floor + 0.55, rail, 0.05, 1.05, 0.05, court.white)
        }
      })
    between(-28.7, -19.8, 11.44, 0, 1.6)
    between(-13.8, -5, 11.44, 0, 1.6)
    between(1, 5, 11.75, 0, 0, false)
    between(-11.8, -0.2, 2.34, Math.PI, 0)
    between(-28.7, -21.5, 2.34, Math.PI, 0)
    // Vent towers and roof lights
    for (const u of [-26, -8]) {
      k.box(u, 9, 6.8, 1.7, 2.8, 1.7, court.brick)
      k.box(u, 9.7, 6.8, 1.74, 0.16, 1.74, court.stone)
      k.box(u, 10.5, 6.8, 2.3, 0.22, 2.3, court.black)
    }
    const pitch = Math.atan((ridge - plateY) / 4.5)
    for (const u of [-24.8, -22.4, -11.2, -8.6]) k.box(u, plateY + 1.62, 9.3, 0.8, 0.1, 1.2, court.lead, pitch)
    k.box(-15.4, ridge + 0.07, 6.92, 40.8, 0.1, 0.24, court.ridge)
    k.at(4.2, 0, 11.8, 0, () => opening(k, 0, 3.75, ['w', 0, 0, 0.6, 0.9, 1], spec))
  },
}

const model: BuildingDetail = {
  id: 'w60375454',
  name: 'Geoffrey Cook Building',
  aliases: ['The Geoffrey Cook Building'],
  view: [-631.5, -960.8, -634.45, -952.3, 3.5],
  eaves: plateY,
  roofRise: ridge - plateY,
  mass(k, site) {
    house(k, site, spec)
    return true
  },
}
export default model
