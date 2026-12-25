import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'

// Parts of the Fitzwilliam College Hall by Denys Lasdun, with the wall and
// window pieces that its kitchen, chapel and library share.
// The brick of the older ranges, as in ./lasdunRange.ts.
export const brick = 'stock:#8d929e',
  concrete = 'plaster:#cfc7b4',
  weathered = 'plaster:#a39e92',
  timber = '#6b5442',
  umber = 'metal:#7d5145',
  felt = 'matte:#8f8d86',
  dark = 'glass:#39444b'
const pale = 'matte:#abbfaa',
  green = 'matte:#95ae9e',
  dull = 'matte:#7f9b91',
  shade = 'matte:#5d736b',
  white = '#eceae3'

/** Left edge, sill, width and height of an opening on the current wall. */
export type Hole = [x: number, y: number, w: number, h: number]

/** Upright face at depth z, seen from +Z. */
export function face(k: Kit, l: number, r: number, low: number, high: number, z: number, finish: string) {
  if (r - l < 1e-3 || high - low < 1e-3) return
  k.tri([l, low, z], [r, low, z], [r, high, z], finish)
  k.tri([l, low, z], [r, high, z], [l, high, z], finish)
}

/** A wall face with its openings left out. The masonry runs on evenly round them. */
export function pierced(k: Kit, [l, r]: Vec2, [low, high]: Vec2, holes: Hole[], finish: string, z = 0) {
  const cuts = [l, r, ...holes.flatMap(([x, , w]) => [x, x + w])]
    .filter((x) => x >= l && x <= r)
    .sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i]
    if (b - a < 1e-3) continue
    let y = low
    for (const [, sill, , h] of holes
      .filter(([x, , w]) => x < b - 1e-3 && x + w > a + 1e-3)
      .sort((p, q) => p[1] - q[1])) {
      face(k, a, b, y, sill, z, finish)
      y = Math.max(y, sill + h)
    }
    face(k, a, b, y, high, z, finish)
  }
}

/** The four sides of an opening, from the wall face to the given depth behind it. */
export function lining(k: Kit, [x, y, w, h]: Hole, depth: number, finish: string, z = 0, sill = finish) {
  const X = x + w,
    Y = y + h,
    b = z - depth
  sheet(
    k,
    [
      [x, y, z],
      [x, y, b],
      [x, Y, b],
      [x, Y, z],
    ],
    finish
  )
  sheet(
    k,
    [
      [X, y, b],
      [X, y, z],
      [X, Y, z],
      [X, Y, b],
    ],
    finish
  )
  sheet(
    k,
    [
      [x, y, z],
      [X, y, z],
      [X, y, b],
      [x, y, b],
    ],
    sill
  )
  sheet(
    k,
    [
      [x, Y, b],
      [X, Y, b],
      [X, Y, z],
      [x, Y, z],
    ],
    finish
  )
}

/** One sheet of glass at depth z with its frame. `posts` and `rails` are distances from the lower left. */
export function light(
  k: Kit,
  [x, y, w, h]: Hole,
  z: number,
  {
    frame = timber,
    glass = dark,
    posts = [],
    rails = [],
    bar = 0.07,
  }: { frame?: string; glass?: string; posts?: number[]; rails?: number[]; bar?: number } = {}
) {
  face(k, x, x + w, y, y + h, z, glass)
  for (const s of [bar / 2, w - bar / 2, ...posts]) k.box(x + s, y + h / 2, z + 0.03, bar, h, 0.07, frame)
  for (const v of [bar / 2, h - bar / 2, ...rails])
    k.box(x + w / 2, y + v, z + 0.03, w - 2 * bar, bar, 0.06, frame)
}

/** An opening in a drum: its middle as an angle, its sill, width and height. */
export type Slit = [angle: number, y: number, w: number, h: number]
/** Turn of one facet. A large drum needs more of them to look round. */
const fine = (r: number) => (r > 5 ? 0.1 : 0.19)
const round = (r: number, a: number, y: number): P3 => [r * Math.cos(a), y, r * Math.sin(a)]

