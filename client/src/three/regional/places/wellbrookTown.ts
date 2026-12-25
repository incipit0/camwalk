import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel, wallProfile } from '../../foundations'
import type { Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { sheet, walls, type P3 } from '../placeParts'
import type { Place } from '../placePainters'
import {
  bay,
  black,
  buff,
  buffPale,
  casement,
  door,
  dormer,
  downpipe,
  facing,
  gardenDoors,
  glass,
  green,
  leaf,
  lilac,
  roof,
  tiled,
  tile,
  tileWarm,
  white,
} from '../wellbrookParts'

// Wellbrook Way, Girton: town houses 206 to 220 and 260 to 266, the three pairs
// bent round the junction, and the two blocks of four homes, 238 to 252.
// Seen: brick, tiles, canopies, bays and the box dormer of 206, in Hugh
// Venables' photograph of 1 September 2012 (Geograph 3154134, CC BY-SA 2.0).
// https://commons.wikimedia.org/wiki/File:New_housing_near_Cambridge_-_geograph.org.uk_-_3154134.jpg
// Measured: eaves, ridges, bay ends and the low gables at each end of the
// blocks of four, from the Environment Agency 1 m LIDAR of 11 December 2019.
// Entrances of the blocks of four are mapped by OpenStreetMap contributors.
// Estimated: all backs, the bay tint at 262 and 264, the dormers of 220, 260
// and 266, the fronts of the bent pairs, and the windows and rooflights of the
// blocks of four.

const pale = '#efeeea',
  dark = '#31353a',
  steel = 'metal:#b9bcbc'

type Side = 'open' | 'over' | 'under' | 'join'
type Town = {
  front: number
  eaves: number
  ridge: number
  /** Left and right ends: exposed, beside a lower or higher home, or one roof. */
  ends: [Side, Side]
  /** The other half, which shares its floor and roof. */
  pair?: string
  brick?: string
  tiles?: string
  /** Bay centred at x. */
  bay?: { x: number; w: number; tint: string }
  door: { x: number; paint?: string }
  aerial?: boolean
  /** Depth of the main range, where a low back range fills the rest. */
  depth?: number
}

const floorOf = (k: Kit, site: Feature) => (k.scope === 'building' ? 0 : foundationLevel(site))
const footing = (site: Feature) => {
  const level = foundationLevel(site)
  return Math.min(
    ...site.points.map((a, i) => wallProfile(a, site.points[(i + 1) % site.points.length], level, -0.12).base)
  )
}

/** Give both halves of a pair one floor, so that their roofs meet. */
function levelled(
  k: Kit,
  site: Feature,
  pair: string | undefined,
  paint: (floor: number, base: number) => void
) {
  const other = k.scope === 'building' ? undefined : region.buildings.find(({ id }) => id === pair)
  const lift = other ? (foundationLevel(other) - foundationLevel(site)) / 2 : 0
  k.at(0, lift, 0, 0, () => paint(floorOf(k, site) + lift, footing(site) - lift))
}
/** Ground outside a wall at local x, relative to the floor. */
const step = (k: Kit, x: number, z: number, floor: number) =>
  k.scope === 'building' ? 0 : k.ground(x, z + 0.3) - floor

/** Town house of two storeys and an attic, or of three storeys with a bay. */
function town(plan: Town) {
  const { front, eaves, ridge, ends, pair, brick = buff, tiles = tile, bay: box, door: entry } = plan
  return (k: Kit, site: Feature) =>
    levelled(k, site, pair, (floor, base) =>
      facing(k, site, front, (w, full) => {
        const d = plan.depth ? plan.depth / 2 : full,
          mid = full - d,
          tall = eaves > 7,
          high = eaves - 1.73 // Sill of the windows tucked under tall eaves.
        const edge = { open: 0.01, over: -0.01, under: -0.01, join: 0 },
          [l, r] = ends.map((end) => edge[end])
        k.at(0, 0, mid, 0, () => {
          roof(k, {
            w,
            d,
            eaves,
            ridge,
            brick,
            finish: tiles,
            verges: ends.map((end) => (end === 'open' || end === 'over' ? 0.07 : 0)) as Vec2,
            gables: [ends[0] !== 'join', ends[1] !== 'join'],
          })
          ends.forEach((end, i) => {
            const s = i ? 1 : -1
            if (end === 'join') return
            k.at(s * w, 0, 0, (s * Math.PI) / 2, () => {
              leaf(k, 2 * d + (end === 'open' ? 0 : -0.06), base, eaves, brick)
              if (end !== 'open') return
              // The gutter turns the corner to a downpipe on the gable.
              const x = -s * (d - 0.55)
              k.box(-s * (d - 0.14), eaves - 0.24, 0.06, 0.96, 0.09, 0.09, black)
              downpipe(k, x, base, eaves - 0.22, 0)
            })
          })
          // Front
          k.at(0, 0, d, 0, () => {
            k.box((r - l) / 2, (eaves + base) / 2, -0.1, 2 * w + l + r, eaves - base, 0.2, brick)
            const upper = tall && box ? [box.x, entry.x] : [-w * 0.46, w * 0.5]
            if (tall) for (const x of upper) casement(k, x, high, 0.95, 1.25, 2, '')
            if (box) {
              bay(k, box.x, base, box.tint, { w: box.w, sills: [0.9, 3.5] })
              casement(k, entry.x, 3.55, 0.95, 1.25)
            } else {
              for (const x of upper) casement(k, x, 3.5, 0.95, 1.25, 2, '')
              casement(k, -entry.x, 0.95, 1.25, 1.25)
            }
            door(k, entry.x, step(k, entry.x, 0, floor), {
              paint: entry.paint,
              w: Math.min(1.75, 2 * (w - Math.abs(entry.x))),
            })
            // One downpipe serves both halves of a pair.
            if (ends[0] === 'join') downpipe(k, -w + 0.06, base, eaves - 0.1)
          })
          if (plan.aerial) aerial(k, ends[1] === 'join' ? -w + 0.3 : w - 0.3, ridge)
          if (!box) dormer(k, 0, { d, eaves, ridge }, { set: 1.1 })
          // Back
          k.at(0, 0, -d, Math.PI, () => {
            k.box((l - r) / 2, (eaves + base) / 2, -0.1, 2 * w + l + r, eaves - base, 0.2, brick)
            const s = Math.sign(entry.x)
            for (const y of tall ? [3.5, high] : [3.5])
              for (const x of [-w / 2, w / 2])
                casement(k, x, y, 1.15, 1.2, 2, y === high || !tall ? '' : undefined)
            if (!plan.depth) {
              gardenDoors(k, s * w * 0.42, step(k, s * w * 0.42, 0, floor) + 0.12, 1.7)
              casement(k, -s * w * 0.52, 1.05, 0.95, 1.05)
            }
            downpipe(k, ends[0] === 'join' ? w - 0.06 : 0, base, eaves - 0.1)
          })
        })
        if (plan.depth) lowBack(k, w, full, d, floor, base, brick, tiles)
      })
    )
}

/** Television aerial on a pole at the end of the ridge, as on No. 208. */
function aerial(k: Kit, x: number, ridge: number) {
  const top = ridge + 1.9
  k.rod(x, ridge - 0.2, 0, x, top, 0, 0.02, steel, 5)
  k.rod(x - 0.1, top - 0.06, 0, x + 0.75, top - 0.06, 0, 0.012, steel, 4)
  for (let i = 0; i < 6; i++)
    k.rod(x + i * 0.13, top - 0.06, -0.17, x + i * 0.13, top - 0.06, 0.17, 0.007, steel, 3)
}

/** Single-storey range under one slope across the back of No. 206. */
function lowBack(
  k: Kit,
  w: number,
  full: number,
  d: number,
  floor: number,
  base: number,
  brick: string,
  tiles: string
) {
  const out = 2 * (full - d),
    top = 3.35,
    low = 2.5,
    foot = low - 0.08
  k.at(0, 0, full - 2 * d, Math.PI, () => {
    tiled(
      k,
      [
        [-w - 0.07, foot, out + 0.2],
        [w + 0.07, foot, out + 0.2],
        [w + 0.07, top, 0],
        [-w - 0.07, top, 0],
      ],
      tiles
    )
    k.box(0, foot - 0.1, out + 0.1, 2 * w + 0.14, 0.17, 0.2, white)
    k.box(0, foot - 0.04, out + 0.25, 2 * w + 0.14, 0.09, 0.1, black)
    k.at(0, 0, out, 0, () => {
      leaf(k, 2 * w, base, low - 0.05, brick)
      gardenDoors(k, -1.2, step(k, -1.2, 0, floor) + 0.12)
      casement(k, 1.4, 1.02, 1.15, 1.05, 2, '')
    })
    for (const s of [-1, 1])
      k.at(s * w, 0, 0, (s * Math.PI) / 2, () => {
        k.box((-s * out) / 2, (low - 0.05 + base) / 2, -0.1, out + 0.02, low - 0.05 - base, 0.2, brick)
        const outer = -s * out
        sheet(
          k,
          s > 0
            ? [
                [outer, low - 0.05, 0],
                [0, low - 0.05, 0],
                [0, top - 0.04, 0],
              ]
            : [
                [0, low - 0.05, 0],
                [outer, low - 0.05, 0],
                [0, top - 0.04, 0],
              ],
          brick
        )
      })
  })
}

type Bent = {
  /** Outer edge facing the street, and the end shared with the other half. */
  front: number
  join: 'left' | 'right'
  pair: string
  door: number
  paint?: string
  style?: 'flat' | 'leanTo'
  brick?: string
}
/** Half of a pair bent round a street corner. The roof turns at the shared wall. */
function bent({ front, join, pair, door: x, paint, style, brick = buff }: Bent) {
  const eaves = 5.15,
    ridge = 7.8,
    over = 0.24
  return (k: Kit, site: Feature) =>
    levelled(k, site, pair, (floor, base) => {
      const [a, b, c, e] = [0, 1, 2, 3].map((i) => site.points[(front + i) % 4])
      const middle = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      const left = middle(e, a),
        right = middle(b, c)
      for (const [p, q, near, far] of [
        [a, b, left, right],
        [c, e, right, left],
      ]) {
        const w = length(p, q),
          t: Vec2 = [(q[0] - p[0]) / w, (q[1] - p[1]) / w]
        const deep = Math.abs((near[0] - p[0]) * t[1] - (near[1] - p[1]) * t[0]),
          drop = eaves - ((ridge - eaves) / deep) * over
        // Run each end line out to the eaves. A gable also gets its verge.
        const gable = (join === 'left') !== (p === a) ? near : far
        const end = (corner: Vec2, top: Vec2, s: number): [P3, P3] => {
          const m = length(corner, top),
            v: Vec2 = [(corner[0] - top[0]) / m, (corner[1] - top[1]) / m]
          const reach = over / Math.abs(v[0] * t[1] - v[1] * t[0]),
            verge = top === gable ? 0.07 * s : 0
          return [
            [corner[0] + v[0] * reach + t[0] * verge, drop, corner[1] + v[1] * reach + t[1] * verge],
            [top[0] + t[0] * verge, ridge, top[1] + t[1] * verge],
          ]
        }
        const [i, I] = end(p, near, -1),
          [j, J] = end(q, far, 1)
        tiled(k, [i, j, J, I])
        const size = Math.hypot(j[0] - i[0], j[2] - i[2])
        k.at((i[0] + j[0]) / 2, 0, (i[2] + j[2]) / 2, yawOf(p, q), () => {
          k.box(0, drop - 0.13, -over / 2, size, 0.18, over, white)
          k.box(0, drop - 0.04, 0.045, size, 0.09, 0.1, black)
        })
        // Dark verge along the gable slope, and one ridge line.
        const [low, high] = gable === near ? [i, I] : [j, J]
        k.rod(low[0], low[1] - 0.05, low[2], high[0], high[1] - 0.05, high[2], 0.05, tile, 4)
        if (p === a) k.rod(I[0], ridge + 0.01, I[2], J[0], ridge + 0.01, J[2], 0.085, tile, 6)
      }
      walls(k, site, eaves, ({ w }, _, i) => {
        const side = (i - front + 4) % 4
        if (side === (join === 'left' ? 3 : 1)) return
        leaf(k, w, base, eaves, brick)
        if (side === 0) {
          const s = Math.sign(x) || 1
          door(k, x, step(k, x, 0, floor), { paint, style })
          for (const u of [-w * 0.32, w * 0.32]) {
            casement(k, u, 0.95, 1.5, 1.25)
            casement(k, u, 3.4, 1.4, 1.2, 2, '')
          }
          for (const u of [x - s * 0.55, x + s * 0.75]) casement(k, u, 3.55, 0.55, 1.05, 1, '')
          downpipe(k, join === 'left' ? w / 2 - 0.2 : 0.2 - w / 2, base, eaves - 0.1)
        } else if (side === 2) {
          gardenDoors(k, -w * 0.2, step(k, -w * 0.2, 0, floor) + 0.12)
          casement(k, w * 0.28, 1, 1.15, 1.1)
          for (const u of [-w * 0.24, w * 0.26]) casement(k, u, 3.45, 1.15, 1.15, 2, '')
          downpipe(k, join === 'left' ? 0.2 - w / 2 : w / 2 - 0.2, base, eaves - 0.1)
        } else {
          sheet(
            k,
            [
              [-w / 2, eaves, 0],
              [w / 2, eaves, 0],
              [0, ridge, 0],
            ],
            brick
          )
          casement(k, w * 0.18, 3.5, 0.6, 1.05, 1)
        }
      })
    })
}

/** Four homes back to back, two at each end, with their doors in the end gables. */
function four(front: number, ends: [Vec2, Vec2], paints: [string, string]) {
  const eaves = 4.35,
    ridge = 9,
    depth = 10.9
  return (k: Kit, site: Feature) => {
    const a = site.points[front],
      b = site.points[(front + 1) % site.points.length],
      w = length(a, b) / 2,
      d = depth / 2,
      base = footing(site),
      floor = floorOf(k, site)
    const yaw = yawOf(a, b)
    k.at((a[0] + b[0]) / 2 - Math.sin(yaw) * d, 0, (a[1] + b[1]) / 2 - Math.cos(yaw) * d, yaw, () => {
      roof(k, { w, d, eaves, ridge, brick: buffPale })
      for (const s of [-1, 1]) {
        // Long sides: a garden door and a window for each home, rooflights above.
        k.at(0, 0, s * d, s > 0 ? 0 : Math.PI, () => {
          leaf(k, 2 * w, base, eaves, buffPale)
          for (const t of [-1, 1]) {
            gardenDoors(k, t * 4.75, step(k, t * 4.75, 0, floor) + 0.12, 1.75)
            casement(k, t * 1.9, 0.95, 1.5, 1.25)
            downpipe(k, t * (w - 0.25), base, eaves - 0.1)
            const pitch = Math.atan2(ridge - eaves, d)
            for (const x of [1.9, 4.75])
              for (const [size, lift, finish] of [
                [0.08, 0.03, 'metal:#3c4043'],
                [-0.08, 0.055, glass],
              ] as const)
                k.box(
                  t * x,
                  eaves + 1.75 * Math.tan(pitch) + lift,
                  -1.75,
                  0.78 + size,
                  0.05,
                  1.1 + size,
                  finish,
                  pitch
                )
          }
        })
        // End walls, each with a lower gable standing forward.
        k.at(s * w, 0, 0, (s * Math.PI) / 2, () => leaf(k, depth, base, eaves, buffPale))
        const [from, to] = ends[s > 0 ? 1 : 0],
          half = (to - from) / 2,
          z = d - (from + to) / 2,
          out = 1.1
        k.at(s * w, 0, z, 0, () => {
          const top = 7.2
          // The inner end of this roof runs just inside the main wall.
          k.at(s * (out / 2 - 0.06), 0, 0, 0, () =>
            roof(k, {
              w: out / 2 + 0.06,
              d: half,
              eaves,
              ridge: top,
              brick: buffPale,
              verges: s > 0 ? [0, 0.07] : [0.07, 0],
              gables: [s < 0, s > 0],
            })
          )
          for (const t of [-1, 1])
            k.at((s * out) / 2, 0, t * half, t > 0 ? 0 : Math.PI, () => {
              leaf(k, out, base, eaves, buffPale)
              if (t < 0) door(k, 0, step(k, 0, 0, floor), { paint: paints[0], w: 1.1 })
            })
          k.at(s * out, 0, 0, (s * Math.PI) / 2, () => {
            leaf(k, 2 * half, base, eaves, buffPale)
            // Local X runs towards the back on the right-hand end only.
            const x = -s * (half - 0.95)
            door(k, x, step(k, x, 0, floor), { paint: paints[1], w: 1.6 })
            casement(k, -s * 0.75, 0.95, 1.2, 1.25)
            casement(k, s * 2.1, 0.95, 1.2, 1.25)
            for (const u of [-1.35, 1.35]) casement(k, u, 3.55, 1.2, 1.15)
          })
        })
      }
    })
  }
}

const place: Place = {
  at: [-1800, -2800],
  homes: {
    // 206
    w391346834: town({
      front: 2,
      eaves: 5.3,
      ridge: 9.4,
      ends: ['under', 'open'],
      depth: 9,
      door: { x: 1.45, paint: dark },
    }),
    // 208
    w486142407: town({
      front: 1,
      eaves: 8.05,
      ridge: 10.7,
      ends: ['join', 'over'],
      pair: 'w925185889',
      aerial: true,
      bay: { x: 1.12, w: 2.45, tint: green },
      door: { x: -1.18 },
    }),
    // 210
    w925185889: town({
      front: 1,
      eaves: 8.05,
      ridge: 10.7,
      ends: ['open', 'join'],
      pair: 'w486142407',
      bay: { x: -0.785, w: 2.05, tint: green },
      door: { x: 1.02 },
    }),
    // 212
    w1098930210: town({
      front: 1,
      eaves: 8.2,
      ridge: 10.7,
      ends: ['join', 'open'],
      pair: 'w486142406',
      brick: buffPale,
      bay: { x: 1.38, w: 2.5, tint: lilac },
      door: { x: -1.25 },
    }),
    // 214
    w486142406: town({
      front: 1,
      eaves: 8.2,
      ridge: 10.7,
      ends: ['open', 'join'],
      pair: 'w1098930210',
      brick: buffPale,
      aerial: true,
      bay: { x: -1.42, w: 2.5, tint: lilac },
      door: { x: 1.2, paint: dark },
    }),
    // 216
    w1098930212: town({
      front: 1,
      eaves: 7.85,
      ridge: 10.7,
      ends: ['join', 'open'],
      pair: 'w486142386',
      bay: { x: 1.275, w: 2.45, tint: green },
      door: { x: -1.2 },
    }),
    // 218
    w486142386: town({
      front: 1,
      eaves: 7.85,
      ridge: 10.7,
      ends: ['over', 'join'],
      pair: 'w1098930212',
      bay: { x: -1.275, w: 2.45, tint: green },
      door: { x: 1.2 },
    }),
    // 220
    w486142417: town({
      front: 1,
      eaves: 5.6,
      ridge: 9.6,
      ends: ['open', 'under'],
      door: { x: -1.35, paint: '#6d2f2c' },
    }),
    // 260
    w1098930226: town({
      front: 2,
      eaves: 5.2,
      ridge: 9.4,
      ends: ['under', 'open'],
      brick: buffPale,
      tiles: tileWarm,
      door: { x: 1.25 },
    }),
    // 262
    w1098930227: town({
      front: 2,
      eaves: 7.5,
      ridge: 10.6,
      ends: ['join', 'over'],
      pair: 'w1098930228',
      brick: buffPale,
      tiles: tileWarm,
      bay: { x: 1.265, w: 2.45, tint: lilac },
      door: { x: -1.2 },
    }),
    // 264
    w1098930228: town({
      front: 2,
      eaves: 7.5,
      ridge: 10.6,
      ends: ['over', 'join'],
      pair: 'w1098930227',
      brick: buffPale,
      tiles: tileWarm,
      bay: { x: -1.305, w: 2.45, tint: lilac },
      door: { x: 1.2 },
    }),
    // 266
    w486142387: town({
      front: 2,
      eaves: 5.2,
      ridge: 9.6,
      ends: ['open', 'under'],
      brick: buffPale,
      tiles: tileWarm,
      door: { x: -1.25, paint: '#2f4a5c' },
    }),
    // 226
    w1098930211: bent({ front: 1, join: 'left', pair: 'w486142375', door: -0.3 }),
    // 228
    w486142375: bent({ front: 1, join: 'right', pair: 'w1098930211', door: 0.35, paint: dark }),
    // 255
    w1098930168: bent({ front: 3, join: 'right', pair: 'w486138235', door: -0.3, brick: buffPale }),
    // 257
    w486138235: bent({
      front: 3,
      join: 'left',
      pair: 'w1098930168',
      door: 0.3,
      brick: buffPale,
      paint: '#6d2f2c',
    }),
    // 268
    w1098930223: bent({ front: 1, join: 'left', pair: 'w1098930222', door: 0.3, style: 'leanTo', paint: dark }),
    // 270
    w1098930222: bent({ front: 1, join: 'right', pair: 'w1098930223', door: -0.3, style: 'leanTo' }),
    // 238 to 244
    w285542822: four(
      7,
      [
        [2.43, 9.66],
        [2.71, 9.93],
      ],
      [pale, dark]
    ),
    // 246 to 252
    w1098930167: four(
      8,
      [
        [2.43, 9.66],
        [2.73, 9.92],
      ],
      [pale, '#2f4a5c']
    ),
  },
}
export default place
