import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  casement,
  downpipe,
  edge,
  iron,
  opening,
  pitch,
  saddle,
  stack,
  wall,
  white,
  type Opening,
  type Point,
} from './magdaleneVillage'

// Low brown-brick homes on Honey Hill, by C. J. Bourne, 1957-59. The
// dated views show plain white lights below dark pantiled eaves.
// https://www.geograph.org.uk/photo/2210783
// https://www.geograph.org.uk/photo/4434676
// https://www.geograph.org.uk/photo/5905378
export const brick = 'stock:#cdc2a8',
  tile = 'slate:#80716a'
const crest = 'slate:#6b5d57',
  coursed = 'stock:#ab9b8d'

export interface Side {
  windows?: number[]
  doors?: number[]
  /** Three lights over one painted panel. */
  bay?: number
}

/** Window and door positions run from the left end, in metres. */
export function front(k: Kit, site: Feature, a: Vec2, b: Vec2, eaves: number, side: Side = {}) {
  const holes: (Opening & { kind: string })[] = [
    ...(side.windows ?? []).map((x) => ({ ...opening(x, 1.05, 0.98, 2.1, 0.09), kind: 'window' })),
    ...(side.doors ?? []).map((x) => ({ ...opening(x, 0.94, 0.03, 2.1, 0.14), kind: 'door' })),
    ...(side.bay
      ? [-1.12, 0, 1.12].map((u) => ({ ...opening(side.bay! + u, 0.86, 0.98, 2.12, 0.08), kind: 'bay' }))
      : []),
  ]
  const kinds = holes.map((o) => o.kind)
  wall(k, site, a, b, eaves, brick, holes, (list, w, base, grade) => {
    list.forEach((o, i) => {
      if (kinds[i] === 'door') return entry(k, o, base, grade)
      casement(k, o, kinds[i] === 'bay' ? 1 : 2, { sill: white, curtain: i % 2 ? '#a9a69b' : undefined })
    })
    if (side.bay) {
      const x = side.bay - w / 2
      k.box(x, 0.72, 0.03, 3.3, 0.4, 0.06, '#2c5957')
      k.box(x, 0.9, 0.06, 3.36, 0.05, 0.13, white)
    }
    k.box(0, 0.2, 0.004, w, 0.075, 0.01, coursed)
    if (side.doors || side.windows?.length === 2) downpipe(k, w / 2 - 0.2, eaves - 0.15, base, iron, 0.08)
  })
}

function entry(k: Kit, o: Opening, base: number, grade: (x: number) => number) {
  const step = Math.max(0.03, grade(o.x)) + 0.05,
    h = o.head - step,
    z = -o.depth + 0.03
  k.box(o.x, step + h / 2, z, o.w, h, 0.05, '#2d5275')
  k.box(o.x, step + h * 0.72, z + 0.03, 0.46, 0.62, 0.02, 'glass:#59666c')
  for (const s of [-1, 1]) {
    k.box(o.x + s * (o.w / 2 - 0.03), step + h / 2, z + 0.02, 0.06, h, 0.07, white)
    k.box(o.x + s * 0.25, step + h * 0.72, z + 0.035, 0.03, 0.68, 0.03, '#24435f')
  }
  k.box(o.x, o.head - 0.03, z + 0.02, o.w, 0.06, 0.07, white)
  k.box(o.x + 0.34, step + 1.02, z + 0.05, 0.03, 0.14, 0.04, '#b6b4ae')
  k.box(o.x, (step + base) / 2, 0.1, o.w + 0.24, step - base, 0.5, 'stone:#aaa498')
}

export function roof(k: Kit, corners: Vec2[], eaves: number, ridge: number, stacks: number[]) {
  saddle(k, corners, eaves, ridge, {
    tint: tile,
    wall: brick,
    over: 0.3,
    verge: 0.07,
    crest,
    under: '#ddd9cc',
    gutter: iron,
  })
  const [a, b, c, d] = corners
  const yaw = Math.atan2(a[0] - d[0], a[1] - d[1])
  const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  for (const u of stacks)
    stack(k, ...along(mid(a, d), mid(b, c), u), 0.72, 0.72, ridge - 0.7, ridge + 0.85, brick, { yaw })
}

/** Carry a ridge into the slope of the house in front, between two valleys. */
export function valley(k: Kit, left: Vec2, right: Vec2, eaves: number, ridge: number, reach: number) {
  const w = Math.hypot(right[0] - left[0], right[1] - left[1])
  const n: Vec2 = [(right[1] - left[1]) / w, (left[0] - right[0]) / w]
  const at = ([x, z]: Vec2, d: number, y: number): Point => [x - d * n[0], y, z - d * n[1]]
  const mid: Vec2 = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2]
  for (const p of [left, right])
    pitch(k, [at(p, 0, eaves), at(p, 0.45, eaves), at(mid, reach, ridge), at(mid, 0, ridge)], tile)
  edge(k, at(mid, 0, ridge), at(mid, reach, ridge), 0.1, crest)
}
