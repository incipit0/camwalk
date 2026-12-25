import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { plane } from '../regional/conduitShell'
import { coat, panel } from '../regional/homeFinish'
import { inHouse, plate } from '../regional/ladyMargaretParts'
import { threshold, walls, type P3 } from '../regional/placeParts'
import { dormer } from '../regional/storeysWayParts'
import type { BuildingDetail } from './types'

// The New Building of Lucy Cavendish College, R H Partnership, 2022: a long
// three-storey wing with a café on the garden, and a four-storey wing across
// its east end. Red brick, tile hanging, bronze dormers and oak slats follow
// the architects' photographs. Reference only:
//   https://www.rhpartnership.co.uk/projects/lucy-cavendish-college/
// The 2019 height survey is older than the building. Its heights are counted
// in storeys from the photographs. See tools/buildings/sites/w1302867822.json.
const eaves = 6.4,
  low = 10,
  high = 12.6,
  steep = 1.75
const brick = coat('brick:#94604c'),
  hung = coat('tile:#8f5544'),
  roof = coat('plain:#7c4b3a').tint,
  bronze = '#5b463e',
  dark = '#37302d',
  oak = '#b78d51',
  glass = 'glass:#3d4a55',
  flat = 'matte:#6d6a66'

/** Glass between fixed oak panels and slats, in a bronze frame. */
function slatted(k: Kit, x: number, y: number, w: number, h: number) {
  const strip = (l: number, r: number, z: number, tint: string) => {
    k.tri([x + l, y, z], [x + r, y, z], [x + r, y + h, z], tint)
    k.tri([x + l, y, z], [x + r, y + h, z], [x + l, y + h, z], tint)
  }
  k.box(x, y + h / 2, 0.02, w + 0.16, h + 0.16, 0.12, dark)
  strip(-w / 2, w / 2, 0.082, glass)
  if (w < 1.2) return strip(-w / 2, -w / 2 + 0.36 * w, 0.086, oak)
  const wide = Math.min(1.7, w * 0.5),
    n = 4
  strip(-0.2, 0.2, 0.09, oak)
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const at = s * (0.26 + ((wide / 2 - 0.26) * (i + 0.5)) / n)
      strip(at - 0.025, at + 0.025, 0.088, oak)
    }
  for (const s of [-1, 1]) strip((s * wide) / 2 - 0.03, (s * wide) / 2 + 0.03, 0.092, dark)
}
/** Tile hanging just proud of the brick. */
const tiled = (k: Kit, l: number, r: number, y0: number, y1: number) => {
  panel(k, l, r, y0, y1, 0.1, hung)
  k.box((l + r) / 2, y0 - 0.03, 0.05, r - l, 0.08, 0.14, dark)
}
const box = (k: Kit, x: number, wide: number) =>
  dormer(
    k,
    { w: wide, low: eaves + 0.5, top: 9, pitch: steep, side: 'matte:' + bronze, roof: flat, over: 0.12 },
    () => slatted(k, 0, eaves + 0.72, wide - 0.5, 1.75)
  )
const setBack = -0.5 / steep
const dormers = (k: Kit, at: number[], wide = 3.5) => {
  for (const x of at) k.at(x, 0, setBack, 0, () => box(k, x, wide))
}

