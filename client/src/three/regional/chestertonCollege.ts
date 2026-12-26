import type { Feature, Vec2 } from '../../geo'
import { at, mix, opening, type Opening } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { plane } from './conduitShell'
import { sheet, threshold, walls, type P3 } from './placeParts'
import { deck, face, fronted, wall } from './trumpingtonRowParts'
import { even, light, like, ranks } from './unionRoadParts'

// Chesterton Community College. See places/chestertonCollege.ts for evidence.
// The original 137 m range and two flanking halls stand behind the later
// additions. The map includes several entire buildings again as parts of
// larger ones. Keep the high roofs on their own IDs and cut back their hosts.
const russet = like('brick:#975e48')
const red = like('brick:#a7654e')
const tile = like('plain:#695049')
const buff = like('brick:#a17258')
const white = '#e8e7e0'
const blue = '#314759'
const slate = 'metal:#545f65'
const stone = 'stone:#d4ccba'
const felt = '#666766'
const steel = 'metal:#93999a'
const two: Vec2[] = [
  [0.93, 2.84],
  [4.09, 5.97],
]

// The cuts and light frames use the same dimensions. Door thresholds follow
// the grade outside rather than the floor of the whole building.
type Side = {
  high?: number
  wall?: string
  windows?: Opening[]
  look?: Parameters<typeof light>[2]
  doors?: [x: number, width: number][]
  trim?: string
  more?: (w: number) => void
}
function range(
  k: Kit,
  site: Feature,
  top: number,
  brick: string,
  sides: Record<number, Side>,
  ring = site.points,
  foot?: number
) {
  walls(
    k,
    site,
    top,
    (elevation, base, i) => {
      const { w } = elevation
      const { high = top, wall: finish = brick, windows = [], look, doors = [], trim, more } = sides[i] ?? {}
      const entries = doors.map(([x, width]) => {
        const sill = threshold(k, site, elevation, x - w / 2) + 0.04
        return opening(x, width, sill, Math.max(2.39, sill + 2.14), 0.24)
      })
      k.at(-w / 2, 0, 0, 0, () => {
        wall(k, [0, w], [foot ?? base, high], finish, [...windows, ...entries], '#ada99c')
        for (const hole of windows) light(k, hole, look ?? { across: 4, bars: [0.71], sill: stone })
        for (const door of entries) {
          const { x, sill, depth } = door
          light(k, door, { across: 2, bars: [0.12, 0.44, 0.9], frame: blue })
          k.box(x, sill - 0.06, 0, door.w + 0.1, 0.12, 0.54, stone)
          for (const s of [-1, 1]) k.box(x + 0.115 * s, sill + 1.08, 0.055 - depth, 0.038, 0.45, 0.06, steel)
        }
        if (trim) k.box(w / 2, high - 0.01, -0.07, w + 0.07, 0.18, 0.31, trim)
        more?.(w)
      })
    },
    ring
  )
}

/** A recessed bank of metal casements with a shared sill height. */
function bank(from: number, to: number, count: number, wide: number, rows = two) {
  return ranks(even(from, to, count), wide, rows)
}

function hopper(k: Kit, x: number, high: number) {
  k.box(x, high - 0.18, 0.1, 0.26, 0.24, 0.22, slate)
  k.box(x, (high - 0.2) / 2, 0.08, 0.087, high + 0.1, 0.09, slate)
}

/** Four slopes between the surveyed eaves and two ends of one ridge. */
function hip(k: Kit, [a, b, c, d]: Vec2[], eaves: number, ridge: number, inset: number, cover = tile) {
  const l = mix(a, b, 0.5),
    r = mix(d, c, 0.5)
  const fraction = inset / Math.hypot(l[0] - r[0], l[1] - r[1])
  const p = at(mix(l, r, fraction), ridge),
    q = at(mix(r, l, fraction), ridge)
  const [A, B, C, D] = [a, b, c, d].map((point) => at(point, eaves))
  plane(k, [A, B, p], cover)
  plane(k, [B, C, q, p], cover)
  plane(k, [D, C, q], cover)
  plane(k, [A, D, q, p], cover)
  k.rod(...p, ...q, 0.095, cover, 6)
}

