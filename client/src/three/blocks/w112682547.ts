import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { rigid, type Kit } from '../kit'
import {
  barge,
  both,
  brickwork,
  chance,
  crest,
  doorcase,
  downpipe,
  dress,
  flashing,
  gableCoping,
  lead,
  type Lights,
  opening,
  rain,
  red,
  type Sash,
  type Side,
  slab,
  stack,
  stoneWindow,
  string,
  survey,
  tile,
  tiles,
  type Wall,
  walling,
  weathered,
} from '../regional/selwynRange'
import { sundial } from '../regional/selwynDial'
import { creeper, hedge } from '../regional/selwynIvy'
import { gardenScreen, westEnd } from '../regional/selwynScreen'
import { spray } from '../XuGarden'
import type { BuildingDetail } from './types'

// Sir Arthur Blomfield’s north side of Old Court: C and D staircases 1884,
// E and F 1889 (college history). Historic England 1125492, listed grade II,
// dates the whole range 1882 to 1889. Bays, lights and stacks along the court
// were scaled from dated photographs, heights from the 2022 surface.
// https://britishlistedbuildings.co.uk/101125492
// https://commons.wikimedia.org/wiki/File:Selwyn_College_North_Range_(Geograph_7254892).jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_-_Selwyn_College_-_geograph.org.uk_-_5030895.jpg
// https://commons.wikimedia.org/wiki/File:Selwyn_College_-_geograph.org.uk_-_7053300.jpg
// https://www.geograph.org.uk/photo/5011043
//
// Everything below is laid out along the range: U runs east, V south. The
// survey outline meets this frame to within 0.15 m over its 78 m length.
const origin: Vec2 = [-763, 294.6],
  turn = (4.45 * Math.PI) / 180
// Darker replacement tiles over C staircase, warm ones over E and F.
const old = 'slate:#a59a95'
const eaves = 10.5
type Row = [sill: number, head: number]
const ground: Row = [1.13, 2.5],
  first: Row = [3.85, 5.15],
  second: Row = [6.6, 7.92],
  third: Row = [9.32, 10.76],
  attic: Row = [9.46, 10.8]
const sash = (x: number, [sill, head]: Row, kind: Lights = '2', label = false): Sash => ({
  x,
  sill,
  head,
  kind,
  label,
})

type Dormer = { x: number; kind: Lights; half: number; apex: number }
const dormer = (x: number, kind: Lights): Dormer =>
  kind === '2' ? { x, kind, half: 1.06, apex: 1.24 } : { x, kind, half: 1.44, apex: 1.75 }

