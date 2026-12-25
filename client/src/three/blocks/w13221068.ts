import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { terrain } from '../kit'
import {
  arms,
  brackets,
  column,
  disc,
  downpipe,
  edge,
  fill,
  glaze,
  howard,
  iron,
  joinery,
  gilt,
  lantern,
  lead,
  masonry,
  offset,
  dressing,
  pilaster,
  prism,
  rect,
  rusticated,
  shape,
  sill,
  slate,
  stained,
  sweep,
  turned,
  worn,
  type Hole,
} from '../regional/downingWest'
import { sheet, type P3 } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Howard Building, Downing College, by Quinlan Terry, built 1985 to 1987.
// North front: The wub, February 2009, CC BY-SA 3.0,
//   https://commons.wikimedia.org/wiki/Category:Downing_College,_Cambridge
// South loggia, east end and roof lanterns: Cambridge 2000 photo P6061129, 6 June 2000,
//   https://www.cambridge2000.com/cambridge2000/html/2000/P6061129.html
// Order, doorway, niches and loggia are also described in
//   https://homepages.bluffton.edu/~sullivanm/england/cambridge/downing/
// Cornice, ridge and lanterns: Environment Agency 1 m lidar. Other heights are
// scaled from the photographs to the cornice.
// Estimated: the west end, taken as the east end without its door, the doorway
// behind the shrubs in the photograph, and the backs of the lanterns.
const pipe = 'metal:#e2d6bd',
  boards = 'matte:#3b2c24'
const top = 7.9 // Capitals and foot of the entablature
const break_ = 0.36,
  half = 2.27 // The centre of the north front stands forward by this much over this half width.
const flank = 0.12 // Projection of a pilaster

const stone = { tints: [howard[1], howard[2], howard[2]], share: 0.24 }

type Side = {
  a: Vec2
  b: Vec2
  w: number
  at: (u: number, z: number) => Vec2
  paint: (draw: () => void) => void
}
/** One side by its ends. U runs from its middle. */
function side(k: Kit, a: Vec2, b: Vec2): Side {
  const w = length(a, b),
    [u, v] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w],
    mid: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return {
    a,
    b,
    w,
    at: (s, z) => [mid[0] + u * s - v * z, mid[1] + v * s + u * z],
    paint: (draw) => k.at(mid[0], 0, mid[1], yawOf(a, b), draw),
  }
}

/** Sash with its sill, set in an opening of the wall. */
function sash(k: Kit, hole: Hole, rows: number, cols = 3) {
  glaze(k, hole, cols, rows)
  sill(k, hole, dressing)
}

