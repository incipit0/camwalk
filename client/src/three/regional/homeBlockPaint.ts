import type { Feature, Vec2 } from '../../geo'
import { wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { walkHeight } from '../walkHeight'
import {
  along,
  balconyWide,
  bayRing,
  beside,
  blockPlans,
  postsOf,
  shown,
  within,
  type BlockPlan,
  type Opening,
  type Part,
  type Stretch,
  type Volume,
  type Wall,
} from './homeBlockPlan'
import { coat, colourOf, dim, face, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import { casement, glass, paintHead, paintWall, room, type Hole } from './homeFronts'
import { paintItem } from './homeGarden'
import { balustrade, between, cladding, dormer, steepOver } from './homeModern'
import { clip, heightAt, roofHeight, toLocal, toWorld, type HomePlan, type Plane } from './homePlan'
import { alongEdge, convexParts, creases, tiles, type Slope } from './homeRoof'

// Draw the blocks laid out in homeBlockPlan.ts. The ground floor and the
// first floor get the joinery of the houses. Windows higher up have flat
// frames, which look the same from the street at a third of the cost.

const lengthOf = ({ p, q }: Pick<Wall, 'p' | 'q'>) => Math.hypot(q[0] - p[0], q[1] - p[1])
const level = ({ x0, x1, y0, y1 }: Stretch) => Math.abs(y1 - y0) < 0.02 * (x1 - x0) + 0.01
const quad = (k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) => {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}
/** Paint a face between two points beside a wall. Each has its X and its distance from the wall. */
function between2(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

/** Openings in the wall behind each letter. */
function holesOf(o: Opening, foot: number, step: number): Hole[] {
  const hole = (x: number, w: number, low: number, top: number, deep = o.deep): Hole => ({
    kind: 'passage',
    x,
    w,
    low,
    top,
    deep,
    lights: o.lights,
  })
  const ground = !o.floor
  switch (o.letter) {
    case 'C':
      return []
    case 'A':
      return [
        hole(o.x - o.w * 0.27, 0.98, ground ? step : o.level + 0.03, (ground ? step : o.level) + 2.12),
        hole(o.x + o.w * 0.22, Math.max(0.6, o.w * 0.45), o.level + 0.95, o.level + 2.15),
      ]
    case 'D':
    case 'd':
    case 'G':
    case 'L':
      return [hole(o.x, o.w, ground ? step : o.low, ground ? step + o.top - o.level : o.top)]
    case 'U':
    case 'T':
    case 'O':
      return [hole(o.x, o.w, foot, o.top)]
    default:
      return [hole(o.x, o.w, o.low, o.top)]
  }
}
/** Sides, head and, if it shows, the floor of an opening. */
function reveals(k: Kit, { x, w, low, top, deep }: Hole, paint: Coat, floor?: string) {
  const [l, r, z] = [x - w / 2, x + w / 2, -deep]
  const side = shaded(paint, 0.78)
  const uv: Vec2[] = [
    [0, top],
    [0, low],
    [deep, low],
    [deep, top],
  ]
  face(
    k,
    [
      [l, top, 0],
      [l, low, 0],
      [l, low, z],
      [l, top, z],
    ],
    side,
    uv
  )
  face(
    k,
    [
      [r, low, 0],
      [r, top, 0],
      [r, top, z],
      [r, low, z],
    ],
    side,
    [uv[1], uv[0], uv[3], uv[2]]
  )
  face(
    k,
    [
      [r, top, 0],
      [l, top, 0],
      [l, top, z],
      [r, top, z],
    ],
    shaded(paint, 0.52),
    [
      [r, 0],
      [l, 0],
      [l, deep],
      [r, deep],
    ]
  )
  if (floor) quad(k, [l, low, 0], [r, low, 0], [r, low, z], [l, low, z], floor)
}

type Frame = { frame: string; glazing: 'plain' | 'top' | 'bars'; seed: number; close: boolean }
function pane(k: Kit, x: number, low: number, w: number, h: number, z: number, lights: number, f: Frame) {
  if (f.close) return casement(k, x, low, w, h, z, lights, f.glazing, f.frame, f.seed)
  const [l, r, top] = [x - w / 2, x + w / 2, low + h]
  sheet(k, l, r, low, top, z, room(f.seed + x * 7 + low * 3))
  const at = z + 0.05,
    bar = 0.055
  sheet(k, l, l + bar, low, top, at, f.frame)
  sheet(k, r - bar, r, low, top, at, f.frame)
  sheet(k, l + bar, r - bar, low, low + bar, at, f.frame)
  sheet(k, l + bar, r - bar, top - bar, top, at, f.frame)
  for (let i = 1; i < lights; i++) {
    const m = l + (w * i) / lights
    sheet(k, m - 0.035, m + 0.035, low + bar, top - bar, at, f.frame)
  }
  if (f.glazing === 'top') {
    const y = top - Math.min(0.42, h * 0.31)
    sheet(k, l + bar, r - bar, y - 0.03, y + 0.03, at, f.frame)
  }
}
/** Glass from side to side with upright and level bars, for a stair or a shared entrance. */
function curtain(k: Kit, o: Hole, floors: number[], frame: string, seed: number) {
  const { x, w, low, top, deep } = o
  const [l, r, z] = [x - w / 2, x + w / 2, -deep]
  const count = Math.max(1, Math.round(w / 1.05))
  // Each landing behind the glass has its own light.
  const stops = [low, ...floors.filter((y) => y > low + 0.4 && y < top - 0.4), top]
  for (let i = 1; i < stops.length; i++) sheet(k, l, r, stops[i - 1], stops[i], z, room(seed + i * 5))
  for (let i = 0; i <= count; i++) {
    const at = Math.max(l + 0.035, Math.min(r - 0.035, l + (w * i) / count))
    k.box(at, (low + top) / 2, z + 0.03, 0.07, top - low, 0.08, frame)
  }
  const rows = Math.max(1, Math.round((top - low) / 1.35))
  for (let i = 0; i <= rows; i++) {
    const y = Math.max(low + 0.03, Math.min(top - 0.03, low + ((top - low) * i) / rows))
    sheet(k, l, r, y - 0.03, y + 0.03, z + 0.05, frame)
  }
  for (const y of stops.slice(1, -1)) sheet(k, l, r, y - 0.2, y + 0.05, z + 0.055, dim(frame, 1.25))
}

function rails(
  k: Kit,
  l: number,
  r: number,
  y: number,
  out: number,
  kind: NonNullable<BlockPlan['options']['rail']>
) {
  balustrade(k, l, r, y, out, kind)
  for (const [x, z, turn] of [
    [l, 0, -Math.PI / 2],
    [r, out, Math.PI / 2],
  ])
    k.at(x, 0, z, turn, () => {
      balustrade(k, 0.02, out - 0.02, y, 0, kind)
      // Seen through from the other end of the balcony.
      if (!kind.startsWith('glass'))
        k.at(out, 0, -0.012, Math.PI, () => balustrade(k, 0.02, out - 0.02, y, 0, kind, 1.08))
    })
}

function door(k: Kit, o: Opening, h: Hole, plan: BlockPlan, colour: string, frame: string) {
  const { x, w, low, top, deep } = h
  const z = -deep
  const [l, r] = [x - w / 2, x + w / 2]
  const own = o.letter === 'd' || o.letter === 'A'
  const leaf = own ? Math.min(0.86, w - 0.12) : Math.min(1, w - 0.12)
  sheet(k, l, r, low, top, z, own ? glass : room(plan.seed + 4))
  const tall = low + 2.05
  for (const s of [l + 0.03, r - 0.03]) k.box(s, (low + top) / 2, z + 0.04, 0.06, top - low, 0.09, frame)
  k.box(x, top - 0.03, z + 0.04, w - 0.12, 0.06, 0.09, frame)
  if (top - tall > 0.15) k.box(x, tall + 0.03, z + 0.04, w - 0.12, 0.06, 0.08, frame)
  const d0 = l + 0.06,
    d1 = d0 + leaf
  if (r - 0.06 - d1 > 0.12) k.box(d1 + 0.03, (low + tall) / 2, z + 0.04, 0.06, tall - low, 0.08, frame)
  const high = Math.min(tall, top - 0.06)
  if (own) {
    sheet(k, d0, d1, low, high, z + 0.03, colour)
    sheet(k, (d0 + d1) / 2 - 0.2, (d0 + d1) / 2 + 0.2, high - 0.72, high - 0.2, z + 0.036, 'glass:#4a545b')
  } else {
    // A glazed leaf with broad stiles.
    for (const [a, b] of [
      [d0, d0 + 0.1],
      [d1 - 0.1, d1],
    ])
      sheet(k, a, b, low, high, z + 0.03, colour)
    sheet(k, d0 + 0.1, d1 - 0.1, low, low + 0.24, z + 0.03, colour)
    sheet(k, d0 + 0.1, d1 - 0.1, high - 0.1, high, z + 0.03, colour)
    k.box(d1 - 0.05, low + 1.05, z + 0.08, 0.03, 0.42, 0.04, '#b9bcbd')
  }
}
/** Cover over a shared door, on brackets if it has a small roof of its own. */
function canopy(k: Kit, x: number, y: number, plan: BlockPlan, small: boolean) {
  const {
    canopy: kind = 'slab',
    slab = '#d9d8d2',
    cover = 'slate',
    wall = 'brick',
    trim = '#e9e8e1',
  } = plan.options
  if (kind === 'none') return
  if (kind === 'slab' || small) {
    const [w, out] = small ? [1.4, 0.7] : [2.2, 1.15]
    k.box(x, y + 0.07, out / 2, w, 0.14, out, slab)
    return
  }
  if (kind === 'hood') {
    const [half, out, rise] = [1.05, 0.95, 0.5]
    const at = (u: number, v: number, z: number): Point => [x + u * half, y + v, z]
    const lead = coat('zinc:' + (slab.startsWith('#') ? slab : '#6b7074'))
    const [l, r, a, b] = [at(-1, 0.02, out), at(1, 0.02, out), at(-0.55, rise, 0), at(0.55, rise, 0)]
    for (const points of [
      [l, r, b, a],
      [at(-1, 0.02, 0), l, a],
      [r, at(1, 0.02, 0), b],
    ])
      face(
        k,
        points,
        lead,
        points.map((p): Vec2 => [p[0] + p[2], p[1]])
      )
    k.box(x, y - 0.02, out / 2, 2 * half, 0.09, out, trim)
    for (const s of [-1, 1]) k.box(x + s * (half - 0.14), y - 0.3, 0.16, 0.08, 0.5, 0.32, trim)
    return
  }
  const [half, out, rise] = [1.2, 1.25, 0.75]
  for (const s of [-1, 1]) {
    k.box(x + s * 1.05, y - 0.04, out / 2, 0.12, 0.16, out, trim)
    k.box(x + s * 1.05, y - 0.34, 0.2, 0.09, 0.55, 0.4, trim)
    const [a, b]: Point[] = [
      [x + s * (half + 0.08), y - 0.02, 0],
      [x + s * (half + 0.08), y - 0.02, out + 0.1],
    ]
    const [c, d]: Point[] = [
      [x, y + rise, out + 0.1],
      [x, y + rise, 0],
    ]
    const uv: Vec2[] = [
      [0, 0],
      [out, 0],
      [out, 1.4],
      [0, 1.4],
    ]
    const tile = coat(cover)
    if (s > 0) face(k, [b, a, d, c], tile, uv)
    else face(k, [a, b, c, d], tile, uv)
    const under = dim(trim, 0.7)
    if (s > 0)
      quad(
        k,
        [a[0], a[1] - 0.03, 0],
        [b[0], b[1] - 0.03, b[2]],
        [c[0], c[1] - 0.03, c[2]],
        [d[0], d[1] - 0.03, 0],
        under
      )
    else
      quad(
        k,
        [b[0], b[1] - 0.03, b[2]],
        [a[0], a[1] - 0.03, 0],
        [d[0], d[1] - 0.03, 0],
        [c[0], c[1] - 0.03, c[2]],
        under
      )
  }
  const boards = coat(/^(render|board|plank)/.test(wall) ? wall : 'board:#e9e8e1')
  face(
    k,
    [
      [x - half, y, out + 0.02],
      [x + half, y, out + 0.02],
      [x, y + rise - 0.05, out + 0.02],
    ],
    boards,
    [
      [0, 0],
      [2 * half, 0],
      [half, rise],
    ]
  )
}

/** Canted bay through one storey or more, under a small metal hip. */
function bay(
  k: Kit,
  wall: Wall,
  o: Opening,
  volume: Volume,
  paint: (y: number) => Coat,
  foot: number,
  f: Frame,
  far: boolean
) {
  const { options, floors } = volume
  const ring = bayRing(wall, o, options).map((p): Vec2 => {
    const d = lengthOf(wall)
    const [u, v] = [(wall.q[0] - wall.p[0]) / d, (wall.q[1] - wall.p[1]) / d]
    const [a, b] = [p[0] - wall.p[0], p[1] - wall.p[1]]
    return [a * u + b * v, a * v - b * u]
  })
  const base = o.floor ? o.level - 0.15 : foot
  for (let i = 0; i < 3; i++) {
    const splay = i !== 1
    between2(k, ring[i], ring[i + 1], (w) => {
      const holes: Hole[] = []
      for (let s = 0; s < (o.storeys ?? 1); s++) {
        const y = floors[o.floor + s]
        const top = Math.min(o.top - 0.2, y + 2.2)
        holes.push({
          kind: 'passage',
          x: w / 2,
          w: w - (splay ? 0.16 : 0.24),
          low: Math.max(y + 0.7, top - 1.4),
          top,
          deep: 0.08,
          lights: splay ? 1 : 2,
        })
      }
      paintWall(k, {
        w,
        base,
        tops: [
          [0, o.top],
          [w, o.top],
        ],
        holes: far ? [] : holes,
        paint,
        phase: o.x + i,
      })
      for (const h of holes)
        if (far) sheet(k, h.x - h.w / 2, h.x + h.w / 2, h.low, h.top, 0.01, glass)
        else {
          reveals(k, h, paint(h.low))
          pane(k, h.x, h.low, h.w, h.top - h.low, -h.deep, h.lights, f)
          sheet(
            k,
            h.x - h.w / 2 - 0.04,
            h.x + h.w / 2 + 0.04,
            h.low - 0.07,
            h.low,
            0.03,
            options.sill ?? f.frame
          )
        }
    })
  }
  // An oriel is seen from below.
  if (o.floor) {
    const [a, b, c, d] = ring.map((p): Point => [p[0], base, p[1]])
    quad(k, d, c, b, a, dim(options.trim ?? '#e9e8e1', 0.8))
  }
  // Lead or tiles up to the wall, or a flat lid close under the eaves.
  const lead = coat('zinc:' + (options.slab ?? '#6b7074'))
  const roof = wall.stretches.find((s) => s.x0 <= o.x && s.x1 >= o.x)
  const rise = Math.min(0.5, (roof ? Math.min(roof.y0, roof.y1) : 99) - o.top - 0.05)
  const y = o.top
  const out = (p: Vec2, by: number): Point => [o.x + (p[0] - o.x) * (1 + by), y, p[1] ? p[1] + 0.07 : 0]
  const [a, b, c, d] = ring.map((p) => out(p, 0.05))
  const [e, g]: Point[] =
    rise > 0.12
      ? [
          [b[0], y + rise, 0],
          [c[0], y + rise, 0],
        ]
      : [
          [b[0], y + 0.03, 0],
          [c[0], y + 0.03, 0],
        ]
  for (const f of [
    [a, b, e],
    [b, c, g, e],
    [c, d, g],
  ])
    face(
      k,
      f,
      lead,
      f.map((p): Vec2 => [p[0], p[1] + p[2]])
    )
  if (!far)
    for (let i = 0; i < 3; i++) {
      const [p, q] = [
        [a, b],
        [b, c],
        [c, d],
      ][i]
      between2(k, [p[0], p[2]], [q[0], q[2]], (w) =>
        sheet(k, 0, w, y - 0.12, y + 0.01, 0, options.trim ?? '#e9e8e1')
      )
    }
}

function paintOpening(
  k: Kit,
  plan: BlockPlan,
  volume: Volume,
  wall: Wall,
  o: Opening,
  holes: Hole[],
  paint: (y: number) => Coat,
  step: number
) {
  const { options } = volume
  const { frame = '#f0efea', glazing = 'plain', sill = frame, slab = '#d9d8d2', rail = 'bars' } = options
  const colour = options.door ?? '#33424d'
  const f: Frame = {
    frame,
    glazing,
    seed: plan.seed + o.floor * 3,
    close: o.level < 4 && plan.volumes[0] === volume,
  }
  const [h] = holes
  const { letter } = o
  if (letter === 'O' || letter === 'C' || !h) return
  const under = paint((h.low + h.top) / 2)
  if (letter === 'U' || letter === 'T') return
  if (letter === 'A') {
    const [l, r] = o.cell
    for (const [i, h] of holes.entries()) {
      reveals(k, h, under)
      if (i) {
        pane(k, h.x, h.low, h.w, h.top - h.low, -h.deep, h.w > 1 ? 2 : 1, f)
        sheet(k, h.x - h.w / 2 - 0.05, h.x + h.w / 2 + 0.05, h.low - 0.06, h.low, 0.03, sill)
      } else door(k, o, h, plan, colour, frame)
    }
    if (!o.floor) return
    k.box((l + r) / 2, o.level - 0.1, 0.65, r - l + 0.01, 0.2, 1.3, slab)
    balustrade(k, l, r, o.level, 1.26, rail)
    const next = (x: number) =>
      wall.openings.some(
        (e) =>
          e.letter === 'A' &&
          e.floor === o.floor &&
          (Math.abs(e.cell[0] - x) < 0.01 || Math.abs(e.cell[1] - x) < 0.01) &&
          e !== o
      )
    if (!next(l)) k.at(l + 0.02, 0, 0, -Math.PI / 2, () => balustrade(k, 0, 1.26, o.level, 0, rail))
    if (!next(r)) k.at(r - 0.02, 0, 1.26, Math.PI / 2, () => balustrade(k, 0, 1.26, o.level, 0, rail))
    return
  }
  if (letter === 'G' || letter === 'L') {
    reveals(k, h, under)
    const tint = letter === 'G' ? (options.garageDoor ?? '#d9d7cf') : colour
    sheet(k, h.x - h.w / 2, h.x + h.w / 2, h.low, h.top, -h.deep, tint)
    const lines = letter === 'G' ? 5 : 9
    for (let i = 1; i < lines; i++) {
      const y = h.low + ((h.top - h.low) * i) / lines
      sheet(k, h.x - h.w / 2 + 0.05, h.x + h.w / 2 - 0.05, y, y + 0.025, 0.005 - h.deep, dim(tint, 0.68))
    }
    if (letter === 'L') sheet(k, h.x - 0.012, h.x + 0.012, h.low, h.top, 0.01 - h.deep, dim(tint, 0.5))
    return
  }
  if (letter === 'D' || letter === 'd') {
    reveals(k, h, under)
    door(k, o, h, plan, colour, letter === 'D' ? (options.frame ?? '#50565a') : frame)
    k.box(h.x, h.low - 0.09, 0.28, h.w + 0.3, 0.18, 0.6, '#b9b4a8')
    canopy(k, h.x, h.top + 0.1, plan, letter === 'd')
    return
  }
  if (letter === 'g' || letter === 'X') {
    reveals(k, h, under)
    curtain(k, h, volume.floors, options.frame ?? '#50565a', plan.seed + Math.round(o.x))
    return
  }
  if (letter === 'I') {
    reveals(k, h, under, slab)
    const [l, r] = [h.x - h.w / 2, h.x + h.w / 2]
    panel(k, l, r, h.low, h.top, -h.deep, coat(options.panel ?? 'board:#8c9296'), h.x)
    for (let s = 0; s < (o.storeys ?? 1); s++) {
      const y = volume.floors[o.floor + s] + 0.95
      pane(k, h.x, y, Math.min(1.2, h.w - 0.3), Math.min(1.15, h.top - y - 0.15), 0.02 - h.deep, 2, {
        ...f,
        close: false,
      })
    }
    return
  }
  if (letter === 'R') {
    reveals(k, h, shaded(under, 1.1), slab)
    const back = coat(options.panel ?? options.wall ?? 'brick')
    panel(k, h.x - h.w / 2, h.x + h.w / 2, h.low, h.top, -h.deep, shaded(back, 0.85), h.x)
    pane(k, h.x, h.low + 0.05, h.w * 0.78, Math.min(2.1, h.top - h.low - 0.1), 0.02 - h.deep, 3, {
      ...f,
      close: false,
    })
    if (o.floor) balustrade(k, h.x - h.w / 2, h.x + h.w / 2, h.low, -0.05, rail)
    return
  }
  reveals(k, h, under)
  pane(k, h.x, h.low, h.w, h.top - h.low, -h.deep, h.lights, f)
  if (f.close) k.box(h.x, h.low - 0.028, 0.0, h.w + 0.09, 0.055, h.deep + 0.09, sill)
  else {
    const [l, r, y] = [h.x - h.w / 2 - 0.045, h.x + h.w / 2 + 0.045, h.low]
    sheet(k, l, r, y - 0.055, y, 0.045, sill)
    quad(k, [l, y, 0.045], [r, y, 0.045], [r, y, -h.deep + 0.02], [l, y, -h.deep + 0.02], sill)
  }
  if (o.box) k.box(h.x, h.low - 0.2, 0.15, h.w + 0.36, 0.29, 0.3, coat(o.box).tint)
  if (options.lintel)
    paintHead(k, h.x - h.w / 2 - 0.1, h.x + h.w / 2 + 0.1, h.top, coat(options.lintel), false, h.x)
  if (letter === 'P') {
    const from = h.x + h.w / 2,
      to = Math.min(from + 0.62, o.cell[1] - 0.15)
    if (to - from > 0.15) {
      const finish = options.panel ?? 'board:#8c9296'
      cladding(k, [from, to], [h.low, h.top], 0.02, finish, [], o.x)
    }
  }
  if (letter === 'J' && o.floor)
    balustrade(k, h.x - h.w / 2 - 0.06, h.x + h.w / 2 + 0.06, h.low - 0.04, 0.1, rail)
  if (letter === 'B' && o.floor) {
    const wide = balconyWide(o),
      [out] = options.balcony ?? [1.35]
    k.box(o.x, o.level - 0.1, out / 2, wide, 0.2, out, slab)
    rails(k, o.x - wide / 2 + 0.03, o.x + wide / 2 - 0.03, o.level, out - 0.04, rail)
  }
}
/** Windows of a block beyond the reach of a walker, flush with the wall. */
function distant(
  k: Kit,
  o: Opening,
  holes: Hole[],
  { frame = '#f0efea', slab = '#d9d8d2', balcony, panel }: BlockPlan['options']
) {
  for (const h of holes) {
    if (o.letter === 'I') {
      sheet(k, h.x - h.w / 2, h.x + h.w / 2, h.low, h.top, 0.01, colourOf(panel ?? 'board:#8c9296'))
      continue
    }
    if (/[DdGLUTO]/.test(o.letter)) {
      sheet(k, h.x - h.w / 2, h.x + h.w / 2, h.low, h.top, 0.01, '#3c4348')
      continue
    }
    sheet(k, h.x - h.w / 2, h.x + h.w / 2, h.low, h.top, 0.012, frame)
    const n = h.lights > 1 ? 2 : 1
    for (let i = 0; i < n; i++)
      sheet(
        k,
        h.x - h.w / 2 + 0.06 + (i * (h.w - 0.06)) / n,
        h.x - h.w / 2 + ((i + 1) * (h.w - 0.06)) / n,
        h.low + 0.07,
        h.top - 0.07,
        0.03,
        glass
      )
  }
  if (o.letter === 'B' && o.floor)
    k.box(o.x, o.level + 0.4, (balcony?.[0] ?? 1.35) / 2, balconyWide(o), 1.1, balcony?.[0] ?? 1.35, slab)
}

/** Fill the corners above a flat curve, with a course of brick round it. */
function arch(k: Kit, l: number, r: number, top: number, wall: Coat, ring: Coat) {
  const w = r - l,
    rise = Math.min(0.55, w * 0.15)
  const radius = (w * w) / 4 / (2 * rise) + rise / 2
  const n = Math.max(6, Math.round(w / 0.55))
  // On the curve, or as far outside it.
  const at = (i: number, out: number, z: number): Point => {
    const [u, v] = [(i / n - 0.5) * w, Math.sqrt(radius * radius - ((i / n - 0.5) * w) ** 2)]
    const far = 1 + out / radius
    return [(l + r) / 2 + u * far, top - radius + v * far, z]
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i, 0, 0), at(i + 1, 0, 0)]
    const up = (p: Point): Point => [p[0], top + 0.01, p[2]]
    const flat = (p: Point): Vec2 => [p[0], p[1]]
    face(k, [a, b, up(b), up(a)], wall, [a, b, up(b), up(a)].map(flat))
    const [c, d] = [at(i, 0, -0.34), at(i + 1, 0, -0.34)]
    quad(k, d, c, up(c), up(d), shaded(wall, 0.6).tint)
    quad(k, c, d, b, a, ring.tint)
    const [p, q, e, f] = [at(i, 0, 0.012), at(i + 1, 0, 0.012), at(i + 1, 0.23, 0.012), at(i, 0.23, 0.012)]
    const long = w / n
    // Bricks on end.
    face(k, [p, q, e, f], ring, [
      [0, i * long],
      [0, (i + 1) * long],
      [0.23, (i + 1) * long],
      [0.23, i * long],
    ])
  }
}
/** Room below the first floor: walls, ceiling and posts. */
function parking(k: Kit, wall: Wall, h: Hole, o: Opening, paint: Coat, foot: number, ring?: Coat) {
  const [l, r, z] = [h.x - h.w / 2, h.x + h.w / 2, -h.deep]
  const spans = o.letter === 'U' ? o.lights : 1
  if (ring)
    for (let i = 0; i < spans; i++)
      arch(k, l + (i * h.w) / spans, l + ((i + 1) * h.w) / spans, h.top, paint, ring)
  reveals(k, { ...h, deep: Math.min(h.deep, 12) }, shaded(paint, 0.85))
  if (o.letter === 'U') {
    panel(k, l, r, foot, h.top, z, shaded(paint, 0.5), h.x)
    for (let i = 1; i < o.lights; i++)
      k.box(l + (i * h.w) / o.lights, (foot + h.top) / 2, -0.18, 0.34, h.top - foot, 0.34, paint.tint)
  } else if (h.deep > 12) {
    // The far half of a long passage.
    k.at(0, 0, -12, 0, () => reveals(k, { ...h, deep: h.deep - 12 }, shaded(paint, 0.7)))
  }
}

function paintVolume(k: Kit, plan: BlockPlan, volume: Volume) {
  const { options, floors, walls } = volume
  const { far, datum, frame, seed } = plan
  const inStreet = k.scope === 'district'
  const count = floors.length - 1
  const { wall: main = 'brick', base = main, upper = main } = options
  const coats = [coat(base), coat(main), coat(upper)]
  const split = [floors[1] - 0.12, floors[count - 1] - 0.12]
  const paint = (y: number) => (count > 1 && y > split[1] ? coats[2] : y < split[0] ? coats[0] : coats[1])
  for (const wall of walls) {
    const w = lengthOf(wall)
    if (w < 0.03) continue
    if (wall.kind === 'party' && inStreet && volume !== plan.volumes[0] && !wall.openings.length) continue
    const [a, b] = [toWorld(frame, wall.p), toWorld(frame, wall.q)]
    const foot = wall.foot ?? (inStreet ? wallProfile(a, b, datum, -0.12).base : 0)
    const phase = (a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])) / w
    const steps = new Map<Opening, number>()
    const holes = new Map<Opening, Hole[]>()
    for (const o of wall.openings) {
      let step = o.level + 0.03
      if (!o.floor && inStreet && wall.foot === undefined) {
        const [x, z] = toWorld(frame, beside(wall, o.x, 0.4))
        step = walkHeight(x, z) - datum + 0.06
      }
      steps.set(o, step)
      holes.set(o, holesOf(o, foot, step))
    }
    const all = far ? [] : [...holes.values()].flat()
    alongEdge(k, wall.p, wall.q, () => {
      for (const { x0, x1, y0, y1, part } of wall.stretches) {
        if (Math.max(y0, y1) < foot + 0.05) continue
        const under =
          part && steepOver(part.planes, { p: beside(wall, x0, 0), q: beside(wall, x1, 0) }) ? 0.03 : 0
        const cut = all.flatMap((h): Hole[] => {
          const [l, r] = [Math.max(h.x - h.w / 2, x0), Math.min(h.x + h.w / 2, x1)]
          return r - l < 0.01 ? [] : [{ ...h, x: (l + r) / 2 - x0, w: r - l }]
        })
        k.at(x0, 0, 0, 0, () =>
          paintWall(k, {
            w: x1 - x0,
            base: foot,
            tops: [
              [0, y0 - under],
              [x1 - x0, y1 - under],
            ],
            holes: cut,
            paint,
            phase: phase + x0,
          })
        )
      }
      for (const { x0, x1, y0, y1, finish } of wall.patches)
        cladding(k, [x0, x1], [y0, y1], 0.02, finish, all, phase, !far)
      const top = Math.min(...wall.stretches.map((s) => Math.min(s.y0, s.y1)))
      if (wall.kind === 'outer')
        for (const [y, high, finish] of options.bands ?? [])
          if (y + high < top)
            for (const [l, r] of between(0, w, y, y + high, all))
              panel(k, l, r, y, y + high, 0.014, coat(finish), phase)
      if (options.piers && wall.kind === 'outer' && wall.bays.length > 2)
        for (const [i, x] of wall.bays.entries()) {
          const at = Math.max(0.18, Math.min(w - 0.18, x))
          if (far && i % 2) continue
          k.box(at, (foot + top) / 2, options.piers / 2, 0.36, top - foot, options.piers, coats[1].tint)
        }
      for (const o of wall.openings) {
        const own = holes.get(o)!
        if (o.letter === 'C')
          bay(
            k,
            wall,
            o,
            volume,
            paint,
            foot,
            {
              frame: options.frame ?? '#f0efea',
              glazing: options.glazing ?? 'plain',
              seed: seed + Math.round(o.x),
              close: false,
            },
            far
          )
        else if (far) distant(k, o, own, options)
        else if (/[UTO]/.test(o.letter)) {
          const ring = options.arch ? coat(options.lintel ?? options.wall ?? 'brick') : undefined
          if (o.letter !== 'O') parking(k, wall, own[0], o, paint(o.top), foot, ring)
          else if (ring) arch(k, o.x - o.w / 2, o.x + o.w / 2, o.top, paint(o.top), ring)
        } else paintOpening(k, plan, volume, wall, o, own, paint, steps.get(o)!)
      }
    })
  }
  if (volume.hung) {
    const [a, b, c, d] = volume.ring.map(([u, v]): Point => [u, volume.foot!, -v])
    quad(k, d, c, b, a, dim(options.trim ?? '#e9e8e1', 0.8))
  }
  paintTop(k, plan, volume)
}

