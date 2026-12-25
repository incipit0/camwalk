import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { panel } from '../wallPanel'
import { beam } from './conduitShell'
import { reveal } from './eddingtonElevations'
import { sheet, threshold, walls, type P3 } from './placeParts'

// Shared parts of the Ironworks homes. Every wall is a sheet of brick cut by
// its openings, with the windows set back in real reveals. Sizes are metres.
export const zinc = 'metal:#7d8386',
  satin = 'metal:#b3b1a3',
  felt = 'matte:#a1a7a6',
  glass = 'glass:#46525c',
  blind = 'glass:#a4aaa8'
const soldier = 0.215

export type Opening = {
  /** Centre along the wall, then the height of the foot. */
  x: number
  y: number
  w: number
  h: number
  deep?: number
  /** Finish of the reveal if it is not the wall. */
  lining?: string
  /** Leave out the upright bricks over the opening. */
  plain?: boolean
  /** Painted from the middle of the foot, on the plane at the back of the reveal. */
  fill?: (k: Kit, w: number, h: number, deep: number) => void
}

/** Upright bricks flush with the wall, over a window or along a parapet. */
export function soldiers(k: Kit, l: number, r: number, y: number, finish: string, tall = soldier) {
  const [b, t]: Vec2[] = [
    [0, l],
    [tall, r],
  ]
  k.tri([l, y, 0], [r, y, 0], [r, y + tall, 0], finish, [b, [0, r], t])
  k.tri([l, y, 0], [r, y + tall, 0], [l, y + tall, 0], finish, [b, t, [tall, l]])
}

/** Convex piece of the current wall. Its courses run on from the pieces beside it. */
export function upright(k: Kit, corners: Vec2[], finish: string) {
  const ring = corners.filter(([x, y], i) => {
    const [u, v] = corners[(i || corners.length) - 1]
    return Math.hypot(x - u, y - v) > 1e-3
  })
  const [a, ...rest] = ring.map(([x, y]): P3 => [x, y, 0])
  for (let i = 1; i < rest.length; i++) k.tri(a, rest[i - 1], rest[i], finish)
}

/** One wall face at local z = 0, cut by rectangular openings. */
export function pierced(k: Kit, [l, r]: Vec2, [b, t]: Vec2, finish: string, openings: Opening[] = []) {
  const cuts = openings.map((o) => ({ l: o.x - o.w / 2, r: o.x + o.w / 2, b: o.y, t: o.y + o.h }))
  openings.forEach((o, i) => {
    if (o.plain) return
    const { l, r, t: head } = cuts[i]
    cuts.push({ l, r, b: head, t: head + soldier })
    soldiers(k, l, r, head, finish)
  })
  const levels = [b, t, ...cuts.flatMap((c) => [c.b, c.t])].filter((y) => y >= b && y <= t)
  const ys = [...new Set(levels.map((y) => Math.round(y * 1e4) / 1e4))].sort((p, q) => p - q)
  ys.slice(1).forEach((top, i) => {
    const mid = (ys[i] + top) / 2
    let x = l
    const beside = cuts.filter((c) => c.b < mid && c.t > mid).sort((p, q) => p.l - q.l)
    for (const c of [...beside, { l: r, r }]) {
      if (c.l - x > 1e-3) panel(k, (x + c.l) / 2, mid, 0, c.l - x, top - ys[i], finish)
      x = Math.max(x, c.r)
    }
  })
  for (const { x, y, w, h, deep = 0.2, lining = finish, fill } of openings) {
    reveal(k, x, y + h / 2, w, h, -deep, 0, lining)
    if (fill) k.at(x, y, -deep, 0, () => fill(k, w, h, deep))
  }
}

