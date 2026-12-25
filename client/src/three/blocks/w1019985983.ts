import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { downpipe, footing, frame, pitch, plate, rect, wall, type Point } from '../regional/magdaleneRiver'
import { spray } from './planting'
import type { BuildingDetail } from './types'

// Pale brick block beside the boardwalk, from the Quayside scheme built for
// Magdalene College in 1983–9. No source names or dates this block alone. The
// match rests on its place in these views and on the roofs in the lidar surface.
// https://cambridge2000.com/cambridge2000/html/0004/P4060546.html
// https://www.geograph.org.uk/photo/1262535
// https://www.geograph.org.uk/photo/5184006
// https://www.geograph.org.uk/photo/1336155
// https://www.e-architect.com/cambridge/quayside
// Eaves, ridges, valleys and the set-back ends follow the 2022 lidar surface.
// Openings are scaled from the photographs, ±0.3 m. The rear, the lower
// range at the north-east end and its windows are estimates.
const buff = 'stock:#fffdf6',
  soldier = 'stock:#dcc9a8',
  older = 'stock:#dccfbc',
  slate = 'slate:#d6dade',
  tile = 'slate:#b59d8a',
  gutter = 'enamel:#30383d',
  bar = '#c6cbc9',
  dark = 'enamel:#2d3437'
const eaves = 10.65,
  ridge = 13.15,
  half = 3.8,
  rise = (ridge - eaves) / half
// Middles of the three hipped bays, from the lidar valleys.
export const bays = [-6.7, 0.9, 8.5]
const over = 0.36
const west = bays[2] + half,
  east = bays[0] - half,
  recess = -3.2,
  set = -1.1

type Opening = {
  x: number
  sill: number
  w: number
  h: number
  /** Rise of the brick arch, or none for a flat head. */
  arch?: number
  /** Panes across and up. */
  across: number
  up: number
}

export function outline({ x, sill, w, h, arch = 0 }: Opening): Vec2[] {
  const spring = sill + h - arch
  const ring: Vec2[] = [
    [x - w / 2, sill],
    [x + w / 2, sill],
    [x + w / 2, spring],
  ]
  if (arch) {
    const r = (w * w) / 4 / (2 * arch) + arch / 2,
      a = Math.asin(w / 2 / r)
    for (let i = 1; i < 10; i++) {
      const t = a - (2 * a * i) / 10
      ring.push([x + r * Math.sin(t), sill + h - r + r * Math.cos(t)])
    }
  }
  ring.push([x - w / 2, spring])
  return ring
}

function opening(k: Kit, o: Opening, brick = buff) {
  const ring = outline(o),
    deep = -0.2
  const { x, sill, w, h, arch = 0, across, up } = o
  plate(k, ring, [], 'glass:#39444c', deep)
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    const run = Math.hypot(c - a, d - b),
      turn = Math.atan2(d - b, c - a)
    k.tri([a, b, deep], [c, d, deep], [c, d, 0], brick)
    k.tri([a, b, deep], [c, d, 0], [a, b, 0], brick)
    // Pale frame against the brick.
    k.box(
      (a + c) / 2 - Math.sin(turn) * 0.03,
      (b + d) / 2 + Math.cos(turn) * 0.03,
      deep + 0.045,
      run,
      0.06,
      0.08,
      bar,
      0,
      0,
      turn
    )
  })
  const top = (u: number) => {
    if (!arch) return sill + h
    const r = (w * w) / 4 / (2 * arch) + arch / 2
    return sill + h - r + Math.sqrt(r * r - u * u)
  }
  for (let i = 1; i < across; i++) {
    const u = w * (i / across - 0.5),
      t = top(u)
    k.box(x + u, (sill + t) / 2, deep + 0.035, 0.045, t - sill, 0.05, bar)
  }
  for (let i = 1; i < up; i++) {
    const y = sill + ((h - arch) * i) / (up - (arch ? 0.5 : 0))
    k.box(x, y, deep + 0.03, w, i === up - 1 ? 0.07 : 0.035, 0.05, bar)
  }
  k.box(x, sill - 0.035, 0.02, w + 0.08, 0.07, 0.12, soldier)
  if (!arch) {
    const n = Math.max(3, Math.round((w + 0.12) / 0.078))
    for (let i = 0; i < n; i++)
      k.box(x + (w + 0.12) * ((i + 0.5) / n - 0.5), sill + h + 0.11, 0, 0.066, 0.215, 0.02, soldier)
    return
  }
  // Two rings of headers over the segmental arch.
  const r = (w * w) / 4 / (2 * arch) + arch / 2,
    a = Math.asin(w / 2 / r) + 0.02
  const n = Math.round((2 * a * r) / 0.082)
  for (let i = 0; i < n; i++) {
    const t = a - (2 * a * (i + 0.5)) / n,
      q = r + 0.115
    k.box(x + q * Math.sin(t), sill + h - r + q * Math.cos(t), 0.004, 0.068, 0.22, 0.03, soldier, 0, 0, -t)
  }
}