/** Projection of the roof beyond a wall. */
function outOf(wall: Wall, { overhang = 0.3 }: Volume['options']) {
  if (wall.kind === 'party') return 0.02
  const main = wall.stretches.reduce((a, b) => (b.x1 - b.x0 > a.x1 - a.x0 ? b : a), wall.stretches[0])
  if (!main) return 0
  if (main.part?.parapet || (!main.part && !overhang)) return 0
  if (!level(main)) return 0.08
  // A steep lower slope starts at the wall itself.
  const slope = main.part ? Math.max(...main.part.planes.map((p) => Math.hypot(p[0], p[1]))) : 0
  return slope > 1.4 ? 0.05 : overhang
}
function grown(walls: Wall[], outs: number[]) {
  const ring: Vec2[] = []
  walls.forEach((a, i) => {
    const j = (i + 1) % walls.length
    const b = walls[j]
    const [la, lb] = [lengthOf(a), lengthOf(b)]
    const [au, av, bu, bv] = [
      (a.q[0] - a.p[0]) / la,
      (a.q[1] - a.p[1]) / la,
      (b.q[0] - b.p[0]) / lb,
      (b.q[1] - b.p[1]) / lb,
    ]
    const [p, q] = [beside(a, la, outs[i]), beside(b, 0, outs[j])]
    const turn = au * bv - av * bu
    if (Math.abs(turn) < 0.12) ring.push(p, q)
    else {
      const t = ((q[0] - p[0]) * bv - (q[1] - p[1]) * bu) / turn
      ring.push([p[0] + au * t, p[1] + av * t])
    }
  })
  return ring
}
/** Lines round a part of the roof, positive on the inside. */
const sides = ({ ring, reach }: Part): Plane[] =>
  ring?.map((a, i) => {
    const b = ring[(i + 1) % ring.length]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const [u, v] = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]
    return [u, v, reach - u * a[0] - v * a[1]]
  }) ?? []
