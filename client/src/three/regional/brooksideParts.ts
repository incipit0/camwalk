import type { Vec2 } from '../../geo'
import { panel } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { pitched, sheet, type P3 } from './placeParts'
import { band, chimney, deep, door, facing, flatArch, sash, wall, type Hole } from './trumpingtonFronts'

// Schools, the hotel and the hall round Brookside as plain ranges. Each range is
// a rectangle in the frame of one long wall: X runs along it from left to right
// as seen from outdoors, V runs into the building. Its four walls take their
// windows from a line of letters for every storey. Heights are above the floor
// level of the building.
export const red = 'brick:#cf8f78',
  buff = 'stock:#e6dfc6',
  gault = 'stock:#dbe0e4',
  dress = 'portland:#e6dcc4',
  slate = 'slate:#8d959d',
  tile = 'slate:#b5806a',
  pantile = 'slate:#6f5f57',
  felt = 'matte:#74777a',
  white = '#ece8dd'
const dark = 'glass:#3a4550'

/** Bays from the left, the sills, the height of the openings, and whether they have round heads. */
export type Storey = [bays: string, sill: number, high: number, arch?: boolean]
export type Skin = {
  wall: string
  roof: string
  dress?: string
  /** Width of the opening for each letter. `D` is a door. */
  sizes: Record<string, number>
  /** `sash` slides, `stone` has mullions of the dressing, `steel` has thin frames and no surround. */
  glazing?: 'sash' | 'stone' | 'steel'
  frame?: string
  panes?: Vec2
  /** Flat arches over sashes. */
  head?: string
  paint?: string
  /** Level courses of stone. */
  bands?: number[]
  /** Fascia, or the coping of a flat roof. */
  trim?: string
}

function light(k: Kit, o: Hole, skin: Skin) {
  const { x, y, w, h, d = 0.12 } = o,
    { glazing = 'sash', frame = white } = skin
  if (glazing === 'sash') {
    const [cols, rows] = skin.panes ?? [2, 1]
    sash(k, o, { cols, rows, frame })
    if (skin.head && !o.arch) flatArch(k, o, skin.head)
    return
  }
  const stone = glazing === 'stone',
    lights = Math.max(1, Math.round(w / (stone ? 0.62 : 1))),
    bar = stone ? (skin.dress ?? dress) : frame,
    thick = stone ? 0.1 : 0.06
  panel(k, x, y + h / 2, -d, w, h, dark)
  // Thin frames lie in the shade of the reveal, so flat strips are enough.
  const strip = (u: number, v: number, wide: number, high: number) =>
    stone ? k.box(u, v, -d + 0.05, wide, high, 0.1, bar) : panel(k, u, v, -d + 0.03, wide, high, bar)
  for (let i = 1; i < lights; i++) strip(x + (i / lights - 0.5) * w, y + h / 2, thick, h)
  if (h > 1.3) strip(x, y + h * (stone ? 0.62 : 0.3), w, thick)
  if (stone) {
    for (const s of [-1, 1]) panel(k, x + s * (w / 2 + 0.1), y + h / 2, 0.012, 0.2, h + 0.36, bar)
    panel(k, x, y + h + 0.09, 0.012, w, 0.18, bar)
    k.box(x, y - 0.08, 0.03, w + 0.4, 0.16, 0.1, bar)
    return
  }
  for (const s of [-1, 1]) strip(x + s * (w / 2 - 0.03), y + h / 2, 0.06, h)
  for (const v of [0.03, h - 0.03]) strip(x, y + v, w, 0.06)
  k.box(x, y - 0.03, 0.02, w + 0.1, 0.06, 0.12, skin.dress ?? '#b9b6ac')
}