type Light = { frame?: string; cols?: number; rail?: number; sill?: boolean; tint?: string; shade?: number }
/** Fill of a window: one sheet of glass, a slim frame and a metal sill to the face of the wall. */
export const light =
  ({ frame = satin, cols = 1, rail = 0, sill = true, tint = glass, shade = 0 }: Light = {}) =>
  (k: Kit, w: number, h: number, deep: number) => {
    const t = 0.06
    panel(k, 0, h / 2, 0.012, w, h, tint)
    // A blind drawn part of the way down
    if (shade) panel(k, 0, h * (1 - shade / 2), 0.018, w - 2 * t, h * shade, blind)
    for (const s of [-1, 1]) k.box((s * (w - t)) / 2, h / 2, 0.035, t, h, 0.07, frame)
    for (const y of [t / 2, h - t / 2]) k.box(0, y, 0.035, w - 2 * t, t, 0.07, frame)
    for (let i = 1; i < cols; i++) k.box((i / cols - 0.5) * w, h / 2, 0.04, 0.09, h - 2 * t, 0.08, frame)
    if (rail) k.box(0, rail, 0.03, w - 2 * t, 0.06, 0.06, frame)
    if (sill) k.box(0, -0.008, deep / 2 + 0.03, w, 0.036, deep + 0.05, frame)
  }

/** Fill of a doorway: painted leaf with a glazed slot, in a slim frame over a step. */
export const door =
  (paint: string, frame = satin) =>
  (k: Kit, w: number, h: number, deep: number) => {
    const t = 0.06,
      leaf = w - 2 * t
    for (const s of [-1, 1]) k.box((s * (w - t)) / 2, h / 2, 0.035, t, h, 0.07, frame)
    k.box(0, h - t / 2, 0.035, leaf, t, 0.07, frame)
    k.box(0, h / 2 - t / 2 + 0.02, 0.03, leaf, h - t - 0.04, 0.05, paint)
    panel(k, -leaf * 0.24, h * 0.55, 0.058, 0.13, h * 0.62, glass)
    k.box(leaf * 0.36, h * 0.46, 0.08, 0.035, 0.36, 0.05, 'metal:#b9bcbb')
    k.box(0, 0.005, deep / 2 + 0.06, w, 0.04, deep + 0.12, 'stone:#c4c1b8')
  }

/** Fill of a garage: a sectional door with four joints. */
export const sectional = (paint: string) => (k: Kit, w: number, h: number, deep: number) => {
  panel(k, 0, h / 2, 0.02, w, h, paint)
  for (let i = 1; i < 5; i++) panel(k, 0, (i / 5) * h, 0.026, w, 0.022, 'matte:#5d6163')
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.03), h / 2, 0.04, 0.06, h, 0.08, paint)
  k.box(0.1, h * 0.42, 0.04, 0.16, 0.04, 0.05, 'metal:#2d3032')
  k.box(0, 0, deep / 2, w, 0.02, deep, 'stone:#b9b6ae')
}

/** Square downpipe under a hopper, on the current wall. */
export function downpipe(k: Kit, x: number, foot: number, top: number, finish = zinc) {
  k.box(x, top, 0.12, 0.26, 0.26, 0.22, finish)
  k.box(x, (foot + top) / 2, 0.075, 0.09, top - foot, 0.09, finish)
}

/** Metal capping along the top of the current wall, between two points. */
export function coping(k: Kit, [x, y]: Vec2, [u, v]: Vec2, deep = 0.34) {
  const run = Math.hypot(u - x, v - y)
  k.box(
    (x + u) / 2,
    (y + v) / 2 + 0.03,
    0.045 - deep / 2,
    run + 0.06,
    0.09,
    deep,
    zinc,
    0,
    0,
    Math.atan2(v - y, u - x)
  )
}

/** A point some share of the way along the front and some metres behind it, in the frame of the front wall. */
export type At = (share: number, back: number) => Vec2
export function fronted(
  k: Kit,
  site: Feature,
  front: number,
  paint: (w: number, depth: number, at: At) => void
) {
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => site.points[(front + i) % 4])
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2,
    yaw = yawOf(a, b),
    [cos, sin] = [Math.cos(yaw), Math.sin(yaw)],
    depth = (length(b, c) + length(a, d)) / 2
  const at: At = (share, back) => {
    const v = back / depth
    const [p, q] = [0, 1].map((i) => {
      const [near, far] = [a[i] + (b[i] - a[i]) * share, d[i] + (c[i] - d[i]) * share]
      return near + (far - near) * v
    })
    return [(p - x) * cos - (q - z) * sin, (p - x) * sin + (q - z) * cos]
  }
  k.at(x, 0, z, yaw, () => paint(length(a, b), depth, at))
}
/** Level or sloping roof, given as shares along the front, metres back and heights. */
export const roof = (k: Kit, at: At, corners: P3[], finish = felt) =>
  sheet(
    k,
    corners.map(([share, back, y]): P3 => {
      const [x, z] = at(share, back)
      return [x, y, z]
    }),
    finish
  )

