import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { block, onSide, rect } from '../judgeParts'
import {
  archDoor,
  elevation,
  felt,
  lead,
  merlons,
  polygon,
  prism,
  slate,
  spire,
  tile,
  wing,
  type Light,
  type Skin,
} from '../leysParts'
import type { Place } from '../placePainters'
import { like } from '../unionRoadParts'
import { rectory, school } from './plans/englishMartyrsCourt'

// The rectory of Our Lady and the English Martyrs, about 1890, Grade II: L-shaped, red brick in the
// Tudor style with stone dressings, battlements and decorative chimneys. Priests live here, so it has no
// name on the map. The front follows geograph.org.uk/photo/6462845 (28 October 2018), 5030164 (20
// February 2016) and 5322017 (26 October 2016).
// The old Roman Catholic school in Union Road, rebuilt in 1867 and 1868. Its street side is only seen
// from an angle, in geograph.org.uk/photo/4147340 (28 May 2014) and 5322016 (26 October 2016).
// Both are described in the New Town and Glisson Road appraisal of 2012.
//
// Measured: every roof from the Environment Agency 1 m height survey flown on 11 December 2019. The
// survey misses the slim bell turret of the school, so its height is scaled from the photographs.
// Estimated: the backs of both, the windows of the wing towards Union Road, and the windows, doors and
// present use of the school.

/** Metres along a wall between two map points, then out from it. */
const on =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, v: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [c, s] = [(X - x) / d, (Z - z) / d]
    return [x + u * c - v * s, z + u * s + v * c]
  }
type Frame = ReturnType<typeof on>
/** Corners of a box from its left and right end, back and front. */
const box = (at: Frame, [l, r]: Vec2, [b, f]: Vec2): [Vec2, Vec2, Vec2, Vec2] => [
  at(l, f),
  at(r, f),
  at(r, b),
  at(l, b),
]

const red = like('gault:#94614f'),
  buff = 'stock:#dccb9d',
  stone = 'stone:#dfd5c0'
const tudor: Skin = { wall: red, dress: stone, bands: [[4.1, 0.16]] }

/** Octagonal chimney of moulded brick on a square foot. */
function shaft(k: Kit, [x, z]: Vec2, low: number, top: number) {
  k.box(x, low + 0.7, z, 1.15, 1.6, 1.15, red)
  prism(k, polygon(x, z, 0.44), [low + 1.5, top - 0.5], red)
  for (const [y, r] of [
    [low + 1.6, 0.56],
    [top - 0.5, 0.58],
    [top - 0.25, 0.66],
  ])
    prism(k, polygon(x, z, r), [y, y + 0.25], red, red)
}