/** Part of an upright drum about the origin, facing outwards. Angles turn from +X to +Z. */
export function drum(
  k: Kit,
  r: number,
  [from, to]: Vec2,
  [low, high]: Vec2,
  finish: string,
  { slits = [], facet = fine(r), inward = false }: { slits?: Slit[]; facet?: number; inward?: boolean } = {}
) {
  const span = ([a, , w]: Slit): Vec2 => [a - w / r / 2, a + w / r / 2]
  const cuts = [from, to, ...slits.flatMap(span)].sort((a, b) => a - b)
  const patch = (a: number, b: number, y: number, Y: number) => {
    if (Y - y < 1e-3) return
    const uv: Vec2[] = [
      [-b * r, y],
      [-a * r, y],
      [-a * r, Y],
      [-b * r, Y],
    ]
    const ring = [round(r, b, y), round(r, a, y), round(r, a, Y), round(r, b, Y)]
    for (const [p, q, t] of [
      [0, 1, 2],
      [0, 2, 3],
    ])
      if (inward) k.tri(ring[q], ring[p], ring[t], finish, [uv[q], uv[p], uv[t]])
      else k.tri(ring[p], ring[q], ring[t], finish, [uv[p], uv[q], uv[t]])
  }
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i],
      n = Math.ceil((b - a) / facet)
    if (b - a < 1e-4) continue
    const here = slits
      .filter((slit) => span(slit)[0] < b - 1e-4 && span(slit)[1] > a + 1e-4)
      .sort((p, q) => p[1] - q[1])
    for (let j = 0; j < n; j++) {
      const [p, q] = [a + ((b - a) * j) / n, a + ((b - a) * (j + 1)) / n]
      let y = low
      for (const [, sill, , h] of here) {
        patch(p, q, y, sill)
        y = sill + h
      }
      patch(p, q, y, high)
    }
  }
}

/** Draw in the frame of a flat opening in a drum. X runs along the chord and Z faces out. */
export function atSlit(k: Kit, r: number, a: number, paint: () => void) {
  k.at(r * Math.cos(a), 0, r * Math.sin(a), Math.PI / 2 - a, paint)
}

/** Level ring between two radii, facing up. */
export function annulus(k: Kit, [r, R]: Vec2, [from, to]: Vec2, y: number, finish: string, facet = fine(R)) {
  const n = Math.ceil((to - from) / facet)
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n]
    quad(k, round(r, a, y), round(r, b, y), round(R, b, y), round(R, a, y), finish)
  }
}

function quad(k: Kit, a: P3, b: P3, c: P3, d: P3, finish: string) {
  k.tri(a, b, c, finish)
  k.tri(a, c, d, finish)
}

// Heights of the lantern above the Hall floor. The posts, arches and lips follow
// the photographs from the west, scaled to the surveyed roof and hood tips.
const half = 8.25,
  bay = half / 3,
  spring = 10.4,
  crown = 11.72,
  valley = 12.02,
  tip = 12.88,
  deck = 12.04

type Station = { x: number; foot: P3; lip: P3 }
/** Points along one side: half a hood round each corner and six full ones between. */
function stations(): Station[] {
  const lip = (x: number, rise: number): P3 => [x, valley + (tip - valley) * rise, half + 0.9 + 0.4 * rise]
  const corner = (side: number, i: number): Station => {
    const a = (i / 4) * (Math.PI / 2),
      x = side * (half + 1.3 * (1 - Math.cos(a)))
    return { x, foot: [side * half, spring, half], lip: lip(x, Math.sin(a)) }
  }
  const list = [4, 3, 2, 1].map((i) => corner(-1, i))
  for (let n = 0; n < 6; n++)
    for (let i = n ? 1 : 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI,
        x = (n - 2.5) * bay - (bay / 2) * Math.cos(a)
      list.push({ x, foot: [x, spring + (crown - spring) * Math.sin(a), half], lip: lip(x, Math.sin(a)) })
    }
  return [...list, ...[1, 2, 3, 4].map((i) => corner(1, i))]
}