/** A shallow box of glass on a roof with the given pitch along X. */
export const rooflight = (k: Kit, x: number, y: number, z: number, pitch = 0, w = 0.9, d = 1.2) => {
  k.box(x, y + 0.05, z, w, 0.12, d, 'metal:#5a6063', 0, 0, pitch)
  k.box(
    x - Math.sin(pitch) * 0.065,
    y + 0.05 + Math.cos(pitch) * 0.065,
    z,
    w - 0.12,
    0.01,
    d - 0.12,
    glass,
    0,
    0,
    pitch
  )
}

type Balcony = {
  /** How far the plate stands out. Zero gives a plain guard in front of the doors. */
  out: number
  /** Tint of the metal, then of the upright shadows in it. */
  mesh: [string, string]
  cheek?: string
}
/**
 * Metal guard over a pair of glazed doors. The foot of the doors is at y. The
 * sheet has fine holes, which would shimmer from across the street.
 */
function balcony(k: Kit, x: number, y: number, { out, mesh, cheek }: Balcony) {
  const w = out ? 1.7 : 1.15,
    high = 1.05,
    z = out || 0.12,
    [rail, shadow] = mesh
  const guard = (l: number, r: number, foot: number) => {
    const top = foot + high,
      n = Math.round((r - l) / 0.09)
    panel(k, (l + r) / 2, foot + high / 2, 0, r - l, high, rail)
    for (let i = 1; i < n; i++)
      panel(k, l + (i / n) * (r - l), foot + high / 2, 0.006, 0.025, high - 0.08, shadow)
    k.box((l + r) / 2, top, 0, r - l + 0.04, 0.045, 0.04, rail)
  }
  const foot = out ? y - 0.2 : y + 0.02
  k.at(x, 0, z, 0, () => {
    guard(-w / 2, w / 2, foot)
    for (const s of [-1, 1]) k.box((s * w) / 2, foot + high / 2, 0, 0.035, high, 0.035, rail)
  })
  if (out) {
    for (const s of [-1, 1])
      k.at(x + (s * w) / 2, 0, out / 2, (s * Math.PI) / 2, () => guard(-out / 2, out / 2, foot))
    k.box(x, y - 0.12, out / 2, w - 0.03, 0.16, out - 0.03, rail)
  } else for (const s of [-1, 1]) k.box(x + s * 0.5, foot + 0.5, 0.06, 0.03, 0.05, 0.12, rail)
  if (cheek) for (const s of [-1, 1]) k.box(x + s * 0.585, y + 1.09, 0.05, 0.25, 2.18, 0.1, cheek)
}

export type Tall = {
  brick: string
  /** Outer flank, where it is not the same brick. */
  flank?: string
  /** Index of the front edge. */
  front: number
  /** End of the front that carries the downpipe, seen from the street. -1 is left. */
  side: 1 | -1
  ground: 'garage' | 'window'
  door: string
  balcony: Balcony
  /** Slot windows in the outer flank: metres from the back, height of the foot. */
  slots?: Vec2[]
  /** Low flat-roofed room behind. */
  annexe?: boolean
  /** Varies the blinds from home to home. */
  seed: number
}
// Levels of the three-storey homes. The strings run just above the heads.
const top = 9.7,
  low = 9,
  level = 2.5,
  strings = [2.42, 5.3, 8.2]
