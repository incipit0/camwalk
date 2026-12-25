import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  deck,
  flat,
  gutter,
  offset,
  pipe,
  plate,
  rect,
  sides,
  soffit,
  wall,
  type Opening,
} from '../regional/hillsVillas'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// St Paul's Church, Hills Road. Nave and tower of 1841 by Ambrose Poynter, chancel
// of 1864, transepts of 1893 and community rooms of 2012 to 2013.
// https://historicengland.org.uk/listing/the-list/list-entry/1349075
// Seen in photographs of 10 October 2025 by Hassocks5489 on Wikimedia Commons and in
// Geograph 7061638 and 7061630 (5 June 2021), 7646240 (3 March 2023) and 6046082
// (3 February 2019). Heights: Environment Agency 1 m lidar.
// https://commons.wikimedia.org/wiki/File:St_Paul%27s_Church,_Hills_Road,_Cambridge_(NHLE_Code_1349075)_(October_2025)_(1).jpg
// https://www.geograph.org.uk/photo/7061638
// The map leaves out both low additions. The size of the south one was measured, but no
// photograph shows it. Its look, the spacing of the aisle windows and the south side of
// the chancel are estimates.
const brick = 'brick:#cfc9ce',
  headers = 'brick:#94909f',
  fresh = 'brick:#e6c0c2',
  buff = 'stock:#fff6da',
  slate = 'slate:#d9d8d0',
  mossy = 'slate:#f2e9d6',
  lead = 'matte:#8a8f92',
  leaded = 'leaded:#4a5157',
  door = 'matte:#4b5160',
  black = 'matte:#1d1e22'
export const stone = 'portland:#e6dac4'

/** A pointed head from its right springing to its left one. A sharper head has a smaller number. */
export function head(x: number, spring: number, w: number, rise: number, n = 6, sharp = 1.15) {
  const half = (i: number): Vec2 => {
    const s = i / n
    return [(w / 2) * (1 - s * s), spring + (rise * Math.sin(sharp * s)) / Math.sin(sharp)]
  }
  const right = Array.from({ length: n + 1 }, (_, i) => half(i))
  const left = right.slice(0, -1).reverse()
  return [...right.map(([u, y]): Vec2 => [x + u, y]), ...left.map(([u, y]): Vec2 => [x - u, y])]
}
/** Outline of a pointed opening. X is the centre, Y the sill, and the height includes the rise. */
export const pointed = (
  x: number,
  y: number,
  w: number,
  h: number,
  rise = w * 0.42,
  sharp?: number
): Vec2[] => [[x - w / 2, y], [x + w / 2, y], ...head(x, y + h - rise, w, rise, 6, sharp)]
/** Flat band between two lines with the same number of points, the outer one first. */
export function band(k: Kit, outer: Vec2[], inner: Vec2[], z: number, finish: string, closed = false) {
  for (let i = closed ? 0 : 1; i < outer.length; i++) {
    const j = (i || outer.length) - 1
    const [a, b, c, d] = [outer[j], outer[i], inner[i], inner[j]].map(([x, y]): P3 => [x, y, z])
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
}
/** Dressed stone round an opening, flush with the wall. */
export const surround = (k: Kit, ring: Vec2[], width: number, finish = stone, z = 0.015) =>
  band(k, offset(ring, width), ring, z, finish, true)
/** Small pointed heads that close a row of lights. */
export function tracery(
  k: Kit,
  x: number,
  spring: number,
  w: number,
  lights: number,
  rise: number,
  z: number,
  t = 0.07
) {
  const size = w / lights
  for (let i = 0; i < lights; i++) {
    const at = x + (i + 0.5) * size - w / 2
    band(k, head(at, spring, size, rise, 4), head(at, spring, size - 2 * t, rise - t, 4), z, stone)
  }
}
/**
 * Lozenges of dark headers within the limits left, right, bottom and top. They stop
 * short of the openings.
 */
export function diaper(
  k: Kit,
  [l, r, b, t]: [number, number, number, number],
  [w, h]: Vec2,
  openings: Opening[],
  finish = headers,
  line = 0.1,
  inside: (x: number, y: number) => boolean = () => true
) {
  const boxes = openings.map(({ ring }) => {
    const [x, y] = [0, 1].map((axis) => ring.map((p) => p[axis]))
    return [Math.min(...x) - 0.3, Math.max(...x) + 0.3, Math.min(...y) - 0.3, Math.max(...y) + 0.3]
  })
  const clear = (x: number, y: number) =>
    x > l + line &&
    x < r - line &&
    inside(x, y) &&
    !boxes.some(([a, c, d, e]) => x > a && x < c && y > d && y < e)
  const step = h / 8,
    reach = ((t - b) / h) * w
  for (const s of [-1, 1])
    for (let c = s > 0 ? l - Math.ceil(reach / w) * w : l; c < (s > 0 ? r : r + reach + w); c += w) {
      const x = (y: number) => c + (s * (y - b) * w) / h
      let from: number | undefined
      for (let y = b; y <= t + step; y += step) {
        const open = y <= t && clear(x(y), y)
        if (open) from ??= y
        else if (from !== undefined) {
          const to = y - step,
            z = 0.012
          if (to > from + 0.15) {
            k.tri(
              [x(from) - line / 2, from, z],
              [x(from) + line / 2, from, z],
              [x(to) + line / 2, to, z],
              finish
            )
            k.tri([x(from) - line / 2, from, z], [x(to) + line / 2, to, z], [x(to) - line / 2, to, z], finish)
          }
          from = undefined
        }
      }
    }
}
/** Merlons and stone copings on the current wall, whose own top is at y. */
function battlements(k: Kit, w: number, y: number, n: number, high = 0.6, finish = brick) {
  const pitch = w / n,
    size = pitch * 0.58
  k.box(0, y + 0.02, -0.15, w, 0.06, 0.42, stone)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * pitch - w / 2
    k.box(x, y + 0.03 + high / 2, -0.15, size, high - 0.02, 0.3, finish)
    k.box(x, y + high + 0.05, -0.15, size + 0.1, 0.08, 0.42, stone)
  }
}
/** Corner strip with brick and stone in turn, like a ladder. The offsets move its teeth into the wall. */
function ladder(k: Kit, x: number, z: number, size: number, [from, to]: Vec2, [u, v]: Vec2 = [0, 0]) {
  k.box(x, (from + to) / 2, z, size, to - from, size, stone)
  const n = Math.round((to - from) / 0.84),
    pitch = (to - from) / n
  for (let i = 0; i < n; i++) {
    const y = from + (i + 0.27) * pitch
    k.box(x, y, z, size * 0.6, pitch * 0.42, size + 0.025, brick)
    // Only a strip at a corner shows its other sides.
    if (v) k.box(x, y, z, size + 0.025, pitch * 0.42, size * 0.6, brick)
    k.box(x + u * 0.1, y + pitch * 0.5, z + v * 0.1, size + 0.22, pitch * 0.5, size + 0.22, stone)
  }
}
/** Weathered stone cap where a buttress steps back. */
const cap = (k: Kit, x: number, y: number, z: number, size: number) => {
  k.box(x, y, z, size + 0.1, 0.14, size + 0.1, stone)
  k.box(x, y + 0.14, z, size - 0.06, 0.16, size - 0.06, stone)
}
/** A course of stone round a square. */
const course = (k: Kit, half: number, y: number, h = 0.2) => k.box(0, y, 0, 2 * half, h, 2 * half, stone)

