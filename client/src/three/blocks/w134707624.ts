import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  apron,
  black,
  cut,
  downpipe,
  frontage,
  leaves,
  onWall,
  plane,
  rake,
  reveal,
  ring,
  stack,
  type Hole,
} from '../regional/tenisonMasonry'
import {
  archedDoor,
  bayBand,
  bayFaces,
  bayLight,
  bayRoof,
  bin,
  corbels,
  gardenWall,
  gutter,
  houseSash,
  path,
  rearHouse,
  rooflight,
  roundels,
  type BayShape,
} from '../regional/tenisonTerraces'
import type { BuildingDetail } from './types'

// 4–40 Tenison Road, nineteen gault-brick houses on the west side. They were
// built on Corpus Christi land from the 1880s. The numbers run down from 40
// at Felton Street, on the viewer's left, to 4 beside the old hall.
// https://capturingcambridge.org/petersfield/tenison-road/14-tenison-road/
// https://capturingcambridge.org/petersfield/tenison-road/2-tenison-road/
// https://capturingcambridge.org/wp-content/uploads/2016/02/George-Boltons-Warehouse.-Carriers-Warehousemen-Brickmakers.pdf
//
// The 2020 photographs show 20 to 12 and 4. Allan Brigham's 1995 view shows
// 40, 38 and 36. No. 40 is entered from Felton Street. Its width and openings
// are scaled from the view of 16 February 2015, and the other party lines are
// equal divisions of what is left of the mapped front.
// https://www.geograph.org.uk/photo/4370252
// The door of No. 4 has the bare wood seen on 19 October 2026.
// https://www.geograph.org.uk/photo/8438726
// The handing, colours and doors of every other house repeat No. 16 as
// estimates.
// Soot has weathered the houses by different amounts.
const gaults = ['stock:#d3ccb7', 'stock:#c6bfac', 'stock:#dcd4bd'],
  gault = gaults[0],
  white = '#f1ede2',
  stone = '#cdbb97'
const houses = 19,
  corner = 6.8,
  depth = 7.95,
  eaves = 5.55,
  ridge = 8
const both = [-1, 1]
const shape: BayShape = { half: 1.3, front: 0.76, out: 0.72 }

type House = {
  /** 1 puts the door on the viewer's left and the bay on the right. */
  hand: 1 | -1
  wall: string
  trim: string
  bay: string
  door: string
  tall?: boolean
  roundels?: boolean
  /** No. 40 has no door or garden wall on Tenison Road. */
  plain?: boolean
}
const seen: Record<number, Partial<House>> = {
  40: { wall: 'paintedStock:#eeeae0', tall: true, roundels: true, plain: true },
  38: {
    hand: -1,
    wall: 'paintedStock:#b5a48d',
    trim: '#a8967f',
    bay: '#a8967f',
    roundels: true,
    door: '#3a2723',
  },
  36: { door: '#a32a2b' },
  20: { bay: '#e4dac6', door: '#3c5148' },
  18: { door: '#1f4d3e' },
  16: { door: '#264a78' },
  14: { hand: -1, wall: 'paintedStock:#e8dcc4', trim: stone, bay: stone, roundels: true, door: '#4a3d38' },
  12: { door: '#3a4660' },
  4: { hand: -1, wall: 'paintedStock:#e8dcc4', trim: '#eadfc9', bay: '#eadfc9', tall: true, door: '#8f5424' },
}
const doors = ['#2c3f56', '#6b2f2c', '#31473f', '#4a4d52', '#7b6a4a', '#23272c']
export const row = Array.from({ length: houses }, (_, i): House & { number: number } => {
  const number = 40 - 2 * i
  return {
    number,
    hand: 1,
    wall: gaults[((i * 7) % 5) % 3],
    trim: white,
    bay: white,
    door: doors[(i * 5) % 6],
    ...seen[number],
  }
})
/** Distance of the party line at the left of house i, from the Felton Street end. */
const party = (w: number, i: number) => (i ? corner + ((i - 1) * (w - corner)) / (houses - 1) : 0) - w / 2
const slates = ['slate:#a09798', 'slate:#8f8b90', 'slate:#a59d9a']