function painter(k: Kit, level: number) {
  const wall = survey(k, origin, turn, level)

  /** The creeper is clipped below the second-floor lights, with a loose edge. */
  const growth = (vine: number, phase: number) => (x: number) =>
    vine + 0.2 * Math.sin(phase + x * 0.9) + 0.14 * Math.sin(phase * 2 + x * 2.3)

  /** Projecting plinth and the stone band at the ground floor sills. */
  function plinth({ w, base }: Wall, door?: number) {
    const runs =
      door === undefined
        ? [[-w / 2, w / 2]]
        : [
            [-w / 2, door - 0.8],
            [door + 0.8, w / 2],
          ]
    for (const [a, b] of runs) {
      if (b - a < 0.05) continue
      k.box((a + b) / 2, (base + 0.8) / 2, 0.012, b - a, 0.8 - base, 0.09, red)
      k.box((a + b) / 2, 0.86, 0.012, b - a, 0.13, 0.1, dress)
    }
  }

  /** Small gables with bargeboards that interrupt the eaves of a long range. */
  function halfDormer({ x, kind, half, apex }: Dormer, row: Row, foot = eaves, tan = 1.05, tint = tile) {
    const a = Math.atan2(apex, half),
      l = Math.hypot(half, apex)
    k.at(x, 0, 0, 0, () => {
      const hole = { ...opening(sash(0, row, kind)), sill: foot }
      brickwork(k, half * 2 - 0.1, foot, foot, foot + apex - 0.1, [hole])
      // The tiled cap runs back until the main slope swallows it.
      const back = apex / tan + 0.5,
        front = 0.3
      for (const s of both) {
        k.at(0, foot + apex + 0.05, (front - back) / 2, (s * Math.PI) / 2, () =>
          slab(k, front + back, half + 0.12, ((half + 0.12) * apex) / half, tint)
        )
        k.box((s * half) / 2, foot + apex / 2 - 0.09, 0.24, l + 0.12, 0.2, 0.055, barge, 0, 0, -s * a)
        k.box(
          (s * half) / 2,
          foot + apex / 2 - 0.02,
          0.265,
          l + 0.12,
          0.05,
          0.075,
          'matte:#aeb1ae',
          0,
          0,
          -s * a
        )
      }
      k.box(0, foot + apex + 0.09, (front - back) / 2, 0.17, 0.1, front + back, crest)
    })
  }

  /** The overhanging edge of a long roof, broken wherever a dormer rises. */
  function eave(w: number, tan: number, gaps: Dormer[], tint: string, feet = true, foot = eaves) {
    // North and east walls mirror the plan, so their dormers arrive reversed.
    const order = [...gaps].sort((a, b) => a.x - b.x)
    const stops = [-w / 2, ...order.flatMap((d) => [d.x - d.half + 0.03, d.x + d.half - 0.03]), w / 2]
    for (let i = 0; i < stops.length; i += 2) {
      const a = stops[i],
        b = stops[i + 1]
      if (b - a < 0.05) continue
      const front = 0.34,
        back = -0.26
      tiles(
        k,
        [
          [a, foot - front * tan, front],
          [b, foot - front * tan, front],
          [b, foot - back * tan, back],
          [a, foot - back * tan, back],
        ],
        tint
      )
      k.box((a + b) / 2, foot - 0.32, front + 0.015, b - a, 0.1, 0.11, rain)
      k.box((a + b) / 2, foot - 0.36, 0.13, b - a, 0.05, 0.3, '#5b4a3d')
      if (feet)
        for (let u = a + 0.3; u < b - 0.1; u += 0.62) k.box(u, foot - 0.44, 0.09, 0.08, 0.12, 0.18, barge)
    }
  }

  type Elevation = {
    foot: number
    apex?: number
    sashes: Sash[]
    dormers?: Dormer[]
    door?: {
      x: number
      floor: number
      w?: number
      head?: number
      tint?: string
      lights?: boolean
      lantern?: boolean
    }
    strings?: [y: number, broad?: boolean][]
    tan?: number
    tint?: string
    pipes?: number[]
    peak?: number
    finial?: boolean
    tiny?: number
    /** Height of the summer creeper, varied along the wall. */
    vine?: number
    /** Plan runs of wall that the creeper leaves bare below a height. */
    bare?: [from: number, to: number, head: number][]
  }
  function elevation(side: Side, p0: number, p1: number, depth: number, e: Elevation) {
    wall(side, p0, p1, depth, (o) => {
      const { w, at, base } = o
      const all = e.sashes.map((s) => ({ ...s, x: at(s.x) }))
      const dormers = (e.dormers ?? []).map((d) => ({ ...d, x: at(d.x) }))
      const row: Row = [attic[0] + e.foot - eaves, attic[1] + e.foot - eaves]
      const high = dormers.map((d) => sash(d.x, row, d.kind))
      const door = e.door && { ...e.door, x: at(e.door.x) }
      const holes = [...all, ...high].map(opening)
      if (door) holes.push({ x: door.x, w: door.w ?? 1.06, sill: base, head: door.head ?? 2.62 })
      if (e.tiny)
        holes.push({ x: at(e.peak ?? (p0 + p1) / 2), w: 0.4, sill: e.tiny - 0.36, head: e.tiny + 0.36 })
      const apex = e.apex ?? e.foot
      const peak = e.peak === undefined ? 0 : at(e.peak)
      brickwork(
        k,
        w,
        base,
        e.foot,
        apex,
        holes.map((h) => ({ ...h, head: e.apex ? h.head : Math.min(h.head, e.foot) })),
        walling,
        peak
      )
      for (const s of [...all, ...high]) stoneWindow(k, { ...s, plain: side === 'n' || side === 'e' })
      plinth(o, door?.x)
      if (door) doorcase(k, door.x, door.floor, door)
      for (const [y, broad] of e.strings ?? []) {
        const t = y <= e.foot ? 1 : (apex - y) / (apex - e.foot)
        string(k, w * t + (y <= e.foot ? 0.1 : -0.1), y, peak * (1 - t), broad)
      }
      for (const d of dormers) halfDormer(d, row, e.foot, e.tan, e.tint)
      if (e.tan) eave(w, e.tan, dormers, e.tint ?? tile, side === 's' || side === 'e', e.foot)
      for (const p of e.pipes ?? [])
        downpipe(k, at(p), e.foot - 0.4, base + 0.1, e.strings?.[0]?.[1] ? e.strings[0][0] : undefined)
      if (e.vine) {
        const top = growth(e.vine, p0)
        // Leaves lap over the outer blocks of each stone surround.
        const clear = holes.map((h) => ({ ...h, w: h.w - 0.02, sill: h.sill - 0.14, head: h.head + 0.1 }))
        if (door) clear.push({ x: door.x, w: 1.62, sill: 0, head: 2.95 })
        for (const [from, to, head] of e.bare ?? [])
          clear.push({ x: at((from + to) / 2), w: to - from, sill: 0, head })
        creeper(k, w, top, clear, p0 + 60)
      }
      if (e.apex) gableCoping(k, w, e.foot, apex, { peak, finial: e.finial })
      if (e.tiny) {
        // A single arched slit in a square block of ashlar.
        k.at(at(e.peak ?? (p0 + p1) / 2), e.tiny, 0, 0, () => {
          for (const s of both) {
            k.box(s * 0.28, 0, -0.06, 0.18, 0.72, 0.17, dress)
            k.box(s * 0.33, -0.18, -0.06, 0.28, 0.27, 0.16, dress)
          }
          for (const s of both) k.box(0, s * 0.42, -0.06, 0.74, 0.14, 0.17, dress)
          k.box(0, 0.25, -0.1, 0.38, 0.22, 0.1, dress)
          k.box(0, -0.06, -0.14, 0.38, 0.62, 0.03, 'glass:#39424a')
        })
      }
    })
  }
  const plain = (
    side: Side,
    p0: number,
    p1: number,
    depth: number,
    foot: number,
    strings: number[] = [],
    vine = 0,
    root?: number
  ) =>
    wall(side, p0, p1, depth, (o) => {
      brickwork(k, o.w, o.base, foot, foot)
      plinth(o)
      for (const y of strings) string(k, o.w, y)
      if (vine) creeper(k, o.w, growth(vine, depth), [], depth + 70, root)
    })
  return { elevation, plain, wall }
}