/** Octagonal turret with chequered faces. U and V point away from the tower. */
function turret(k: Kit, u: number, v: number) {
  const r = 0.62,
    flatFace = r * Math.cos(Math.PI / 8)
  k.at(u * 2.98, 0, v * 2.98, 0, () => {
    k.cyl(0, 19.35, 0, r, r, 8.9, stone, 8, 0, Math.PI / 8)
    k.cyl(0, 23.75, 0, r + 0.1, r + 0.02, 0.2, stone, 8, 0, Math.PI / 8)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        inward = Math.sin(a) * u < 0.1 && Math.cos(a) * v < 0.1
      k.at(0, 0, 0, a, () => {
        for (let y = inward ? 21.9 + (i % 2) * 0.38 : 15.3 + (i % 2) * 0.38; y < 23.2; y += 0.76)
          flat(k, -0.15, 0.15, y, y + 0.36, flatFace + 0.012, brick)
        k.box(0, 24.18, flatFace - 0.07, 0.3, 0.64, 0.16, stone)
      })
    }
    k.cyl(0, 23.95, 0, r - 0.02, r - 0.02, 0.3, stone, 8, 0, Math.PI / 8)
  })
}

/** Square stone clock face of 1841 with gilt figures. */
function clock(k: Kit) {
  const gilt = 'metal:#c9a24e',
    y = 12.4
  k.box(0, y, 0.05, 2.36, 2.36, 0.12, stone)
  k.cyl(0, y, 0.125, 1.04, 1.04, 0.04, 'portland:#cfc3ab', 20, Math.PI / 2)
  k.cyl(0, y, 0.145, 0.98, 0.98, 0.04, 'matte:#626b84', 20, Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    for (const s of i % 3 ? [0] : [-0.055, 0.055]) {
      const x = 0.77 * Math.sin(a) + s * Math.cos(a),
        h = 0.77 * Math.cos(a) - s * Math.sin(a)
      k.box(x, y + h, 0.17, 0.05, 0.27, 0.012, gilt, 0, 0, -a)
    }
  }
  // Half past eleven, as in the photograph of the west face in October 2025.
  k.box(-0.13, y + 0.24, 0.185, 0.07, 0.55, 0.014, gilt, 0, 0, 0.5)
  k.box(0, y - 0.35, 0.2, 0.05, 0.86, 0.014, gilt)
  k.cyl(0, y, 0.19, 0.07, 0.07, 0.04, gilt, 10, Math.PI / 2)
}