function drawRectory(k: Kit, site: Parameters<typeof wing>[1]) {
  const at = on([677.1, 619.1], [672.9, 611.7])
  const single = (xs: number[]): Light => ({ y: 5, h: 1.6, w: 0.72, at: xs, lights: 1, rise: 0.12 })
  const pair = (y: number, h: number, xs: number[]): Light => ({
    y,
    h,
    w: 1.45,
    at: xs,
    lights: 2,
    rails: [0.62],
  })
  // Tiled range behind a lower gallery, which carries the battlements
  wing(k, site, {
    at: box(at, [-23.9, 8.5], [-8.9, -3]),
    eaves: 8.1,
    ridge: 10.8,
    sides: [
      7.4,
      {},
      {
        rows: [
          { ...pair(1.3, 1.5, []), at: 7 },
          { ...single([]), at: 9 },
        ],
      },
      {},
    ],
    skin: tudor,
    roof: { finish: tile, cope: stone, over: 0.15, gutter: false },
  })
  const gallery = (l: number, r: number, low: Light[], high: Light[]) => {
    onSide(k, at(l, 0), at(r, 0), (w) => {
      elevation(k, [0, w], [-0.6, 4.1], low, tudor)
      elevation(k, [0, w], [4.1, 7.75], high, tudor)
      merlons(k, [0, w], 7.75, { wall: red, cap: stone, pitch: 1.25 })
      rect(k, 0, w, -0.6, 0.5, 0.05, stone)
    })
  }
  gallery(-14.9, -5.7, [pair(1.3, 1.5, [1.9, 4.8, 7.6])], [single([1.5, 3.8, 6, 8.1])])
  gallery(0, 5.2, [pair(1.3, 1.5, [2.3])], [single([1, 3.6])])
  gallery(5.2, 8.5, [pair(1.3, 1.7, [1.6])], [pair(5, 1.7, [1.6])])
  onSide(k, at(8.5, 0), at(8.5, -3), (w) => {
    elevation(k, [0, w], [-0.6, 7.75], [single([1.5])], tudor)
    merlons(k, [0, w], 7.75, { wall: red, cap: stone, pitch: 1.25 })
  })
  const flat = (l: number, r: number, b: number, f: number, y: number, finish: string) => {
    const [p, q, s, t] = box(at, [l, r], [b, f])
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [s[0], y, s[1]], finish)
    k.tri([p[0], y, p[1]], [s[0], y, s[1]], [t[0], y, t[1]], finish)
  }
  flat(-23.9, 8.5, -3, 0, 7.6, lead)

  // Entrance bay: stone windows on both floors, and a statue over the door
  onSide(k, at(-5.7, 2.2), at(0, 2.2), (w) => {
    const c = w / 2
    const wide = (y: number, h: number, out: number): Light => ({
      y,
      h,
      w: 1.75,
      at: [c - out, c + out],
      lights: 3,
      rails: [0.55],
    })
    elevation(k, [0, w], [-0.6, 4.1], [wide(1.1, 2.1, 1.6)], tudor)
    elevation(k, [0, w], [4.1, 8.1], [wide(4.95, 2.2, 1.05)], tudor)
    archDoor(k, c, 0.1, 1.15, 2.75, '#6a4128', stone)
    rect(k, c - 0.42, c + 0.42, 3.3, 4.9, 0.03, stone)
    k.box(c, 4.15, 0.16, 0.34, 1.15, 0.24, stone)
    k.box(c, 4.95, 0.2, 0.7, 0.28, 0.42, stone)
    merlons(k, [0, w], 8.1, { wall: red, cap: stone, pitch: 1.15 })
    rect(k, 0, w, -0.6, 0.5, 0.05, stone)
  })
  for (const [a, b] of [
    [at(-5.7, 0), at(-5.7, 2.2)],
    [at(0, 2.2), at(0, 0)],
  ])
    onSide(k, a, b, (w) => {
      elevation(k, [0, w], [-0.6, 8.1], [], tudor)
      merlons(k, [0, w], 8.1, { wall: red, cap: stone, pitch: 1.1 })
    })
  flat(-5.7, 0, 0, 2.2, 7.9, lead)

  // Wing towards the street, gabled at its end, and the low store in front of it
  const court: Light[] = [pair(1.3, 1.5, [2.2, 5.4, 8.6, 11.4]), single([1.4, 3.8, 6.4, 9, 11.4])]
  wing(k, site, {
    at: box(at, [-23.9, -16.8], [0, 15.5]),
    eaves: 7.7,
    ridge: 10.4,
    along: 1,
    sides: [
      { rows: [pair(4.9, 1.7, [3.5])] },
      { rows: court },
      null,
      { rows: [pair(1.3, 1.5, [3, 8, 13]), single([2, 5, 8, 11, 14])] },
    ],
    skin: tudor,
    roof: { finish: tile, cope: stone, over: 0.15 },
  })
  wing(k, site, {
    at: box(at, [-23.9, -16.8], [15.5, 20.4]),
    eaves: 3,
    parapet: 0.3,
    sides: [{}, {}, null, {}],
    skin: { ...tudor, bands: [] },
    roof: { finish: felt },
  })
  onSide(k, at(-16.8, 20.4), at(-16.8, 15.5), () => {
    block(k, [1.1, 3.5], [0.02, 2.3], [0, 0.06], '#2f4a3b', 'flrt')
  })

  // Stair turret in the corner
  const [x, z] = at(-15.9, 1.3)
  const ring = polygon(x, z, 1.95)
  ring.forEach((a, i) =>
    onSide(k, a, ring[(i + 1) % 8], (w) => {
      const slit = (y: number): Light => ({ y, h: 1.25, w: 0.5, at: [w / 2] })
      elevation(k, [0, w], [-0.6, 10.7], [slit(1.5), slit(5), slit(8.3)], { ...tudor, bands: [] })
      for (const y of [4.1, 7.8]) rect(k, 0, w, y, y + 0.18, 0.03, stone)
      merlons(k, [0, w], 10.7, { wall: red, cap: stone, pitch: 1.4 })
    })
  )
  prism(k, ring, [10.4, 10.5], red, lead)
  for (const [u, v] of [
    [-8.6, -5.9],
    [3.6, -5.9],
    [-20.4, 3.2],
    [-20.4, 11.5],
  ])
    shaft(k, at(u, v), 10, 14.3)
}