/** Two pitches between south and north gables. The planes keep one slope, so
 * the eaves drop where the wing widens towards the rear. */
function crossRoof(
  k: Kit,
  [u0, u1]: Vec2,
  [m0, m1]: Vec2,
  [v0, v1]: Vec2,
  ridge: number,
  tan: number,
  over: number,
  tint: string,
  gutters = both
) {
  const a = v0 - 0.3,
    b = v1 + 0.3
  for (const [edge, s] of [
    [u0, -1],
    [u1, 1],
  ] as const) {
    const u = edge + s * over
    tiles(
      k,
      [
        [u, ridge - Math.abs(u - m0) * tan, a],
        [m0, ridge, a],
        [m1, ridge, b],
        [u, ridge - Math.abs(u - m1) * tan, b],
      ],
      tint
    )
    if (gutters.includes(s))
      k.box(u + s * 0.03, ridge - Math.abs(u - (m0 + m1) / 2) * tan - 0.02, (a + b) / 2, 0.11, 0.1, a - b, rain)
  }
  k.box((m0 + m1) / 2, ridge + 0.03, (a + b) / 2, 0.2, 0.13, a - b, crest, 0, Math.atan2(m0 - m1, a - b))
}

function paint(k: Kit, level: number) {
  const { elevation, plain, wall } = painter(k, level)
  const fill = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) =>
    k.box((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2, u1 - u0, y1 - y0, v1 - v0, red)

  // West gable bay and the cross wing behind it.
  const west = { foot: 10.6, ridge: 14.35 }
  elevation('s', -38.97, -31.76, 4.71, {
    foot: west.foot,
    apex: 14.55,
    sashes: [
      sash(-34.75, [9.62, 11.02]),
      ...[first, second].flatMap((r, i) => [sash(-36.95, r, '1', i === 1), sash(-34.1, r, '2', i === 1)]),
    ],
    strings: [[11.55]],
    vine: 5.7,
    bare: [[-37.4, -33.4, 3.05]],
  })
  // Five mullioned lights under one lintel on the ground floor.
  wall('s', -38.97, -31.76, 4.71, ({ at }) =>
    k.at(at(-35.4), 0, 0, 0, () => {
      k.box(0, 1.86, 0.06, 3.7, 1.92, 0.17, dress)
      k.box(0, 1.84, 0.12, 3.3, 1.62, 0.1, 'glass:#39424a')
      for (const u of [-1.65, -1.05, -0.35, 0.35, 1.05, 1.65]) k.box(u, 1.84, 0.17, 0.13, 1.62, 0.14, dress)
      k.box(0, 2.27, 0.16, 3.4, 0.09, 0.12, dress)
      for (const u of [-0.7, 0, 0.7])
        for (const d of [-0.115, 0.115]) k.box(u + d, 1.84, 0.172, 0.02, 1.6, 0.02, '#c9ccca')
      for (const y of [1.36, 1.7, 2.02]) k.box(0, y, 0.172, 2.1, 0.02, 0.02, '#c9ccca')
      k.box(0, 2.9, 0.12, 3.9, 0.08, 0.3, weathered)
      k.box(0, 0.94, 0.12, 3.86, 0.12, 0.3, dress)
    })
  )
  plain('e', 3.78, 4.71, -31.76, west.foot, [], 5.8)
  elevation('w', -3.66, 4.71, -39.0, {
    foot: west.foot,
    tan: 1.05,
    tint: old,
    dormers: [dormer(-1.4, '2'), dormer(2.4, '2')],
    sashes: [ground, first, second].flatMap((r) => [sash(-1.4, r), sash(2.4, r)]),
    strings: [[8.62, true], [5.75]],
  })
  crossRoof(k, [-38.72, -31.76], [-35.4, -35.4], [4.71, -3.66], west.ridge, 1.05, 0, old, [1])

  // C staircase, four bays and three storeys with an attic.
  const c = [dormer(-29.95, '2'), dormer(-24, '21'), dormer(-18.2, '12'), dormer(-13.45, '2')]
  elevation('s', -31.76, -11.33, 3.78, {
    foot: eaves,
    tan: 1.05,
    tint: old,
    dormers: c,
    door: { x: -30.75, floor: 0.24, w: 1.02, tint: '#33302c' },
    sashes: [
      sash(-25.9, ground),
      sash(-21.8, ground, '1'),
      sash(-19.95, ground, '1'),
      sash(-16.0, ground),
      sash(-12.3, ground, '1'),
      sash(-29.9, first),
      sash(-25.9, first),
      sash(-21.85, first, '1'),
      sash(-20, first, '1'),
      sash(-16.1, first),
      sash(-12.25, first, '1'),
      sash(-29.9, second),
      sash(-23.95, second, '21'),
      sash(-18.15, second, '12'),
      sash(-12.25, second, '1'),
    ],
    strings: [[8.6, true]],
    vine: 6.2,
    pipes: [-27.3, -21.05, -14.95, -11.52],
  })
  elevation('n', -39.0, -11.45, -3.66, {
    foot: eaves,
    tan: 1.05,
    tint: old,
    dormers: [dormer(-13.3, '2'), dormer(-18.2, '12'), dormer(-24.2, '21')],
    sashes: [
      sash(-13.3, second),
      sash(-18.2, second, '3'),
      sash(-24.2, second, '3'),
      sash(-30.4, [9.0, 10.1], '2'),
      sash(-28.4, [9.3, 10.0], '1'),
      sash(-13.3, first, '1'),
      sash(-16.1, first),
      sash(-20.2, first, '1'),
      sash(-22, first, '1'),
      sash(-13.3, ground, '1'),
      sash(-16.1, ground),
      sash(-20.4, ground),
      sash(-24.4, ground),
      sash(-34.4, second),
      sash(-37.2, second, '1'),
      sash(-37.2, first, '1'),
      sash(-37.2, ground, '1'),
    ],
    strings: [[8.6]],
    pipes: [-15.4, -21.2, -26.6],
  })
  // North gable of the cross wing, flush with the long rear wall.
  wall('n', -39.0, -31.76, -3.66, ({ w }) => {
    k.at(0, 0, 0.012, 0, () => {
      const top = sash(0.4, [10.6, 11.85])
      brickwork(k, w, 10.35, west.foot, 14.55, [opening(top)])
      stoneWindow(k, top)
      gableCoping(k, w, west.foot, 14.55, {})
    })
  })
  tiles(
    k,
    [
      [-35.4, eaves + 0.27, 3.52],
      [-11.3, eaves + 0.27, 3.52],
      [-11.3, 14.4, 0.06],
      [-35.4, 14.4, 0.06],
    ],
    old
  )
  tiles(
    k,
    [
      [-35.4, eaves + 0.27, -3.4],
      [-11.4, eaves + 0.27, -3.4],
      [-11.4, 14.4, 0.06],
      [-35.4, 14.4, 0.06],
    ],
    old
  )
  k.box(-23.4, 14.43, 0.06, 24, 0.13, 0.2, crest)

  // Three gabled projections run through from the court to the garden, with
  // battlemented recesses between them.
  for (const g of [
    {
      u: [-11.33, -7.1],
      n: [-11.45, -6.56],
      v: [5.33, -5.87],
      m: [-9.21, -9.0],
      ridge: 14.9,
      tan: 1.19,
      inner: [3.78, 4.24],
      back: [-3.66, -4.93],
    },
    {
      u: [8.24, 12.74],
      n: [7.77, 12.5],
      v: [5.26, -5.75],
      m: [10.49, 10.13],
      ridge: 14.9,
      tan: 1.12,
      inner: [4.18, 3.96],
      back: [-4.82, -4.13],
    },
  ]) {
    const [a, b] = g.u,
      [c, d] = g.n
    const [vs, vn] = g.v,
      [ms, mn] = g.m
    const foot = g.ridge - ((b - a) / 2) * g.tan,
      low = g.ridge - ((d - c) / 2) * g.tan
    elevation('s', a, b, vs, {
      foot,
      apex: g.ridge + 0.2,
      sashes: [
        sash(ms, ground),
        sash(ms, first),
        sash(ms, second, '2', true),
        sash(ms, [9.32, 10.9], '2', true),
      ],
      strings: [[9.06]],
      vine: 6.3,
      tiny: 13.0,
    })
    elevation('n', c, d, vn, {
      foot: low,
      apex: g.ridge + 0.2,
      sashes: [ground, first, second, third].map((r) => sash(mn, r)),
      strings: [[8.45], [5.7]],
      tiny: 12.75,
    })
    plain('w', g.inner[0], vs, a, foot, [9.06], 6.2)
    plain('e', g.inner[1], vs, b, foot, [9.06], 6.2)
    plain('w', vn, g.back[0], c, low, [8.45, 5.7])
    plain('e', vn, g.back[1], d, low, [8.45, 5.7])
    fill(a + 0.012, b - 0.012, -0.5, vs - 0.35, 9.6, foot - 0.02)
    fill(c + 0.012, d - 0.012, vn + 0.35, -0.5, 9.6, low - 0.02)
    crossRoof(k, [a, b], [ms, (ms + mn) / 2], [vs, -0.9], g.ridge, g.tan, 0.13, tile)
    crossRoof(k, [c, d], [(ms + mn) / 2, mn], [-0.1, vn], g.ridge, g.tan, 0.13, tile)
  }
  const middle = { ridge: 15.2, tan: 1.03 }
  elevation('s', -2.39, 2.98, 5.33, {
    foot: 12.45,
    apex: 15.42,
    sashes: [
      ...[ground, first, second, third].flatMap((r, i) => [
        sash(-0.86, r, '2', i > 1),
        sash(1.5, r, '2', i > 1),
      ]),
      sash(0.3, [12.02, 13.05], '2', true),
    ],
    strings: [[9.06], [8.25], [2.82]],
    vine: 6.2,
    // Clear brick around the sundial, between the windows and below.
    bare: [
      [-0.28, 0.92, 5.35],
      [-2.39, 2.12, 2.9],
      [2.12, 2.98, 2.1],
    ],
  })
  elevation('n', -3.41, 4.81, -5.52, {
    foot: 11.0,
    apex: 15.42,
    sashes: [
      sash(0.8, [12.15, 13.25]),
      sash(1.75, third, '3'),
      sash(-2.3, [9.6, 10.4], '1'),
      sash(2.75, second),
      sash(0.5, second),
      sash(-2.3, [6.9, 7.7], '1'),
      sash(1.6, first, '4'),
      sash(-2.3, [4.1, 4.9], '1'),
      sash(2.75, ground),
      sash(0.5, ground),
      sash(-2.3, [1.4, 2.2], '1'),
    ],
    strings: [[8.45], [5.7]],
  })
  plain('w', 4.22, 5.33, -2.39, 12.45, [9.06, 8.25], 6.2, 2.6)
  plain('e', 4.18, 5.33, 2.98, 12.45, [9.06, 8.25], 6.2, 2.1)
  plain('w', -5.52, -4.93, -3.41, 11.0, [8.45, 5.7])
  plain('e', -5.52, -4.82, 4.81, 11.0, [8.45, 5.7])
  fill(-2.378, 2.968, -0.5, 4.98, 9.6, 12.43)
  fill(-3.398, 4.798, -5.17, -0.5, 9.6, 10.98)
  crossRoof(k, [-2.39, 2.98], [0.3, 0.5], [5.33, -0.9], middle.ridge, middle.tan, 0.13, tile)
  crossRoof(k, [-3.41, 4.81], [0.5, 0.7], [-0.1, -5.52], middle.ridge, middle.tan, 0.13, tile)
  // The sundial of 2010 hangs between the first-floor sills and the string.
  wall('s', -2.39, 2.98, 5.33, () => k.at(0.025, 3.36, 0.012, 0, () => sundial(k)))

  for (const r of [
    {
      s: [-7.1, -2.39],
      n: [-6.56, -3.41],
      vs: 4.22,
      vn: -4.93,
      door: -4.35,
      one: -5.95,
      pair: -5.0,
      rear: -5.0,
    },
    { s: [2.98, 8.24], n: [4.81, 7.77], vs: 4.18, vn: -4.82, door: 5.35, one: 3.62, pair: 6.4, rear: 6.3 },
  ]) {
    const [a, b] = r.s,
      [c, d] = r.n
    const east = a > 0
    elevation('s', a, b, r.vs, {
      foot: 11.42,
      door: { x: r.door, floor: 0.24, w: 1.08, tint: 'matte:#d8d2c2', lights: true, lantern: true },
      sashes: [
        ...[first, second, third].flatMap((row) => [
          ...(east ? [sash(r.one, row, '1')] : []),
          sash(r.pair, row),
        ]),
        sash(r.one, ground, '1'),
        ...(east ? [sash(6.95, ground, '1')] : []),
      ],
      strings: [[11.02], [8.25]],
      vine: 6.15,
      bare: east ? [[2.98, 5.95, 2.95]] : [[-7.1, -2.39, 2.65]],
      pipes: [b - 0.16],
    })
    wall('s', a, b, r.vs, ({ w }) => {
      // Brick merlons with a stone cap that steps up and down over them.
      k.box(0, 11.45, -0.14, w, 0.08, 0.36, weathered)
      const n = 4,
        p = w / (n + 0.1)
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * p
        k.box(x, 11.63, -0.14, p * 0.52, 0.32, 0.27, red)
        k.box(x, 11.82, -0.14, p * 0.52 + 0.1, 0.09, 0.38, weathered)
        for (const s of both) k.box(x + s * (p * 0.26 + 0.03), 11.63, -0.14, 0.06, 0.3, 0.36, weathered)
      }
      k.box(0, 11.2, -0.3, w, 0.44, 0.05, red)
    })
    elevation('n', c, d, r.vn, {
      foot: 10.9,
      sashes: [
        sash(r.rear, [9.2, 10.32], '3'),
        sash(r.rear, second, '3'),
        ...(east ? [sash(r.rear, first, '3')] : [sash(r.rear, first, '3'), sash(r.rear, ground, '2')]),
      ],
      ...(east ? { door: { x: 6.3, floor: 0.1, w: 1.0, head: 2.35 } } : {}),
      strings: [[8.45], [5.7]],
      tan: 1.1,
    })
    // Tiles rise steeply behind the parapet to a flat leaded top.
    const front = 3.5,
      south = 0.7,
      north = -1.75,
      top = 14.45
    // Both facets run on into the neighbouring gable roofs up to their valleys.
    const l = east ? 1.0 : -9.05,
      q = east ? 10.35 : -0.2
    tiles(k, [
      [l, 11.05, front],
      [q, 11.05, front],
      [q, top, south],
      [l, top, south],
    ])
    tiles(k, [
      [l, 11.18, r.vn + 0.26],
      [q, 11.18, r.vn + 0.26],
      [q, top, north],
      [l, top, north],
    ])
    k.box((l + q) / 2, top + 0.02, (south + north) / 2, q - l, 0.09, south - north + 0.16, 'matte:#4e5457')
    k.box((a + b) / 2, 11.05, 3.72, b - a, 0.06, 0.7, lead)
    // Painted dormer on the garden slope.
    k.at((c + d) / 2 + (east ? 0.2 : -0.2), 12.0, r.vn + 0.95, Math.PI, () => {
      k.box(0, 0.38, -0.8, 1.34, 1.09, 1.6, 'matte:#c3cdd2')
      k.box(0, 0.47, 0.02, 1.1, 0.66, 0.03, 'glass:#39424a')
      for (const u of [-0.55, -0.18, 0.18, 0.55]) k.box(u, 0.47, 0.03, 0.06, 0.72, 0.05, 'matte:#c3cdd2')
      k.tri([-0.67, 0.92, 0.01], [0.67, 0.92, 0.01], [0, 1.5, 0.01], 'matte:#c3cdd2')
      for (const s of both) {
        k.at(0, 1.56, -0.8, (s * Math.PI) / 2, () => slab(k, 1.9, 0.82, 0.72))
        k.box(s * 0.4, 1.12, 0.12, 1.06, 0.13, 0.05, 'matte:#c3cdd2', 0, 0, -s * Math.atan2(0.72, 0.82))
      }
    })
  }

  // F staircase side, repeating the four bays, and the taller end wing.
  const f = [dormer(13.95, '2'), dormer(19.1, '21'), dormer(25.2, '12'), dormer(30.2, '2')]
  elevation('s', 12.74, 31.58, 3.94, {
    foot: eaves,
    tan: 0.97,
    dormers: f,
    door: { x: 29.75, floor: 0.32, w: 1.04, head: 2.7 },
    sashes: [
      sash(13.7, ground, '1'),
      sash(17, ground),
      sash(22.9, ground, '1'),
      sash(27.0, ground, '1'),
      sash(13.7, first, '1'),
      sash(17, first),
      sash(23.3, first, '1'),
      sash(27.4, first, '1'),
      sash(30.1, first, '1'),
      sash(13.7, second, '1'),
      sash(19.05, second, '21'),
      sash(25.2, second, '12'),
      sash(30.05, second, '1'),
    ],
    strings: [[8.6, true]],
    vine: 6.2,
    pipes: [12.95, 15.4, 22.12, 28.2],
  })
  elevation('n', 12.5, 30.95, -4.13, {
    foot: eaves,
    tan: 0.97,
    dormers: [dormer(13.9, '2'), dormer(19.2, '21'), dormer(24.8, '12'), dormer(29.5, '2')],
    sashes: [
      sash(13.4, second, '1'),
      sash(19.2, second, '3'),
      sash(24.8, second, '3'),
      sash(29.5, second),
      ...[ground, first].flatMap((r) => [
        sash(13.4, r, '1'),
        sash(17.1, r),
        sash(21.2, r, '1'),
        sash(26.6, r),
        sash(29.5, r),
      ]),
    ],
    strings: [[8.6]],
    pipes: [16.1, 22, 27.9],
  })
  tiles(k, [
    [12.5, eaves + 0.25, 3.68],
    [32.6, eaves + 0.25, 3.68],
    [32.6, 14.42, -0.1],
    [12.5, 14.42, -0.1],
  ])
  tiles(k, [
    [12.5, eaves + 0.25, -3.87],
    [32.6, eaves + 0.25, -3.87],
    [32.6, 14.42, -0.1],
    [12.5, 14.42, -0.1],
  ])
  k.box(22.6, 14.45, -0.1, 20, 0.13, 0.2, crest)

  const wing = { foot: 13.4, ridge: 17.1, tan: 1.04 }
  const rows: Row[] = [
    [1.0, 2.36],
    [3.95, 5.25],
    [6.75, 8.1],
    [9.65, 11.02],
    [12.2, 13.85],
  ]
  elevation('s', 31.58, 38.67, 4.88, {
    foot: wing.foot,
    apex: 17.32,
    sashes: rows.flatMap((r, i) => [
      sash(33.95, r, '2', i > 1),
      sash(i > 2 ? 36.3 : 36.6, r, i > 2 ? '2' : '1', i > 1),
    ]),
    strings: [[14.5], [9.35], [6.42]],
    tiny: 15.45,
  })
  elevation('n', 30.95, 38.66, -11.13, {
    foot: 13.15,
    apex: 17.32,
    sashes: rows.flatMap((r, i) => (i === 4 ? [sash(34.8, r, '3')] : [sash(33.4, r), sash(36.2, r)])),
    strings: [[14.5], [9.35], [6.42]],
    tiny: 15.45,
  })
  // No photograph shows this end from the garden. Plain paired lights in line
  // with the other floors, and two roof gables taken from the college map.
  elevation('e', -11.13, 4.88, 38.67, {
    foot: wing.foot,
    tan: wing.tan,
    dormers: [dormer(-6.6, '2'), dormer(0.6, '2')],
    sashes: rows
      .slice(0, 4)
      .flatMap((r) => [-9.4, -6.6, -3, 0.6, 3.2].map((v) => sash(v, r, v === -3 ? '1' : '2'))),
    strings: [[9.35], [6.42]],
    pipes: [-4.8, 1.95],
  })
  elevation('w', -11.13, -4.13, 30.95, {
    foot: 13.15,
    tan: wing.tan,
    sashes: rows.slice(0, 4).map((r) => sash(-7.7, r)),
    strings: [[9.35], [6.42]],
    pipes: [-4.4],
  })
  plain('w', 3.94, 4.88, 31.58, wing.foot, [9.35, 6.42])
  fill(31.592, 34, -4.3, 4.5, 9.6, wing.foot - 0.02)
  fill(30.962, 33, -10.75, -4, 9.6, 13.1)
  crossRoof(k, [31.58, 38.41], [35.12, 35], [4.88, -4.8], wing.ridge, wing.tan, 0, tile, [])
  k.box(31.55, wing.foot - 0.02, 0.35, 0.11, 0.1, 8.5, rain)
  crossRoof(k, [30.95, 38.41], [35, 34.8], [-3.8, -11.13], wing.ridge, wing.tan, 0, tile, [])
  // Small gable on the slope towards the court, seen over the lower ridge in
  // the 2010 photograph. Its light is an estimate.
  k.at(32.2, 14.25, -2.6, -Math.PI / 2, () => {
    k.tri([-1.2, 0, 0], [1.2, 0, 0], [0, 1.5, 0], walling)
    k.box(0, -0.6, -0.6, 2.3, 1.2, 1.2, red)
    k.box(0, 0.42, 0.02, 0.8, 0.72, 0.05, dress)
    k.box(0, 0.42, 0.04, 0.52, 0.5, 0.05, 'glass:#39424a')
    for (const s of both) {
      k.at(0, 1.56, -0.75, (s * Math.PI) / 2, () => slab(k, 2.2, 1.32, 1.65))
      k.box(s * 0.6, 0.74, 0.3, 1.95, 0.18, 0.05, barge, 0, 0, -s * Math.atan2(1.5, 1.2))
    }
    k.box(0, 1.6, -0.75, 0.17, 0.1, 2.2, crest)
  })

  // Ribbed stacks carry the skyline. The nearer one at the west gable rises
  // from the foot of the slope. The remainder straddle their ridges.
  stack(k, -31.95, 2.55, 9.9, 17.35, 2, 1)
  stack(k, -32.3, -1.3, 12, 17.2, 2, 1, Math.PI / 2)
  for (const [u, tan] of [
    [-24.1, 1.05],
    [-18.6, 1.05],
    [18.1, 0.97],
    [24.6, 0.97],
  ]) {
    stack(k, u, 0.1, 12.6, 17.25, 2, 2)
    flashing(k, u, 0.1, 14.4, tan, 1.2, 1.2)
  }
  stack(k, -6.45, 1.5, 11.5, 17.45, 1, 2)
  stack(k, -6.1, -2.7, 12, 17.0, 1, 2)
  stack(k, -3.05, 2.1, 11.5, 17.3, 1, 2)
  stack(k, 7.15, 2, 11.4, 17.35, 2, 1)
  stack(k, 7.3, -2.8, 12, 17.0, 1, 2)
  stack(k, 5.4, -1.1, 14, 16.4, 1, 1)
  stack(k, 34.6, 1.1, 15, 20.1, 4, 1)
  stack(k, 34.9, -6.4, 15, 19.9, 4, 1)
  // The wing ridge runs the other way, so its lead turns with it.
  k.at(35.07, 0, 1.1, Math.PI / 2, () => flashing(k, 0, 0, wing.ridge, wing.tan, 0.6, 2.4, -0.47))
  k.at(34.93, 0, -6.4, Math.PI / 2, () => flashing(k, 0, 0, wing.ridge, wing.tan, 0.6, 2.4))
  stack(k, 32.15, 3.3, 12.6, 17.4, 1, 1)
}