const low = 3.76
/** Old spine, west return and east return. Long edge 2 faces the Newall
 * Building. Leave the two stretches behind it and the extension blank. */
export function school(k: Kit, site: Feature) {
  const returns = (windows: Opening[], doors?: Side['doors']): Side => ({
    windows,
    doors,
    high: low,
    trim: slate,
  })
  const old = (windows: Opening[], posts: number[] = [], doors?: Side['doors']): Side => ({
    windows,
    doors,
    trim: slate,
    look: { across: 4, bars: [0.36, 0.72], sill: stone },
    more(w) {
      k.box(w / 2, 3.35, 0.01, w, 0.14, 0.08, russet)
      for (const x of posts) hopper(k, x, 6.43)
    },
  })
  const single: Vec2[] = [[0.96, 2.86]]
  // The ground rises nearly a metre towards the music block. The western
  // classrooms and library return have a higher run of sills.
  const west: Vec2[] = [[1.53, 3.08], two[1]]
  const westReturn: Vec2[] = [[1.44, 3.18]]
  range(k, site, 6.5, russet, {
    0: old(bank(0.8, 19.2, 5, 2.84, west), [0.48]),
    1: old(bank(0.6, 7.7, 2, 2.55, west)),
    2: old(
      [
        ...bank(0.45, 6.2, 2, 2.12, west),
        ...bank(13.35, 34.1, 5, 3.15, west),
        ...bank(37.4, 58, 5, 3.15),
        ...bank(91.6, 111.65, 5, 3.04),
        ...bank(115, 136.1, 5, 3.04),
        ...ranks([35.75, 113.3], 1.85, [[4.09, 5.97]]),
      ],
      [0.3, 13.05, 33.92, 37.45, 57.9, 91.35, 111.8, 114.8, 136.32],
      [
        [35.75, 1.91],
        [113.3, 1.91],
      ]
    ),
    3: old(bank(0.25, 7, 2, 2.47)),
    4: old(bank(0.4, 19.3, 5, 2.72), [0.3, 19.45]),
    5: returns([...bank(0.45, 9.6, 3, 2.36, single), ...bank(13.1, 33.9, 6, 2.65, single)], [[11.35, 1.86]]),
    6: returns(bank(0.8, 19, 5, 2.69, single)),
    7: returns(bank(0.5, 8.9, 2, 2.9, single)),
    8: returns([]),
    9: returns(bank(0.4, 3.8, 1, 2.35, single)),
    // Angled glazed link seen from the end of Bateson Road.
    10: {
      high: low,
      trim: slate,
      windows: ranks([2.14, 9.06], 3.43, [[0.33, 3.18]]),
      doors: [[5.61, 2.21]],
      more() {
        k.box(5.61, 2.76, 0.58, 3.7, 0.18, 1.25, stone)
      },
    },
    11: returns(bank(0.4, 6.9, 2, 2.27, single)),
    12: returns(bank(0.5, 16.1, 4, 2.91, single)),
    13: old(
      [...bank(0.75, 22.6, 5, 3.1), ...bank(26.4, 48.4, 5, 3.1), opening(24.5, 2.3, 4.09, 5.97)],
      [0.37, 22.6, 26.4, 48.64],
      [[24.5, 2.16]]
    ),
    14: returns(
      [...bank(0.6, 13.8, 4, 2.51, westReturn), ...bank(17.4, 34.1, 4, 2.8, westReturn)],
      [[15.6, 1.93]]
    ),
    15: returns(bank(0.55, 14.65, 4, 2.58, westReturn)),
    16: returns(bank(0.63, 32.9, 9, 2.72, westReturn)),
  })
  fronted(k, site, 2, (p) => {
    // A separate flat deck around each nested hall. The roof over the
    // spine steps with the rear eaves, which vary by almost two metres.
    deck(k, p.slice(5, 14), low, felt)
    deck(k, [p[14], p[15], p[16], p[0]], low, felt)
    for (const [a, b] of [
      [5, 13],
      [14, 0],
    ])
      face(k, p[a], p[b], (w) => {
        wall(k, [0, w], [low, 6.5], russet)
        k.box(w / 2, 6.49, -0.06, w, 0.18, 0.32, slate)
      })
    const start: P3 = [4.35, 10, -4.12],
      end: P3 = [133, 10, -4.12]
    const rear = (i: number) => at(p[i], 6.5)
    plane(k, [rear(2), rear(3), end, start], tile)
    plane(k, [rear(3), rear(4), end], tile)
    plane(k, [rear(1), rear(2), start], tile)
    const back = [4, 5, 13, 14, 0, 1]
    const ridge = (i: number): P3 => [Math.max(start[0], Math.min(end[0], p[i][0])), 10, -4.12]
    for (const [j, b] of back.slice(1).entries()) {
      const a = back[j]
      plane(k, [rear(a), rear(b), ridge(b), ridge(a)], tile)
    }
    k.rod(...start, ...end, 0.1, tile, 6)
  })
}