/** Boarded door in a pointed stone frame. */
function boarded(k: Kit, x: number, y: number, w: number, h: number): Opening {
  for (let i = 1; i < 6; i++)
    flat(
      k,
      x + (i / 6 - 0.5) * w - 0.012,
      x + (i / 6 - 0.5) * w + 0.012,
      y,
      y + h * 0.86,
      -0.24,
      'matte:#33373f'
    )
  for (const v of [0.35, h * 0.62]) flat(k, x - w * 0.4, x + w * 0.4, y + v, y + v + 0.07, -0.235, black)
  return { ring: pointed(x, y, w, h, w * 0.38), glass: door, frame: stone, rim: 0.09, deep: 0.26 }
}
const leadedLight = (ring: Vec2[], lights: number, more: Partial<Opening> = {}): Opening => ({
  ring,
  glass: leaded,
  frame: stone,
  rim: 0.09,
  deep: 0.24,
  bar: 0.09,
  cols: Array.from({ length: lights - 1 }, (_, i) => (i + 1) / lights),
  lining: stone,
  ...more,
})

const foot = -0.55
function tower(k: Kit, grade: Along) {
  const low = 3.5,
    mid = 3.28,
    high = 3.06
  sides(k, [-low, low], [-low, low], (_, side) => {
    if (side === 'right') return
    const openings: Opening[] = []
    if (side === 'left') {
      const ring = pointed(0, 3, 2.5, 4.9, 1.2)
      openings.push(leadedLight(ring, 3, { rows: [0.5], deep: 0.36, rim: 0.12, bar: 0.1 }))
      surround(k, ring, 0.2)
      tracery(k, 0, 4.95, 2.3, 3, 0.42, -0.32)
      tracery(k, 0, 6.55, 2.3, 3, 0.5, -0.32)
      k.box(0, 2.6, 0.03, 5.9, 0.16, 0.16, stone)
      k.box(0, 1.9, 0.03, 1.7, 1, 0.07, stone)
      k.box(0, 1.9, 0.07, 1.5, 0.8, 0.02, 'portland:#fff4dd')
    }
    if (side === 'front') {
      const x = -0.75,
        y = grade(x),
        entry = boarded(k, x, y, 1.5, 2.6),
        light = rect(0.3, 7, 1, 1.5)
      openings.push(entry, leadedLight(light, 2))
      plate(k, rect(x, y, 2.2, 3.15), [entry.ring], 0.04, stone)
      k.box(x, y + 3.2, 0.07, 2.4, 0.13, 0.2, stone)
      for (const s of [-1, 1]) k.box(x + s * 1.15, y + 3.03, 0.09, 0.2, 0.26, 0.16, stone)
      k.box(x, y - 0.03, 0.32, 2.1, 0.16, 0.6, stone)
      surround(k, light, 0.16)
      tracery(k, 0.3, 8.05, 0.82, 2, 0.26, -0.2, 0.05)
      for (const s of [-1, 1]) {
        k.box(x + s * 1.35, y + 2.5, 0.16, 0.07, 0.06, 0.3, black)
        k.box(x + s * 1.35, y + 2.32, 0.28, 0.17, 0.3, 0.17, '#d9d5c2')
      }
    }
    if (side === 'back') {
      const light = rect(-0.3, 7, 1, 1.5)
      openings.push(leadedLight(light, 2))
      surround(k, light, 0.16)
    }
    wall(k, [-low, low, foot, 9.3], brick, openings)
    for (const [a, b] of side === 'front'
      ? [
          [-3, -1.9],
          [0.4, 1.36],
        ]
      : [[-3, 3]]) {
      k.box((a + b) / 2, 0.2, 0.06, b - a, 1.5, 0.12, brick)
      k.box((a + b) / 2, 0.98, 0.07, b - a, 0.13, 0.18, stone)
    }
  })
  for (const [u, v] of [
    [-1, 1],
    [-1, -1],
  ]) {
    ladder(k, u * 3.42, v * 3.42, 0.98, [foot, 5.9], [-u, -v])
    cap(k, u * 3.42, 5.97, v * 3.42, 0.98)
    ladder(k, u * 3.36, v * 3.36, 0.84, [6.2, 9.2], [-u, -v])
  }
  course(k, low + 0.1, 9.3)
  sides(k, [-mid, mid], [-mid, mid], (_, side) => {
    wall(k, [-mid, mid, side === 'right' ? 10.6 : 9.3, 15], brick)
    if (side !== 'right') clock(k)
  })
  for (const [u, v] of corners) {
    ladder(k, u * 3.13, v * 3.13, 0.76, [u > 0 ? 10.4 : 9.4, 14.9], [-u, -v])
    if (u < 0) cap(k, u * 3.36, 9.42, v * 3.36, 0.84)
  }
  course(k, mid + 0.1, 15)
  sides(k, [-high, high], [-high, high], () => {
    const ring = pointed(0, 16, 2.2, 3.8, 1.05)
    wall(k, [-high, high, 15, 21.3], brick, [
      {
        ring,
        glass: black,
        frame: stone,
        rim: 0.12,
        deep: 0.42,
        cols: [1 / 3, 2 / 3],
        bar: 0.12,
        lining: stone,
      },
    ])
    surround(k, ring, 0.17)
    const crown = head(0, 18.75, 2.62, 1.26)
    band(k, crown, head(0, 18.75, 2.42, 1.12), 0.05, 'portland:#d9ceb8')
    tracery(k, 0, 18.5, 1.98, 3, 0.4, -0.38, 0.06)
    for (let y = 16.2; y < 19.5; y += 0.27) {
      const up = Math.max(0, y - 18.75) / 1.05,
        half = 1.02 * (1 - (Math.asin(Math.min(1, up * Math.sin(1.15))) / 1.15) ** 2)
      sheet(
        k,
        [
          [-half, y, -0.25],
          [half, y, -0.25],
          [half, y + 0.2, -0.4],
          [-half, y + 0.2, -0.4],
        ],
        'matte:#2c2d33'
      )
    }
    diaper(k, [-2.35, 2.35, 15.3, 20.7], [0.94, 1.2], [{ ring }])
    k.box(0, 21, 0.04, 5, 0.18, 0.14, stone)
    for (const s of [-1, 1])
      for (let y = 15.45; y < 20.7; y += 0.76)
        flat(k, ...((s > 0 ? [2.22, 2.5] : [-2.5, -2.22]) as Vec2), y, y + 0.38, 0.012, stone)
    battlements(k, 4.8, 21.3, 5)
  })
  for (const [u, v] of corners) turret(k, u, v)
  deck(k, rect(0, -3, 6, 6), 20.9, lead)
}
const corners: Vec2[] = [
  [-1, 1],
  [1, 1],
  [-1, -1],
  [1, -1],
]