function north(k: Kit, w: number) {
  const outer = w / 2
  for (const s of [-1, 1]) {
    const bays: Hole[][] = [
      [
        { x: s * 3.72, y: 1.6, w: 1, h: 1.15 },
        { x: s * 3.72, y: 4.3, w: 1.15, h: 2.4 },
      ],
      [
        { x: s * 7.3, y: 1.6, w: 1, h: 1.15 },
        { x: s * 7.3, y: 4.3, w: 1.15, h: 2.4 },
      ],
    ]
    bays.forEach((holes, i) => {
      const [a, b] = i ? [5.5, 9.1] : [1.75, 5.5]
      masonry(k, s > 0 ? [a, b] : [-b, -a], [1.3, top + 0.05], howard[0], holes, { ...stone, seed: 5 + i + s })
      sash(k, holes[0], 2)
      sash(k, holes[1], 4)
    })
    // Channelled end bay with a niche between two small lights
    const x = s * 10.46,
      niche: Hole = { x, y: 3.85, w: 0.78, h: 2.05, head: 'arch' },
      low: Hole = { x, y: 1.6, w: 0.52, h: 1.15 },
      attic: Hole = { x, y: 6.75, w: 0.5, h: 0.55 }
    rusticated(
      k,
      s > 0 ? [9.4, outer - 0.6] : [0.6 - outer, -9.4],
      [1.3, top],
      0.41,
      howard[0],
      [low, niche, attic],
      2 + s
    )
    sash(k, low, 2, 2)
    glaze(k, attic, 1, 1, { kind: 'fixed' })
    for (const h of [niche, attic]) sill(k, h, dressing, 0.12, 0.09)
    const r = 0.39,
      spring = niche.y + niche.h - r
    turnedNiche(k, x, niche.y, spring, r)
    // The gutter pipe steps out round the entablature.
    const u = s * (half + 0.32)
    downpipe(k, u, 0.09, [1.42, top - 0.12], pipe)
    k.rod(u, top - 0.14, 0.09, u, top + 0.14, 0.33, 0.055, pipe, 7)
    k.rod(u, top + 0.12, 0.33, u, 9.1, 0.33, 0.055, pipe, 7)
    column(k, s * 1.75, 0.2, [1.42, top], 0.36)
  }

  // Doorway and the window over it
  const door: Hole = { x: 0, y: 0.3, w: 1.2, h: 2.4 },
    light: Hole = { x: 0, y: 4.45, w: 1.1, h: 2.45 }
  masonry(k, [-1.75, 1.75], [-0.15, top + 0.05], howard[0], [door, light], { ...stone, seed: 11, depth: 0.2 })
  glaze(k, light, 3, 4, { back: -0.12 })
  const frame = (hole: Hole, wide: number, out: number, ear: number) => {
    const h = hole.h + hole.y,
      x = hole.w / 2,
      X = x + wide
    const outline: Vec2[] = [
      [x, hole.y],
      [X, hole.y],
      [X, h - 0.22],
      [X + ear, h - 0.22],
      [X + ear, h + wide],
      [-X - ear, h + wide],
      [-X - ear, h - 0.22],
      [-X, h - 0.22],
      [-X, hole.y],
      [-x, hole.y],
      [-x, h],
      [x, h],
    ]
    prism(k, outline, 0, out, dressing)
  }
  frame(light, 0.2, 0.07, 0.07)
  k.box(0, 7.14, 0.07, 1.76, 0.08, 0.2, dressing)
  k.box(0, 4.39, 0.07, 1.7, 0.12, 0.24, dressing)
  frame(door, 0.2, 0.1, 0.12)
  fill(k, rect(0, 0.3, door.w, door.h), -0.165, 'matte:#1c1512')
  for (const s of [-1, 1]) {
    k.box((s * door.w) / 4, 1.5, -0.13, door.w / 2 - 0.012, 2.4, 0.06, boards)
    for (const y of [0.85, 1.65, 2.35])
      k.box((s * door.w) / 4, y, -0.095, 0.4, y > 2 ? 0.4 : 0.62, 0.02, boards)
    // Jambs with scrolled brackets below the cornice
    k.box(s * 1.06, 1.55, 0.05, 0.2, 3.1, 0.1, dressing)
    k.box(s * 1.02, 3.16, 0.11, 0.24, 0.42, 0.2, dressing)
  }
  fill(k, rect(0, 2.9, 1.9, 0.5), 0.09, dressing)
  k.box(0, 3.42, 0.17, 2.36, 0.09, 0.34, dressing)
  k.box(0, 3.49, 0.2, 2.5, 0.06, 0.4, worn)
  // Two swept halves of the pediment stop short of the shield.
  for (const s of [-1, 1]) {
    const curve = Array.from({ length: 8 }, (_, i): Vec2 => {
      const t = i / 7
      return [s * (1.2 - 0.94 * t), 3.53 + 0.68 * (t * t * (3 - 2 * t)) ** 0.8]
    })
    const under = curve.map(([x, y], i): Vec2 => [x - s * 0.02, y - 0.03 - 0.17 * Math.min(1, i / 2)])
    const ring = [...curve, ...under.reverse()].map(([x, y]): Vec2 => [x, Math.max(3.52, y)])
    prism(k, s > 0 ? ring : ring.reverse(), 0, 0.32, dressing)
    fill(
      k,
      [[s * 1.1, 3.52], ...curve.map(([x, y]): Vec2 => [x, y - 0.05]), [s * 0.26, 3.52]].filter(
        ([, y]) => y >= 3.52
      ) as Vec2[],
      0.1,
      howard[2]
    )
    prism(k, disc(s * 0.27, 4.08, 0.13, 8), 0.05, 0.36, dressing)
  }
  prism(
    k,
    [
      [-0.16, 3.52],
      [0.16, 3.52],
      [0.24, 3.86],
      [-0.24, 3.86],
    ],
    0.05,
    0.26,
    dressing
  )
  k.box(0, 3.89, 0.17, 0.56, 0.06, 0.32, worn)
  arms(k, 0, 4.36, 0.24, 0.6)
  // Two stone steps between the ends of the plinth
  for (const [y, z] of [
    [0.3, 0.66],
    [0.15, 1],
  ])
    k.box(0, y / 2 - 0.1, z / 2, 2.2, y + 0.2, z, worn)
}