/** The two old assembly halls now have different uses. The single-storey
 * perimeter roofs meet the brickwork below their high lights. */
function hall(k: Kit, site: Feature, eaves: number, library: boolean) {
  const flank: Side = {
    windows: bank(0.55, 21.3, 6, library ? 2.38 : 2.02, [[4.18, eaves - 0.44]]),
    look: { across: 3, bars: [0.35, 0.7], sill: stone },
    trim: slate,
    more() {
      for (const x of [0.45, 21.48]) k.box(x, 5, 0.035, 0.25, 2.8, 0.14, russet)
    },
  }
  const end: Side = { windows: bank(0.55, 9, 3, 1.87, [[4.36, eaves - 0.6]]), trim: slate }
  // Start these walls just below the perimeter deck. Extending them
  // down to ground level would blank out the library's lower windows.
  range(k, site, eaves, russet, { 0: end, 1: flank, 2: end, 3: flank }, site.points, 3.04)
  hip(k, site.points, eaves, 9.6, 4.44)
}
export const library = (k: Kit, site: Feature) => hall(k, site, 6.6, true)
export const freeman = (k: Kit, site: Feature) => hall(k, site, 6.7, false)

// Johns Partnership additions. Keep the dark screen at the old entrance,
// but leave the present college name on the newer reception building.
const modern = { across: 3, bars: [0.74], frame: blue, sill: stone }
export function newall(k: Kit, site: Feature) {
  const windows = (holes: Opening[]): Side => ({ windows: holes, look: modern, trim: slate })
  const rows: Vec2[] = [
    [0.86, 3.06],
    [4.34, 6.77],
  ]
  const pair = windows(bank(0.23, 6.32, 2, 2.48, rows))
  const stair = windows([opening(2.55, 2.85, 0.72, 6.92)])
  range(k, site, 7.7, red, {
    0: windows(ranks([1.52], 1.34, rows)),
    1: pair,
    // The middle and right of wall 2 back onto the Art Block.
    2: windows(ranks([1.68], 2.06, rows)),
    3: pair,
    4: windows(ranks([1.16], 1.2, rows)),
    5: windows(bank(0.35, 6.82, 2, 2.52, rows)),
    6: stair,
    7: windows(bank(0.38, 7.06, 2, 2.78, rows)),
    8: windows([opening(1.17, 1.54, 0.68, 7.04)]),
    9: {
      doors: [[2.48, 2.19]],
      windows: [opening(2.48, 4.31, 2.67, 7.22), ...ranks([0.75, 4.21], 0.78, [[0.26, 2.4]])],
      look: { frame: blue, across: 2, bars: [0.28, 0.63] },
      trim: slate,
      more() {
        for (const x of [1.44, 3.52]) k.box(x, 4.94, -0.08, 0.09, 4.54, 0.13, blue)
        k.box(2.48, 2.56, 0.72, 5.23, 0.21, 1.75, blue)
        k.box(2.48, 2.69, 0.71, 5.32, 0.07, 1.8, steel)
        for (const x of [0.36, 4.6]) k.rod(x, 2.7, 1.42, x, 3.69, 0.01, 0.032, steel, 6)
      },
    },
    10: windows([opening(1.09, 1.48, 0.68, 7.04)]),
    11: stair,
    12: windows(ranks([2.61], 2.92, rows)),
    14: windows(ranks([2.34], 2.82, rows)),
    15: windows([opening(2.12, 2.88, 0.56, 6.88)]),
    17: windows([opening(2.1, 2.87, 0.56, 6.88)]),
    18: pair,
    19: {
      ...windows([
        ...bank(0.35, 11.83, 3, 2.96, rows),
        ...bank(15.1, 26.6, 3, 2.96, rows),
        opening(13.49, 2.07, 4.34, 6.77),
      ]),
      doors: [[13.49, 1.85]],
      more(w) {
        hopper(k, 0.38, 7.63)
        hopper(k, w - 0.38, 7.63)
      },
    },
  })
  const p = site.points
  deck(k, p, 7.7, felt)
  hip(k, [p[0], p[5], p[14], p[19]], 7.7, 10.1, 6.6)
  hip(k, [p[1], p[2], p[3], p[4]], 7.7, 9.2, 2.9)
  hip(k, [p[6], p[7], p[12], p[13]], 7.7, 9.13, 2.35)
}