// The plan is symmetrical about this line. X runs east from the west wall of the south aisle.
const middle = -8.65
type Along = (x: number) => number
/** A long wall that faces south for a positive side, else north. */
function flank(k: Kit, [a, b]: Vec2, out: number, s: number, paint: (at: Along, w: number) => void) {
  const m = (a + b) / 2
  k.at(m, 0, middle + s * out, s > 0 ? 0 : Math.PI, () => paint((x) => (x - m) * s, b - a))
}
/** Roof plane that rises from the lower pair of distance and height to the upper one. */
function slope(k: Kit, [a, b]: Vec2, low: Vec2, high: Vec2, s: number, finish: string, centre = middle) {
  const p = (x: number, [out, y]: Vec2): P3 => [x, y, centre + s * out]
  const face = [p(a, low), p(b, low), p(b, high), p(a, high)]
  sheet(k, s > 0 ? face : [face[1], face[0], face[3], face[2]], finish)
}

function nave(k: Kit, grade: Along) {
  for (const s of [1, -1]) {
    // Aisle with battlements in front of a lean-to roof
    flank(k, [0, 13.14], 8.65, s, (at) => {
      const windows = [2.5, 6.6, 10.6].map((x) => leadedLight(rect(at(x), 3.1, 1.6, 2), 2))
      wall(k, [-6.57, 6.57, foot, 7], brick, windows)
      for (const { ring } of windows) surround(k, ring, 0.17)
      for (const x of [2.5, 6.6, 10.6]) tracery(k, at(x), 4.62, 1.42, 2, 0.34, -0.2, 0.06)
      diaper(k, [-6.2, 6.2, 1.2, 6.2], [0.9, 1.1], windows)
      k.box(0, 0.7, 0.05, 13.1, 0.12, 0.16, stone)
      k.box(0, 6.42, 0.04, 13.1, 0.15, 0.14, stone)
      battlements(k, 13.14, 7, 10, 0.5)
      for (const x of [4.6, 8.6]) ladder(k, at(x), 0.05, 0.42, [foot, 5.2])
      pipe(k, at(12.8), foot, 6.6)
    })
    slope(k, [0.25, 21.6], [8.4, 6.85], [4.35, 8.6], s, slate)
    // The west end follows the lean-to and meets the tower.
    k.at(0, 0, middle + s * 6.42, -Math.PI / 2, () => {
      const out = s * 2.23,
        outline: Vec2[] = [
          [-2.23, foot],
          [2.23, foot],
          [2.23, s > 0 ? 7.05 : 8.7],
          [-2.23, s > 0 ? 8.7 : 7.05],
        ]
      const x = s * 0.35,
        y = grade(x),
        entry = boarded(k, x, y, 1.05, 2.25),
        light = leadedLight(rect(x, 4.1, 1.2, 1.5), 2)
      wall(k, outline, brick, [entry, light])
      surround(k, entry.ring, 0.16)
      surround(k, light.ring, 0.15)
      tracery(k, x, 5.2, 1, 2, 0.28, -0.2, 0.05)
      diaper(k, [-2.1, 2.1, 2.7, 6.8], [0.84, 1.1], [entry, light])
      const pitch = Math.atan2(1.65, 4.46)
      k.box(0, 7.92, -0.12, 4.75, 0.12, 0.44, stone, 0, 0, -s * pitch)
      ladder(k, out, 0.02, 0.6, [foot, 6.3])
      cap(k, out, 6.35, 0.02, 0.6)
      k.box(x - s * 1.25, y + 1.5, 0.05, 0.42, 0.3, 0.05, 'enamel:#2f58a6')
      if (s > 0) k.box(x + 1.1, y + 1.45, 0.09, 0.34, 0.42, 0.18, 'enamel:#e2c21f')
    })
    // Clerestory
    flank(k, [2, 21.9], 4.3, s, (at) => {
      const windows = Array.from({ length: 7 }, (_, i) =>
        leadedLight(rect(at(3.9 + i * 2.7), 9.2, 1.3, 1.2), 2)
      )
      wall(k, [-9.95, 9.95, 8.3, 10.9], brick, windows)
      for (const { ring } of windows) surround(k, ring, 0.15)
      k.box(0, 10.72, 0.04, 19.9, 0.13, 0.14, stone)
      battlements(k, 19.9, 10.9, 14, 0.58)
      pipe(k, at(21.3), 8.6, 10.7)
    })
    slope(k, [2.1, 21.7], [4.2, 10.75], [0, 12.65], s, lead)
  }
  // Stub of the clerestory beside the tower
  k.at(2, 0, middle, -Math.PI / 2, () => {
    flat(k, -4.3, 4.3, 8.4, 11.3, 0, brick)
  })
  // Crow-stepped gable over the chancel roof
  const steps = 6,
    size = 3.75 / steps,
    rise = 0.33,
    right = Array.from({ length: steps }, (_, i): Vec2[] => [
      [4.3 - i * size, 11.15 + i * rise],
      [4.3 - (i + 1) * size, 11.15 + i * rise],
    ]).flat(),
    top = 11.15 + steps * rise
  const outline: Vec2[] = [
    [-4.3, 8.4],
    [4.3, 8.4],
    ...right,
    [0.55, top],
    [-0.55, top],
    ...right.map(([x, y]): Vec2 => [-x, y]).reverse(),
  ]
  for (const side of [1, -1])
    k.at(side > 0 ? 21.95 : 21.6, 0, middle, (side * Math.PI) / 2, () => {
      const slit = leadedLight(pointed(0, 11.1, 0.4, 1.4, 0.3), 1)
      wall(
        k,
        side > 0 ? outline : [[-4.2, 10.7], [4.2, 10.7], ...outline.slice(2)],
        brick,
        side > 0 ? [slit] : []
      )
      if (side > 0) surround(k, slit.ring, 0.14)
    })
  k.at(21.78, 0, middle, Math.PI / 2, () => {
    k.box(0, top + 0.03, 0, 1.2, 0.09, 0.5, stone)
    for (const s of [-1, 1]) {
      for (let i = 0; i < steps; i++)
        k.box(s * (4.3 - (i + 0.5) * size), 11.18 + i * rise, 0, size + 0.05, 0.09, 0.5, stone)
      k.box(s * 4.15, 9.9, 0.05, 0.5, 2.7, 0.36, stone)
    }
  })
}