/** Half-round recess with a quarter dome. */
function turnedNiche(k: Kit, x: number, foot: number, spring: number, r: number) {
  const n = 8,
    dome = [0, 0.3, 0.6, 0.85, 1].map(
      (t): Vec2 => [r * Math.cos((t * Math.PI) / 2), spring + r * Math.sin((t * Math.PI) / 2)]
    )
  const section: Vec2[] = [[r, foot], ...dome]
  const at = (i: number, [s, y]: Vec2): P3 => {
    const a = Math.PI * (0.5 + i / n)
    return [x + s * Math.sin(a), y, 0.04 + s * Math.cos(a)]
  }
  for (let i = 0; i < n; i++)
    for (let j = 1; j < section.length; j++) {
      const [p, q] = [section[j - 1], section[j]],
        uv = (s: number, y: number): Vec2 => [(s * Math.PI * r) / n, y]
      const [a, b, c, d] = [at(i + 1, p), at(i, p), at(i, q), at(i + 1, q)]
      if (q[0] > 1e-3) k.tri(d, c, b, howard[1], [uv(i + 1, q[1]), uv(i, q[1]), uv(i, p[1])])
      k.tri(d, b, a, howard[1], [uv(i + 1, q[1]), uv(i, p[1]), uv(i + 1, p[1])])
    }
  k.box(x, foot - 0.03, -0.17, 2 * r, 0.06, 0.4, dressing)
}

function end(k: Kit, w: number, door: boolean) {
  const outer = w / 2
  for (const u of [-1, 0, 1]) {
    const x = u * 3.5,
      holes: Hole[] = [{ x, y: 7, w: 0.62, h: 0.55 }]
    if (u) holes.push({ x, y: 4.1, w: 0.85, h: 2.2, head: 'arch' })
    else holes.push({ x, y: 4.75, w: 0.85, h: 1.35, head: 'round' })
    if (u || !door) holes.push({ x, y: 1.6, w: 0.75, h: 1.15 })
    const range: Vec2 = u < 0 ? [0.5 - outer, -1.6] : u ? [1.6, outer - 0.5] : [-1.9, 1.9]
    const entry: Hole = { x: 0, y: 0.12, w: 1.25, h: 2.6 }
    rusticated(
      k,
      range,
      [u || !door ? 1.3 : -0.15, top],
      0.41,
      howard[0],
      door && !u ? [...holes, entry] : holes,
      7 + u + (door ? 20 : 0)
    )
    glaze(k, holes[0], 2, 1, { kind: 'fixed' })
    glaze(k, holes[1], u ? 2 : 3, u ? 4 : 3, { kind: u ? 'sash' : 'fixed' })
    if (holes[2]) glaze(k, holes[2], 2, 2)
    for (const h of holes) if (h.head !== 'round') sill(k, h, dressing, 0.13)
    if (!u) edge(k, shape(holes[1], -0.09), 0.04, 0.1, dressing)
    if (!u) fill(k, shape(holes[1], -0.09), 0.1, dressing, [shape(holes[1])])
    if (!u) edge(k, shape(holes[1]), 0.04, 0.1, dressing, true)
    if (u || !door) continue
    k.box(0, 1.42, -0.12, 1.25, 2.6, 0.06, boards)
    for (const s of [-1, 1])
      for (const y of [0.8, 1.9]) k.box(s * 0.31, y, -0.085, 0.42, y > 1 ? 1.1 : 0.8, 0.02, boards)
    // Broad stone frame, frieze and a flat hood
    for (const s of [-1, 1]) k.box(s * 0.84, 1.36, 0.08, 0.42, 3.02, 0.16, dressing)
    k.box(0, 2.87, 0.07, 1.26, 0.3, 0.14, dressing)
    k.box(0, 3.2, 0.09, 2, 0.4, 0.18, dressing)
    k.box(0, 3.44, 0.2, 2.24, 0.1, 0.4, dressing)
    k.box(0, 3.52, 0.24, 2.38, 0.07, 0.48, worn)
    k.box(0, -0.02, 0.17, 1.9, 0.28, 0.34, worn)
  }
}