/** One of a pair of flat-roofed, three-storey homes, mirrored about the downpipe that they share. */
export function tallHome(k: Kit, site: Feature, home: Tall) {
  const { brick, side, seed } = home
  walls(k, site, top, (face, base, i) => {
    const { w } = face,
      role = (i - home.front + 4) % 4
    const line = (y: number) => k.box(0, y, 0.01, w + 0.02, 0.065, 0.04, brick)
    if (!role) {
      // Metres from the downpipe to the place along the wall
      const x = (u: number) => side * (w / 2 - u)
      const inner = 0.25 * w,
        outer = 0.73 * w
      const foot = (u: number) => threshold(k, site, face, x(u)) + 0.03
      const [step, drive] = [foot(inner), foot(outer - 0.15)]
      const shade = (n: number) => [0, 0.35, 0, 0.6, 0][(seed * 3 + n) % 5]
      pierced(k, [-w / 2, w / 2], [base, top - soldier], brick, [
        { x: x(inner), y: 6.55, w: 0.85, h: 1.45, fill: light({ shade: shade(0) }) },
        { x: x(outer), y: 6.55, w: 0.85, h: 1.45, fill: light({ shade: shade(1) }) },
        { x: x(outer), y: 3, w: 0.9, h: 2.15, fill: light({ rail: 0.75, shade: shade(2) }) },
        {
          x: x(inner),
          y: 3,
          w: 0.95,
          h: 2.15,
          plain: !!home.balcony.cheek,
          fill: light({ cols: 2, sill: false }),
        },
        home.ground === 'garage'
          ? {
              x: x(outer - 0.15),
              y: drive,
              w: 2.4,
              h: 2.27 - drive,
              deep: 0.4,
              plain: true,
              fill: sectional('matte:#d3d1c6'),
            }
          : { x: x(outer), y: 0.75, w: 1, h: 1.5, fill: light({ rail: 0.45, shade: shade(3) }) },
        {
          x: x(inner),
          y: step,
          w: 1.05,
          h: 2.27 - step,
          deep: home.ground === 'garage' ? 0.9 : 0.35,
          plain: true,
          fill: door(home.door),
        },
      ])
      soldiers(k, -w / 2, w / 2, top - soldier, brick)
      strings.forEach(line)
      coping(k, [-w / 2, top], [w / 2, top])
      balcony(k, x(inner), 3, home.balcony)
      if (side > 0) downpipe(k, w / 2, base, 8.75)
      return
    }
    if (role === 2) {
      const glazed = light({ sill: false })
      pierced(
        k,
        [-w / 2, w / 2],
        [base, low],
        brick,
        [6.55, 3.6, ...(home.annexe ? [] : [0.12])].flatMap((y) =>
          [-0.23, 0.24].map((u) => ({
            x: u * w,
            y,
            w: y < 1 && u < 0 ? 2 : 1,
            h: y < 1 ? 2.1 : 1.4,
            deep: 0.12,
            plain: true,
            fill: y < 1 && u < 0 ? light({ cols: 2, sill: false }) : glazed,
          }))
        )
      )
      coping(k, [-w / 2, low], [w / 2, low])
      if (home.annexe) annexe(k, w, brick)
      return
    }
    // Only the flank away from the partner shows.
    if ((role === 1) === side > 0) return
    const x = (back: number) => (role === 1 ? back - w / 2 : w / 2 - back),
      finish = home.flank ?? brick
    pierced(
      k,
      [-w / 2, w / 2],
      [base, low],
      finish,
      home.slots?.map(([back, y]) => ({ x: x(w - back), y, w: 0.42, h: 1.6, fill: light() }))
    )
    const slope: Vec2[] = [
      [x(0), low],
      [x(w), low],
      [x(level), top],
      [x(0), top],
    ]
    upright(k, role === 1 ? slope : slope.reverse(), finish)
    strings.forEach((y) => k.box(0, y, 0.01, w + 0.02, 0.065, 0.04, finish))
    coping(
      k,
      ...([
        [x(0), top],
        [x(level), top],
      ].sort((p, q) => p[0] - q[0]) as [Vec2, Vec2])
    )
    coping(
      k,
      ...([
        [x(level), top],
        [x(w), low],
      ].sort((p, q) => p[0] - q[0]) as [Vec2, Vec2])
    )
  })
  fronted(k, site, home.front, (_w, depth, at) => {
    const y = top - 0.05
    roof(k, at, [
      [0, 0, y],
      [1, 0, y],
      [1, level, y],
      [0, level, y],
    ])
    roof(k, at, [
      [0, level, y],
      [1, level, y],
      [1, depth, low - 0.03],
      [0, depth, low - 0.03],
    ])
    const [x, z] = at(0.5, 5)
    k.at(x, 0, z, Math.PI / 2, () =>
      rooflight(k, 0, y - ((5 - level) / (depth - level)) * (top - low), 0, 0.11)
    )
  })
}