function bay(k: Kit, x: number, house: House, base: number) {
  const { bay: tint, tall } = house
  const top = tall ? eaves + 0.12 : 3.02
  bayFaces(k, x, shape, (w, side) => {
    const pier = side ? 0.17 : 0.2
    bayBand(k, w, base, 0.56, 0, house.wall)
    bayBand(k, w, 0.56, 0.7, 0.05, tint)
    bayLight(k, w, 0.7, 2.42, tint, pier)
    bayBand(k, w, 2.42, 2.72, 0.01, tint)
    if (tall) {
      bayBand(k, w, 2.72, 2.8, 0.07, tint)
      bayBand(k, w, 2.8, 3.36, 0.0, tint)
      k.box(0, 3.08, 0.008, w * 0.5, 0.26, 0.03, tint)
      k.box(0, 3.08, 0.02, w * 0.44, 0.2, 0.02, house.wall)
      bayBand(k, w, 3.36, 3.5, 0.09, tint)
      bayLight(k, w, 3.5, 5.08, tint, pier)
      bayBand(k, w, 5.08, top, 0.01, tint)
    } else {
      bayBand(k, w, 2.72, 2.8, 0.09, tint)
      bayBand(k, w, 2.8, 2.98, 0.03, tint)
      bayBand(k, w, 2.98, 3.06, 0.08, tint)
    }
    // A pierced parapet stands on a few of the bays.
    if (house.roundels) {
      const y = tall ? top + 0.18 : 2.93
      if (tall) {
        bayBand(k, w, top, top + 0.34, 0.02, tint)
        bayBand(k, w, top + 0.34, top + 0.42, 0.08, tint)
      } else bayBand(k, w, 2.8, 3.06, 0.03, tint)
      roundels(k, w, y, side ? 2 : 4, tint)
    }
  })
  const lid = tall ? top + (house.roundels ? 0.3 : 0.03) : 3.05
  bayRoof(k, x, shape, lid, tall ? 0.16 : 0.07, 'metal:#8d8e8a', house.roundels ? -0.06 : 0.08)
}

/** Pair of white casements with cambered tops in a thin black frame. */
function paired(k: Kit, o: Hole, wall: string) {
  const y = (o.sill + o.head) / 2,
    h = o.head - o.sill,
    z = -0.07
  reveal(k, ring(o), 0, z, wall)
  k.box(o.x, y, z - 0.02, o.w, h, 0.03, 'glass:#4b5357')
  for (const s of both) {
    k.box(o.x + s * (o.w / 2 - 0.02), y, z + 0.02, 0.04, h, 0.05, black)
    k.box(o.x, y + s * (h / 2 - 0.02), z + 0.02, o.w, 0.04, 0.05, black)
    k.at(o.x + (s * (o.w - 0.06)) / 4, 0, z + 0.02, 0, () => {
      const w = o.w / 2 - 0.05
      for (const t of both) {
        k.box(t * (w / 2 - 0.035), y, 0.01, 0.07, h - 0.08, 0.05, white)
        k.box(0, y + t * (h / 2 - 0.075), 0.01, w, 0.07, 0.05, white)
        // White infill above the camber of each light.
        const rx = w / 2 - 0.07,
          top = o.head - 0.11,
          bow = [0, 0.4, 0.75, 1].map((c): Vec2 => [t * rx * c, top - 0.13 * (1 - Math.sqrt(1 - c * c))])
        for (let i = 1; i < 4; i++) {
          const [p, q] = t > 0 ? [bow[i - 1], bow[i]] : [bow[i], bow[i - 1]]
          k.tri([...p, 0.034], [...q, 0.034], [t * rx, top, 0.034], white)
        }
      }
    })
  }
  k.box(o.x, o.sill - 0.03, 0.04, o.w + 0.1, 0.06, 0.16, black)
}

/** Single light in the same black outline, with a pale blind behind it. */
function single(k: Kit, o: Hole, wall: string, blind = true) {
  const y = (o.sill + o.head) / 2,
    h = o.head - o.sill
  reveal(k, ring(o), 0, -0.07, wall)
  k.box(o.x, y, -0.09, o.w, h, 0.03, blind ? 'glass:#aeb0aa' : 'glass:#4b5357')
  for (const s of both) {
    k.box(o.x + s * (o.w / 2 - 0.045), y, -0.05, 0.09, h, 0.05, white)
    k.box(o.x, y + s * (h / 2 - 0.045), -0.05, o.w, 0.09, 0.05, white)
    k.box(o.x + s * (o.w / 2 - 0.012), y, -0.02, 0.024, h, 0.03, black)
  }
  k.box(o.x, o.head - 0.012, -0.02, o.w, 0.024, 0.03, black)
  k.box(o.x, o.sill - 0.03, 0.04, o.w + 0.1, 0.06, 0.16, black)
}

