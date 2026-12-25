import type { PlacePlan } from '../../places'

type Vec2 = [number, number]

// The terrace of The Crescent is part of a circle. Every wall, hedge and path here is a
// distance from its middle and a bearing in degrees from east towards south.
const middle: Vec2 = [-900.35, -943.6]
export const polar = (r: number, bearing: number): Vec2 => {
  const a = (bearing * Math.PI) / 180
  return [middle[0] + r * Math.cos(a), middle[1] + r * Math.sin(a)]
}
/** Sixteen equal fronts from the north end. The stacks stand on every other party wall. */
export const count = 16
export const start = -68
export const pitch = 179.5 / count
export const party = (i: number) => start + i * pitch
/** Line of the front gardens, behind the footway of the bent road. */
export const boundary = (bearing: number) => (bearing > 98 ? 37.9 : bearing > 70 ? 38.6 : 39.1)
export const arc = (r: number | ((b: number) => number), from: number, to: number, step = 6): Vec2[] => {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) / step))
  return Array.from({ length: n + 1 }, (_, i) => {
    const b = from + ((to - from) * i) / n
    return polar(typeof r === 'number' ? r : r(b), b)
  })
}
/** Metres up Storey's Way from its south corner with The Crescent, then east of its middle. */
export const up = (s: number, q: number): Vec2 => [
  -927.5 + 0.361 * s + 0.9325 * q,
  -908 - 0.9325 * s + 0.361 * q,
]

/** Gardens between the drives. The garages stand in pairs below the stacks. */
export const gardens = [2, 4, 6, 8, 10, 12, 14].map((i) => {
  const [a, b] = [party(i) - 5.1, party(i) + 5.1]
  const line: Vec2[] = [
    polar(36.7, a),
    ...arc((bearing) => boundary(bearing) - 0.35, a, b, 3.4),
    polar(36.7, b),
  ]
  return { bearing: party(i), fence: i === 4 || i === 12, high: 1.45 + ((i * 3) % 4) * 0.14, line }
})
/** Beech hedges round both ends of the terrace. */
export const hedges: [Vec2[], number][] = [
  [[up(23.2, 8.9), up(7.4, 8.9), polar(38.2, 109), polar(38, 106.4), polar(36.6, 106.4)], 1.6],
  [
    [up(63.4, 8.8), up(80.4, 8.8), polar(42.2, -70.4), polar(39, -65), polar(38.7, -62.8), polar(36.6, -62.8)],
    1.6,
  ],
]
/** Iron railing of hoops between the pond and the verge. A path passes each end of it. */
export const railing: Vec2[] = [up(26, 9.3), up(60.6, 9.3)]
/** Tarmac path along the terrace, with its two ways out to the footway. */
export const path = { from: 17.7, to: 19.4, start: -74, end: 112 }
export const exits: Vec2[][] = [
  [up(60.9, 4.6), up(62.6, 4.6), polar(path.to, path.start), polar(path.from, path.start)],
  [up(25.4, 4.6), up(23.7, 4.6), polar(path.to, path.end), polar(path.from, path.end)],
]
/** The mapped pond, a little inside its bank. */
export const pond: Vec2[] = [
  [-901, -927],
  [-894.3, -929.5],
  [-887.4, -933.5],
  [-884.5, -942],
  [-886.5, -950],
  [-888.5, -953.7],
  [-893.1, -957.4],
  [-905.2, -928.7],
]
export const lights = [-52, -18, 16, 50, 84].map((b) => polar(17.45, b))

export default {
  bounds: [-919, -986, -859, -902.5],
  homes: ['w148315488'],
  // Tops, heights and crowns from the height survey of December 2019, less what has no room here.
  trees: [
    // Verge of Storey's Way
    [-915.6, -921.4, 14.6, 8],
    [-910, -934.6, 16.8, 8.5],
    [-906.3, -944.2, 15.5, 8.5],
    [-900.2, -959.5, 15.8, 8],
    [...up(79.4, 7), 11, 5.6],
    // Willow on the bank
    [...polar(17, 18), 9.7, 5, 'Salix'],
    // Front gardens
    [...polar(37.1, party(8)), 7.6, 4.2],
    [...polar(37.1, party(10)), 7.4, 4.2],
    // Green of Benians Court
    [-882, -891, 12.1, 8.5],
    [-876, -876.4, 12, 8.5],
    [-884.5, -876.5, 9.9, 8],
    // Between Benians Court and Madingley Road
    [-916, -833, 10.4, 7],
    [-903, -832, 12.2, 8],
    [-892, -830.4, 16.9, 9],
    [-883, -833, 12, 8],
    [-873.5, -832, 10.4, 8],
    [-861, -833, 10.6, 8],
    // Round No. 18 Madingley Road and along Larmor Drive
    [-844.6, -849, 11.3, 6.5],
    [-842, -857, 9.3, 7],
    [-813, -831.5, 10.4, 7],
    [-832, -865, 12.6, 8],
    [-835, -880, 9.3, 7.5],
    [-833, -891, 11.7, 8],
    // Gardens of Storey's Way
    [-866, -1034, 11.8, 8],
    [-864.6, -1049, 7.4, 6],
    [-851.4, -1086, 14.4, 7],
    [-819, -1052, 14.4, 8.5],
    [-844, -1024, 12.8, 8],
    [-891, -1034.5, 8.9, 7],
  ],
  walls: [
    ...gardens.map(({ line, high, fence }, i): [string, Vec2[], number, number] => [
      'garden' + i,
      line,
      fence ? 0.12 : 0.6,
      fence ? 1.1 : high,
    ]),
    ...hedges.map(([line, high], i): [string, Vec2[], number, number] => ['hedge' + i, line, 0.7, high]),
    ['railing', railing, 0.12, 1],
  ],
} satisfies PlacePlan