/** One wall from `low` to `high`. Storeys above it have their windows on the gable. */
export function storeys(k: Kit, w: number, [low, high]: Vec2, rows: Storey[], skin: Skin) {
  const holes: Hole[] = [],
    doors: Hole[] = [],
    loft: Hole[] = []
  for (const [bays, y, h, arch] of rows)
    [...bays].forEach((letter, i) => {
      if (letter === '.') return
      const x = ((i + 0.5) / bays.length) * w,
        o: Hole = { x, y, w: letter === 'D' ? 1.3 : skin.sizes[letter], h, arch, d: 0.14 }
      ;(y + h > high ? loft : letter === 'D' ? doors : holes).push(o)
    })
  wall(k, [0, w], [low, high], skin.wall, [...holes, ...doors], skin.dress ?? skin.wall)
  for (const o of holes) light(k, o, skin)
  for (const o of doors) {
    door(k, o, skin.paint ?? '#2d3a36', { over: 0.45 })
    k.box(o.x, o.y - 0.1, 0.3, o.w + 0.5, 0.2, 0.7, skin.dress ?? dress)
  }
  // The glass lies just before the brickwork of the gable.
  for (const o of loft) k.at(0, 0, 0.16, 0, () => light(k, o, { ...skin, head: undefined }))
  for (const y of skin.bands ?? []) if (y < high) band(k, [0, w], [y, y + 0.18], 0.06, skin.dress ?? dress)
}

export type Range = {
  at: [left: number, right: number, near: number, far: number]
  eaves: number
  /** Without one the roof is flat. */
  ridge?: number
  /** Ridge along the wall (`x`) or into the building (`v`). */
  along?: 'x' | 'v'
  /** Hips at the left or near end and at the right or far end. */
  hips?: [boolean, boolean]
  foot?: number
  over?: number
  /** Storeys of each wall. A wall that is left out stands against another range. */
  front?: Storey[]
  right?: Storey[]
  back?: Storey[]
  left?: Storey[]
}
export function range(k: Kit, r: Range, skin: Skin) {
  const [x, X, v, V] = r.at,
    { eaves, ridge, foot = deep, along = 'x' } = r,
    corners: Vec2[] = [
      [x, -v],
      [X, -v],
      [X, -V],
      [x, -V],
    ]
  ;[r.front, r.right, r.back, r.left].forEach((rows, i) => {
    if (!rows) return
    facing(k, corners[i], corners[(i + 1) % 4], (w) => {
      storeys(k, w, [foot, eaves], rows, skin)
      if (ridge === undefined) k.box(w / 2, eaves + 0.03, -0.12, w + 0.1, 0.14, 0.4, skin.trim ?? '#b9b6ac')
    })
  })
  if (ridge === undefined) {
    const top = corners.map(([a, b]): P3 => [a, eaves - 0.02, b])
    return sheet(k, top, felt)
  }
  const [w, d] = along === 'x' ? [(X - x) / 2, (V - v) / 2] : [(V - v) / 2, (X - x) / 2],
    [a, b] = r.hips ?? [false, false]
  k.at((x + X) / 2, 0, -(v + V) / 2, along === 'x' ? 0 : Math.PI / 2, () =>
    pitched(k, {
      w,
      d,
      eaves,
      ridge,
      finish: skin.roof,
      wall: skin.wall,
      hips: [a ? Math.min(d, w) : 0, b ? Math.min(d, w) : 0],
      over: r.over ?? 0.3,
      verge: 0.08,
      trim: skin.trim ?? skin.dress ?? white,
    })
  )
}

/** Stack by its middle, its size, its foot and top. */
export const stack = (
  k: Kit,
  [x, v]: Vec2,
  size: Vec2,
  levels: Vec2,
  finish: string,
  pots = Math.round(Math.max(...size) / 0.42)
) => chimney(k, [x, -v], size, levels, finish, pots)

/** Point in the map of a place in the frame of a wall from `a` to `b`. */
export const spot = (a: Vec2, b: Vec2, x: number, v: number): Vec2 => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [p, q] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return [a[0] + x * p - v * q, a[1] + x * q + v * p]
}