/** The glass lantern under its white scalloped hoods, about its own centre. `base` is the roof round it. */
export function lantern(k: Kit, base: number) {
  const line = stations()
  // A hood rises straight from its arch, then leans further out towards the lip.
  const skin = ({ foot, lip }: Station, s: number): P3 => {
    const t = s * s
    return [
      foot[0] + (lip[0] - foot[0]) * t,
      foot[1] + (lip[1] - foot[1]) * s,
      foot[2] + (lip[2] - foot[2]) * t,
    ]
  }
  // The shell is 10 cm thick. Its cut edge faces out and up.
  const rim = ({ lip: [x, y, z] }: Station): P3 => [x, y + 0.075, z - 0.066]
  const back = (p: Station, s: number): P3 => {
    const [x, y, z] = skin(p, s)
    return [x, Math.max(deck, y + 0.09), z - 0.06]
  }
  const root = ({ foot }: Station): P3 => [foot[0], deck, half - 0.3]
  const steps = [0, 0.34, 0.68, 1]
  for (let side = 0; side < 4; side++)
    k.at(0, 0, 0, (side * Math.PI) / 2, () => {
      line.slice(1).forEach((q, i) => {
        const p = line[i]
        for (let j = 1; j < steps.length; j++) {
          const [a, b] = [skin(p, steps[j - 1]), skin(q, steps[j - 1])]
          if (b[0] - a[0] > 1e-4) k.tri(a, b, skin(q, steps[j]), white)
          k.tri(a, skin(q, steps[j]), skin(p, steps[j]), white)
        }
        quad(k, p.lip, q.lip, rim(q), rim(p), white)
        if (q.foot[0] - p.foot[0] > 1e-4) k.tri(root(q), root(p), back(p, 0.6), white)
        k.tri(root(q), back(p, 0.6), back(q, 0.6), white)
        quad(k, back(q, 0.6), back(p, 0.6), rim(p), rim(q), white)
        // Pane head outside, and the vault that carries the ceiling inside.
        const [a, b] = [p.foot, q.foot]
        if (b[0] - a[0] < 1e-4) return
        const z = half - 0.05,
          middle = Math.round((a[0] + b[0]) / 2 / bay - 0.5) * bay + bay / 2
        k.tri([middle, spring, z], [b[0], b[1], z], [a[0], a[1], z], 'plateGlass:#c3d3dc')
        quad(
          k,
          [b[0], b[1], z - 0.08],
          [a[0], a[1], z - 0.08],
          [a[0], 11.9, z - 0.08],
          [b[0], 11.9, z - 0.08],
          '#d8d3c8'
        )
      })
      face(k, -half, half, base, spring, half - 0.05, 'plateGlass:#c3d3dc')
      for (let i = 0; i < 6; i++)
        k.box(i * bay - half, (base + spring) / 2 + 0.03, half - 0.04, 0.17, spring - base + 0.1, 0.24, white)
      k.box(0, base + 0.07, half + 0.02, 2 * half + 0.2, 0.18, 0.16, '#d5d3ca')
      // Coffered ceiling, seen up through the glass.
      if (side < 2)
        for (const d of [-9, -6, -3, 0, 3, 6, 9]) {
          const turn = Math.PI / 4
          k.box(
            d * Math.sin(turn),
            11.68,
            d * Math.cos(turn),
            2 * (half * Math.SQRT2 - Math.abs(d)) - 0.4,
            0.44,
            0.17,
            '#a99e8b',
            0,
            turn
          )
        }
    })
  const level = (s: number, y: number, finish: string, down = false) => {
    const ring: P3[] = [
      [-s, y, -s],
      [-s, y, s],
      [s, y, s],
      [s, y, -s],
    ]
    sheet(k, down ? ring.reverse() : ring, finish)
  }
  level(half - 0.1, 11.9, '#b7ac99', true)
  level(half - 0.1, base + 0.03, '#4c3629')
  level(half, deck - 0.01, '#e9e8e2')
  for (const [x, z] of [
    [-2.4, -1.6],
    [2.6, -2],
    [-1.8, 2.6],
    [2.2, 2.2],
  ]) {
    k.box(x, deck + 0.12, z, 0.95, 0.24, 0.95, '#dcdad3')
    k.cyl(x, deck + 0.36, z, 0.12, 0.62, 0.26, '#eceae4', 8)
  }
}