// White dome floodlight on a short arm.
function flood(k: Kit, x: number, y: number) {
  k.rod(x, y, 0, x, y + 0.03, 0.34, 0.025, '#d9dcda', 6)
  k.cyl(x, y + 0.02, 0.44, 0.1, 0.19, 0.16, '#e6e8e6', 12)
  k.cyl(x, y - 0.08, 0.44, 0.17, 0.17, 0.03, 'glass:#59646b', 12)
}

/** Three storeys: a wide ground light, an arched room and paired slots. */
function bay(k: Kit, l: number, r: number, base: number) {
  const mid = (l + r) / 2
  const openings: Opening[] = [
    { x: mid, sill: 0.85, w: 2.3, h: 2, arch: 0.3, across: 6, up: 3 },
    { x: mid, sill: 4.15, w: 2.75, h: 2.5, arch: 0.42, across: 5, up: 4 },
    ...[-1.15, 1.15].map((s) => ({ x: mid + s, sill: 8.25, w: 0.62, h: 1.55, across: 1, up: 3 })),
  ]
  plate(k, rect(l, base, r, eaves), openings.map(outline), buff)
  for (const o of openings) opening(k, o)
  // Planted trough across the foot of the arched window.
  k.box(mid, 4.33, 0.16, 2.6, 0.24, 0.26, '#40423c')
  for (let i = 0; i < 9; i++)
    k.at(mid - 1.15 + i * 0.29, 4.5 + 0.05 * Math.sin(i * 2.3), 0.2, 0, () =>
      spray(k, 0, 0, 0, 0.25 + 0.05 * Math.sin(i * 1.7), i % 3 ? undefined : '#c65b52')
    )
  for (const x of [l + 0.75, r - 0.75]) flood(k, x, 3.62)
}

// Rear and side walls have small sashes on each floor.
function plain(k: Kit, a: Vec2, b: Vec2, base: number, top: (w: number) => Vec2[], open = true, brick = buff) {
  wall(k, a, b, (w) => {
    const n = open ? Math.floor((w - 0.6) / 2.6) : 0
    const windows: Opening[] = []
    for (let i = 0; i < n; i++)
      for (const sill of [1.15, 4.65, 8.05])
        windows.push({ x: w * ((i + 0.5) / n - 0.5), sill, w: 0.95, h: 1.35, across: 2, up: 3 })
    plate(k, [[-w / 2, base], [w / 2, base], ...top(w)], windows.map(outline), brick)
    for (const o of windows) opening(k, o, brick)
  })
}
const level =
  (y: number) =>
  (w: number): Vec2[] => [
    [w / 2, y],
    [-w / 2, y],
  ]