/** Three tall lights with a transom and a cusped head above and below it. */
function tallWindow(k: Kit, x: number, w = 1.9): Opening {
  const o = leadedLight(rect(x, 2.2, w, 4), 3, { rows: [0.5], deep: 0.32, bar: 0.1, glass: 'leaded:#3b4148' })
  surround(k, o.ring, 0.18)
  tracery(k, x, 3.7, w - 0.18, 3, 0.36, -0.28, 0.06)
  tracery(k, x, 5.55, w - 0.18, 3, 0.4, -0.28, 0.06)
  return o
}
function transepts(k: Kit) {
  for (const s of [1, -1]) {
    const out = s > 0 ? 13.91 : 12.79
    flank(k, [13.14, 21.48], out, s, (_, w) => {
      const windows = [-1.75, 1.75].map((x) => tallWindow(k, x))
      wall(k, [-w / 2, w / 2, foot, 7.6], brick, windows)
      diaper(k, [-3.6, 3.6, 1.1, 6.4], [0.9, 1.1], windows)
      ladder(k, 0, 0.02, 0.44, [foot, 5.9])
      cap(k, 0, 5.95, 0.02, 0.44)
      for (const x of [-1, 1]) {
        ladder(k, x * (w / 2 - 0.25), 0, 0.72, [foot, 5.9], [-x, 0])
        cap(k, x * (w / 2 - 0.25), 5.97, 0, 0.72)
        k.box(x * (w / 2 - 0.12), 7.15, -0.1, 0.42, 1.1, 0.3, stone)
      }
      k.box(0, 0.85, 0.05, w, 0.13, 0.18, stone)
      k.box(0, 6.5, 0.05, w, 0.16, 0.16, stone)
      battlements(k, w, 7.6, 6)
    })
    for (const side of [-1, 1]) {
      // The east side runs on above the chancel roof.
      const from = side > 0 ? 7 : 8.65,
        w = out - from
      k.at(side > 0 ? 21.48 : 13.14, 0, middle + (s * (out + from)) / 2, (side * Math.PI) / 2, () => {
        wall(k, [-w / 2, w / 2, foot, 7.6], brick)
        diaper(k, [-w / 2 + 0.3, w / 2 - 0.5, 1.1, 6.4], [0.9, 1.1], [])
        k.box(0, 6.5, 0.05, w, 0.16, 0.16, stone)
        battlements(k, w, 7.6, side > 0 ? 5 : 4)
      })
    }
    deck(k, rect(17.3, s > 0 ? middle + 7.5 : middle - out + 0.2, 8.1, out - 7.7), 7.35, lead)
  }
}