/** Copper upper storey with eight canted window hoods. X runs along the wall, whose apron stands at z = front. */
export function copperFront(k: Kit, from: number, to: number, sill: number, head: number, front: number) {
  const pitch = (to - from) / 8,
    back = front - 0.5,
    glass = back + 0.05,
    top = head - 0.24
  const inner = 0.72,
    outer = 1.06
  const tones = [green, pale, dull, green, pale, green, dull]
  for (let i = 0; i <= 8; i++) {
    // Standing seams between the hoods, in sheets of slightly different age.
    const l = i ? from + (i - 0.5) * pitch + outer : from,
      r = i < 8 ? from + (i + 0.5) * pitch - outer : to,
      n = Math.max(1, Math.round((r - l) / 0.45))
    for (let j = 0; j < n; j++) {
      const a = l + ((r - l) * j) / n
      face(k, a, a + (r - l) / n, sill, head, back, tones[(i * 3 + j * 2) % 7])
      if (j) k.box(a, (sill + head) / 2, back + 0.04, 0.035, head - sill, 0.08, dull)
    }
  }
  for (let i = 0; i < 8; i++)
    k.at(from + (i + 0.5) * pitch, 0, 0, 0, () => {
      const low = sill + 0.12,
        high = head - 0.42
      for (const s of [-1, 1]) {
        const splay: P3[] = [
          [s * outer, sill, front],
          [s * inner, low, glass],
          [s * inner, high, glass],
          [s * outer, top, front],
        ]
        const cheek: P3[] = [
          [s * outer, sill, back],
          [s * (outer + 0.02), sill, front],
          [s * (outer + 0.02), top, front],
          [s * outer, top, back],
        ]
        // Draw each side in the order that faces it towards the window or away from it.
        sheet(k, s < 0 ? splay : [splay[1], splay[0], splay[3], splay[2]], pale)
        sheet(k, s < 0 ? cheek : [cheek[1], cheek[0], cheek[3], cheek[2]], s < 0 ? shade : dull)
        k.box(s * outer, (sill + top) / 2, front - 0.01, 0.06, top - sill, 0.05, green)
      }
      sheet(
        k,
        [
          [-inner, high, glass],
          [inner, high, glass],
          [outer, top, front],
          [-outer, top, front],
        ],
        pale
      )
      sheet(
        k,
        [
          [-outer, sill, front],
          [outer, sill, front],
          [inner, low, glass],
          [-inner, low, glass],
        ],
        green
      )
      // Timber sash. Some have a pale blind behind the upper light.
      const h = high - low,
        blind = i % 4 !== 1
      face(k, -inner, inner, low, low + h * 0.47, glass + 0.01, dark)
      face(k, -inner, inner, low + h * 0.47, high, glass + 0.01, blind ? 'glass:#9da39c' : dark)
      for (const s of [-1, 1]) k.box(s * (inner - 0.04), low + h / 2, glass + 0.05, 0.08, h, 0.08, timber)
      for (const v of [0.04, h * 0.47, h - 0.04])
        k.box(0, low + v, glass + 0.05, 2 * inner - 0.16, 0.08, 0.08, timber)
    })
  k.box(
    (from + to) / 2,
    head - 0.12,
    (front + back) / 2 + 0.02,
    to - from,
    0.24,
    front - back + 0.06,
    'matte:#bfcbc0'
  )
}

/** The wall from a to b in the current plan, seen from outdoors. X starts at a and Z faces out. */
export function along(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

/** Glazed timber pair of doors in an opening, with a pull on each leaf. */
export function doors(k: Kit, [x, y, w, h]: Hole, z: number, frame = timber, glass = dark, slats = false) {
  light(k, [x, y, w, h], z, { frame, glass: slats ? 'matte:#46362d' : glass, posts: [w / 2], bar: 0.1 })
  for (const s of [-1, 1]) {
    const mid = x + w / 2 + (s * w) / 4
    if (slats)
      for (const t of [-0.3, -0.1, 0.1, 0.3])
        k.box(mid + t * (w / 2), y + h / 2, z + 0.03, 0.07, h - 0.3, 0.05, '#6d503f')
    else k.box(mid, y + 0.2, z + 0.03, w / 2 - 0.14, 0.3, 0.06, frame)
    k.box(x + w / 2 + s * 0.12, y + 1.05, z + 0.09, 0.035, 0.5, 0.05, 'metal:#b9b4a6')
  }
}