function roofs(k: Kit, p: Vec2[]) {
  const low = eaves - over * rise,
    head = -half
  const tip = (x: number, z: number): Point => [x, ridge, z]
  const hip = (x: number) => {
    pitch(k, [[x - half - over, low, over], [x + half + over, low, over], tip(x, head)], slate)
    k.rod(x - half - over, low, over, x, ridge, head, 0.07, slate, 6)
    k.rod(x + half + over, low, over, x, ridge, head, 0.07, slate, 6)
  }
  const plane = (x: number, s: number, ends: [number, number]) =>
    pitch(
      k,
      [
        [x + s * (half + over), low, over],
        tip(x, head),
        tip(x, ends[0]),
        [x + s * (half + over), low, ends[1]],
      ],
      slate
    )
  const [c, b, a] = bays,
    back = p[4][1] - 0.2,
    middle = -7.9
  for (const x of bays) hip(x)

  // North bay: its ridge meets a single slope that rises to the rear wall.
  const wall3 = p[6][1] - 0.15
  plane(c, 1, [wall3, wall3])
  plane(c, -1, [wall3, wall3])
  const lean = (ridge - eaves) / (set - wall3)
  const edge = p[7][0] - 0.2
  pitch(
    k,
    [
      [edge, eaves - 0.3 * lean, set + 0.3],
      [c, eaves - 0.3 * lean, set + 0.3],
      tip(c, wall3),
      tip(edge, wall3),
    ],
    slate
  )
  k.rod(...tip(c, head), ...tip(c, wall3), 0.08, slate, 6)

  // Middle bay runs through to a rear gable.
  plane(b, 1, [back, back])
  plane(b, -1, [back, back])
  k.rod(...tip(b, head), ...tip(b, back), 0.08, slate, 6)
  const side = p[5][0] - 0.25,
    drop = ridge - (b - side) * rise
  pitch(
    k,
    [
      [b - half - over, low, wall3],
      [b - half - over, low, back],
      [side, drop, back],
      [side, drop, wall3],
    ],
    slate
  )

  // South bay turns to run behind the glazed link.
  const span = middle - recess
  const turn = (ridge - eaves) / -span,
    far = 14.3,
    foot = (z: number) => eaves - turn * z
  const rear = 2 * middle - recess
  plane(a, 1, [middle, recess + 0.3])
  plane(a, -1, [middle, rear - 0.42])
  const party = (z: number) => p[11][0] + ((p[0][0] - p[11][0]) * z) / p[0][1]
  pitch(
    k,
    [tip(a, middle), tip(far, middle), [party(recess), foot(0.3), recess + 0.3], [a, foot(0.3), recess + 0.3]],
    slate
  )
  pitch(
    k,
    [tip(far, middle), [party(recess), foot(0.3), recess + 0.3], [party(rear), foot(0.42), rear - 0.42]],
    slate
  )
  pitch(
    k,
    [
      tip(a, middle),
      tip(far, middle),
      [party(rear), foot(0.42), rear - 0.42],
      [a - half - over, foot(0.42), rear - 0.42],
    ],
    slate
  )
  k.rod(...tip(a, head), ...tip(a, middle), 0.08, slate, 6)
  k.rod(...tip(a, middle), ...tip(far, middle), 0.08, slate, 6)

  // Rear wing with its own hip, and a flat lead corner beside it.
  const x = 11.3,
    l = p[3][0] - 0.3,
    r = 14.75,
    high = 12.45,
    end = p[2][1] - 0.3
  pitch(
    k,
    [
      [l, 10.5, -9],
      [x, high, -9],
      [x, high, end + 3],
      [l, 10.5, end],
    ],
    slate
  )
  pitch(
    k,
    [
      [r, 10.5, -9],
      [x, high, -9],
      [x, high, end + 3],
      [r, 10.5, end],
    ],
    slate
  )
  pitch(
    k,
    [
      [l, 10.5, end],
      [r, 10.5, end],
      [x, high, end + 3],
    ],
    slate
  )
  pitch(
    k,
    [
      [14.3, 10.6, -12.3],
      [party(-12.3), 10.6, -12.3],
      [p[0][0], 10.6, p[0][1]],
      [p[1][0], 10.6, p[1][1]],
    ],
    'metal:#73787a'
  )

  // One gutter below the hips, broken only by the set-back end.
  k.box((east + west) / 2, low - 0.02, over + 0.03, west - east + over * 2, 0.17, 0.16, gutter)
  k.box((east + west) / 2, low + 0.05, over / 2, west - east + over * 2, 0.05, over, gutter)
  k.box(west + over + 0.03, low - 0.02, (recess + over) / 2, 0.16, 0.17, over - recess, gutter)
  k.box(
    (party(recess) + west) / 2 + 0.2,
    foot(0.3) - 0.03,
    recess + 0.32,
    party(recess) - west - 0.4,
    0.17,
    0.16,
    gutter
  )
  k.box((edge + east) / 2, eaves - 0.17, set + 0.32, east - edge, 0.17, 0.16, gutter)
}

