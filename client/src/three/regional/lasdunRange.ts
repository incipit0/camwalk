import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Residential ranges by Denys Lasdun and Partners for Fitzwilliam College,
// 1961 to 1966. Dark brick piers of uneven width stand between full-height
// slots and pass behind two exposed concrete bands. Roof levels come from 1 m
// lidar of December 2019. The bands run level round the whole court in the
// photographs, so all four ranges share them. Their height, the pier widths
// and the tints are estimates from photographs of 2000, 2008, 2016 and 2019.

export const brick = 'stock:#88888c',
  concrete = 'plaster:#d0c5b0',
  stained = 'plaster:#aaa290',
  timber = '#4f3022',
  panel = 'metal:#5a3630',
  glass = 'glass:#39444d'
const coping = 'metal:#c3beb1',
  pale = '#d8d5cc',
  curtain = 'glass:#918d80'
const recess = 0.3,
  /** Underside of the lower band, in metres above the Cam. */
  datum = 15.47,
  band = 0.4,
  storey = 2.8

/** Left edge and width in metres from the left end of the wall, as seen from outside. */
export type Opening = [at: number, width: number, kind: Kind, letter?: string]
type Kind = 'slot' | 'wide' | 'window' | 'door' | 'cloister' | 'gate' | 'void'
export type Face = {
  line: [Vec2, Vec2]
  /** Wall top above the Cam. */
  top: number
  /** Everything below this level is hidden by a neighbour. */
  from?: number
  /** Court sides of the east range have wide windows between the slots. */
  style?: 'slots' | 'windows' | 'plain'
  seed?: number
  /** Plain brick at the left and right ends. */
  ends?: Vec2
  doors?: [at: number, letter: string][]
  cloister?: boolean
  /** Part of the ground storey that stands behind another building. */
  blank?: Vec2
  /** Concrete upstands: their ends along the wall and their tops above the Cam. */
  plinths?: [from: number, to: number, top: number][]
  /** Openings seen in photographs, from the ground up. */
  seen?: Opening[][]
}

/** Upright rectangle in the wall plane, facing +Z. */
export function pane(k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) {
  if (X - x < 0.002 || Y - y < 0.002) return
  k.tri([x, y, z], [X, y, z], [X, Y, z], finish)
  k.tri([x, y, z], [X, Y, z], [x, Y, z], finish)
}
/** Side of a recess between two depths. A side of 1 faces +X. */
export function cheek(
  k: Kit,
  x: number,
  y: number,
  Y: number,
  z: number,
  Z: number,
  side: number,
  finish: string
) {
  const [f, b] = side > 0 ? [z, Z] : [Z, z]
  const map: [number, number][] = [
    [f, y],
    [b, y],
    [b, Y],
    [f, Y],
  ]
  k.tri([x, y, f], [x, y, b], [x, Y, b], finish, map.slice(0, 3))
  k.tri([x, y, f], [x, Y, b], [x, Y, f], finish, [map[0], map[2], map[3]])
}
/** Level rectangle between a front and a back depth. A side of 1 faces up. */
export function shelf(
  k: Kit,
  x: number,
  X: number,
  y: number,
  z: number,
  Z: number,
  side: number,
  finish: string
) {
  const [a, b] = side > 0 ? [z, Z] : [Z, z]
  k.tri([x, y, a], [X, y, a], [X, y, b], finish)
  k.tri([x, y, a], [X, y, b], [x, y, b], finish)
}
/** Flat roof over any simple outline in map coordinates. */
export function flatRoof(k: Kit, ring: Vec2[], y: number, finish = 'matte:#55534f') {
  const points = ring.map(([x, z]) => new Vector2(x, z))
  for (const face of ShapeUtils.triangulateShape(points, [])) {
    const [a, b, c] = face.map((i) => ring[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const [p, q, r] = down ? [a, c, b] : [a, b, c]
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], finish)
  }
}

// One bay of the slotted fronts: piers, with openings as negative widths.
const slotted = [2, -0.4, 0.7, -0.9, 1, -0.4, 2.2, -0.4, 1, -0.4, 0.5, -0.4, 0.5, -0.4, 1.3, -0.4, 0.5, -0.4]
const windowed = [0.8, -0.45, 0.95, -1.3]