type Face = { w: number; foot: (x: number) => number }
type Side = {
  /** Outline of the wall top from left to right: part of the width, then height. */
  top?: Vec2[]
  tile?: true
  draw?: (k: Kit, f: Face) => void
}
const storeys = [0.75, 3.75, 6.95, 10]
/** One window in the same place on each storey. */
const column = (k: Kit, x: number, w: number, from = 0, to = 3) => {
  for (let i = from; i <= to; i++) slatted(k, x, storeys[i], w, 1.75)
}
const sides: Record<number, Side> = {
  0: {
    tile: true,
    top: [
      [0, low],
      [0.55, low],
      [1, eaves],
    ],
    draw: (k) => column(k, -0.4, 1.7, 0, 2),
  },
  // Garden front, with the doors of the café at its west end
  1: {
    draw(k, { w, foot }) {
      const x = (at: number) => at - w / 2
      tiled(k, -w / 2, w / 2, 3.35, 6.2)
      for (const at of [2.8, 6.6, 10.4]) {
        const y = foot(x(at))
        k.box(x(at), y + 1.4, 0.02, 2.9, 2.8, 0.12, dark)
        for (let i = 0; i < 3; i++) k.box(x(at) - 0.93 + i * 0.93, y + 1.42, 0.07, 0.82, 2.5, 0.04, glass)
      }
      const y = foot(x(15))
      k.box(x(15), y + 1.35, 0.04, 2.5, 2.7, 0.14, oak)
      for (let i = 1; i < 10; i++) k.box(x(15) - 1.25 + i * 0.25, y + 1.35, 0.115, 0.02, 2.6, 0.01, '#8d6a3a')
      for (const at of [19.4, 23.2, 27, 30.8]) slatted(k, x(at), 0.75, 1.5, 1.75)
      for (let i = 0; i < 5; i++) {
        k.at(0, 0, 0.1, 0, () => slatted(k, x(3.4 + i * 6.8), 3.9, 3.2, 1.7))
        if (i < 4) k.at(0, 0, 0.1, 0, () => slatted(k, x(6.8 + i * 6.8), 3.9, 1.1, 1.7))
      }
      dormers(
        k,
        Array.from({ length: 5 }, (_, i) => x(3.4 + i * 6.8))
      )
    },
  },
  3: { draw: (k) => column(k, 0, 1.6, 0, 1) },
  4: {
    top: [
      [0, high],
      [1, high],
    ],
    draw(k, { w }) {
      column(k, -w * 0.2, 3)
      column(k, w * 0.27, 1.5)
    },
  },
  5: {
    tile: true,
    top: [
      [0, high],
      [1, high],
    ],
    draw: (k) => column(k, 0, 1.8),
  },
  6: {
    tile: true,
    top: [
      [0, high],
      [1, high],
    ],
  },
  7: {
    tile: true,
    top: [
      [0, high],
      [0.39, high],
      [1, eaves],
    ],
    draw(k) {
      column(k, -0.9, 1.7)
      column(k, 1.9, 1.3, 0, 1)
    },
  },
  8: {
    draw(k, { w }) {
      const at = Array.from({ length: 6 }, (_, i) => 3 + i * 6 - w / 2)
      for (const x of at) column(k, x, 2.9, 0, 1)
      dormers(k, at)
      // Two panels of projecting headers
      for (const x of [w / 2 - 6, 0 - 6])
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 9; j++)
            k.box(x - 0.75 + i * 0.3 + (j % 2) * 0.15, 3.2 + j * 0.225, 0.02, 0.105, 0.07, 0.07, brick.tint)
    },
  },
  9: {
    tile: true,
    top: [
      [0, eaves],
      [0.34, high],
      [1, high],
    ],
    draw(k, { w }) {
      const l = -w / 2
      // The corner room stands out on the first floor.
      k.box(l + 1.75, 4.6, 0.3, 3.5, 3, 0.6, hung.tint)
      k.at(0, 0, 0.6, 0, () => slatted(k, l + 1.9, 3.85, 2.8, 1.75))
      slatted(k, l + 1.7, 0.75, 2.8, 1.75)
      slatted(k, 1.2, 0.75, 1.6, 1.75)
      slatted(k, 1.2, 3.75, 1.6, 1.75)
      slatted(k, 0.2, 6.95, 1.6, 1.75)
      slatted(k, 3.2, 6.95, 1.4, 1.75)
      slatted(k, 1.2, 10, 1.4, 1.75)
      k.box(0.6, high + 0.7, -0.75, 2.6, 1.5, 1.4, bronze)
    },
  },
  10: {
    top: [
      [0, high],
      [1, high],
    ],
  },
  11: {
    top: [
      [0, high],
      [1, high],
    ],
  },
  12: {
    top: [
      [0, high],
      [1, high],
    ],
    draw: (k) => column(k, 0, 2),
  },
  // Entrance front beside Warburton Hall
  13: {
    draw(k, { w, foot }) {
      const x = (at: number) => at - w / 2
      tiled(k, x(0.05), x(12.9), 3.35, 6.2)
      k.at(0, 0, 0.1, 0, () => {
        slatted(k, x(3.3), 3.9, 3.2, 1.7)
        slatted(k, x(9.3), 3.9, 3.3, 1.7)
      })
      slatted(k, x(15.7), 3.9, 1.5, 1.7)
      slatted(k, x(20.6), 3.9, 1.5, 1.7)
      slatted(k, x(1.9), 0.75, 1.8, 1.75)
      slatted(k, x(4.7), 0.6, 1.4, 1.9)
      slatted(k, x(14.4), 0.75, 0.8, 1.75)
      slatted(k, x(18.6), 0.75, 1.5, 1.75)
      const at = x(10.65),
        y = foot(at)
      k.box(at, y + 1.38, 0.03, 4.4, 2.76, 0.12, oak)
      for (let i = 1; i < 18; i++) k.box(at - 2.2 + i * 0.245, y + 1.38, 0.095, 0.02, 2.7, 0.01, '#8d6a3a')
      k.box(at, y + 1.3, 0.09, 1.9, 2.6, 0.08, dark)
      for (const s of [-1, 1]) k.box(at + s * 0.44, y + 1.24, 0.13, 0.78, 2.3, 0.03, glass)
      k.box(at, y + 2.95, 0.55, 4.9, 0.2, 1.3, dark)
      dormers(k, [x(3.4), x(9.3), x(15.2)])
    },
  },
  14: {
    draw(k, { w }) {
      tiled(k, -w / 2, w / 2, 3.35, 6.2)
      const at = [3.6, 9.4, 15].map((x) => x - w / 2)
      for (const x of at) {
        slatted(k, x, 0.75, 1.6, 1.75)
        k.at(0, 0, 0.1, 0, () => slatted(k, x, 3.9, 3.1, 1.7))
      }
      dormers(k, at)
    },
  },
  15: {
    tile: true,
    top: [
      [0, eaves],
      [0.31, low],
      [1, low],
    ],
    draw: (k) => column(k, 0.4, 1.7, 0, 2),
  },
  16: {
    top: [
      [0, low],
      [1, low],
    ],
  },
  17: {
    top: [
      [0, low],
      [1, low],
    ],
    draw: (k) => column(k, 0, 1.1, 0, 2),
  },
  18: {
    top: [
      [0, low],
      [1, low],
    ],
  },
}

