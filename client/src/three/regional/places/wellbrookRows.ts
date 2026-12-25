import type { Feature } from '../../../geo'
import { foundationLevel, wallFooting } from '../../foundations'
import type { Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import type { P3 } from '../placeParts'
import {
  arch,
  buff,
  buffDark,
  buffPale,
  casement,
  door,
  dormer,
  downpipe,
  facing,
  gardenDoors,
  roof,
  tiled,
  tile,
  tileWarm,
  white,
} from '../wellbrookParts'

// Wellbrook Way, Girton: two-storey rows, detached houses and corner houses.
// Outlines and house numbers: OpenStreetMap contributors, read 25 December 2026.
// Measured: eaves, ridges and low wings, from the Environment Agency 1 m LiDAR
// of 11 December 2019. Eaves are good to about 0.3 m.
// Seen: brick, tiles, canopies, the gable of 202 and the corner house beside it,
// which is the pattern for 156 and 200. Hugh Venables, 1 September 2012.
// https://www.geograph.org.uk/photo/3154134
// Seen at the west end of the street: plain rows, and an attic house with two
// gabled dormers, the pattern for 198. Keith Edkins, 9 May 2010.
// https://www.geograph.org.uk/photo/1849491
// Estimated: the other fronts, all backs and door colours. The door side of 180
// to 194, 254 to 258, 288 and 290 follows the planting in the survey.

/** Windows on one storey: distance right of the middle of the wall, then width. */
type Lights = [x: number, width: number][]
type Side = { ground?: Lights; upper?: Lights; head?: string }
type Look = {
  /** Edge that carries the front door. */
  front: number
  eaves: number
  ridge: number
  brick?: string
  tiles?: string
  paint?: string
  canopy?: 'flat' | 'leanTo'
  aerial?: number
}
type Home = Look & {
  /** Shared floor above the lower Cam, which keeps the roofs of a pair in line. */
  level?: number
  /** Shared walls to the left and right of the front. */
  party?: [left: boolean, right: boolean]
  door: number
  ground: Lights
  upper: Lights
  /** Second floor. */
  top?: Lights
  dormers?: number[]
  back: { doors: number; ground: Lights; upper: Lights }
  ends?: [left?: Side, right?: Side]
}

const sill = 0.95
const dark = '#2d3336',
  red = '#8c3230',
  sage = '#7d8f83'

function glaze(k: Kit, y: number, h: number, row: Lights = [], head = arch) {
  for (const [x, w] of row) casement(k, x, y, w, h, w < 0.8 ? 1 : w < 1.7 ? 2 : 3, head)
}

/** Brick leaf from u to v along the wall. Its face is flush with the next leaf. */
function brickwork(k: Kit, u: number, v: number, base: number, top: number, finish: string) {
  k.box((u + v) / 2, (base + top) / 2, -0.1, v - u, top - base, 0.2, finish)
}

/** Underside of the boxed eaves, where the upper windows stop. */
const soffit = (eaves: number, ridge: number, d: number) => eaves - ((ridge - eaves) / d) * 0.24 - 0.23
/** Head of a downpipe above the soffit. It meets the gutter on any pitch. */
const spout = 0.29

function meterBox(k: Kit, x: number, y: number) {
  k.box(x, y + 0.8, 0.045, 0.38, 0.52, 0.1, 'matte:#dedcd4')
}

/** Television aerial on a pole at the ridge. */
function mast(k: Kit, x: number, y: number) {
  const metal = 'metal:#9a9d9e'
  k.rod(x, y - 0.1, 0, x, y + 1.7, 0, 0.018, metal, 4)
  k.rod(x - 0.5, y + 1.62, 0, x + 0.5, y + 1.62, 0, 0.012, metal, 4)
  for (let i = 0; i < 5; i++) k.box(x - 0.45 + i * 0.22, y + 1.62, 0, 0.014, 0.014, 0.46 - i * 0.05, metal)
}

/** Lowest footing round the outline, below the ground on its low side. */
const footing = (k: Kit, { points }: Feature, level: number) =>
  k.scope === 'building'
    ? -0.12
    : Math.min(...points.map((a, i) => wallFooting(a, points[(i + 1) % points.length], level, -0.12)))

/** Ground outside the current wall at x, above the floor of the house. */
const step = (k: Kit, x: number, floor: number) => (k.scope === 'building' ? 0 : k.ground(x, 0.3) - floor)

/** A gabled house with its ridge parallel to the front. */
function home(look: Home) {
  const { front, eaves, ridge, party = [false, false], brick = buff, tiles = tile, ends = [] } = look
  return (k: Kit, site: Feature) => {
    const own = foundationLevel(site),
      floor = (k.scope === 'district' && look.level) || own,
      base = footing(k, site, own) + own - floor
    const paint = (w: number, d: number) => {
      const under = soffit(eaves, ridge, d)
      roof(k, { w, d, eaves, ridge, finish: tiles, brick, verges: [party[0] ? 0 : 0.07, party[1] ? 0 : 0.07] })
      for (const x of look.dormers ?? [])
        dormer(k, x, { d, eaves, ridge }, { style: 'gable', w: 1.1, h: 1.2, set: 0.5 })
      if (look.aerial !== undefined) mast(k, look.aerial, ridge)
      // Front, right, back, left. The gables stop inside the front and back
      // leaves, so that no faces coincide.
      for (let side = 0; side < 4; side++) {
        const turn = (side * Math.PI) / 2
        k.at(Math.sin(turn) * w, 0, Math.cos(turn) * d, turn, () => {
          if (side % 2) {
            brickwork(k, 0.2 - d, d - 0.2, base, eaves, brick)
            const { ground, upper, head } = ends[side === 1 ? 1 : 0] ?? {}
            glaze(k, sill, 1.15, ground, head)
            glaze(k, 3.45, 1.1, upper, head)
            return
          }
          const [l, r] = side ? [party[1], party[0]] : party
          brickwork(k, -w - (l ? 0.02 : 0), w + (r ? 0.02 : 0), base, eaves, brick)
          const { ground, upper } = side ? look.back : look
          // Under low eaves the upper windows touch the soffit and need no arch.
          const tall = under > 5,
            h = Math.min(1.15, under - 3.45)
          glaze(k, sill, 1.2, ground)
          glaze(k, tall ? 3.45 : under - h, h, upper, tall ? arch : '')
          if (look.top) glaze(k, under - 1, 1, look.top, '')
          if (side) gardenDoors(k, look.back.doors, step(k, look.back.doors, floor) + 0.12)
          else {
            const meter = look.door + (look.door > 0 ? -1.15 : 1.15)
            door(k, look.door, step(k, look.door, floor), { style: look.canopy, paint: look.paint, w: 1.4 })
            meterBox(k, meter, step(k, meter, floor))
          }
          // One pipe to each house, and another at the free end of a row.
          downpipe(k, w - 0.1, base, under + spout)
          if (!l) downpipe(k, 0.1 - w, base, under + spout)
        })
      }
    }
    k.at(0, floor - own, 0, 0, () => facing(k, site, front, paint))
  }
}

type Terrace = Look & Pick<Home, 'level' | 'party' | 'ends'> & { width: number; hand: 'left' | 'right' }
/** One house of a row: a wide window beside the door, a narrow one above it. */
function terrace({ width, hand, ...look }: Terrace) {
  const s = hand === 'left' ? 1 : -1,
    roomy = width > 4.6,
    entry = -s * (width / 2 - 0.98),
    room = s * (width / 2 - (roomy ? 1.4 : 1.15)),
    wide = roomy ? 1.5 : 1.25
  return home({
    ...look,
    door: entry,
    ground: [[room, wide]],
    upper: [
      [entry, 0.55],
      [room, wide - 0.25],
    ],
    back: {
      doors: s * (width / 2 - 1.3),
      ground: [[-s * (width / 2 - 0.95), 0.95]],
      upper: [
        [s * (width / 2 - 1.2), 1.15],
        [-s * (width / 2 - 1.05), 0.95],
      ],
    },
  })
}

type Row = Omit<Terrace, 'party' | 'hand'>
/**
 * Joined houses from left to right, seen from their fronts, with doors in
 * mirrored pairs. Set `joined` where another home continues the right-hand end.
 */
const row = (shape: Row, houses: [id: string, look?: Partial<Terrace>][], joined = false) =>
  houses.map(([id, look], i) => {
    const party: Home['party'] = [i > 0, joined || i < houses.length - 1]
    return [id, terrace({ hand: i % 2 ? 'right' : 'left', ...shape, ...look, party })] as const
  })

type Corner = Look & {
  /** The low wing runs back from the left (-1) or right (1) of the front. */
  wing: -1 | 1
  low: number
  crest: number
}
/**
 * L-plan corner house. The main range has the door. The low wing behind one end
 * of it runs along the other street, with two gabled dormers over the eaves.
 */
function corner({
  front,
  wing: s,
  eaves,
  ridge,
  low,
  crest,
  brick = buff,
  tiles = tile,
  paint,
  aerial,
}: Corner) {
  return (k: Kit, site: Feature) => {
    const p = (i: number) => site.points[(i + 12) % 6]
    // Count from the front along the main range, then round the wing.
    const span = (role: number) => length(p(front - s * role), p(front - s * role + 1))
    const width = span(0),
      depth = span(1),
      across = span(4),
      reach = span(5) - depth,
      w = width / 2,
      d = depth / 2
    const floor = foundationLevel(site),
      base = footing(k, site, floor),
      under = soffit(eaves, ridge, d),
      middle = s * (w - across / 2),
      out = (s * Math.PI) / 2
    const slope = { d: across / 2, eaves: low, ridge: crest }
    const wall = (x: number, z: number, turn: number, half: number, top: number, paint?: () => void) =>
      k.at(x, 0, z, turn, () => {
        brickwork(k, -half, half, base, top, brick)
        paint?.()
      })
    const a = p(front),
      b = p(front + 1)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.at(0, 0, -d, 0, () => {
        roof(k, { w, d, eaves, ridge, finish: tiles, brick })
        if (aerial !== undefined) mast(k, aerial, ridge)
      })
      k.at(middle, 0, -depth - reach / 2, out, () => {
        roof(k, { ...slope, w: reach / 2, finish: tiles, brick, verges: s > 0 ? [0, 0.07] : [0.07, 0] })
        for (const x of [-1, 1])
          dormer(k, x * reach * 0.24, slope, { style: 'gable', w: 0.95, h: 1.35, set: 0.35 })
        // Two triangles carry the wing roof up to its valleys on the main slope.
        const inner = (-s * reach) / 2,
          v = ((crest - eaves) / (crest - low)) * slope.d,
          valley: P3 = [inner - (s * (crest - eaves) * d) / (ridge - eaves), crest, 0],
          top: P3 = [inner, crest, 0]
        for (const t of [-1, 1]) {
          const foot: P3 = [inner, eaves, t * v]
          tiled(k, s * t > 0 ? [top, valley, foot] : [valley, top, foot], tiles)
        }
      })
      // Main range
      wall(0, 0, 0, w, eaves, () => {
        const u = w - 2,
          meter = -s * (w - 0.65)
        glaze(k, sill, 1.2, [
          [-u, 1.5],
          [u, 1.5],
        ])
        const upper: Lights = [
          [-u, 1.5],
          [s * 0.95, 0.5],
          [-s * 1.05, 0.5],
          [u, 1.4],
        ]
        glaze(k, under - 1.15, 1.15, upper, '')
        door(k, 0, step(k, 0, floor), { paint, w: 1.7 })
        meterBox(k, meter, step(k, meter, floor))
        for (const t of [-1, 1]) downpipe(k, t * (w - 0.1), base, under + spout)
      })
      wall(-s * w, -d, -out, d - 0.2, eaves)
      wall(s * w, -d, out, d - 0.2, eaves, () => {
        const near: Lights = [[-s * (d - 1.7), 1.05]]
        glaze(k, sill, 1.2, near)
        glaze(k, under - 1.3, 1.15, near)
      })
      // The back wall runs on behind the wing and shows above its roof.
      wall(0, -depth, Math.PI, w, eaves, () => {
        const x = s * (w - 1.6)
        gardenDoors(k, x, step(k, x, floor) + 0.12)
        glaze(k, under - 1.1, 1.1, [[x, 1.2]], '')
        downpipe(k, s * (w - 0.1), base, under + spout)
      })
      // Low wing
      wall(s * w, -depth - reach / 2, out, reach / 2, low, () => {
        glaze(k, sill, 1.15, [
          [-reach * 0.24, 0.9],
          [reach * 0.24, 0.9],
        ])
        downpipe(k, s * (reach / 2 - 0.1), base, soffit(low, crest, across / 2) + spout)
      })
      wall(middle, -depth - reach, Math.PI, across / 2 - 0.2, low)
      wall(s * (w - across), -depth - reach / 2, -out, reach / 2, low, () => glaze(k, sill, 1.05, [[0, 1.2]]))
    })
  }
}