function rhythm(w: number, { style = 'slots', seed = 0, ends = [1.1, 1.1], doors = [] }: Face) {
  const list: Opening[] = []
  if (style === 'plain') return list
  const bay = style === 'windows' ? windowed : slotted
  // Start at another pier on each wall and mirror every second one, so that
  // the bays do not read as tiles.
  let i = (seed * 2 + 1) % bay.length,
    x = ends[0]
  while (true) {
    const size = -bay[i]
    if (x + size > w - ends[1]) break
    const kind = size > 1 ? 'window' : size > 0.6 ? 'wide' : 'slot'
    list.push([seed % 2 ? w - x - size : x, size, kind])
    x += size + bay[(i + 1) % bay.length]
    i = (i + 2) % bay.length
  }
  if (seed % 2) list.reverse()
  return list.filter(([at, size]) => !doors.some(([d]) => at < d + 1.5 && at + size > d - 1.5))
}

/** Piers, slots and doors of one storey. */
function level(
  k: Kit,
  w: number,
  y: number,
  Y: number,
  list: Opening[],
  floor: number,
  foot: (x: number) => number
) {
  const top = floor === 2
  let x = 0
  const pier = (to: number) => {
    const [a, b] = [x - w / 2, to - w / 2]
    if (b - a < 0.01) return
    pane(k, a, b, y, Y, 0, brick)
    if (!top) return
    // Each pier carries its own coping past the roof, which notches the skyline.
    k.box((a + b) / 2, Y + 0.03, -0.18, b - a + 0.05, 0.06, 0.46, coping)
    k.at((a + b) / 2, 0, -0.39, Math.PI, () => pane(k, (a - b) / 2, (b - a) / 2, Y - 0.25, Y, 0, brick))
  }
  for (const [at, size, kind, letter] of list) {
    pier(at)
    x = at + size
    const a = at - w / 2,
      b = a + size
    if (kind === 'void') continue
    const depth = { slot: recess, wide: recess, window: 0.16, door: 0.6, cloister: 1.6, gate: 1.6 }[kind]
    const head = top ? Y - 0.2 : Y
    cheek(k, a, y, Y, 0, -depth, 1, brick)
    cheek(k, b, y, Y, 0, -depth, -1, brick)
    const ground = floor ? y : foot(at + size / 2)
    if (depth > recess) {
      shelf(k, a, b, Y - 0.002, -recess, -depth, -1, stained)
      shelf(k, a, b, ground, 0, -depth, 1, 'flags:#b9b3a5')
    }
    if (kind === 'door') doorway(k, a, b, ground, head, letter)
    else if (kind === 'cloister') {
      pane(k, a, b, y, head, -depth, 'stock:#565961')
      pane(k, b - 0.62, b - 0.2, ground + 0.5, head - 0.15, 0.012 - depth, glass)
    } else if (kind === 'gate') gate(k, a, b, ground, head)
    else
      light(k, a, b, y, Math.max(y, ground + (floor ? 0 : 0.14)), head, kind, top, Math.round(at * 7) + floor)
  }
  pier(w)
}

/** Timber or pale metal window at the back of a slot. */
function light(
  k: Kit,
  a: number,
  b: number,
  y: number,
  sill: number,
  head: number,
  kind: Kind,
  top: boolean,
  seed: number
) {
  const window = kind === 'window',
    z = window ? -0.16 : -recess,
    frame = window ? pale : timber,
    x = (a + b) / 2
  pane(k, a, b, y, head, z, frame)
  const drop = top ? (kind === 'slot' ? 0.28 : 0.72) : 0,
    high = head - drop
  if (drop) pane(k, a, b, high, head, z + 0.03, window ? 'metal:#6d5b50' : panel)
  const rim = kind === 'slot' ? 0.045 : 0.07,
    split = sill + (window ? 0.62 : 0.55)
  for (const [low, up] of [
    [sill + 0.06, split - rim],
    [split + rim, high - 0.06],
  ])
    pane(k, a + rim, b - rim, low, up, z + 0.014, glass)
  if (kind === 'slot') return
  for (const s of [-1, 1])
    k.box(x + (s * (b - a - rim)) / 2, (sill + high) / 2, z + 0.05, rim, high - sill, 0.1, frame)
  for (const v of [sill + 0.03, split, high - 0.03]) k.box(x, v, z + 0.045, b - a - rim, 0.07, 0.09, frame)
  // Pale curtains drawn back to one side or to both.
  for (const s of [-1, 1])
    if ((seed + s) % 3)
      pane(
        k,
        x + (s > 0 ? b - x - 0.36 : a - x + rim),
        x + (s > 0 ? b - x - rim : a - x + 0.36),
        split + 0.04,
        high - 0.06,
        z + 0.02,
        curtain
      )
}