export function music(k: Kit, site: Feature) {
  const slots = (to: number, n: number): Side => ({
    windows: bank(0.4, to, n, 1.63, [[1.18, 3.83]]),
    look: { across: 2, frame: blue, bars: [0.69], sill: stone },
    trim: slate,
  })
  range(k, site, 4.5, red, {
    0: {
      ...slots(19.3, 6),
      more() {
        hopper(k, 0.32, 4.38)
        hopper(k, 19.42, 4.38)
      },
    },
    1: {
      doors: [[4.57, 2.2]],
      windows: [...ranks([1.81], 1.61, [[0.75, 3.78]]), ...bank(6.54, 25.62, 6, 1.9, [[1.18, 3.83]])],
      look: modern,
      trim: slate,
      more() {
        k.box(4.57, 2.77, 0.64, 3.65, 0.19, 1.52, blue)
      },
    },
    2: slots(6.24, 2),
    3: slots(5.04, 2),
    4: { doors: [[2.2, 1.87]], windows: bank(4.7, 12.8, 3, 1.86, [[2.16, 3.74]]), look: modern, trim: slate },
    5: {
      ...slots(30.79, 9),
      more() {
        for (const x of even(0.4, 30.9, 9)) k.box(x - 1.4, 2.17, 0.06, 0.36, 4.38, 0.23, russet)
      },
    },
  })
  const p = site.points
  deck(k, p, 4.5, felt)
  hip(k, [p[0], p[1], p[2], mix(p[5], p[0], 0.17)], 4.5, 8.5, 6.2)
}

// Low white reception and the long canteen elevation behind its forecourt.
export function reception(k: Kit, site: Feature) {
  const screen = { across: 3, frame: slate, bars: [0.78] }
  range(k, site, 3, white, {
    0: { trim: slate },
    1: {
      windows: [opening(2.96, 5.32, 0.28, 2.58), opening(8.83, 1.37, 0.28, 2.58)],
      doors: [[6.88, 2.12]],
      look: screen,
      trim: slate,
      more() {
        k.box(4.91, 2.78, 0.58, 9.82, 0.16, 1.4, white)
        k.box(4.91, 2.89, 1.22, 9.82, 0.09, 0.12, slate)
        for (const x of [0.35, 2.95, 5.7, 8.02, 9.54]) k.box(x, 1.39, 0.018, 0.085, 2.78, 0.13, slate)
        k.sign(12.68, 1.84, 0.018, 5.6, 0.58, 'CHESTERTON COMMUNITY COLLEGE', white, '#273e60', 0, {
          font: 'Arial,sans-serif',
          height: 0.58,
          border: false,
          weight: 650,
        })
      },
    },
    2: { windows: ranks([1.7, 4.74], 2.61, [[0.28, 2.58]]), look: screen, trim: slate },
    3: { windows: bank(0.58, 15.45, 4, 2.91, [[0.78, 2.48]]), look: screen, trim: slate },
  })
  deck(k, site.points, 3, felt)
}