function roofs(k: Kit) {
  const slope = (a: Vec2, b: Vec2, c: Vec2, d: Vec2, top: number) =>
    plane(
      k,
      [
        [a[0], eaves, a[1]],
        [b[0], eaves, b[1]],
        [c[0], top, c[1]],
        [d[0], top, d[1]],
      ],
      roof
    )
  slope([-4.6, -0.35], [-6.6, 33.8], [-4.55, 33.8], [-2.54, -0.25], low)
  slope([-5.35, 33.8], [-5.65, 39.2], [-4.8, 39.2], [-4.55, 33.8], low)
  slope([9.1, 39.2], [9.7, 15.6], [7.64, 15.6], [7.04, 39.2], low)
  slope([9.7, 15.6], [10.7, -2.1], [8.64, -2.25], [7.64, 15.6], low)
  slope([-16.3, 52.15], [19.6, 52.15], [18.44, 48.5], [-16.5, 48.5], high)
  const lid = (y: number, ...ring: Vec2[]) =>
    plane(
      k,
      ring.map(([u, v]): P3 => [u, y, v]),
      flat
    )
  lid(low, [-2.54, -0.25], [-4.55, 33.8], [-4.8, 39.2], [7.04, 39.2], [7.64, 15.6], [8.64, -2.25], [4, -2.7])
  lid(low, [0, 0], [4, -2.7], [4.3, -5.9], [0.4, -6.3])
  lid(high, [-15.3, 39.2], [15, 39], [16.3, 41.9], [18.44, 48.5], [-16.5, 48.5], [-16.6, 46.2], [-15.2, 45.3])
  // Upper wall of the east wing above the long wing
  k.at(1.7, 0, 39.2, Math.PI, () => {
    panel(k, -7.4, 7.4, eaves, high, 0, brick)
    for (const x of [-4, 0, 4]) slatted(k, x, 10.45, 1.6, 1.5)
  })
  // Edge of the flat roofs, gutters, and the louvred boxes of the ventilation
  const rail = ([u, v]: Vec2, [U, V]: Vec2, y: number, size = 0.14) =>
    k.at((u + U) / 2, y, (v + V) / 2, Math.atan2(v - V, U - u), () =>
      k.box(0, 0, 0, Math.hypot(U - u, V - v), size, size, bronze)
    )
  rail([7.64, 15.6], [7.04, 39.2], low + 0.05)
  rail([8.64, -2.25], [7.64, 15.6], low + 0.05)
  rail([-2.54, -0.25], [-4.55, 33.8], low + 0.05)
  rail([-16.5, 48.5], [18.44, 48.5], high + 0.05)
  rail([-15.3, 39.25], [9.1, 39.1], high + 0.05)
  rail([-4.66, -0.3], [-6.66, 33.8], eaves, 0.18)
  rail([9.16, 39], [9.76, 15.6], eaves, 0.18)
  rail([9.76, 15.6], [10.76, -2.1], eaves, 0.18)
  rail([-16.3, 52.2], [19.6, 52.2], eaves, 0.18)
  for (const v of [4, 12, 20.4, 28.8]) k.box(4.6, low + 0.5, v, 1.1, 1.05, 1.2, bronze)
  k.box(4.6, low + 0.6, 36.4, 1.1, 1.3, 2.3, bronze)
  for (const u of [-13.6, -4, 6]) k.box(u, high + 0.5, 47, 1.2, 1.05, 1.1, bronze)
}

function paint(k: Kit, site: Feature) {
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face,
      { top, tile, draw } = sides[i] ?? {}
    const finish = tile ? 'tile:#8f5544' : 'brick:#94604c'
    if (!top) panel(k, -w / 2, w / 2, base, eaves, 0, brick)
    else {
      if (tile) panel(k, -w / 2, w / 2, base, 0.5, 0.01, brick)
      const foot = tile ? 0.5 : base
      const ring: Vec2[] = [
        [-w / 2, foot],
        [w / 2, foot],
        ...top.map(([t, y]): Vec2 => [(t - 0.5) * w, y]).reverse(),
      ]
      plate(k, ring, 0, finish)
    }
    draw?.(k, { w, foot: (x) => threshold(k, site, face, x) })
  })
  inHouse(k, site, () => roofs(k))
}

const model: BuildingDetail = {
  id: 'w1302867822',
  name: 'New Building, Lucy Cavendish College',
  view: [-538.2, -815.9, -543.05, -808.35, 4],
  eaves,
  roofRise: high - eaves,
  wall: brick.tint,
  roof,
  mass(k, site) {
    paint(k, site)
    return true
  },
}
export default model