// The seen front of the corner house beside 202, for the houses like it.
const central = (w: number): Pick<Home, 'door' | 'ground' | 'upper'> => ({
  door: 0,
  ground: [
    [-w / 2 + 1.9, 1.5],
    [w / 2 - 1.9, 1.5],
  ],
  upper: [
    [-w / 2 + 1.9, 1.4],
    [-0.95, 0.5],
    [0.95, 0.5],
    [w / 2 - 1.9, 1.4],
  ],
})
/** A wide living room window to one side of an off-centre door. */
const offset = (w: number, s: 1 | -1): Pick<Home, 'door' | 'ground' | 'upper'> => ({
  door: -s * 0.9,
  ground: [
    [-s * (w / 2 - 1.6), 1.3],
    [s * (w / 2 - 2.2), 1.9],
  ],
  upper: [
    [-s * (w / 2 - 1.6), 1.2],
    [-s * 0.9, 0.55],
    [s * 1.15, 1.15],
    [s * (w / 2 - 1.5), 1.2],
  ],
})
const garden = (w: number, s: 1 | -1): Home['back'] => ({
  doors: s * (w / 2 - 2),
  ground: [
    [-s * 0.4, 1.15],
    [-s * (w / 2 - 1.6), 1.15],
  ],
  upper: [
    [s * (w / 2 - 1.8), 1.3],
    [0, 0.6],
    [-s * (w / 2 - 1.8), 1.3],
  ],
})
const landing: Side = { upper: [[0.5, 0.55]] }