/** Raised louvred screen on a flat roof, within the surveyed height range. */
function vent(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  k.box(x, y + 0.51, z, w, 1.04, d, slate)
  for (const s of [-1, 1])
    for (const h of [0.23, 0.42, 0.61, 0.8]) k.box(x, y + h, z + (s * d) / 2, w - 0.3, 0.058, 0.08, steel)
  k.box(x, y + 1.03, z, w + 0.15, 0.09, d + 0.12, steel)
}

export function canteen(k: Kit, site: Feature) {
  const p = site.points
  // The auditorium and the sixth form have their own footprints. Follow
  // their inner corners here so neither acquires two walls or two roofs.
  const ring: Vec2[] = [p[0], [238.1, -1548], ...p.slice(3, 6), [274.5, -1538.3], ...p.slice(10)]
  const bright = { across: 3, frame: slate, bars: [0.73], sill: steel }
  range(
    k,
    site,
    7.5,
    white,
    {
      6: {
        windows: [
          ...bank(0.28, 19.92, 5, 3.5, [[4.31, 6.79]]),
          ...ranks([2.24, 6.17, 14.03, 17.96], 3.49, [[0.42, 3.3]]),
        ],
        doors: [[10.1, 2.38]],
        look: bright,
        trim: slate,
        more() {
          k.box(10.1, 3.78, 0.14, 20.22, 0.31, 0.48, white)
          for (const x of [0.28, 4.2, 8.13, 12.06, 15.99, 19.92]) k.box(x, 3.68, 0.08, 0.16, 7.31, 0.25, slate)
          k.box(10.1, 2.72, 0.74, 3.9, 0.18, 1.68, white)
        },
      },
      7: {
        windows: bank(0.3, 7.75, 2, 3.13, [
          [0.48, 3.3],
          [4.31, 6.79],
        ]),
        trim: slate,
        look: bright,
      },
      8: {
        windows: ranks([4.1], 4.21, [[0.48, 6.79]]),
        trim: slate,
        look: { across: 4, bars: [0.46, 0.57], frame: slate },
      },
      10: {
        windows: bank(0.3, 7.42, 2, 2.81, [
          [0.48, 3.3],
          [4.31, 6.79],
        ]),
        trim: slate,
        look: bright,
      },
    },
    ring
  )
  deck(k, ring, 7.5, felt)
  fronted(k, site, 13, () => {
    vent(k, 9.06, 7.5, -3.75, 7.33, 2.87)
    vent(k, 3.95, 7.5, -17.6, 5.83, 3.25)
  })
}

/** A largely blind hall alongside the old gym. Only its court end and
 * short return are outside. Keep the dividing walls and roof clean. */
export function auditorium(k: Kit, site: Feature) {
  range(k, site, 7.8, white, {
    3: { doors: [[3.42, 2.19]], trim: slate, wall: red },
    4: {
      windows: bank(0.66, 17.42, 5, 2.41, [[5.62, 7.04]]),
      doors: [
        [2.29, 1.92],
        [15.75, 1.92],
      ],
      trim: slate,
      wall: red,
      look: modern,
      more() {
        for (const x of even(3.89, 14.14, 24)) k.box(x, 2.96, 0.085, 0.155, 4.38, 0.24, russet)
        for (const x of [2.29, 15.75]) k.box(x, 2.71, 0.37, 2.66, 0.14, 0.93, slate)
      },
    },
  })
  deck(k, site.points, 7.8, felt)
}

