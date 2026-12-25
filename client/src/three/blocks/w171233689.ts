import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { foliage, leafCard } from '../plants'
import { flat, offset, rect, wall, type Opening } from '../regional/hillsVillas'
import { sheet, walls, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'
import { diaper, pointed, quoins, surround } from './w40964578'

// Cambridge Muslim College, 14 St Paul's Road, once the vicarage of St Paul's. By George
// Gilbert Scott: 1847 in the conservation area appraisal of March 2012 and on the college
// photographs, 1853 to 1854 in Wikipedia.
// Seen in two photographs of 28 August 2016 by Verbcatcher and in Geograph 971713 (30 July
// 2008). Roof heights: Environment Agency 1 m lidar.
// https://commons.wikimedia.org/wiki/File:Cambridge_Muslim_College_A.jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_Muslim_College_B.jpg
// https://www.geograph.org.uk/photo/971713
// The windows and roofs that face the garden and the rear are estimates.
const red = 'brick:#e2dade',
  net = 'brick:#8590a4',
  buff = 'stock:#d9d2c0',
  tile = 'slate:#f3dcc0',
  black = 'matte:#26282b',
  white = '#efeee8',
  timber = 'matte:#6f1c23',
  stone = 'portland:#f1e6d2',
  pane = 'glass:#4a555c'

type Range = {
  /** Limits along the ridge, half the width, and the ends that carry barge boards. */
  l: number
  r: number
  half: number
  eaves: number
  ridge: number
  boards?: [left: boolean, right: boolean]
  /** Gaps in the front eaves, for gablets. */
  gaps?: Vec2[]
}
/** Steep tiled roof with its ridge along X. */
function range(k: Kit, { l, r, half, eaves, ridge, boards = [false, false], gaps = [] }: Range) {
  const pitch = (ridge - eaves) / half,
    over = 0.32,
    drop = eaves - pitch * over,
    [a, b] = [l - (boards[0] ? 0.3 : 0), r + (boards[1] ? 0.3 : 0)]
  const face = (x: number, X: number, z: number, y: number, Z: number, Y: number, s: number) => {
    const p: P3[] = [
      [x, y, s * z],
      [X, y, s * z],
      [X, Y, s * Z],
      [x, Y, s * Z],
    ]
    sheet(k, s > 0 ? p : [p[1], p[0], p[3], p[2]], tile)
  }
  for (const s of [1, -1]) {
    face(a, b, half, eaves, 0, ridge, s)
    let from = a
    for (const [g, G] of [...(s > 0 ? gaps : []), [b, b] as Vec2]) {
      face(from, g, half + over, drop, half, eaves, s)
      k.box((from + g) / 2, drop - 0.03, s * (half + over + 0.03), g - from, 0.12, 0.12, black)
      k.box((from + g) / 2, drop - 0.08, s * (half + over / 2), g - from, 0.03, over, black)
      from = G
    }
  }
  k.rod(a, ridge + 0.02, 0, b, ridge + 0.02, 0, 0.09, 'slate:#d3b9a4', 6)
  const run = Math.hypot(ridge - drop, half + over),
    lean = Math.atan2(ridge - drop, half + over)
  boards.forEach((on, i) => {
    if (!on) return
    for (const s of [-1, 1])
      k.at(i ? r + 0.28 : l - 0.28, 0, 0, i ? Math.PI / 2 : -Math.PI / 2, () =>
        k.box(
          (s * (half + over)) / 2,
          (ridge + drop) / 2 - 0.17,
          0,
          run + 0.1,
          0.34,
          0.06,
          black,
          0,
          0,
          -s * lean
        )
      )
  })
}

/** Pointed two-light casement with a buff margin. The head has a flat arch of brick over it. */
function arch(k: Kit, x: number, y: number, w: number, h: number, lights = 2): Opening {
  const ring = pointed(x, y, w, h, w * 0.3)
  surround(k, ring, 0.24, buff)
  quoins(k, x - w / 2, -1, [y, y + h * 0.7], buff, [0.38, 0.24])
  quoins(k, x + w / 2, 1, [y, y + h * 0.7], buff, [0.38, 0.24])
  k.box(x, y - 0.06, 0.05, w + 0.3, 0.12, 0.14, stone)
  // Small pointed heads in white timber
  const size = (w - 0.12) / lights
  for (let i = 0; i < lights; i++) {
    const u = x + (i + 0.5) * size - (w - 0.12) / 2,
      top = y + h - w * 0.3 + 0.1,
      outer = pointed(u, top - 0.3, size, 0.3 + size * 0.42, size * 0.42),
      inner = pointed(u, top - 0.3, size - 0.1, 0.25 + size * 0.42, size * 0.42 - 0.05)
    for (let j = 3; j < outer.length; j++) {
      const [a, b, c, d] = [outer[j - 1], outer[j], inner[j], inner[j - 1]].map(([p, q]): P3 => [p, q, -0.075])
      k.tri(a, b, c, white)
      k.tri(a, c, d, white)
    }
  }
  return {
    ring,
    glass: pane,
    frame: white,
    rim: 0.07,
    deep: 0.12,
    bar: 0.07,
    cols: Array.from({ length: lights - 1 }, (_, i) => (i + 1) / lights),
    rows: [0.55],
  }
}
function square(k: Kit, x: number, y: number, w: number, h: number): Opening {
  for (const s of [-1, 1]) quoins(k, x + (s * w) / 2, s, [y, y + h], buff, [0.36, 0.22])
  k.box(x, y - 0.06, 0.05, w + 0.3, 0.12, 0.14, stone)
  return {
    ring: rect(x, y, w, h),
    glass: pane,
    frame: white,
    rim: 0.07,
    deep: 0.12,
    cols: [0.5],
    rows: [0.62],
    bar: 0.07,
  }
}

const eaves = 6.2
/** Brick wall with its net of dark headers and the openings cut out of both. */
function brickwork(k: Kit, outline: Vec2[], openings: Opening[], from = 0.9) {
  wall(k, outline, red, openings)
  const xs = outline.map(([x]) => x),
    ys = outline.map(([, y]) => y)
  const [l, r, t] = [Math.min(...xs), Math.max(...xs), Math.max(...ys)]
  const roof = outline.slice(2)
  // Height of the wall top at a distance along it
  const top = (x: number) => {
    for (let i = 1; i < roof.length; i++) {
      const [a, b] = [roof[i], roof[i - 1]]
      if (x >= a[0] && x <= b[0] && b[0] > a[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
    }
    return t
  }
  diaper(k, [l + 0.3, r - 0.3, from, t], [0.76, 1.02], openings, net, 0.1, (x, y) => y < top(x) - 0.3)
}

/** Creeper over the parts of the current wall that these circles cover. */
function creeper(k: Kit, spots: [x: number, y: number, r: number][], tint: string) {
  const { tints, light = 1 } = foliage(tint)
  for (const [x, y, r] of spots)
    for (let i = 0, n = Math.round(46 * r * r + 6); i < n; i++) {
      const a = i * 2.39996 + x * 5,
        d = r * Math.sqrt((i + 0.5) / n),
        lean = (((i * 0.7549) % 1) - 0.5) * 3.6,
        size = 0.34 + ((i * 0.5698) % 1) * 0.2,
        [c, s] = [Math.cos(lean), Math.sin(lean)],
        [u, v] = [x + d * Math.cos(a), y + 1.2 * d * Math.sin(a)]
      leafCard(
        k,
        (across, up) => [
          u + (across * 0.2 * c - (up - 0.4) * s) * size,
          Math.max(0.05, v + (across * 0.2 * s + (up - 0.4) * c) * size),
          0.04 + (i % 5) * 0.015 + up * 0.05,
        ],
        tints[i % tints.length],
        [0.7 * light, light]
      )
    }
}

/** Open timber porch with a steep tiled gable, two steps up. */
function porch(k: Kit, step: number) {
  const x = 1.06,
    half = 1,
    deep = 1.85,
    low = step + 2.35,
    high = step + 4
  k.box(x, step - 0.1, deep / 2, 2 * half + 0.1, 0.2, deep, 'stone:#d8d0c0')
  k.box(x, step - 0.25, deep + 0.2, 1.5, 0.2, 0.5, 'stone:#d8d0c0')
  for (const s of [-1, 1]) {
    k.box(x + s * (half - 0.07), step + 0.35, deep / 2, 0.16, 0.7, deep - 0.1, buff)
    for (const z of [deep - 0.1, 0.95])
      k.box(x + s * (half - 0.08), (step + low) / 2 + 0.3, z, 0.15, low - step - 0.5, 0.15, timber)
    k.box(x + s * (half - 0.08), low - 0.02, deep / 2, 0.16, 0.16, deep + 0.1, timber)
    k.box(x + s * (half - 0.08), step + 0.8, deep / 2, 0.12, 0.1, deep, timber)
    // Curved braces of the arch
    k.rod(x + s * 0.84, low - 0.75, deep - 0.06, x + s * 0.52, low - 0.12, deep - 0.06, 0.055, timber, 6)
    k.rod(x + s * 0.52, low - 0.12, deep - 0.06, x, low + 0.18, deep - 0.06, 0.055, timber, 6)
    k.rod(x + s * 0.3, low + 0.08, deep - 0.05, x + s * 0.3, low + 0.95, deep - 0.05, 0.05, timber, 6)
    const edge = x + s * (half + 0.22),
      face: P3[] = [
        [edge, low - 0.3, deep + 0.2],
        [edge, low - 0.3, 0],
        [x, high, 0],
        [x, high, deep + 0.2],
      ]
    sheet(k, s > 0 ? face : face.reverse(), tile)
    sheet(
      k,
      (s > 0 ? [...face].reverse() : face).map(([u, y, z]): P3 => [u, y - 0.05, z]),
      timber
    )
    const run = Math.hypot(half + 0.22, high - low + 0.3)
    k.box(
      x + s * (half + 0.22) * 0.5,
      (low - 0.3 + high) / 2 - 0.1,
      deep + 0.2,
      run,
      0.22,
      0.06,
      timber,
      0,
      0,
      -s * Math.atan2(high - low + 0.3, half + 0.22)
    )
  }
  k.box(x, low + 0.02, deep - 0.06, 2 * half, 0.13, 0.12, timber)
}
/** White canted bay on a brick base under a tiled hip. */
function bay(k: Kit, x: number, base: number) {
  const plan: Vec2[] = [
      [x - 1.5, 0],
      [x - 1.02, 0.85],
      [x + 1.02, 0.85],
      [x + 1.5, 0],
    ],
    eave = offset(plan, 0.14)
  plan.slice(1).forEach((b, i) => {
    const a = plan[i],
      w = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = i === 1 ? 3 : 1
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      flat(k, -w / 2, w / 2, base, 0.95, 0, red)
      k.box(0, 0.98, 0.02, w + 0.08, 0.1, 0.16, stone)
      wall(k, [-w / 2, w / 2, 1.03, 3.05], white, [
        {
          ring: rect(0, 1.1, w - 0.16, 1.82),
          glass: pane,
          frame: white,
          rim: 0.05,
          deep: 0.07,
          cols: Array.from({ length: n - 1 }, (_, j) => (j + 1) / n),
          rows: [0.68],
          bar: 0.08,
        },
      ])
      // Curtains behind the lower lights
      if (n > 1) flat(k, -w / 2 + 0.2, w / 2 - 0.2, 1.16, 2.3, -0.06, '#c9c9c4')
    })
    const [p, q] = [eave[i], eave[i + 1]]
    const [u, v]: Vec2[] = [
      [x - 1.02, 0],
      [x + 1.02, 0],
    ]
    const ridge = 3.95
    const face: P3[] = [
      [p[0], 3.02, p[1]],
      [q[0], 3.02, q[1]],
      ...((i === 1 ? [v, u] : [i ? v : u]) as Vec2[]).map(([s]): P3 => [s, ridge, 0]),
    ]
    sheet(k, face, tile)
  })
  k.box(x, 3.03, 0.42, 2.6, 0.08, 0.9, white)
}

/** Buff offsets below twisted brick shafts on the west gable, whose middle is at x = 0. */
function stack(k: Kit, foot: number) {
  k.box(0, (foot + 5.6) / 2, 0.22, 1.5, 5.6 - foot, 0.46, red)
  for (const s of [-1, 1]) k.box(s * 0.66, (foot + 5.6) / 2, 0.235, 0.24, 5.6 - foot, 0.48, buff)
  k.box(0, 6.6, 0.12, 1.24, 2.1, 0.62, buff)
  k.box(0, 5.66, 0.2, 1.56, 0.14, 0.52, stone)
  k.box(0, 8.7, 0, 1.06, 2.4, 0.8, buff)
  k.box(0, 7.68, 0.05, 1.28, 0.14, 0.8, stone)
  k.box(0, 9.96, 0, 1.22, 0.14, 0.94, stone)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      k.box(s * 0.27, 10.16 + i * 0.26, 0, 0.44, 0.26, 0.44, i % 2 ? red : 'brick:#c6bcc1', 0, i * 0.2)
    k.cyl(s * 0.27, 13.12, 0, 0.1, 0.13, 0.5, '#d8d3c6', 8)
  }
  k.box(0, 12.3, 0, 1.12, 0.14, 0.62, red)
  k.box(0, 12.46, 0, 1.28, 0.18, 0.78, red)
  k.box(0, 12.68, 0, 1.12, 0.26, 0.62, red)
}