function chancel(k: Kit) {
  const end = 32.57,
    half = 8.7,
    centre = -8.38,
    eaves = 6.7,
    ridge = 10.8
  for (const s of [1, -1]) {
    const m = (21.48 + end) / 2
    k.at(m, 0, centre + s * half, s > 0 ? 0 : Math.PI, () => {
      const windows = [-3.4, 0, 3.4].map((x) =>
        leadedLight(pointed(x, s > 0 ? 2.6 : 4, 1.7, s > 0 ? 3.5 : 2.1, 0.75), 3, { deep: 0.28 })
      )
      const w = end - 21.48
      wall(k, [-w / 2, w / 2, foot, eaves], brick, windows)
      for (const { ring } of windows) {
        surround(k, ring, 0.17)
        tracery(k, (ring[0][0] + ring[1][0]) / 2, 5.25, 1.52, 3, 0.3, -0.24, 0.05)
      }
      for (const x of [-1.7, 1.7]) {
        ladder(k, x, 0.1, 0.5, [foot, 5.4])
        cap(k, x, 5.45, 0.1, 0.5)
      }
      k.box(0, eaves - 0.12, 0.2, w, 0.12, 0.13, gutter)
    })
    slope(k, [21.4, end - 0.25], [half + 0.28, eaves - 0.13], [0, ridge], s, mossy, centre)
  }
  k.rod(21.9, ridge + 0.03, centre, end - 0.3, ridge + 0.03, centre, 0.11, 'slate:#c9b7a4', 6)
  k.at(end, 0, centre, Math.PI / 2, () => {
    const east = leadedLight(pointed(0, 2.6, 3.6, 5.6, 1.75), 5, {
      deep: 0.4,
      rim: 0.13,
      bar: 0.1,
      rows: [0.42],
    })
    const slits = [-5.1, 5.1].map((x) => leadedLight(pointed(x, 2.8, 0.5, 4.2, 0.35), 1, { rows: [0.5] }))
    const low = 7,
      high = 11.1
    wall(
      k,
      [
        [-half, foot],
        [half, foot],
        [half, low],
        [0, high],
        [-half, low],
      ],
      brick,
      [east, ...slits]
    )
    for (const { ring } of [east, ...slits]) surround(k, ring, 0.2)
    tracery(k, 0, 4.5, 3.36, 5, 0.42, -0.36, 0.06)
    tracery(k, 0, 6.45, 3.36, 5, 0.5, -0.36, 0.06)
    diaper(
      k,
      [-8, 8, 1, 9.6],
      [0.9, 1.1],
      [east, ...slits],
      headers,
      0.1,
      (x, y) => y < 10.2 - Math.abs(x) * 0.47
    )
    const pitch = Math.atan2(high - low, half),
      run = Math.hypot(high - low, half)
    for (const s of [-1, 1]) {
      k.box((s * half) / 2, (low + high) / 2 + 0.05, -0.15, run + 0.05, 0.12, 0.5, stone, 0, 0, -s * pitch)
      const x = s * 7.5
      ladder(k, x, 0.05, 0.78, [foot, 7.3])
      k.box(x, 8, 0.05, 0.72, 1.2, 0.72, stone)
      k.box(x, 8.62, 0.05, 0.92, 0.14, 0.92, stone)
      k.box(x, 8.75, 0.05, 0.6, 0.14, 0.6, stone)
    }
    k.box(0, high + 0.2, -0.12, 0.5, 0.4, 0.44, stone)
    k.box(0, high + 1.05, -0.12, 0.16, 1.4, 0.16, stone)
    k.box(0, high + 1.3, -0.12, 0.76, 0.17, 0.15, stone)
    for (const s of [-1, 1]) k.box(s * 0.36, high + 1.3, -0.12, 0.12, 0.28, 0.17, stone)
    k.box(0, high + 1.72, -0.12, 0.28, 0.12, 0.17, stone)
    k.box(0, 1, 0.05, 2 * half, 0.13, 0.18, stone)
  })
}