/** Low room across the back of the current wall. */
function annexe(k: Kit, w: number, brick: string) {
  const out = 4,
    high = 3
  k.at(0, 0, out, 0, () => {
    pierced(k, [-w / 2, w / 2], [-0.4, high], brick, [
      { x: 0, y: 0.1, w: 2.4, h: 2.15, plain: true, fill: light({ cols: 3, sill: false }) },
    ])
    coping(k, [-w / 2, high], [w / 2, high])
  })
  for (const s of [-1, 1])
    k.at((s * w) / 2, 0, out / 2, (s * Math.PI) / 2, () => {
      pierced(k, [-out / 2, out / 2], [-0.4, high], brick)
      coping(k, [-out / 2, high], [out / 2, high])
    })
  sheet(
    k,
    [
      [-w / 2, high, out],
      [w / 2, high, out],
      [w / 2, high, 0],
      [-w / 2, high, 0],
    ],
    'matte:#9aa6ad'
  )
}

/** Heights of a gable: at its left end, at the ridge and at its right end, with the ridge from the left. */
export type Gable = { left: number; right: number; ridge: Vec2 }
export const mirrored = ({ left, right, ridge: [x, y] }: Gable, w: number): Gable => ({
  left: right,
  right: left,
  ridge: [w - x, y],
})
const pairs = (flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i): Vec2 => [flat[2 * i], flat[2 * i + 1]])
/** Gable wall with openings. Those above the lower eaves share one storey under the ridge. */
export function gableWall(
  k: Kit,
  w: number,
  base: number,
  gable: Gable,
  finish: string,
  openings: Opening[] = []
) {
  const foot = Math.min(gable.left, gable.right),
    attic = openings.filter((o) => o.y >= foot),
    [l, r] = [-w / 2, w / 2],
    [x, y] = [gable.ridge[0] + l, gable.ridge[1]]
  pierced(
    k,
    [l, r],
    [base, foot],
    finish,
    openings.filter((o) => o.y < foot)
  )
  if (attic.length) {
    // A plain rectangle round these openings, up to both slopes
    const head = Math.max(...attic.map((o) => o.y + o.h)) + 0.24
    const from = x - ((y - head) / (y - gable.left)) * (x - l),
      to = x + ((y - head) / (y - gable.right)) * (r - x)
    pierced(k, [from, to], [foot, head], finish, attic)
    for (const shape of [
      [l, foot, from, foot, from, head, l, gable.left],
      [to, foot, r, foot, r, gable.right, to, head],
      [from, head, to, head, x, y],
    ])
      upright(k, pairs(shape), finish)
  } else upright(k, pairs([l, foot, r, foot, r, gable.right, x, y, l, gable.left]), finish)
  coping(k, [l, gable.left], [x, y], 0.26)
  coping(k, [x, y], [r, gable.right], 0.26)
}
/** Both slopes behind a front gable. The ridge runs straight back. */
export function gabledRoof(
  k: Kit,
  site: Feature,
  front: number,
  gable: Gable,
  finish: string,
  lights: P3[] = []
) {
  fronted(k, site, front, (w, depth, at) => {
    const [x, y] = gable.ridge,
      peak = x / w
    roof(
      k,
      at,
      [
        [0, 0, gable.left],
        [peak, 0, y],
        [peak, depth, y],
        [0, depth, gable.left],
      ],
      finish
    )
    roof(
      k,
      at,
      [
        [peak, 0, y],
        [1, 0, gable.right],
        [1, depth, gable.right],
        [peak, depth, y],
      ],
      finish
    )
    const cap: P3[] = [0, depth].map((back) => {
      const [u, v] = at(peak, back)
      return [u, y + 0.03, v]
    })
    beam(k, cap[0], cap[1], 0.05, 0.22, zinc)
    for (const [from, back, wide] of lights) {
      const [u, v] = at(from / w, back)
      const rise = from < x ? y - gable.left : gable.right - y,
        run = from < x ? x : w - x
      const h = from < x ? gable.left + (rise * from) / run : y + (rise * (from - x)) / run
      rooflight(k, u, h, v, Math.atan2(rise, run), wide, 1.1)
    }
  })
}