/** What is left of a convex piece outside a convex hole. */
function outside(ring: Vec2[], hole: Plane[]) {
  const result: Vec2[][] = []
  let rest = ring
  for (const [a, b, c] of hole) {
    if (!rest.length) break
    const out = clip(rest, [-a, -b, -c])
    if (out.length) result.push(out)
    rest = clip(rest, [a, b, c])
  }
  return result
}
/** Visible slopes of every part. The last list is the flat deck where no part reaches. */
export function roofPieces(volume: Volume): Slope[][] {
  const { walls, parts, options, deck } = volume
  const outer = walls.filter((w) => w.kind !== 'step')
  const pieces = convexParts(
    grown(
      outer,
      outer.map((w) => outOf(w, options))
    )
  )
  const result = parts.map((part, i): Slope[] =>
    pieces.flatMap((piece) => {
      let own = [piece]
      for (const side of sides(part)) own = own.map((r) => clip(r, side)).filter((r) => r.length)
      return own.flatMap((ring) =>
        part.planes.flatMap((plane, n): Slope[] => {
          let rest = ring
          part.planes.forEach((other, m) => {
            if (m !== n && rest.length)
              rest = clip(rest, [
                other[0] - plane[0],
                other[1] - plane[1],
                other[2] - plane[2] + (m < n ? -2e-7 : 0),
              ])
          })
          let left = rest.length ? [rest] : []
          parts.forEach((other, j) => {
            if (j === i || !left.length) return
            const higher = [
              ...sides(other),
              ...other.planes.map(
                ([a, b, c]): Plane => [a - plane[0], b - plane[1], c - plane[2] + (j < i ? 1e-5 : -1e-5)]
              ),
            ]
            left = left.flatMap((r) => outside(r, higher))
          })
          return left.map((r) => ({ ring: r, plane }))
        })
      )
    })
  )
  let bare = parts.some((p) => !p.ring) ? [] : pieces
  for (const part of parts) bare = bare.flatMap((r) => outside(r, sides(part)))
  return [...result, bare.map((ring) => ({ ring, plane: [0, 0, deck] as Plane }))]
}