const loggia = { x: -0.24, half: 9.95, out: 2.3 }
function south(k: Kit, w: number) {
  const x0 = loggia.x,
    axes = [-9.75, -5.85, -1.95, 1.95, 5.85, 9.75].map((u) => x0 + u),
    bays = [-7.8, -3.9, 0, 3.9, 7.8].map((u) => x0 + u)
  const upper = bays.map((x): Hole => ({ x, y: x === x0 ? 4.2 : 4.75, w: 1.1, h: x === x0 ? 2.75 : 2.2 })),
    doors = bays.slice(1, 4).map((x): Hole => ({ x, y: 0.14, w: 1.3, h: 2.72 })),
    small = [bays[0], bays[4]].map((x): Hole => ({ x, y: 1.75, w: 0.85, h: 1.1 }))
  masonry(k, [-w / 2, w / 2], [-0.15, top + 0.05], howard[0], [...upper, ...doors, ...small], {
    ...stone,
    share: 0.17,
    seed: 31,
  })
  for (const h of upper) {
    glaze(k, h, h.x === x0 ? 2 : 3, 4, { kind: h.x === x0 ? 'casement' : 'sash' })
    if (h.x !== x0) sill(k, h, dressing)
  }
  for (const h of small) sash(k, h, 2)
  for (const h of doors) {
    const leaves = { ...h, h: 2.14 }
    glaze(k, leaves, 2, 3, { kind: 'fixed' })
    k.box(h.x, 1.2, -0.11, 0.13, 2.1, 0.06, joinery)
    k.box(h.x, 0.32, -0.11, 1.2, 0.3, 0.05, joinery)
    glaze(k, { ...h, y: 2.28, h: 0.58 }, 1, 1, { kind: 'fixed' })
    for (const u of [-0.38, 0, 0.38])
      fill(k, disc(h.x + u, 2.57, 0.17, 10), -0.125, joinery, [disc(h.x + u, 2.57, 0.135, 10)])
    k.box(h.x, 0.05, 0.12, 1.6, 0.16, 0.32, dressing)
  }
  k.at(x0, 0, 0, 0, () => {
    // Doric columns, then a frieze with triglyphs
    for (const x of axes) {
      const u = x - x0
      turned(
        k,
        u,
        2.06,
        [
          [0.24, -0.1],
          [0.235, 1],
          [0.2, 2.68],
          [0.225, 2.7],
          [0.2, 2.73],
          [0.2, 2.82],
          [0.27, 2.92],
        ],
        joinery,
        10
      )
      k.box(u, 2.96, 2.06, 0.56, 0.09, 0.56, dressing)
    }
    const { half: h, out } = loggia
    const line: Vec2[] = [
      [-h, 0],
      [-h, out],
      [h, out],
      [h, 0],
    ]
    sweep(
      k,
      line,
      [
        [-0.44, 3.26],
        [-0.44, 3],
        [0, 3],
        [0, 3.2],
        [0.035, 3.22],
        [0.035, 3.27],
        [0, 3.28],
        [0, 3.56],
        [0.06, 3.6],
        [0.22, 3.63],
        [0.22, 3.72],
        [0.26, 3.76],
      ],
      dressing
    )
    sweep(
      k,
      line,
      [
        [0.26, 3.76],
        [-0.05, 3.81],
      ],
      stained
    )
    const flat = (y: number, up: boolean, finish: string) => {
      const p: P3[] = [
        [-h, y, 0],
        [-h, y, out],
        [h, y, out],
        [h, y, 0],
      ]
      sheet(k, up ? p : p.reverse(), finish)
    }
    flat(3.25, false, 'plaster:#e6dfd0')
    flat(3.8, true, 'metal:#8d9294')
    const triglyph = (n: number, run: number) => {
      for (let i = 0; i < n; i++) fill(k, rect(((i + 0.5) / n - 0.5) * run, 3.285, 0.2, 0.27), 0.014, worn)
    }
    k.at(0, 0, out, 0, () => triglyph(31, 2 * h))
    for (const s of [-1, 1]) k.at(s * h, 0, out / 2, (s * Math.PI) / 2, () => triglyph(4, out))
    // Balustrade between pedestals over the columns
    const rail = (n: number, run: number) => {
      k.box(0, 3.86, 0, run, 0.13, 0.24, dressing)
      k.box(0, 4.5, 0, run, 0.1, 0.25, dressing)
      k.box(0, 4.57, 0, run, 0.05, 0.31, stained)
      for (let i = 0; i < n; i++)
        turned(
          k,
          ((i + 0.5) / n - 0.5) * run,
          0,
          [
            [0.055, 3.92],
            [0.095, 4.1],
            [0.04, 4.32],
            [0.075, 4.46],
          ],
          dressing,
          5
        )
    }
    const pedestal = () => {
      k.box(0, 4.19, 0, 0.36, 0.78, 0.32, dressing)
      k.box(0, 4.6, 0, 0.44, 0.06, 0.4, stained)
    }
    for (const x of axes) k.at(x - x0, 0, 2.12, 0, pedestal)
    for (const x of bays) k.at(x - x0, 0, 2.12, 0, () => rail(10, 3.54))
    for (const s of [-1, 1]) k.at(s * 9.77, 0, 1, (s * Math.PI) / 2, () => rail(6, 1.94))
    // Lanterns on the wall between the doors
    for (const u of [-5.85, -1.95, 1.95, 5.85]) {
      k.box(u, 2.56, 0.1, 0.05, 0.05, 0.2, iron)
      lantern(k, u, 2.02, 0.2, 0.2, 0.46)
    }
    for (const s of [-1, 1]) k.box(s * 9.75, 1.45, 0.05, 0.4, 3.1, 0.1, dressing)
  })
  for (const s of [-1, 1]) {
    downpipe(k, s * (w / 2 - 1.35), 0.09, [0.1, top - 0.12], pipe)
    k.rod(s * (w / 2 - 1.35), top - 0.14, 0.09, s * (w / 2 - 1.35), top + 0.14, 0.33, 0.055, pipe, 7)
    k.rod(s * (w / 2 - 1.35), top + 0.12, 0.33, s * (w / 2 - 1.35), 9.1, 0.33, 0.055, pipe, 7)
  }
  if (k.scope === 'district')
    terrain(k, () =>
      k.convexGround(
        [
          [x0 - 10.2, 0],
          [x0 - 10.2, 2.62],
          [x0 + 10.2, 2.62],
          [x0 + 10.2, 0],
        ],
        -0.012,
        'flags:#dccfb5'
      )
    )
}