/** Tenison Road front of No. 40: a wide plain wall on the left of the bay. */
function cornerFront(
  k: Kit,
  x: number,
  pitch: number,
  house: House,
  base: number,
  ground: (x: number, z?: number) => number
) {
  const l = -pitch / 2,
    r = pitch / 2
  const low: Hole = { x: l + 0.96, w: 1.16, sill: 1.33, head: 2.33 },
    high: Hole = { x: l + 1.88, w: 0.92, sill: 3.9, head: 5.06 }
  k.at(x, 0, 0, 0, () => {
    cut(
      k,
      [
        [l, base],
        [r, base],
        [r, eaves],
        [l, eaves],
      ],
      [ring(low), ring(high)],
      house.wall
    )
    paired(k, low, house.wall)
    single(k, high, house.wall)
    bay(k, r - 1.6, house, base)
    corbels(k, l, r, eaves - 0.2, house.wall)
    k.box(l + 0.34, 4.92, 0.06, 0.24, 0.32, 0.1, '#e2dfd5')
    downpipe(k, l + 0.12, eaves - 0.1, ground(x + l + 0.12) + 0.03)
  })
}

function front(
  k: Kit,
  w: number,
  base: number,
  ground: (x: number, z?: number) => number,
  line?: (x: number) => number
) {
  row.forEach((house, i) => {
    const left = party(w, i),
      pitch = party(w, i + 1) - left,
      x = left + pitch / 2
    if (house.plain) {
      cornerFront(k, x, pitch, house, base, ground)
      return
    }
    const door = -house.hand * 1.62,
      axis = house.hand * 0.98
    const floor = ground(x + door) + 0.04
    // Over a two-storey bay there is only the window above the door.
    const sashes: Hole[] = [{ x: door * 0.97, w: 0.92, sill: 3.58, head: 5.02 }]
    if (!house.tall) sashes.push({ x: axis, w: 0.92, sill: 3.58, head: 5.02 })
    k.at(x, 0, 0, 0, () => {
      const entry = archedDoor(k, door, floor, house.wall, house.trim, house.door)
      cut(
        k,
        [
          [-pitch / 2, base],
          [pitch / 2, base],
          [pitch / 2, eaves],
          [-pitch / 2, eaves],
        ],
        [ring({ ...entry, sill: Math.max(entry.sill, base + 0.01) }), ...sashes.map((o) => ring(o))],
        house.wall
      )
      for (const [j, o] of sashes.entries())
        houseSash(k, o, house.wall, house.trim, 0.22, true, (i + j) % 3 ? '#d9d5cb' : undefined)
      bay(k, axis, house, base)
      corbels(k, -pitch / 2, pitch / 2, eaves - 0.2, house.wall)
      if (i % 2 === 0) downpipe(k, pitch / 2 - 0.02, eaves - 0.1, ground(x + pitch / 2) + 0.03)
    })
    if (!line) return
    // Every path has a gap in the low front wall. The yards are plain.
    const l = x - pitch / 2,
      r = x + pitch / 2,
      gate = x + door
    const h = 0.52 + ((i * 7) % 4) * 0.07
    const brick = i === 1 ? 'paintedStock:#eee9dc' : i > 16 ? 'stock:#c77f62' : 'stock:#d3c6ae'
    gardenWall(k, l + 0.02, gate - 0.56, line, h, brick)
    gardenWall(k, gate + 0.56, r - 0.02, line, h, brick)
    path(k, gate, 0, line(gate) + 0.3, 1.1, 'flags:#c9beac')
    if (i % 3 !== 1)
      bin(k, x + axis - house.hand * 0.5, line(x) - 0.62, ['#23262a', '#28436b', '#2f5540'][i % 3], 0.1)
    if (i % 4 === 0) bin(k, x + axis + house.hand * 0.22, line(x) - 0.66, '#2f5540', -0.08)
  })
}