function paintTop(k: Kit, plan: BlockPlan, volume: Volume) {
  const { options, parts, walls, ring } = volume
  const { far, seed } = plan
  const { trim = '#e9e8e1', gutter = '#2b2d2f', overhang = 0.3 } = options
  // The tiles only ask for the frame and the start of their courses.
  const about = { frame: plan.frame, eaves: options.eaves!, far } as HomePlan
  roofPieces(volume).forEach((own, i) => {
    const part = parts[i]
    const cover =
      part && !part.flat
        ? (part.cover ?? options.cover ?? 'slate')
        : (options.cover?.startsWith('felt') && options.cover) || 'felt:#6d6f6d'
    for (const slope of own) tiles(k, about, slope, cover)
    if (!part || part.flat) return
    const crest = options.crest ?? (cover.startsWith('slate') ? '#53575b' : dim(colourOf(cover), 0.9))
    for (const { p, q } of creases(own))
      k.rod(p[0], p[1] + 0.02, p[2], q[0], q[1] + 0.02, q[2], 0.09, crest, far ? 4 : 5)
  })
  const outer = walls.filter((w) => w.kind !== 'step')
  outer.forEach((wall, i) => {
    if (wall.kind === 'party') return
    const long = lengthOf(wall)
    const out = outOf(wall, options)
    const turn = (a: Wall, b: Wall) =>
      (a.q[0] - a.p[0]) * (b.q[1] - b.p[1]) - (a.q[1] - a.p[1]) * (b.q[0] - b.p[0]) > 0
    const [before, after] = [outer[(i + outer.length - 1) % outer.length], outer[(i + 1) % outer.length]]
    // The eaves run on round an outer corner.
    const ends: Vec2 = [
      turn(before, wall) ? outOf(before, options) : 0,
      turn(wall, after) ? outOf(after, options) : 0,
    ]
    alongEdge(k, wall.p, wall.q, () => {
      if (options.gablePosts && !far)
        wall.stretches.forEach((s, j) => {
          const next = wall.stretches[j + 1]
          if (!next || s.y1 < s.y0 + 0.4 || next.y1 > next.y0 - 0.4 || next.x1 - s.x0 > 6.5) return
          const drop = Math.min(0.75, (s.y1 - s.y0) * 0.6)
          const wide = (2 * drop * (s.x1 - s.x0)) / (s.y1 - s.y0)
          k.box(s.x1, s.y1 - drop / 2 + 0.2, 0.07, 0.1, drop + 0.5, 0.09, trim)
          k.box(s.x1, s.y1 - drop, 0.07, wide, 0.11, 0.08, trim)
        })
      for (const s of wall.stretches) {
        const [x0, x1] = [s.x0 < 0.02 ? -ends[0] : s.x0, s.x1 > long - 0.02 ? long + ends[1] : s.x1]
        const [x, w] = [(x0 + x1) / 2, x1 - x0]
        if (w < 0.05) continue
        if (s.part?.parapet || (s.part?.flat && !overhang)) {
          coping(k, s, options.eaves!, trim, coat(options.upper ?? options.wall ?? 'brick'), far)
          continue
        }
        if (!level(s)) {
          verge(k, s, trim)
          continue
        }
        const y = s.part ? roofHeight(s.part.planes, beside(wall, (s.x0 + s.x1) / 2, out)) : s.y0
        if (!s.part || s.part.flat) {
          k.box(x, y - 0.09, out / 2, w, 0.24, Math.max(0.06, out), trim)
          continue
        }
        k.box(x, y - 0.075, out / 2, w, 0.15, Math.max(0.05, out), trim)
        const falls = y < s.y0 - 0.005
        if (falls && !far) k.box(x, y - 0.03, out + 0.04, w, 0.08, 0.09, gutter)
        if (falls && !far && w > 4.5 && volume.foot === undefined) {
          const low = wall.openings.some((o) => Math.abs(o.x - s.x0 - 0.14) < o.w / 2 + 0.08)
            ? undefined
            : s.x0 + 0.14
          if (low !== undefined) k.cyl(low, (y - 0.2) / 2 + 0.05, 0.055, 0.036, 0.036, y - 0.1, gutter, 6)
        }
        slopesParts(k, plan, volume, wall, s)
      }
    })
  })
  // Copings and verges where one part stands above another.
  for (const wall of walls)
    if (wall.kind === 'step')
      alongEdge(k, wall.p, wall.q, () => {
        for (const s of wall.stretches)
          if (s.part?.parapet) coping(k, s, s.y0 - s.part.parapet, trim, coat(options.wall ?? 'brick'), far)
          else if (!level(s)) {
            // The many sides of a turret have none.
            if (s.part?.ring?.length === 4) verge(k, s, trim)
          } else if (!far) k.box((s.x0 + s.x1) / 2, s.y0 - 0.06, 0.03, s.x1 - s.x0, 0.14, 0.08, trim)
      })
  if (far) return
  const main = volume === plan.volumes[0]
  if (!main) return
  const roofAt = (p: Vec2) => {
    const part = shown(parts, p)
    return part ? roofHeight(part.planes, p) : volume.deck
  }
  for (const [u, v, wide, deep, high] of options.plant ?? []) {
    const y = roofAt([u, v])
    k.box(u, y + high / 2, -v, wide, high, deep, '#8d9294')
    k.box(u, y + high, -v, wide + 0.08, 0.06, deep + 0.08, '#6f7476')
    for (let i = 1; i < 5; i++) k.box(u, y + (high * i) / 5, -v, wide + 0.03, 0.03, deep + 0.03, '#747a7c')
  }
  for (const [u, v, pots = 2] of options.stacks ?? []) {
    const wall = coat(options.stackWall ?? options.wall ?? 'brick')
    const top = Math.max(options.ridge!, roofAt([u, v])) + 0.9
    const low = roofAt([u, v]) - 0.6
    k.box(u, (low + top) / 2, -v, 0.6, top - low, 0.45 + pots * 0.24, wall.tint)
    k.box(u, top + 0.03, -v, 0.7, 0.1, 0.55 + pots * 0.24, wall.tint)
    for (let i = 0; i < pots; i++)
      k.cyl(u, top + 0.26, -v + (i - (pots - 1) / 2) * 0.27, 0.09, 0.11, 0.36, '#a5553c', 7)
  }
  if (options.solar) solar(k, plan, volume, ring, options.solar, seed)
}
/** Inner side and coping of the wall round a flat roof. */
function coping(k: Kit, { x0, x1, y0, part }: Stretch, eaves: number, trim: string, wall: Coat, far: boolean) {
  const w = x1 - x0,
    x = (x0 + x1) / 2
  const roof = part ? y0 - part.parapet : eaves
  if (part?.parapet)
    k.at(x, 0, -0.25, Math.PI, () => panel(k, -w / 2, w / 2, roof - 0.02, y0, 0, shaded(wall, 0.85)))
  k.box(x, y0 + 0.025, -0.115, w + 0.06, far ? 0.08 : 0.05, 0.33, trim)
}
function verge(k: Kit, { x0, x1, y0, y1 }: Stretch, trim: string) {
  const d = Math.hypot(x1 - x0, y1 - y0)
  if (d > 0.1)
    k.box((x0 + x1) / 2, (y0 + y1) / 2 - 0.085, 0.045, d, 0.17, 0.07, trim, 0, 0, Math.atan2(y1 - y0, x1 - x0))
}
/** Dormers and roof lights over one stretch of the eaves. */
function slopesParts(k: Kit, plan: BlockPlan, { options, parts }: Volume, wall: Wall, s: Stretch) {
  const { dormers, roofLights, knee, frame = '#f0efea' } = options
  const long = s.x1 - s.x0
  const { far, seed } = plan
  if (!s.part || s.part.flat) return
  const own = s.part
  const height = (x: number, d: number) => {
    const p = beside(wall, x, -d)
    return shown(parts, p) === own ? roofHeight(own.planes, p) : undefined
  }
  if (dormers) {
    const [step, w = 1, high = 1.2] = dormers
    const count = Math.floor((long + 0.4) / step)
    for (let i = 0; i < count; i++) {
      const x = s.x0 + ((i + 0.5) * long) / count
      const top =
        own.planes.length > 3 && knee ? s.y0 + knee[0] - 0.14 : Math.min(options.ridge! - 0.35, s.y0 + 2)
      const low = top - high
      let v = 0.04
      while (v < 4 && (height(x, v) ?? 99) < low - 0.1) v += 0.05
      let back = v + 0.3
      while (back < 6 && (height(x, back) ?? 99) < top + 0.11) back += 0.1
      if ([-1, 1].some((e) => height(x + e * (w / 2 + 0.15), v) === undefined)) continue
      dormer(k, {
        u: x,
        w,
        low,
        high,
        lights: w > 0.8 ? 2 : 1,
        v,
        back,
        foot: height(x, v)! - 0.14,
        frame,
        wall: options.dormerWall ?? 'board:#6b6e70',
        glazing: options.glazing === 'top' ? 'top' : 'plain',
        seed: seed + i,
        far,
      })
    }
  }
  if (roofLights && !far) {
    const count = Math.floor(long / roofLights)
    for (let i = 0; i < count; i++) {
      const x = s.x0 + ((i + 0.5) * long) / count
      const spot = (dx: number, d: number): Point => [x + dx, (height(x, d) ?? NaN) + 0.05, -d]
      const [near, away] = [1.3, 2.3]
      if ([near, away].some((d) => [-0.6, 0.6].some((e) => height(x + e, d) === undefined))) continue
      quad(k, spot(-0.45, near), spot(0.45, near), spot(0.45, away), spot(-0.45, away), '#4c5053')
      const up = (p: Point): Point => [p[0], p[1] + 0.012, p[2]]
      quad(
        k,
        up(spot(-0.37, near + 0.09)),
        up(spot(0.37, near + 0.09)),
        up(spot(0.37, away - 0.09)),
        up(spot(-0.37, away - 0.09)),
        glass
      )
    }
  }
}
/** Panels in rows on a flat roof, or flat on the slope which looks most to the south. */
function solar(k: Kit, plan: BlockPlan, volume: Volume, ring: Vec2[], wanted: number, seed: number) {
  const { parts, options, deck } = volume
  const { frame } = plan
  const south: Vec2 = (() => {
    const [o, s] = [toLocal(frame, [0, 0]), toLocal(frame, [0, 1])]
    return [s[0] - o[0], s[1] - o[1]]
  })()
  const dark = '#1d2735'
  let left = wanted
  const clear = (u: number, v: number) =>
    [-1.4, 0, 1.4].every((a) => [-1.4, 0, 1.4].every((b) => within([u + a, v + b], ring))) &&
    !plan.volumes.some(
      (o) =>
        o !== volume &&
        o.foot !== undefined &&
        within(
          [u, v],
          grown(
            o.walls,
            o.walls.map(() => 1)
          )
        )
    ) &&
    !(options.plant ?? []).some(([x, y, w, d]) => Math.abs(u - x) < w / 2 + 1 && Math.abs(v - y) < d / 2 + 0.9)
  const flat = parts.filter((p) => p.flat)
  if (flat.length) {
    const us = ring.map((p) => p[0]),
      vs = ring.map((p) => p[1])
    for (let v = Math.max(...vs) - 1.8; v > Math.min(...vs) && left > 0; v -= 1.7)
      for (let u = Math.min(...us) + 1.8; u < Math.max(...us) && left > 0; u += 1.72) {
        const part = shown(parts, [u, v])
        if (!clear(u, v) || (part && !part.flat)) continue
        const y = part ? heightAt(part.planes[0], [u, v]) : deck
        k.box(u, y + 0.26, -v, 1.66, 0.04, 1, dark, (south[1] < 0 ? 1 : -1) * 0.2)
        left--
      }
    return
  }
  const best = roofPieces(volume)
    .flat()
    .map((s) => ({
      s,
      size:
        Math.abs(
          s.ring.reduce((sum, [u, v], i) => {
            const [a, b] = s.ring[(i + 1) % s.ring.length]
            return sum + u * b - a * v
          }, 0)
        ) / 2,
    }))
    // Rising away from the south means facing it.
    .map(({ s, size }) => ({ s, value: -(s.plane[0] * south[0] + s.plane[1] * south[1]) * Math.min(size, 40) }))
    .sort((a, b) => b.value - a.value)[0]?.s
  if (!best) return
  const [a, b] = best.plane
  const steep = Math.hypot(a, b) || 1
  const [up, side]: Vec2[] = [
    [a / steep, b / steep],
    [b / steep, -a / steep],
  ]
  const fall = Math.hypot(1, steep)
  const on = (p: Vec2): Vec2 => [p[0] * side[0] + p[1] * side[1], (p[0] * up[0] + p[1] * up[1]) * fall]
  const back = ([s, t]: Vec2): Vec2 => [s * side[0] + (t / fall) * up[0], s * side[1] + (t / fall) * up[1]]
  const flatRing = best.ring.map(on)
  const [s0, s1] = [Math.min(...flatRing.map((p) => p[0])), Math.max(...flatRing.map((p) => p[0]))]
  const [t0, t1] = [Math.min(...flatRing.map((p) => p[1])), Math.max(...flatRing.map((p) => p[1]))]
  for (let t = t1 - 0.6 - 1.65; t > t0 && left > 0; t -= 1.7)
    for (let s = s0 + 0.5 + (seed % 3) * 0.2; s + 1 < s1 && left > 0; s += 1.04) {
      const corners: Vec2[] = [
        [s, t],
        [s + 1, t],
        [s + 1, t + 1.65],
        [s, t + 1.65],
      ].map((p) => back(p as Vec2))
      if (!corners.every((p) => within(p, best.ring))) continue
      const [c, d, e, f] = corners.map((p): Point => [p[0], heightAt(best.plane, p) + 0.09, -p[1]])
      // The two axes may turn either way.
      const facesUp = (d[2] - c[2]) * (e[0] - c[0]) - (d[0] - c[0]) * (e[2] - c[2]) > 0
      if (facesUp) quad(k, c, d, e, f, dark)
      else quad(k, f, e, d, c, dark)
      left--
    }
}