/** Gable over the three middle bays. Its roof runs back into the main slope. */
function pediment(k: Kit) {
  const base = 9.5,
    w = half + 0.72,
    apex = 10.72,
    face = break_ + 0.13,
    slope = Math.atan2(apex - base, w)
  fill(
    k,
    [
      [-w + 0.4, base],
      [w - 0.4, base],
      [0, apex - 0.16],
    ],
    face,
    howard[2]
  )
  for (const s of [-1, 1]) {
    const band = (low: number, up: number, out: number, finish: string) => {
      const ring: Vec2[] = [
        [s * (w - (low * w) / (apex - base)), base],
        [s * w, base],
        [s * w, base + up],
        [0, apex + up],
        [0, apex - low],
      ]
      prism(k, s > 0 ? ring : ring.reverse(), face, out, finish)
    }
    band(0.24, 0.001, break_ + 0.56, dressing)
    const lip: Vec2[] = [
      [s * w, base],
      [s * (w + 0.05), base + 0.1],
      [0, apex + 0.11],
      [0, apex],
    ]
    prism(k, s > 0 ? lip : lip.reverse(), face, break_ + 0.7, worn)
    for (let i = 0; i < 6; i++) {
      const t = 0.16 + i * 0.145
      k.box(
        s * w * (1 - t),
        base + t * (apex - base) - 0.32,
        face + 0.13,
        0.17,
        0.15,
        0.3,
        dressing,
        0,
        0,
        -s * slope
      )
    }
  }
  // Main roof: 9.53 high at 0.62 m outside the wall and 11.5 at the ridge.
  const meet = (y: number) => 0.62 - (y - 9.53) / 0.3167
  for (const s of [-1, 1]) {
    const eaves: Vec2 = [s * (w + 0.05), base + 0.1],
      p: P3[] = [
        [eaves[0], eaves[1], break_ + 0.7],
        [0, apex + 0.11, break_ + 0.7],
        [0, apex + 0.11, meet(apex + 0.11)],
        [eaves[0], eaves[1], meet(eaves[1])],
      ]
    sheet(k, s > 0 ? p : p.reverse(), slate)
  }
  for (const u of [-1, 0, 1]) {
    const x = u * (w - 0.42),
      y = u ? base + 0.32 : apex + 0.12
    k.at(x, y, break_ + 0.28, 0, () => {
      k.box(0, 0.02, 0, 0.44, 0.44, 0.44, dressing)
      k.box(0, 0.26, 0, 0.54, 0.07, 0.54, worn)
      turned(
        k,
        0,
        0,
        [
          [0.17, 0.29],
          [0.07, 0.37],
          [0.07, 0.45],
          [0.24, 0.58],
          [0.31, 0.76],
          [0.31, 0.83],
          [0.27, 0.85],
          [0.12, 1.02],
          [0.08, 1.14],
          [0.13, 1.18],
          [0.05, 1.22],
          [0.1, 1.31],
          [0, 1.41],
        ],
        worn,
        9
      )
    })
  }
}