/** Glazed grey link in the corner by the neighbouring block. */
function link(k: Kit, right: number, base: number) {
  const l = west + 0.04,
    front = -0.12,
    head = 2.42,
    top = 3.45
  const w = right - l
  const metal = 'metal:#7c868b'
  pitch(
    k,
    [
      [l, head, front + 0.2],
      [right, head, front + 0.2],
      [right, top, recess],
      [l + 2.4, top, recess],
    ],
    metal
  )
  pitch(
    k,
    [
      [l, head, front + 0.2],
      [l + 2.4, top, recess],
      [l, head, recess],
    ],
    metal
  )
  for (let i = 1; i < 9; i++) {
    const x = l + 2.4 + ((w - 2.4) * i) / 9
    k.rod(x, head + 0.02, front + 0.2, x, top + 0.02, recess, 0.018, metal, 4)
  }
  k.rod(l, head + 0.02, front + 0.2, l + 2.4, top + 0.02, recess, 0.035, metal, 5)
  k.box(l + w / 2, head - 0.08, front + 0.14, w, 0.16, 0.18, dark)
  const door = 1.05,
    glazed = w - door - 0.25
  k.at(l, 0, front, 0, () => {
    k.box(glazed / 2, (0.62 + base) / 2, 0, glazed, 0.62 - base, 0.2, buff)
    k.box(glazed / 2, 0.65, 0.03, glazed, 0.06, 0.26, dark)
    k.box(glazed / 2, 1.5, -0.06, glazed, 1.68, 0.02, 'glass:#4a5a62')
    const n = Math.round(glazed / 0.55)
    for (let i = 0; i <= n; i++) {
      const post = i % 3 === 0
      k.box(
        (glazed * i) / n,
        1.5,
        -0.01,
        post ? 0.12 : 0.055,
        1.68,
        post ? 0.12 : 0.07,
        post ? dark : '#e3e5e2'
      )
    }
    k.box(glazed / 2, 2.2, -0.01, glazed, 0.05, 0.06, '#e3e5e2')
    // White half-glazed door at the boardwalk end of the neighbour.
    const x = glazed + 0.06 + door / 2
    k.box(x, 1.17 + base / 2, -0.03, door, 2.34 - base, 0.08, '#e3e5e2')
    k.box(x, 1.62, 0.015, door - 0.34, 1.05, 0.02, 'glass:#4a5a62')
    k.box(x, 0.52, 0.015, door - 0.34, 0.62, 0.02, '#d2d6d3')
    k.rod(x - 0.36, 1.02, 0.02, x - 0.36, 1.2, 0.05, 0.016, '#8b9092', 6)
    k.box(glazed + door + 0.16, 1.17, -0.01, 0.2, 2.36, 0.14, dark)
  })
}