const place: Place = {
  at: [-1822, -2788],
  homes: Object.fromEntries([
    // 224 and 222, then 251 and 253, on the main street.
    ...row({ front: 1, width: 4.4, eaves: 5, ridge: 8.2, level: 14.33 }, [
      ['w486142392', { paint: sage }],
      ['w1098930213'],
    ]),
    ...row({ front: 3, width: 4.3, eaves: 5.05, ridge: 8.2, level: 14.19 }, [
      ['w1098930170'],
      ['w486138200', { paint: dark }],
    ]),
    // 236 to 230.
    ...row({ front: 0, width: 5, eaves: 4.85, ridge: 7.7, brick: buffDark, tiles: tileWarm }, [
      ['w1098930214', { level: 14.08, aerial: 1.2, ends: [landing] }],
      ['w1098930215', { level: 14.08, paint: dark }],
      ['w1098930216', { level: 13.93 }],
      ['w486142405', { level: 13.93, paint: red }],
    ]),
    // 186 to 180.
    ...row({ front: 2, width: 5.1, eaves: 4.9, ridge: 8.3 }, [
      ['w1098930219', { level: 15.16, ends: [landing] }],
      ['w1098930220', { level: 15.16, paint: sage }],
      ['w1098930221', { level: 15.34, aerial: -1.4 }],
      ['w313860771', { level: 15.34, paint: dark }],
    ]),
    // 190 and 188, then 194 and 192.
    ...row({ front: 2, width: 5.3, eaves: 5, ridge: 8.4, level: 14.86, brick: buffDark }, [
      ['w486142363'],
      ['w1098930218', { paint: red, ends: [undefined, landing] }],
    ]),
    ...row({ front: 2, width: 5.1, eaves: 5, ridge: 8.3, level: 14.69, brick: buffDark }, [
      ['w486142336', { paint: dark, aerial: 0.8 }],
      ['w1098930217'],
    ]),
    // 258 to 254.
    ...row({ front: 2, width: 4.3, eaves: 4.9, ridge: 7.8, level: 13.74, brick: buffPale }, [
      ['w240297560', { ends: [landing] }],
      ['w1098930230', { paint: sage }],
      ['w1098930229', { hand: 'right' }],
    ]),
    // 290 and 288. No. 286 continues the row.
    ...row(
      { front: 3, width: 5.4, eaves: 4.95, ridge: 8.2, level: 13.18, tiles: tileWarm },
      [
        ['w1098930231', { ends: [landing] }],
        ['w1098930232', { paint: dark }],
      ],
      true
    ),
    // 172 to 178.
    [
      'w486138215',
      home({
        front: 1,
        eaves: 5,
        ridge: 8.2,
        brick: buffDark,
        paint: dark,
        ...central(9.3),
        back: garden(9.3, 1),
      }),
    ],
    [
      'w486138222',
      home({
        front: 1,
        eaves: 4.9,
        ridge: 8.05,
        canopy: 'leanTo',
        ...offset(9.9, 1),
        back: garden(9.9, 1),
        aerial: 3,
      }),
    ],
    [
      'w486138212',
      home({
        front: 1,
        eaves: 4.9,
        ridge: 8.1,
        brick: buffPale,
        tiles: tileWarm,
        ...offset(10.1, -1),
        back: garden(10.1, -1),
      }),
    ],
    [
      'w486138188',
      home({
        ...{ front: 0, eaves: 4.9, ridge: 8.1, brick: buffDark, paint: sage },
        ...offset(10.3, -1),
        back: garden(10.3, 1),
        ends: [undefined, { ground: [[-1.9, 1.1]], upper: [[-1.9, 1.1]] }],
      }),
    ],
    // 196 to 202.
    [
      'w486142398',
      home({ front: 3, eaves: 5.1, ridge: 8.1, paint: red, ...central(10.6), back: garden(10.6, 1) }),
    ],
    [
      'w486142338',
      home({
        ...{ front: 3, eaves: 6.5, ridge: 9.7, brick: buffDark, tiles: tileWarm, aerial: -3 },
        ...central(10.4),
        dormers: [-2.9, 2.9],
        back: garden(10.4, -1),
      }),
    ],
    [
      'w486142340',
      home({
        ...{ front: 2, eaves: 7.1, ridge: 9.9, brick: buffDark, paint: dark },
        ...central(10.5),
        top: [
          [-3.35, 1.3],
          [0, 0.9],
          [3.35, 1.3],
        ],
        back: garden(10.5, 1),
        // The seen gable has one small window under a pale splayed lintel.
        ends: [{ ground: [[-0.6, 0.6]], head: 'stone:#d9ceb4' }],
      }),
    ],
    [
      'w486138196',
      home({ front: 1, eaves: 4.9, ridge: 8, canopy: 'leanTo', ...offset(10.3, -1), back: garden(10.3, -1) }),
    ],
    // 156 and 200.
    [
      'w486142320',
      corner({ front: 0, wing: -1, eaves: 5.1, ridge: 7.9, low: 3.3, crest: 6.5, paint: dark, aerial: 4 }),
    ],
    [
      'w486142354',
      corner({ front: 4, wing: 1, eaves: 5.2, ridge: 8.2, low: 3.3, crest: 6.4, brick: buffPale }),
    ],
  ]),
}
export default place