/** Square lead lantern with louvres and a gilt fish on the vane. */
function vaneLantern(k: Kit, x: number) {
  k.at(x, 0, 0, 0, () => {
    k.box(0, 11.5, 0, 1.05, 0.72, 1.05, lead)
    k.box(0, 11.9, 0, 1.16, 0.07, 1.16, lead)
    k.box(0, 12.25, 0, 0.66, 0.66, 0.66, 'matte:#3c4142')
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * 0.37, 12.25, b * 0.37, 0.16, 0.7, 0.16, lead)
    for (const turn of [0, 0.5, 1, 1.5])
      k.at(0, 0, 0, turn * Math.PI, () => {
        for (let i = 0; i < 4; i++) k.box(0, 12.03 + i * 0.15, 0.36, 0.6, 0.03, 0.1, lead, 0.5)
      })
    k.box(0, 12.62, 0, 1.08, 0.08, 1.08, lead)
    k.cyl(0, 12.8, 0, 0.09, 0.72, 0.3, lead, 4, 0, Math.PI / 4)
    k.rod(0, 12.9, 0, 0, 13.45, 0, 0.018, gilt, 5)
    k.at(0, 13.46, 0, 0, () => {
      const fish: Vec2[] = [
        [-0.34, 0],
        [-0.16, -0.09],
        [0.12, -0.07],
        [0.26, 0],
        [0.4, -0.11],
        [0.36, 0.03],
        [0.4, 0.15],
        [0.26, 0.05],
        [0.12, 0.09],
        [-0.16, 0.1],
      ]
      prism(k, fish, -0.015, 0.015, gilt)
      k.at(0, 0, -0.015, Math.PI, () => fill(k, fish.map(([u, v]): Vec2 => [-u, v]).reverse(), 0, gilt))
    })
  })
}

