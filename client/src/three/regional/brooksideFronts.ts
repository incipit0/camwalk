import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { dress, gault, red } from './brooksideParts'
import { sheet, type P3 } from './placeParts'
import {
  architrave,
  band,
  canted,
  chimney,
  deep,
  door,
  dormer,
  facing,
  flatArch,
  flight,
  iron,
  parapet,
  plain,
  range,
  ridged,
  row,
  sash,
  slates,
  wall,
  white,
  type Hole,
} from './trumpingtonFronts'

// Tall Victorian houses of Brookside. One house lies between two party lines in
// the frame of its front: +X from left to right, +Z to the street. Heights are
// above the floor level of the outline, where the pavement lies at `street`.
export const street = 0.25
export const rubbed = 'stock:#dbd6c0'

type Openings = { at: number[]; y: number; w: number; h: number; arch?: boolean; hood?: boolean }
export type Town = {
  line: Vec2
  /** Depth of the main roof, its eaves and its ridge. */
  size: [deep: number, eaves: number, ridge: number]
  brick?: string
  /** Height of the ground floor above the pavement, and of the rows of windows at the back. */
  floor: number
  door: {
    x: number
    wide?: number
    high?: number
    paint: string
    arch?: boolean
    /** Reach of its steps. */
    reach: number
    /** Stone round it: a flat canopy on consoles, the same under a pediment, or a round arch. */
    head?: 'canopy' | 'pediment' | 'ring'
  }
  bays?: { x: number; size: [number, number, number]; top: number; floors: Vec2[] }[]
  open: Openings[]
  panes?: Vec2
  arches?: string
  bands?: [level: number, finish: string][]
  dormers?: { at: number[]; wide: number; high: number; kind: 'flat' | 'gable' }
  /** Middle, depth behind the front, size and top. */
  stacks?: [x: number, back: number, wide: number, long: number, top: number][]
  /** Brick of the free gable ends. */
  ends?: string
  roof?: 'ridge' | 'parapet' | 'none'
  rear?: number[]
}

/** Ring of stone round an arched opening, from its springing. */
export function archRing(k: Kit, { x, y, w, h }: Hole, wide: number, finish: string) {
  const n = 10,
    at = (r: number, i: number): Vec2 => {
      const t = (Math.PI * i) / n
      return [x - r * Math.cos(t), y + h - w / 2 + r * Math.sin(t)]
    }
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(w / 2, i), at(w / 2, i + 1), at(w / 2 + wide, i + 1), at(w / 2 + wide, i)]
    k.tri([...a, 0.04], [...b, 0.04], [...c, 0.04], finish)
    k.tri([...a, 0.04], [...c, 0.04], [...d, 0.04], finish)
  }
  for (const s of [-1, 1])
    k.box(x + (s * (w + wide)) / 2, y + (h - w / 2) / 2, 0.02, wide, h - w / 2, 0.06, finish)
}

/** Low triangle over a door or a window. */
export function pediment(
  k: Kit,
  x: number,
  y: number,
  half: number,
  rise: number,
  out: number,
  finish: string
) {
  k.box(x, y + 0.05, out / 2, 2 * half, 0.1, out, finish)
  k.tri([x - half, y + 0.1, out * 0.6], [x + half, y + 0.1, out * 0.6], [x, y + rise, out * 0.6], finish)
  for (const s of [-1, 1])
    sheet(
      k,
      [
        [x + (s < 0 ? -half : 0), y + (s < 0 ? 0.1 : rise), out],
        [x + (s < 0 ? 0 : half), y + (s < 0 ? rise : 0.1), out],
        [x + (s < 0 ? 0 : half), y + (s < 0 ? rise : 0.1), 0],
        [x + (s < 0 ? -half : 0), y + (s < 0 ? 0.1 : rise), 0],
      ],
      finish
    )
}

/** Iron rails down both sides of a flight. */
export function handrails(k: Kit, x: number, half: number, rise: number, reach: number) {
  for (const s of [-1, 1]) {
    const u = x + s * half
    for (const y of [0.3, 0.95]) k.rod(u, rise + y, 0.05, u, y, reach, 0.02, iron, 4)
    const n = Math.max(3, Math.round(reach / 0.32))
    for (let i = 0; i <= n; i++) {
      const z = 0.05 + ((reach - 0.05) * i) / n
      k.box(u, rise * (1 - z / reach) + 0.47, z, 0.02, 0.96, 0.02, iron)
    }
  }
}

/** Dormer with a slated gable of its own over a pair of sashes. */
export function gabled(k: Kit, [x, y, z]: P3, w: number, h: number, back: number, rise = 0.6) {
  const half = w / 2 + 0.12
  range(k, [x - w / 2, x + w / 2], [z, z - back], [y, y + h], slates, 'rl', '')
  k.at(0, 0, z, 0, () => {
    plain(k, x, y, w, h)
    k.box(x, y + h / 2, 0.03, 0.08, h, 0.05, white)
    k.tri([x - half, y + h, 0.02], [x + half, y + h, 0.02], [x, y + h + rise, 0.02], white)
  })
  const deepest = z - back * (1 + rise / h)
  sheet(k, [[x - half, y + h, z + 0.14], [x, y + h + rise, z + 0.14], [x, y + h + rise, deepest], [x - half, y + h, z - back]], slates) // prettier-ignore
  sheet(k, [[x, y + h + rise, z + 0.14], [x + half, y + h, z + 0.14], [x + half, y + h, z - back], [x, y + h + rise, deepest]], slates) // prettier-ignore
}