const model: BuildingDetail = {
  id: 'w134707624',
  name: '4–40 Tenison Road',
  aliases: ['14 Tenison Road', '38 Tenison Road'],
  view: [1295.6, 484.4, 1288.7, 484.9, 3],
  wall: gault,
  roof: 'slate:#a09798',
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onWall(k, site, 0, (w, base, ground) => {
      const outdoors = k.scope === 'district'
      const { reach } = frontage(site, 0)
      const line = (x: number) => reach(x) - 0.17
      if (outdoors) apron(k, -w / 2, w / 2, 0, reach, 'asphalt:#b7b0a3', -0.046)
      front(k, w, base, ground, outdoors ? line : undefined)
      const foot = eaves - 0.08,
        mid = -depth / 2
      row.forEach((house, i) => {
        const l = party(w, i) - (i ? 0 : 0.08),
          r = party(w, i + 1) + (i < houses - 1 ? 0 : 0.08)
        const tint = slates[(i * 2) % 3]
        plane(
          k,
          [
            [l, foot, 0.24],
            [r, foot, 0.24],
            [r, ridge, mid],
            [l, ridge, mid],
          ],
          tint
        )
        plane(
          k,
          [
            [r, foot, -depth - 0.24],
            [l, foot, -depth - 0.24],
            [l, ridge, mid],
            [r, ridge, mid],
          ],
          tint
        )
        // The front room and its flue share the party wall beside the bay.
        const line = house.hand > 0 ? i + 1 : i
        const paired = row[i - 1]?.hand === 1 && house.hand < 0
        if (!paired && line > 0 && line < houses)
          stack(k, party(w, line), mid, ridge - 0.7, ridge + 1.3, 0.56, 1.25, gault, 4, '#c9ad84')
      })
      // The end houses have their stacks just inside the two gables.
      stack(k, w / 2 - 0.36, mid, ridge - 0.7, ridge + 1.25, 0.56, 1.1, gault, 4, '#c9ad84')
      k.box(0, ridge + 0.02, mid, w + 0.16, 0.1, 0.2, 'slate:#85807f')
      gutter(k, -w / 2 - 0.05, w / 2 + 0.05, eaves - 0.06, 0.2)
      gutter(k, -w / 2 - 0.05, w / 2 + 0.05, eaves - 0.06, -depth - 0.2)
      const slope = Math.atan2(ridge - foot, 0.24 - mid)
      for (const i of [2, 8, 13, 16]) {
        const z = -1.9
        rooflight(k, party(w, i) + 2.25, foot + (0.24 - z) * Math.tan(slope) + 0.03, z, slope)
      }
    })
    onWall(k, site, 2, (w, base, ground) => {
      cut(
        k,
        [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [-w / 2, eaves],
        ],
        [],
        gault
      )
      for (let i = 0; i < houses; i++) {
        const x = ((i + 0.5) / houses - 0.5) * w
        rearHouse(k, x, w / houses, ground(x), eaves, i)
        if (i % 2) downpipe(k, x + w / houses / 2, eaves - 0.1, ground(x) + 0.04)
      }
    })
    // North end beside the hall. The south end is the side of No. 40, with
    // its door and most of its windows on Felton Street.
    for (const edge of [1, 3])
      onWall(k, site, edge, (w, base, ground) => {
        const north = edge === 1,
          wall = north ? 'stock:#cfc4ae' : 'paintedStock:#eeeae0',
          at = (d: number) => w / 2 - d
        const door: Hole = { x: at(4.15), w: 0.76, sill: base + 0.01, head: 2.55 },
          wide: Hole = { x: at(1.21), w: 1.04, sill: 1.34, head: 2.35 }
        const small: Hole[] = north
          ? [{ x: 0.1, w: 0.5, sill: 6.35, head: 6.95 }]
          : [
              { x: at(4.07), w: 0.72, sill: 3.8, head: 4.98 },
              { x: at(6.37), w: 0.76, sill: 3.8, head: 4.98 },
              { x: at(6.1), w: 0.76, sill: 1.02, head: 2.2 },
              { x: at(7.1), w: 0.76, sill: 1.02, head: 2.2 },
            ]
        const outline: Vec2[] = [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [0, ridge - 0.04],
          [-w / 2, eaves],
        ]
        cut(
          k,
          outline,
          (north ? small : [...small, wide, door]).map((o) => ring(o)),
          wall
        )
        if (north) houseSash(k, small[0], wall, white, 0)
        else {
          for (const o of small) single(k, o, wall, o.sill > 3)
          paired(k, wide, wall)
          const floor = ground(door.x) + 0.05
          reveal(k, ring(door), 0, -0.16, wall)
          leaves(k, door.x, floor, 0.74, 2.53 - floor, -0.12, 1, '#7c8280', [[1.62, 2.3, true]])
          k.box(door.x, floor - 0.03, 0.02, 0.84, 0.1, 0.24, 'stone:#a8a296')
          k.sign(at(3.62), 1.72, 0.008, 0.16, 0.14, '40', 'transparent', '#33322f', 0, {
            border: false,
            pixelsPerMetre: 500,
          })
          // Patch of smooth render where a street plate used to be.
          k.box(at(1.1), 2.86, 0.003, 1.05, 0.2, 0.01, '#d9d3c2')
        }
        for (const s of both)
          rake(k, [0, ridge], [s * (w / 2 + 0.24), eaves - 0.08], 0.05, 0.05, 0.12, '#4a4848', -0.03)
        // White quoins mark the street corner of Clifton House.
        if (north)
          for (let i = 0; i < 9; i++) {
            const wide = i % 2 ? 0.24 : 0.4
            k.box(-w / 2 + wide / 2, 0.35 + i * 0.6, 0.012, wide, 0.32, 0.04, '#e9dfca')
          }
        if (north) downpipe(k, w / 2 - 0.3, eaves - 0.1, ground(w / 2 - 0.3) + 0.04)
      })
    return true
  },
}
export default model