function drawSchool(k: Kit, site: Parameters<typeof wing>[1]) {
  const at = on([688.8, 673.5], [712.6, 660.4])
  const skin: Skin = { wall: buff, dress: stone, bands: [[1, 0.18]] }
  const roof = { finish: slate, cope: stone, over: 0.15, gutter: false as const, ridge: '#a8543f' }
  const lancets = (y: number, h: number, xs: number[], w = 1.5): Light => ({
    y,
    h,
    w,
    at: xs,
    lights: 2,
    rise: w * 0.55,
  })
  // Class room with its gable to the street
  wing(k, site, {
    at: box(at, [0, 7.7], [-8.1, 0]),
    eaves: 3.6,
    ridge: 6.4,
    along: 1,
    sides: [{ rows: [lancets(1.5, 2.1, [2.3, 5.4])] }, null, { rows: [lancets(1.5, 1.9, [3.8])] }, {}],
    skin,
    roof,
  })
  // Hall along the street
  wing(k, site, {
    at: box(at, [7.7, 22.2], [-7.7, 0]),
    eaves: 5,
    ridge: 8.9,
    sides: [
      { rows: [{ ...lancets(1.6, 2.6, [2.6, 5.4, 11.6]) }] },
      { rows: [lancets(3.15, 1.7, [2.6, 5.2])] },
      { rows: [lancets(1.6, 2.4, [11.6])] },
      3,
    ],
    skin,
    roof,
  })
  // Stone gable over the middle window, and the bell turret beside it
  onSide(k, at(7.7, 0), at(22.2, 0), () => {
    const c = 8.5
    k.at(c, 0, 0.12, 0, () => {
      rect(k, -1.5, 1.5, -0.5, 5.2, 0, buff)
      k.tri([-1.5, 5.2, 0], [1.5, 5.2, 0], [0, 8.2, 0], buff)
      for (const s of [-1, 1]) {
        k.box(s * 0.76, 6.78, -0.1, 0.24, 3.5, 0.5, stone, 0, 0, s * 0.464)
        k.box(s * 1.38, 2.3, 0.03, 0.26, 5.7, 0.1, stone)
      }
      archDoor(k, 0, 0.1, 1.3, 2.7, '#5b3a28', stone)
      rect(k, -0.32, 0.32, 4, 5.8, 0.02, 'glass:#3c4752')
      for (const y of [3.4, 5.1]) rect(k, -1.5, 1.5, y, y + 0.16, 0.025, stone)
    })
    k.at(1, 0, -0.35, 0, () => {
      k.box(0, 4.4, 0, 1.5, 10, 1.2, buff)
      for (const y of [5.2, 9.35]) k.box(0, y, 0, 1.8, 0.24, 1.5, stone)
      for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(s * 0.62, 10.4, t * 0.48, 0.28, 1.95, 0.28, stone)
      k.box(0, 10.4, 0, 0.5, 1.5, 0.4, 'metal:#4c4a40')
      k.box(0, 11.5, 0, 1.75, 0.5, 1.45, stone)
      const ring: Vec2[] = [
        [-0.75, 0.62],
        [0.75, 0.62],
        [0.75, -0.62],
        [-0.75, -0.62],
      ]
      spire(k, ring, [0, 0], 11.75, 13.3, stone)
    })
  })
  // Room behind, and the walled yard next to Wanstead House
  wing(k, site, {
    at: box(at, [8.6, 16], [-15.8, -7.7]),
    eaves: 4.8,
    ridge: 7.6,
    along: 1,
    sides: [null, { rows: [lancets(1.6, 2.2, [2.4, 5.6])] }, { rows: [lancets(1.6, 2.2, [3.7])] }, {}],
    skin,
    roof,
  })
  wing(k, site, {
    at: box(at, [22.2, 27.1], [-7.6, 0]),
    eaves: 2.6,
    parapet: 0.35,
    sides: [{}, {}, {}, null],
    skin: { ...skin, wall: 'stock:#a99a7c', bands: [] },
    roof: { finish: felt },
  })
}

export default { homes: { [rectory]: drawRectory, [school]: drawSchool } } satisfies Place