/** Alternate long and short bricks at a corner of the current wall. The sign points to the wall. */
export function quoins(
  k: Kit,
  x: number,
  s: number,
  [from, to]: Vec2,
  finish: string,
  [long, short]: Vec2 = [0.36, 0.24]
) {
  for (let y = from, i = 0; y < to - 0.05; y += 0.3, i++) {
    const w = s * (i % 2 ? short : long)
    flat(k, Math.min(x, x + w), Math.max(x, x + w), y, Math.min(to, y + 0.3), 0.013, finish)
  }
}

/** Community rooms on the north side: a flint range, the glazed entrance and a brick box. */
function rooms(k: Kit, grade: Along) {
  const front = -20.88
  k.at(27, 0, front, Math.PI, () => {
    const lights = [1, 2.55, 4.1].map(
      (x): Opening => ({
        ring: pointed(x, 1.1, 0.5, 1.4, 0.4, 0.95),
        glass: 'leaded:#565c60',
        frame: 'stone:#ffe0b4',
        lining: 'stone:#ffe0b4',
        rim: 0.05,
        deep: 0.2,
      })
    )
    wall(k, [-0.35, 5.45, foot, 3.05], 'flint:#e0dacb', lights)
    for (const { ring } of lights) {
      const x = (ring[0][0] + ring[1][0]) / 2
      plate(k, rect(x, 0.98, 0.82, 1.84), [ring], 0.03, 'stone:#ffe0b4')
      tracery(k, x, 2.02, 0.42, 1, 0.3, -0.16, 0.05)
    }
    // Buff brick piers and plinth
    for (const [a, b] of [
      [-0.35, 0.1],
      [5, 5.45],
    ])
      k.box((a + b) / 2, 1.25, 0.02, b - a, 3.6, 0.08, buff)
    k.box(2.55, 0, 0.03, 5.8, 1.1, 0.1, buff)
    flat(k, -0.35, 5.45, 3.05, 3.4, 0.02, brick)
    k.box(2.55, 3.06, 0.05, 5.84, 0.1, 0.12, 'stone:#b7ab9c')
    k.at(2.55, 0, 0.02, 0, () => battlements(k, 5.8, 3.4, 6, 0.42))
    // Entrance
    const y = grade(-1.1)
    k.box(-1.1, y - 0.1, -0.5, 1.5, 0.2, 1.1, 'pavement:#d8d4ca')
    flat(k, -1.85, -0.35, 2.85, 3.85, -0.12, fresh)
    soffit(k, -1.85, -0.35, -1, -0.12, 2.85, '#d5d0c4')
    flat(k, -1.85, -0.35, y, 2.85, -0.98, 'glass:#39464c')
    for (const x of [-1.8, -1.32, -0.4]) k.box(x, (y + 2.85) / 2, -0.93, 0.07, 2.85 - y, 0.08, black)
    for (const v of [y + 0.1, y + 2.15, 2.8]) k.box(-1.1, v, -0.93, 1.5, 0.09, 0.08, black)
    k.rod(-1.2, y + 0.75, -0.84, -1.2, y + 1.65, -0.84, 0.018, 'metal:#c5c9c9', 6)
    // The brick box
    wall(k, [-5.45, -1.85, foot, 3.85], fresh)
    for (const s of [-1, 1]) quoins(k, s < 0 ? -5.45 : -1.85, -s, [-0.5, 3.1], buff)
    k.box(-3.65, 3.12, 0.02, 3.62, 0.09, 0.06, 'stone:#a39a8e')
    k.box(-3.6, 3.88, -0.13, 3.8, 0.08, 0.36, 'stone:#b7ab9c')
    k.box(-1.1, 3.88, -0.25, 1.5, 0.07, 0.34, 'stone:#b7ab9c')
    for (const [x, yaw] of [
      [-1.85, Math.PI / 2],
      [-0.35, -Math.PI / 2],
    ])
      k.at(x, 0, -0.5, yaw, () => flat(k, -0.5, 0.5, y, 3.6, 0.001, yaw > 0 ? fresh : buff))
  })
  k.at(32.45, 0, (front - 17.1) / 2, Math.PI / 2, () => {
    const w = 3.78
    wall(k, [-w / 2, w / 2, foot, 3.85], fresh)
    quoins(k, w / 2, -1, [-0.5, 3.1], buff)
    k.box(0, 3.12, 0.02, w, 0.09, 0.06, 'stone:#a39a8e')
    k.box(0, 3.88, -0.13, w, 0.08, 0.36, 'stone:#b7ab9c')
    for (const x of [-1.6, 0.9]) pipe(k, x, -0.4, 3.1)
  })
  deck(k, rect(27, front + 0.1, 10.8, 3.7), 3.4, 'matte:#6f716f')
}