const model: BuildingDetail = {
  id: 'w171233689',
  name: 'Cambridge Muslim College',
  view: [847.8, 666, 857.4, 678.8, 4],
  wall: red,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 14) return false
    const level = foundationLevel(site)
    walls(k, site, eaves, ({ w }, base, i) =>
      k.at(-w / 2, 0, 0, 0, () => {
        const box = (t: number, l = 0, r = w): Vec2[] => rect((l + r) / 2, base, r - l, t - base)
        const plinth = () => k.box(w / 2, base / 2 + 0.3, 0.04, w, 0.6 - base, 0.08, buff)
        if (i === 10) {
          const x = w / 2,
            slit: Opening = {
              ring: pointed(x, 7, 0.34, 1.2, 0.2),
              glass: black,
              frame: black,
              rim: 0.03,
              deep: 0.15,
            }
          const upper = square(k, x, 4, 1.15, 2)
          brickwork(
            k,
            [...box(5.8).slice(0, 3), [x, 9.7], [0, 5.8]],
            [arch(k, x, 1.05, 2, 2.35, 3), upper, slit]
          )
          surround(k, slit.ring, 0.2, buff)
          k.box(x, 6.17, 0.03, 2, 0.32, 0.08, stone)
          for (const s of [-1, 1]) quoins(k, s < 0 ? 0 : w, -s, [0.6, 5.7], buff)
          plinth()
          creeper(
            k,
            [
              [0.6, 1.3, 0.5],
              [1.0, 2, 0.4],
              [4.9, 1.2, 0.55],
              [5.1, 0.9, 0.5],
            ],
            '#6d8a4a'
          )
          return
        }
        if (i === 11) {
          brickwork(k, box(5.8), [arch(k, 1.5, 1.05, 1.05, 1.95), square(k, 2, 4.05, 0.95, 1.4)])
          quoins(k, 0, 1, [0.6, 5.7], buff)
          return plinth()
        }
        if (i === 12) {
          const peaks = [2.05, 5.4]
          const outline: Vec2[] = [
            [0, base],
            [w, base],
            [w, eaves],
            ...[...peaks].reverse().flatMap((x): Vec2[] => [
              [x + 1.05, eaves],
              [x, 8.1],
              [x - 1.05, eaves],
            ]),
            [0, eaves],
          ]
          const step = (k.scope === 'building' ? 0 : k.ground(1, 2.6) - level) + 0.42
          brickwork(k, outline, [
            ...peaks.map((x) => arch(k, x, 4.55, 1, 1.8)),
            {
              ring: rect(1.06, step, 1, 2.1),
              glass: 'enamel:#8a1f27',
              frame: timber,
              rim: 0.08,
              deep: 0.1,
              rows: [0.4, 0.74],
              cols: [0.5],
            },
          ])
          for (const x of peaks) {
            for (const s of [-1, 1]) {
              const edge = x + s * 1.28,
                low = eaves - 0.4,
                face: P3[] = [
                  [edge, low, 0.36],
                  [edge, low, -0.05],
                  [x, 8.3, -1.25],
                  [x, 8.3, 0.36],
                ]
              sheet(k, s > 0 ? face : face.reverse(), tile)
              const run = Math.hypot(1.28, 8.3 - low)
              k.box(
                x + s * 0.64,
                (8.3 + low) / 2 - 0.14,
                0.34,
                run,
                0.26,
                0.05,
                black,
                0,
                0,
                -s * Math.atan2(8.3 - low, 1.28)
              )
            }
          }
          for (const x of [3.72, 7.25]) k.box(x, 3, 0.07, 0.09, 6, 0.09, black)
          quoins(k, w, -1, [0.6, 6.1], buff)
          plinth()
          porch(k, step)
          bay(k, 5.4, base)
          creeper(
            k,
            [
              [7.9, 1.2, 0.6],
              [8.2, 2, 0.55],
              [7.8, 2.8, 0.5],
              [8.2, 3.6, 0.5],
              [7.9, 4.4, 0.45],
              [8.3, 5, 0.35],
            ],
            '#8a4630'
          )
          creeper(
            k,
            [
              [3.3, 3.9, 0.32],
              [3.5, 3.2, 0.3],
              [2.9, 4.3, 0.25],
            ],
            '#6d8a4a'
          )
          return
        }
        if (i === 13) {
          brickwork(
            k,
            [
              [0, base],
              [w, base],
              [w, eaves],
              [w / 2, 9.8],
              [0, eaves],
            ],
            []
          )
          quoins(k, 0, 1, [0.6, 6.1], buff)
          k.at(w / 2, 0, 0, 0, () => stack(k, base))
          creeper(
            k,
            [
              [3.3, 1.4, 0.7],
              [3.4, 2.6, 0.7],
              [3.2, 3.8, 0.65],
              [0.6, 1.2, 0.5],
              [3.4, 4.8, 0.5],
            ],
            '#5f8045'
          )
          return
        }
        if (i === 7) {
          // Garden side: the low range, then two gables
          const low = 4.05,
            join = 10.7
          wall(k, box(3, 0, low), red)
          brickwork(
            k,
            [
              [low, base],
              [join, base],
              [join, eaves],
              [(low + join) / 2, 9.5],
              [low, eaves],
            ],
            [square(k, 6, 1, 1.3, 1.6), square(k, 8.7, 1, 1.3, 1.6), square(k, 7.4, 4.1, 1.2, 1.5)]
          )
          brickwork(
            k,
            [
              [join, base],
              [w, base],
              [w, 5.6],
              [(join + w) / 2, 7.9],
              [join, 5.6],
            ],
            [square(k, 13.4, 1, 1.4, 1.6), square(k, 13.4, 3.9, 1.2, 1.4)]
          )
          return plinth()
        }
        if (i === 8)
          return brickwork(k, box(5.6), [square(k, 2, 1, 1.2, 1.5), square(k, 2, 3.7, 1.1, 1.3)]), plinth()
        if (i === 9) return wall(k, box(5.8), red)
        if (i === 1)
          return brickwork(
            k,
            box(eaves),
            [2, 5.6].flatMap((x) => [square(k, x, 1, 1.2, 1.5), square(k, x, 4, 1.1, 1.4)])
          )
        if (i === 2)
          return brickwork(
            k,
            [
              [0, base],
              [w, base],
              [w, eaves],
              [w / 2, 9.6],
              [0, eaves],
            ],
            [square(k, 2, 1, 1.2, 1.5), square(k, 3.2, 4.2, 1.2, 1.5)]
          )
        wall(k, box(i === 5 || i === 6 ? 3 : eaves), red)
      })
    )
    k.at(858.6, 0, 678.7, -2.6168, () => {
      const across = (x: number, z: number, turned: boolean, roof: Range) =>
        k.at(x, 0, z, turned ? Math.PI / 2 : 0, () => range(k, roof))
      across(0, -2.05, false, {
        l: -2.9,
        r: 8.78,
        half: 2.05,
        eaves,
        ridge: 9.8,
        boards: [false, true],
        gaps: [
          [0.79, 3.31],
          [4.14, 6.66],
        ],
      })
      // A quarter turn sends +X towards -Z, so the front gable is on the left.
      across(-2.87, 0, true, { l: -5.1, r: 3, half: 2.88, eaves: 5.8, ridge: 9.7, boards: [true, false] })
      across(0, -7.4, false, { l: -9.78, r: 4, half: 3.33, eaves, ridge: 9.5, boards: [true, false] })
      across(3.9, 0, true, { l: 5, r: 12.2, half: 3.2, eaves, ridge: 9.6, boards: [false, true] })
      across(0, -1.3, false, { l: -9.78, r: -3, half: 2.8, eaves: 5.6, ridge: 7.9, boards: [true, false] })
      // Upper rear wall over the single storey, and its lean-to roof
      k.at(-4.3, 0, -10.75, Math.PI, () => wall(k, [-1.5, 5.5, 2.9, eaves], red, [square(k, 2, 4, 1.2, 1.5)]))
      sheet(
        k,
        [
          [-2.6, 2.95, -15.05],
          [-10, 2.95, -15.05],
          [-10, 3.7, -10.7],
          [-2.6, 3.7, -10.7],
        ],
        tile
      )
      k.box(-3.1, 11, -4.6, 0.85, 3, 1.5, red)
      k.box(-3.1, 12.3, -4.6, 1.05, 0.24, 1.7, red)
      for (const z of [-5.1, -4.6, -4.1]) k.cyl(-3.1, 12.65, z, 0.1, 0.13, 0.5, '#d8d3c6', 8)
    })
    return true
  },
}
export default model