export function town(k: Kit, t: Town) {
  const {
      line: [l, r],
      size: [back, eaves, ridge],
      brick = gault,
      bays = [],
      panes: [cols, rows] = [1, 1],
      arches = rubbed,
      roof = 'ridge',
    } = t,
    lead = { wide: 1.1, high: 2.95, arch: false, ...t.door },
    hall: Hole = {
      x: lead.x,
      y: street + t.floor,
      w: lead.wide,
      h: lead.high,
      d: 0.32,
      arch: lead.arch,
    },
    windows = t.open.flatMap(({ at, y, w, h, arch, hood }) =>
      row(at, y, w, h, { arch }).map((o) => ({ ...o, hood }))
    )
  const part = (a: number, b: number, low: number, high: number) =>
    wall(k, [a, b], [low, high], brick, [hall, ...windows].filter((o) => o.y >= low && o.y + o.h <= high)) // prettier-ignore
  // The wall stops behind a bay.
  const top = bays.length ? Math.max(...bays.map((b) => b.top)) : deep
  let left = l
  for (const { x, size } of bays) {
    part(left, x - size[0], deep, top)
    left = x + size[0]
  }
  if (bays.length) part(left, r, deep, top)
  part(l, r, top, eaves)
  for (const b of bays) canted(k, b.x, b.size, [deep, b.top], dress, b.floors, dress, { cols: 1, rows: 1 })
  for (const o of windows) {
    sash(k, o, { cols, rows, sill: dress })
    if (o.arch) archRing(k, o, 0.2, arches)
    else if (o.hood) {
      architrave(k, { ...o, h: o.h }, 0.18, dress)
      pediment(k, o.x, o.y + o.h + 0.24, o.w / 2 + 0.3, 0.42, 0.22, dress)
    } else flatArch(k, o, arches)
  }
  door(k, hall, lead.paint, { over: 0.55, panels: 2 })
  const head = hall.y + hall.h
  if (lead.head === 'ring') archRing(k, hall, 0.32, dress)
  else if (lead.head) {
    for (const s of [-1, 1]) {
      const x = hall.x + s * (hall.w / 2 + 0.15)
      k.box(x, (hall.y + head) / 2, 0.06, 0.26, hall.h, 0.14, dress)
      k.box(x, head - 0.02, 0.24, 0.2, 0.42, 0.42, dress)
    }
    if (lead.head === 'pediment') pediment(k, hall.x, head + 0.18, hall.w / 2 + 0.5, 0.62, 0.62, dress)
    else k.box(hall.x, head + 0.28, 0.36, hall.w + 0.95, 0.2, 0.74, dress)
  }
  const n = Math.max(1, Math.round(t.floor / 0.18))
  k.at(0, street, 0, 0, () => {
    flight(k, hall.x, hall.w + 0.5, lead.reach, t.floor, n)
    if (n > 3) handrails(k, hall.x, hall.w / 2 + 0.22, t.floor, lead.reach)
  })
  for (const [y, finish] of t.bands ?? []) band(k, [l, r], [y, y + 0.18], 0.06, finish)
  if (roof === 'none') return
  // Back wall, with sashes in line with the floors
  range(k, [l, r], [0, -back], [deep, eaves], brick, 'b', '')
  facing(k, [r, -back], [l, -back], (w) => {
    const count = Math.max(1, Math.round(w / 3.3))
    for (const y of t.rear ?? []) for (let i = 0; i < count; i++) plain(k, ((i + 0.5) / count) * w, y, 1, 1.7)
  })
  if (roof === 'parapet') {
    parapet(k, [l, r], eaves, brick, dress)
    band(k, [l, r], [eaves - 1.25, eaves - 1.02], 0.16, dress)
    ridged(k, [l, r], [-0.35, -back], [eaves - 0.5, ridge], slates, t.ends)
  } else {
    band(k, [l, r], [eaves - 0.62, eaves - 0.46], 0.08, dress)
    band(k, [l, r], [eaves - 0.24, eaves - 0.02], 0.3, dress)
    k.box((l + r) / 2, eaves + 0.03, 0.34, r - l, 0.1, 0.12, iron)
    ridged(k, [l, r], [0.32, -back], [eaves, ridge], slates, t.ends, -back / 2)
  }
  if (t.dormers) {
    const { at, wide, high, kind } = t.dormers,
      slope = (ridge - eaves) / (back / 2),
      z = -1,
      y = eaves + slope * 0.9
    for (const x of at)
      if (kind === 'flat') dormer(k, [x, y, z], wide, high, high / slope, slates)
      else gabled(k, [x, y, z], wide, high, high / slope)
  }
  for (const [x, z, w, d, high] of t.stacks ?? [])
    chimney(k, [x, -z], [w, d], [eaves - 0.2, high], brick, Math.round(Math.max(w, d) / 0.45))
}