const model: BuildingDetail = {
  id: 'w13221068',
  name: 'Howard Building, Downing College',
  view: [348.4, 383.6, 352.9, 391.6, 5],
  eaves: 9.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    const p = site.points,
      [A, B, C, D] = [p[1], p[2], p[3], p[5]]
    const S = side(k, A, B),
      E = side(k, B, C),
      N = side(k, C, D),
      W = side(k, D, A)
    S.paint(() => south(k, S.w))
    E.paint(() => end(k, E.w, true))
    N.paint(() => north(k, N.w))
    W.paint(() => end(k, W.w, false))

    // Pilasters: corner piers turn from one front to the next.
    const order: Vec2 = [1.42, top],
      leg = 0.63
    for (const [one, corner, two] of [
      [W, A, S],
      [S, B, E],
      [E, C, N],
      [N, D, W],
    ] as const)
      pilaster(k, [one.at(one.w / 2 - leg, 0), corner, two.at(leg - two.w / 2, 0)], order, flank)
    const flat = (s: Side, u: number) => pilaster(k, [s.at(u - 0.375, 0), s.at(u + 0.375, 0)], order, flank)
    for (const u of [5.5, 9.1]) for (const s of [-1, 1]) flat(N, s * u)
    for (const s of [-1, 1]) {
      flat(E, s * 1.75)
      flat(W, s * 1.75)
    }

    // The plinth opens at both doors and ends on the south front with the corner piers.
    const die = 0.24,
      gap = 1.12,
      short = 0.98
    const pedestal: Vec2[] = [
      [0.12, -0.15],
      [0.12, 0.2],
      [0.03, 0.3],
      [0, 0.32],
      [0, 1.16],
      [0.05, 1.2],
      [0.11, 1.26],
      [0.11, 1.36],
      [0.02 - die, 1.43],
    ]
    const corner = (a: Side, v: Vec2, b: Side) => offset([a.at(0, 0), v, b.at(0, 0)], die)[1]
    const forward = (s: number): Vec2[] => [N.at(s * (half + 0.12), die), N.at(s * (half + 0.12), die + break_)]
    sweep(
      k,
      [E.at(gap, 0), E.at(gap, die), corner(E, C, N), ...forward(-1), N.at(-gap, die + break_), N.at(-gap, 0)],
      pedestal,
      dressing
    )
    sweep(
      k,
      [
        N.at(gap, 0),
        N.at(gap, die + break_),
        ...forward(1).reverse(),
        corner(N, D, W),
        corner(W, A, S),
        S.at(short - S.w / 2, die),
        S.at(short - S.w / 2, 0),
      ],
      pedestal,
      dressing
    )
    sweep(
      k,
      [S.at(S.w / 2 - short, 0), S.at(S.w / 2 - short, die), corner(S, B, E), E.at(-gap, die), E.at(-gap, 0)],
      pedestal,
      dressing
    )
    // Top of the plinth under the columns
    N.paint(() => {
      for (const s of [-1, 1]) k.box((s * (gap + half)) / 2, 1.39, 0.24, half - gap + 0.3, 0.07, 0.5, dressing)
    })
    S.paint(() => k.box(0, 0.08, 0.02, S.w - 2 * short, 0.44, 0.1, worn))

    // Underside of the entablature where it stands forward over the columns
    N.paint(() => {
      const [x, y] = [half + 0.02, top + 0.002]
      sheet(
        k,
        [
          [-x, y, 0],
          [x, y, 0],
          [x, y, break_ + 0.02],
          [-x, y, break_ + 0.02],
        ],
        dressing
      )
    })

    // Entablature all round, with the middle of the north front forward
    const ring = [A, B, C, N.at(-half, 0), N.at(-half, break_), N.at(half, break_), N.at(half, 0), D]
    sweep(
      k,
      ring,
      [
        [0, top],
        [0.13, top],
        [0.13, 8.12],
        [0.16, 8.13],
        [0.16, 8.36],
        [0.23, 8.44],
        [0.23, 8.5],
        [0.13, 8.53],
        [0.13, 8.88],
        [0.2, 8.95],
        [0.2, 9.18],
        [0.56, 9.18],
      ],
      dressing,
      true
    )
    sweep(
      k,
      ring,
      [
        [0.56, 9.18],
        [0.56, 9.32],
        [0.6, 9.34],
        [0.7, 9.46],
        [0.7, 9.5],
        [0.5, 9.54],
      ],
      worn,
      true
    )
    brackets(k, ring, 0.52, 9.09, [0.18, 0.5], dressing, true)
    N.paint(() => {
      pediment(k)
      k.box(0, 8.7, break_ + 0.14, 0.86, 0.36, 0.06, 'portland:#dedbd4')
    })

    // Hipped roof with lead on the ridge and hips
    const eaves = offset([A, B, C, D], 0.62, true),
      mid = side(k, W.at(0, 0), E.at(0, 0))
    const l = mid.at(-7.2, 0),
      r = mid.at(7.2, 0),
      up = ([x, z]: Vec2, y: number): P3 => [x, y, z]
    const [a, b, c, d] = eaves.map((v) => up(v, 9.53)),
      [q, s] = [up(l, 11.5), up(r, 11.5)]
    sheet(k, [a, b, s, q], slate)
    sheet(k, [b, c, s], slate)
    sheet(k, [c, d, q, s], slate)
    sheet(k, [d, a, q], slate)
    for (const [from, to] of [
      [a, q],
      [d, q],
      [b, s],
      [c, s],
      [q, s],
    ])
      k.rod(...from, ...to, 0.08, lead, 6)
    mid.paint(() => {
      for (const u of [-6.5, 6.5]) vaneLantern(k, u)
    })
    return true
  },
}
export default model