// Extend one edge and shorten the other by half the width times the tangent
// of half the turn. Both runs then share a diagonal across the paving. Keep
// square ends if the walk doubles back or a short run would fold over.
function pathMitres(line: Vec2[], half: number) {
  const cuts = [0]
  for (let i = 1; i < line.length - 1; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]]
    const x = b[0] - a[0],
      z = b[1] - a[1]
    const u = c[0] - b[0],
      v = c[1] - b[1]
    const product = Math.hypot(x, z) * Math.hypot(u, v)
    const span = product + x * u + z * v
    if (span <= 0.5 * product) return
    cuts.push((half * (x * v - z * u)) / span)
  }
  cuts.push(0)
  for (let i = 1; i < line.length; i++) {
    const d = lengthOf({ p: line[i - 1], q: line[i] })
    if (d < 0.2 || d - Math.abs(cuts[i - 1] + cuts[i]) < 0.05) return
  }
  return cuts
}

export function paintBlockPlan(k: Kit, plan: BlockPlan) {
  const { frame, options, far, seed } = plan
  const yaw = Math.atan2(-frame.dz, frame.dx)
  k.at(frame.x, 0, frame.z, yaw, () => {
    for (const volume of plan.volumes) paintVolume(k, plan, volume)
    if (far) return
    const { slab = '#d9d8d2' } = options
    for (const wall of plan.volumes[0].walls) {
      const top = Math.max(
        0,
        ...wall.openings.filter((o) => /[AB]/.test(o.letter)).map((o) => (o.floor ? o.level : 0))
      )
      if (top) posts(k, plan, wall, top, slab)
    }
  })
  if (k.scope !== 'district' || far) return
  terrain(k, () =>
    k.at(frame.x, 0, frame.z, yaw, () => {
      for (const { line, wide } of plan.paths) {
        const local = line.map((p) => toLocal(frame, p))
        const cuts = options.mitrePaths && local.length > 2 ? pathMitres(local, wide / 2) : undefined
        for (let i = 1; i < local.length && wide; i++) {
          const run = { p: local[i - 1], q: local[i] }
          const long = lengthOf(run)
          if (long < 0.2) continue
          const start = cuts?.[i - 1] ?? 0,
            end = cuts?.[i] ?? 0
          const ring = [
            beside(run, -start, wide / 2),
            beside(run, long + end, wide / 2),
            beside(run, long - end, -wide / 2),
            beside(run, start, -wide / 2),
          ]
          k.convexGround(
            ring.map(([u, v]): Vec2 => [u, -v]),
            -0.014,
            'flags:#cfc8ba'
          )
        }
      }
      for (const ring of plan.strips)
        k.convexGround(
          ring.map(([u, v]): Vec2 => [u, -v]),
          -0.014,
          'flags:#cfc8ba'
        )
      for (const { ring } of plan.under)
        k.convexGround(
          ring.map(([u, v]): Vec2 => [u, -v]),
          0.012,
          'asphalt:#a5a19a'
        )
      const like = { options: { wall: options.wall }, seed } as HomePlan
      for (const item of plan.items) paintItem(k, like, item, seed)
    })
  )
}
/** Posts below balconies and decks, from the ground to the highest slab. */
function posts(k: Kit, plan: BlockPlan, wall: Wall, top: number, tint: string) {
  const long = lengthOf(wall)
  for (const p of postsOf(plan)) {
    const [a, b] = [p[0] - wall.p[0], p[1] - wall.p[1]]
    const [u, v] = [(wall.q[0] - wall.p[0]) / long, (wall.q[1] - wall.p[1]) / long]
    const [x, out] = [a * u + b * v, a * v - b * u]
    if (x < -0.1 || x > long + 0.1 || out < 0.5 || out > 2.2) continue
    const [wx, wz] = toWorld(plan.frame, p)
    const foot = k.scope === 'district' ? walkHeight(wx, wz) - plan.datum - 0.1 : 0
    k.box(p[0], (foot + top) / 2, -p[1], 0.11, top - foot, 0.11, tint)
  }
}

/** The block on this outline. Buildings outside the street files keep their own painter. */
export function flatBlocks(k: Kit, site: Feature, extra?: (k: Kit, building: Feature, eaves: number) => void) {
  const plan = blockPlans.get(site.id)
  if (!plan) return false
  paintBlockPlan(k, plan)
  extra?.(k, site, plan.volumes[0].options.eaves!)
  return true
}
export { along }