function doorway(k: Kit, a: number, b: number, floor: number, head: number, letter = '') {
  const z = -0.6,
    door = a + 1.5,
    tall = Math.min(2.12, head - floor - 0.3)
  pane(k, a, b, floor - 0.2, head, z, timber)
  k.box((a + door) / 2 + 0.02, floor + tall / 2, z + 0.035, 1.38, tall, 0.05, '#553325')
  pane(k, a + 0.95, a + 1.25, floor + 0.9, floor + tall - 0.18, z + 0.066, glass)
  pane(k, door + 0.08, b - 0.06, floor + 0.1, floor + tall - 0.03, z + 0.014, glass)
  k.box((door + b) / 2 + 0.01, floor + 1, z + 0.03, b - door - 0.1, 0.07, 0.05, timber)
  k.box(a + 1.35, floor + 1.02, z + 0.1, 0.035, 0.42, 0.05, 'metal:#b5b2a8')
  if (letter)
    k.sign(a + 0.77, (floor + tall + head) / 2 + 0.01, z + 0.02, 0.27, 0.27, letter, '#4f3022', '#f1eee4', 0, {
      font: 'Arial,sans-serif',
      height: 0.86,
      border: false,
    })
}

/** Service gates of vertical bars in front of a dark passage. */
function gate(k: Kit, a: number, b: number, floor: number, head: number) {
  pane(k, a, b, floor - 0.2, head, -1.6, '#26221f')
  const steel = 'metal:#24272a',
    n = Math.round((b - a) / 0.16)
  for (let i = 0; i <= n; i++)
    k.box(
      a + 0.03 + (i / n) * (b - a - 0.06),
      floor + 1.02,
      -0.32,
      i % (n / 2) ? 0.022 : 0.06,
      1.96,
      0.03,
      steel
    )
  for (const y of [0.12, 1.9]) k.box((a + b) / 2, floor + y, -0.32, b - a - 0.04, 0.05, 0.035, steel)
}

/** One wall in map coordinates, from its left end to its right end as seen from outside. */
export function paintFace(k: Kit, site: Feature, face: Face) {
  const [p, q] = face.line,
    w = length(p, q),
    base = foundationLevel(site),
    lower = datum - base,
    top = face.top - base,
    from = (face.from ?? -Infinity) - base
  const footing = k.scope === 'building' ? -0.12 : wallProfile(p, q, base, -0.12).base
  k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
    const foot = (x: number) => (k.scope === 'building' ? 0 : k.ground(x - w / 2, 0.25) - base - 0.01)
    const plinths = (face.plinths ?? []).map(([a, b, height]) => [a, b, height - base])
    for (const [a, b, y] of plinths)
      k.box((a + b - w) / 2, (footing + y) / 2, 0.075, b - a, y - footing, 0.15, stained)
    const list = rhythm(w, face)
    for (let floor = 0; floor < 3; floor++) {
      const y = floor ? lower + (floor - 1) * storey + band : footing,
        Y = floor < 2 ? lower + floor * storey : top
      const low = Math.max(y, from),
        last = floor === 2 || top < Y + band + 0.5
      const high = last ? top : Y
      if (high <= low + 0.05) {
        if (last) break
        continue
      }
      let openings = low > y + 0.05 ? [] : (face.seen?.[floor] ?? storeyOpenings(list, face, floor))
      if (face.blank && !floor) {
        const [a, b] = face.blank
        openings = openings.filter(([at, size]) => at + size < a || at > b)
      }
      const behind = (x: number) =>
        Math.max(foot(x), ...plinths.map(([a, b, y]) => (x > a && x < b ? y - 0.1 : -9)))
      level(k, w, low, high, openings, last ? 2 : floor, floor ? () => y : behind)
      if (last) break
      if (Y > from) k.box(0, Y + band / 2, -0.14, w + 0.056, band, 0.34, concrete)
    }
  })
}

function storeyOpenings(list: Opening[], { doors = [], cloister, seed = 0 }: Face, floor: number) {
  // A few slots stop at a band, as in the photographs.
  let kept = list.filter(([, , kind], i) => kind !== 'slot' || (i * 5 + floor * 4 + seed) % 11)
  if (cloister && !floor)
    for (const [i, [at]] of list.entries()) {
      if (i % 4 !== 1) continue
      const a = at - 0.2,
        b = a + 1.7
      if (doors.some(([d]) => a < d + 1.6 && b > d - 1.6)) continue
      kept = kept.filter(([c, size]) => c + size < a - 0.4 || c > b + 0.4)
      kept.push([a, b - a, 'cloister'])
    }
  for (const [d, letter] of doors) {
    if (letter === '|') {
      if (!floor) kept.push([d - 1.1, 2.2, 'gate'])
    } else kept.push(floor ? [d - 0.45, 0.9, 'wide'] : [d - 1.05, 2.1, 'door', letter])
  }
  return kept.sort((a, b) => a[0] - b[0])
}