/** Low addition towards the walk. */
function hall(k: Kit, grade: Along) {
  sides(k, [4.2, 13.14], [0, 9.2], (w, side) => {
    if (side === 'back') return
    const openings: Opening[] = [],
      frame = { frame: stone, lining: stone, glass: 'glass:#3d4a52', rim: 0.08, deep: 0.18 }
    if (side === 'front') {
      const y = grade(0)
      openings.push(
        {
          ring: rect(0, y, 1.8, 2.2 - y),
          glass: 'glass:#3d4a52',
          frame: black,
          rim: 0.08,
          cols: [0.5],
          bar: 0.12,
          deep: 0.2,
        },
        { ring: rect(-2.9, 0.95, 1.3, 1.3), cols: [0.5], bar: 0.07, ...frame },
        { ring: rect(2.9, 0.95, 1.3, 1.3), cols: [0.5], bar: 0.07, ...frame }
      )
      for (const { ring } of openings.slice(1)) surround(k, ring, 0.14)
      k.box(0, y - 0.04, 0.3, 2.1, 0.12, 0.6, stone)
    }
    if (side === 'left') openings.push({ ring: rect(1, 0.95, 1.3, 1.3), cols: [0.5], bar: 0.07, ...frame })
    // The transept covers the rest of the east side.
    const end = side === 'right' ? w / 2 - 5.24 : w / 2
    wall(k, [-w / 2, end, foot, 3.1], brick, openings)
    k.box((end - w / 2) / 2, 3.12, -0.12, end + w / 2 + 0.1, 0.1, 0.4, stone)
    // The string course stops at the doors.
    const runs: Vec2[] =
      side === 'front'
        ? [
            [-w / 2, -0.9],
            [0.9, w / 2],
          ]
        : [[-w / 2, end]]
    for (const [l, r] of runs) k.box((l + r) / 2, 0.5, 0.03, r - l, 0.1, 0.1, stone)
  })
  deck(k, rect(8.67, 0.05, 8.8, 9.05), 2.95, 'matte:#6f716f')
}

const model: BuildingDetail = {
  id: 'w40964578',
  name: 'St Paul’s Church',
  aliases: ['St Paul’s Centre'],
  view: [795.3, 728, 801.6, 719, 10],
  wall: brick,
  eaves: 7,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 16) return false
    const level = foundationLevel(site)
    k.at(808, 0, 725.4, 0.5352, () => {
      // Ground just outside the current wall, above the floor of the church
      const grade: Along = (x) => (k.scope === 'building' ? 0 : k.ground(x, 0.4) - level)
      nave(k, grade)
      transepts(k)
      chancel(k)
      rooms(k, grade)
      hall(k, grade)
      k.at(-1.36, 0, -8.215, 0, () => tower(k, grade))
    })
    return true
  },
}
export default model