// Glazed north lights in what was a matching pair of halls. The school
// archive predates the sports centre addition. Roof count and falls are
// estimates fitted to the two different EA ranges.
function northLights(k: Kit, [a, b, c, d]: Vec2[], n: number, low: number, high: number) {
  for (let i = 0; i < n; i++) {
    const l = i / n,
      r = (i + 1) / n
    const front = mix(a, b, r),
      back = mix(d, c, r)
    const A = at(mix(a, b, l), low),
      B = at(front, high)
    const C = at(back, high),
      D = at(mix(d, c, l), low)
    plane(k, [A, D, C, B], '#7d8588')
    sheet(k, [A, at(front, low), B], buff)
    sheet(k, [at(back, low), D, C], buff)
    face(k, front, back, (w) => {
      const sill = Math.max(low + 0.11, high - 1.25)
      if (sill > low) wall(k, [0, w], [low, sill], buff)
      light(k, opening(w / 2, w, sill, high, 0), { frame: slate, across: 12, glass: 'glass:#738991' })
      k.box(w / 2, high, 0, w + 0.12, 0.13, 0.23, steel)
      k.box(w / 2, sill, 0, w + 0.08, 0.1, 0.13, slate)
    })
  }
}
export function pool(k: Kit, site: Feature) {
  const p = site.points
  // The centre now backs directly onto both long sides. Only the short
  // panel beside its entrance remains exposed below the roof.
  range(k, site, 3.7, buff, {
    0: { trim: slate },
    2: { windows: ranks([3.77], 4.86, [[2.24, 3.31]]), look: { across: 5, frame: white }, trim: slate },
  })
  deck(k, p, 3.7, felt)
  northLights(k, [p[1], p[2], p[4], p[6]], 5, 3.7, 6.8)
}

export function gym(k: Kit, site: Feature) {
  const p = site.points
  const end = mix(p[4], p[5], 0.155)
  // The projecting lower plant room has its own cap and louvred doors.
  range(
    k,
    site,
    6.2,
    buff,
    {
      0: {
        high: 3.25,
        trim: slate,
        more() {
          k.box(2.37, 1.32, 0.035, 2.34, 2.61, 0.11, slate)
          for (let i = 0; i < 12; i++) k.box(2.37, 0.23 + i * 0.19, 0.13, 2.16, 0.06, 0.11, steel)
        },
      },
      1: { high: 3.25 },
      2: { high: 3.25 },
      3: { high: 3.25 },
      4: { high: 3.25 },
      8: { windows: bank(0.43, 9.52, 3, 2.37, [[3.77, 5.59]]), doors: [[2.02, 1.92]], trim: slate },
    },
    [...p.slice(0, 5), end, ...p.slice(5)]
  )
  // Continue the western end wall over the little plant room.
  face(k, p[0], end, (w) => wall(k, [0, w], [3.25, 6.2], buff))
  deck(k, [...p.slice(0, 5), end], 3.25, felt)
  northLights(k, [end, p[5], p[6], p[7]], 4, 6.2, 7.5)
}

/** Three shallow sheet-metal spans. The dark recessed backing behind
 * the screen keeps the mapped solid cycle store visually closed. */
export function bikes(k: Kit, site: Feature) {
  const screen = (bays: number): Side => ({
    trim: slate,
    wall: '#303b3b',
    more(w) {
      k.box(w / 2, 0.36, 0.03, w, 0.71, 0.14, buff)
      for (let i = 0; i <= bays; i++) k.box((w * i) / bays, 1.52, 0.067, 0.1, 3.08, 0.14, steel)
      for (const y of [0.76, 1.82, 2.9]) k.box(w / 2, y, 0.095, w, 0.09, 0.11, slate)
      for (const x of even(0, w, bays * 8)) k.box(x, 1.81, 0.038, 0.07, 2.16, 0.05, '#738689')
    },
  })
  range(k, site, 3, buff, { 0: screen(5), 1: screen(7), 2: screen(5), 3: screen(7) })
  const [a, b, c, d] = site.points
  for (let i = 0; i < 3; i++) {
    const l = i / 3,
      r = (i + 1) / 3,
      m = (l + r) / 2
    const A = at(mix(a, b, l), 3),
      B = at(mix(a, b, r), 3)
    const C = at(mix(d, c, r), 3),
      D = at(mix(d, c, l), 3)
    const F = at(mix(a, b, m), 4.1),
      G = at(mix(d, c, m), 4.1)
    sheet(k, [A, B, F], slate)
    sheet(k, [C, D, G], slate)
    plane(k, [A, D, G, F], '#788384')
    plane(k, [B, C, G, F], '#808c8d')
    k.rod(...F, ...G, 0.068, steel, 5)
  }
}