/** Low shrubs in the narrow bed between the court path and the wall. */
function border(k: Kit) {
  if (k.scope === 'building') return
  const random = rng(1125492)
  const greens = ['#8fae72', '#a9c184', '#7fa07a'],
    pale = ['#b9c79b', '#d3d6b0', '#a7bd93'],
    red = ['#b98f7a', '#a87f72', '#97a874']
  const doors = [-30.75, -4.35, 5.35, 29.75, 0.3]
  // The tall clipped shrub between D staircase and the dial, in June 2022.
  rigid(k, k.ground(-2.05, 5.95), () =>
    k.at(-2.05, 0, 5.95, 0, () => hedge(k, 2022, [1.05, 2.75, 0.95], { square: 3, loose: 0.05 }))
  )
  for (const [a, b, v] of [
    [-38, -32.6, 4.71],
    [-29.4, -11.8, 3.78],
    [-10.9, -7.5, 5.33],
    [-2, 2.6, 5.33],
    [8.6, 12.4, 5.26],
    [13.2, 28.6, 3.94],
  ])
    for (let u = a; u < b; u += 0.85 + random(0.5)) {
      if (doors.some((d) => Math.abs(d - u) < 1.25)) continue
      const z = v + 0.45 + random(0.3),
        r = chance(u, v)
      rigid(k, k.ground(u, z), () =>
        spray(k, random, [u, -0.02, z], 0.5 + 0.55 * r * r, r > 0.82 ? red : r > 0.55 ? pale : greens, 8)
      )
    }
}

const model: BuildingDetail = {
  id: 'w112682547',
  name: 'Selwyn College North Range',
  partOf: 'w112682557',
  view: [-748.5, 312, -752, 300, 5.6],
  wall: red,
  roof: tile,
  eaves,
  mass(k, site) {
    const level = foundationLevel(site)
    k.at(origin[0], 0, origin[1], -turn, () => {
      paint(k, level)
      border(k)
    })
    gardenScreen(k, level)
    westEnd(k, level)
    return true
  },
}
export default model