const model: BuildingDetail = {
  id: 'w1019985983',
  name: 'Quayside river block',
  view: [-21.3, -723.5, -2.8, -716.6, 6.4],
  wall: buff,
  roof: slate,
  eaves,
  mass(k, site) {
    const f = frame(site.points[10], site.points[11])
    const p = site.points.map(f.local)
    const foot = (a: Vec2, b: Vec2) => footing(k, site, f, a, b)
    k.at(f.x, 0, f.z, f.yaw, () => {
      const end = p[7][0],
        party = p[11][0] + ((p[0][0] - p[11][0]) * recess) / p[0][1]
      const base = foot(p[10], p[11])
      // Dark joints with downpipes part the bays.
      const joint = 0.45,
        deep = -0.5
      const marks = [bays[0] + half, bays[1] + half]
      const fronts: Vec2[] = [
        [east, marks[0] - joint],
        [marks[0] + joint, marks[1] - joint],
        [marks[1] + joint, west],
      ]
      for (const [l, r] of fronts) bay(k, l, r, base)
      for (const x of marks) {
        plate(k, rect(x - joint, base, x + joint, eaves), [], buff, deep)
        for (const [a, b] of [
          [
            [x - joint, 0],
            [x - joint, deep],
          ],
          [
            [x + joint, deep],
            [x + joint, 0],
          ],
        ] as [Vec2, Vec2][])
          wall(k, a, b, (w) => plate(k, rect(-w / 2, base, w / 2, eaves), [], buff))
        downpipe(k, x, base, eaves - 0.1, iron, deep + 0.09)
      }
      downpipe(k, west - 0.12, base, eaves - 0.1, iron)

      // Blank return above the link, and the wall behind it.
      wall(k, [west, 0], [west, recess], (w) => plate(k, rect(-w / 2, base, w / 2, eaves), [], buff))
      wall(k, [west, recess], [party, recess], (w) => {
        const windows: Opening[] = [-1.6, 1.4].flatMap((x) => [
          { x, sill: 4.7, w: 0.62, h: 1.55, across: 1, up: 3 },
          { x, sill: 8.25, w: 0.62, h: 1.55, across: 1, up: 3 },
        ])
        plate(k, rect(-w / 2, base, w / 2, eaves), windows.map(outline), buff)
        for (const o of windows) opening(k, o)
      })
      link(k, party + 0.1, base)
      plain(k, [party, recess], p[0], base, level(eaves), false)

      // Set-back end bay with a door and tall slots, then the low range.
      wall(k, [end, set], [east, set], (w) => {
        const windows: Opening[] = [4.55, 8.2].map((sill) => ({
          x: -0.45,
          sill,
          w: 0.62,
          h: 1.6,
          across: 1,
          up: 3,
        }))
        plate(k, rect(-w / 2, base, w / 2, eaves), windows.map(outline), buff)
        for (const o of windows) opening(k, o)
        k.box(0.35, 1.1, 0, 1.05, 2.2, 0.08, 'matte:#6b4a34')
        for (const x of [0.1, 0.6]) k.box(x, 1.1, 0.045, 0.4, 1.95, 0.02, 'matte:#775540')
        k.box(0.35, 2.29, 0.02, 1.3, 0.16, 0.12, soldier)
      })
      wall(k, [east, set], [east, 0], (w) => plate(k, rect(-w / 2, base, w / 2, eaves), [], buff))
      wall(k, [end, 0], [end, set], (w) => plate(k, rect(-w / 2, base, w / 2, 7.9), [], older))
      wall(k, [end, p[6][1]], [end, set], (w) =>
        plate(
          k,
          [
            [-w / 2, base],
            [w / 2, base],
            [w / 2, eaves],
            [-w / 2, ridge],
          ],
          [],
          buff
        )
      )

      const low = 7.8,
        peak = 9.35,
        crest = -3.7
      wall(k, p[10], [end, 0], (w) => {
        const windows: Opening[] = [-2.1, 0, 2.1].flatMap((x) => [
          { x, sill: 1, w: 1.05, h: 1.55, arch: 0.2, across: 2, up: 3 },
          { x, sill: 4.75, w: 0.95, h: 1.35, arch: 0.16, across: 2, up: 3 },
        ])
        plate(k, rect(-w / 2, base, w / 2, low), windows.map(outline), older)
        for (const o of windows) opening(k, o, older)
        k.box(0, low - 0.1, 0.24, w + 0.3, 0.13, 0.14, gutter)
        downpipe(k, w / 2 - 0.2, base, low - 0.1, iron)
      })
      const slip = (z: number) => p[10][0] + ((p[9][0] - p[10][0]) * z) / p[9][1] - 0.15
      const slope = (peak - low) / -crest
      const eave = low - 0.3 * slope,
        rear = p[8][1] - 0.3,
        tail = peak + (rear - crest) * slope
      pitch(
        k,
        [
          [slip(0), eave, 0.3],
          [end + 0.02, eave, 0.3],
          [end + 0.02, peak, crest],
          [slip(crest), peak, crest],
        ],
        tile
      )
      pitch(
        k,
        [
          [slip(0), tail, rear],
          [end + 0.02, tail, rear],
          [end + 0.02, peak, crest],
          [slip(crest), peak, crest],
        ],
        tile
      )
      k.rod(slip(crest), peak, crest, end, peak, crest, 0.09, tile, 6)
      wall(k, p[9], p[10], (w) => {
        const at = -w / 2 + ((p[9][1] - crest) / p[9][1]) * w
        plate(
          k,
          [
            [-w / 2, base],
            [w / 2, base],
            [w / 2, low],
            [at, peak],
            [-w / 2, low],
          ],
          [],
          older
        )
      })

      // Service side. Nothing published shows it, so keep it plain.
      for (const i of [0, 1, 2, 3]) plain(k, p[i], p[i + 1], foot(p[i], p[i + 1]), level(eaves - 0.1), i > 0)
      const yard = ridge - (bays[1] - p[5][0]) * rise
      plain(k, p[4], p[5], foot(p[4], p[5]), (w) => {
        const at = (x: number) => w / 2 - (x - p[5][0])
        return [
          [w / 2, yard],
          [at(bays[1]), ridge],
          [at(bays[1] + half), eaves],
          [-w / 2, eaves],
        ]
      })
      plain(k, p[5], p[6], foot(p[5], p[6]), level(yard))
      plain(k, p[6], [end, p[6][1]], foot(p[6], p[7]), (w) => [
        [w / 2, ridge],
        [w / 2 - bays[0] + end, ridge],
        [-w / 2, eaves + 0.8],
      ])
      wall(k, p[7], p[8], (w) => plate(k, rect(-w / 2, base, w / 2, tail), [], older))
      plain(k, p[8], p[9], foot(p[8], p[9]), level(tail - 0.05), false, older)
      roofs(k, p)
    })
    return true
  },
}
const iron = 'enamel:#2b2f31'
export default model
